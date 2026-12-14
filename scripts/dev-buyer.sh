#!/usr/bin/env bash
# Local-only dev buyer provisioning & KYC state switcher.
#
# Creates or updates a local Supabase Auth user via GoTrue Admin API (real
# password hash, email confirmed), sets public.accounts KYC fields to the
# requested state, and optionally resets Mulan's local test inventory.
#
# Refuses any non-local Supabase URL or Postgres connection string.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENGINE_ENV="$ROOT/engine/.env.local"
MULAN_DSL_ID="ff316bf4-dce2-4160-b502-c89b58adf632"

usage() {
  cat <<'EOF'
Usage: scripts/dev-buyer.sh [unverified|pending|verified|failed] [options]

Options:
  --email EMAIL         Buyer email (default: dev.buyer@evolutionstables.nz)
  --password PASS       Buyer password (default: EvoDevBuyer2026!)
  --name "First Last"   Buyer legal name (default: "Dev Investor")
  --reset-mulan         Purge this buyer's test sales/checkouts, release open Mulan holds,
                        and restore Mulan to 5.00% remaining (1.00% min / 0.50% step)
  --micro               With --reset-mulan, set Mulan to 0.01% min / 0.01% step
  --cleanup-sales       Purge this buyer's local test sales & checkout sessions
  -h, --help            Show this help message
EOF
}

STATE="unverified"
EMAIL="dev.buyer@evolutionstables.nz"
PASSWORD="EvoDevBuyer2026!"
FULL_NAME="Dev Investor"
RESET_MULAN=0
MICRO=0
CLEANUP_SALES=0
STATE_SET=0

while (($# > 0)); do
  case "$1" in
    unverified|pending|verified|failed)
      if ((STATE_SET)); then
        echo "FAIL: duplicate KYC state '$1'" >&2
        exit 1
      fi
      STATE="$1"
      STATE_SET=1
      shift
      ;;
    --email)
      EMAIL="${2:?--email requires a value}"
      shift 2
      ;;
    --password)
      PASSWORD="${2:?--password requires a value}"
      shift 2
      ;;
    --name)
      FULL_NAME="${2:?--name requires a value}"
      shift 2
      ;;
    --reset-mulan)
      RESET_MULAN=1
      CLEANUP_SALES=1
      shift
      ;;
    --micro)
      MICRO=1
      shift
      ;;
    --cleanup-sales)
      CLEANUP_SALES=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "FAIL: unknown argument '$1'" >&2
      usage >&2
      exit 1
      ;;
  esac
done

for cmd in curl jq psql; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "FAIL: $cmd is required on PATH" >&2
    exit 1
  fi
done

read_env_value() {
  local file=$1 key=$2 raw
  [ -f "$file" ] || return 0
  raw="$(grep -E "^${key}=" "$file" | tail -n 1 | cut -d= -f2- || true)"
  raw="${raw%%#*}"
  raw="$(printf '%s' "$raw" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//; s/^"(.*)"$/\1/; s/^'\''(.*)'\''$/\1/')"
  printf '%s' "$raw"
}

SUPABASE_URL="${DEV_BUYER_SUPABASE_URL:-$(read_env_value "$ENGINE_ENV" SUPABASE_URL)}"
SUPABASE_URL="${SUPABASE_URL:-http://127.0.0.1:54421}"
SERVICE_ROLE_KEY="${DEV_BUYER_SERVICE_ROLE_KEY:-$(read_env_value "$ENGINE_ENV" SUPABASE_SERVICE_ROLE_KEY)}"
DB_URL="${DEV_BUYER_DB_URL:-postgresql://postgres:postgres@127.0.0.1:54422/postgres}"

if [[ ! "$SUPABASE_URL" =~ ^http://(127\.0\.0\.1|localhost):[0-9]+$ ]]; then
  echo "FAIL: refusing non-local SUPABASE_URL '$SUPABASE_URL'" >&2
  exit 1
fi

if [[ ! "$DB_URL" =~ ^postgresql://[^@]*@(127\.0\.0\.1|localhost):[0-9]+/ ]]; then
  echo "FAIL: refusing non-local DB_URL '$DB_URL'" >&2
  exit 1
fi

if [ -z "$SERVICE_ROLE_KEY" ]; then
  echo "FAIL: SUPABASE_SERVICE_ROLE_KEY not found in $ENGINE_ENV" >&2
  exit 1
fi

if ! psql "$DB_URL" -Atqc 'select 1' >/dev/null 2>&1; then
  echo "FAIL: local Postgres is unreachable at $DB_URL (run: supabase start)" >&2
  exit 1
fi

FIRST_NAME="${FULL_NAME%% *}"
if [[ "$FULL_NAME" == *" "* ]]; then
  LAST_NAME="${FULL_NAME#* }"
else
  LAST_NAME=""
fi

EXISTING_ID="$(psql "$DB_URL" -Atq -v email="$EMAIL" <<'SQL'
SELECT id FROM auth.users WHERE lower(email) = lower(:'email') LIMIT 1;
SQL
)"

PAYLOAD="$(jq -nc \
  --arg email "$EMAIL" \
  --arg password "$PASSWORD" \
  --arg full_name "$FULL_NAME" \
  --arg first_name "$FIRST_NAME" \
  --arg last_name "$LAST_NAME" \
  '{
    email: $email,
    password: $password,
    email_confirm: true,
    user_metadata: {
      full_name: $full_name,
      first_name: $first_name,
      last_name: $last_name
    }
  }')"

TMP_RESP="$(mktemp)"
trap 'rm -f "$TMP_RESP"' EXIT

if [ -n "$EXISTING_ID" ]; then
  HTTP_CODE="$(curl -sS -o "$TMP_RESP" -w '%{http_code}' \
    -X PUT \
    -H "apikey: $SERVICE_ROLE_KEY" \
    -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
    -H "Content-Type: application/json" \
    -d "$PAYLOAD" \
    "${SUPABASE_URL}/auth/v1/admin/users/${EXISTING_ID}")"
  if [ "$HTTP_CODE" != "200" ]; then
    echo "FAIL: GoTrue PUT /auth/v1/admin/users/${EXISTING_ID} returned HTTP $HTTP_CODE" >&2
    cat "$TMP_RESP" >&2
    exit 1
  fi
  USER_ID="$EXISTING_ID"
  USER_ACTION="updated"
else
  HTTP_CODE="$(curl -sS -o "$TMP_RESP" -w '%{http_code}' \
    -X POST \
    -H "apikey: $SERVICE_ROLE_KEY" \
    -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
    -H "Content-Type: application/json" \
    -d "$PAYLOAD" \
    "${SUPABASE_URL}/auth/v1/admin/users")"
  if [ "$HTTP_CODE" != "200" ] && [ "$HTTP_CODE" != "201" ]; then
    echo "FAIL: GoTrue POST /auth/v1/admin/users returned HTTP $HTTP_CODE" >&2
    cat "$TMP_RESP" >&2
    exit 1
  fi
  USER_ID="$(jq -r '.id // .user.id // empty' "$TMP_RESP")"
  if [ -z "$USER_ID" ]; then
    echo "FAIL: GoTrue response did not include a user id" >&2
    cat "$TMP_RESP" >&2
    exit 1
  fi
  USER_ACTION="created"
fi

psql "$DB_URL" -v ON_ERROR_STOP=1 -q \
  -v user_id="$USER_ID" \
  -v email="$EMAIL" \
  -v full_name="$FULL_NAME" \
  -v first_name="$FIRST_NAME" \
  -v last_name="$LAST_NAME" \
  -v state="$STATE" <<'SQL'
INSERT INTO public.accounts (id, email, full_name, first_name, last_name)
VALUES (:'user_id'::uuid, :'email', :'full_name', :'first_name', :'last_name')
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name;

UPDATE public.accounts
SET
  kyc_status = :'state'::public.kyc_status,
  kyc_verified_name = CASE WHEN :'state' = 'verified' THEN :'full_name' ELSE NULL END,
  kyc_identity_name = CASE WHEN :'state' = 'verified' THEN :'full_name' ELSE NULL END,
  legal_name_confirmed_at = CASE WHEN :'state' = 'verified' THEN now() ELSE NULL END,
  stripe_identity_session_id = CASE
    WHEN :'state' = 'verified' THEN 'vs_dev_verified_' || left(id::text, 8)
    ELSE NULL
  END,
  kyc_last_error_code = CASE WHEN :'state' = 'failed' THEN 'document_unverified_other' ELSE NULL END,
  kyc_last_error_reason = CASE WHEN :'state' = 'failed' THEN 'Local dev buyer set to failed KYC state' ELSE NULL END,
  kyc_failure_notified_at = CASE WHEN :'state' = 'failed' THEN now() ELSE NULL END
WHERE id = :'user_id'::uuid;
SQL

if ((CLEANUP_SALES)); then
  psql "$DB_URL" -v ON_ERROR_STOP=1 -q -v user_id="$USER_ID" <<'SQL'
BEGIN;
ALTER TABLE public.sales DISABLE TRIGGER sales_refuse_mutation;
DELETE FROM public.sale_followups
 WHERE sale_id IN (SELECT id FROM public.sales WHERE user_id = :'user_id'::uuid);
DELETE FROM public.sales
 WHERE user_id = :'user_id'::uuid;
DELETE FROM public.checkout_sessions
 WHERE account_id = :'user_id'::uuid;
ALTER TABLE public.sales ENABLE TRIGGER sales_refuse_mutation;
COMMIT;
SQL
fi

if ((RESET_MULAN)); then
  MIN_STAKE="1.00"
  STEP_STAKE="0.50"
  if ((MICRO)); then
    MIN_STAKE="0.01"
    STEP_STAKE="0.01"
  fi
  psql "$DB_URL" -v ON_ERROR_STOP=1 -q \
    -v dsl_id="$MULAN_DSL_ID" \
    -v min_stake="$MIN_STAKE" \
    -v step_stake="$STEP_STAKE" <<'SQL'
BEGIN;
UPDATE public.checkout_sessions
   SET status = 'released',
       closed_at = COALESCE(closed_at, now()),
       stake_returned_at = COALESCE(stake_returned_at, now())
 WHERE dsl_id = :'dsl_id'::uuid
   AND status = 'open';

UPDATE public.dsls
   SET status = 'available',
       published = true,
       min_stake = :'min_stake'::numeric,
       step = :'step_stake'::numeric,
       stake_remaining = 5.00
 WHERE id = :'dsl_id'::uuid;
COMMIT;
SQL
fi

printf 'dev buyer %s (%s)\n' "$USER_ACTION" "$USER_ID"
printf '  email:      %s\n' "$EMAIL"
printf '  password:   %s\n' "$PASSWORD"
printf '  name:       %s\n' "$FULL_NAME"
printf '  kyc_status: %s\n' "$STATE"
if ((RESET_MULAN)); then
  printf '  mulan dsl:  min=%s%% step=%s%% remaining=5.00%%\n' "$MIN_STAKE" "$STEP_STAKE"
fi
