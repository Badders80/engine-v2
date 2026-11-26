#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="${V2_PARITY_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
OUT_DIR="${V2_CHUNK5_EVIDENCE_DIR:-$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-5}"
STATE="$ROOT/audits/cloud-supabase-pilot-2026-11-24/PILOT_STATE.json"
CHUNK4_RESULT="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-4/result.json"
REFERENCE_CHECKSUM="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-0/local_reference_checksum.txt"
MULAN_DSL_ID='ff316bf4-dce2-4160-b502-c89b58adf632'

STAGE_DIR="$(mktemp -d /tmp/cloud-chunk5-evidence.XXXXXX)"
CHECKS="$STAGE_DIR/checks.tsv"
COMMANDS="$STAGE_DIR/commands.log"
: > "$CHECKS"
: > "$COMMANDS"

ENGINE_PID=""
WEBSITE_PID=""
BROWSER_RUNTIME_DIR='/tmp/agent-browser-runtime'
mkdir -p "$BROWSER_RUNTIME_DIR"
chmod 700 "$BROWSER_RUNTIME_DIR"

browser_cli() {
  XDG_RUNTIME_DIR="$BROWSER_RUNTIME_DIR" TMPDIR=/tmp agent-browser "$@"
}

stop_group() {
  local pid=${1:-}
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
    kill -- "-$pid" 2>/dev/null || kill "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
  fi
}

cleanup() {
  local code=$?
  browser_cli --session chunk5 close >/dev/null 2>&1 || true
  stop_group "$ENGINE_PID"
  stop_group "$WEBSITE_PID"
  case "$STAGE_DIR" in /tmp/cloud-chunk5-evidence.*) rm -rf -- "$STAGE_DIR" ;; esac
  exit "$code"
}
trap cleanup EXIT

record() { printf '%s\n' "$*" >> "$COMMANDS"; }
mark() { printf '%s\t%s\t%s\n' "$1" "$2" "$3" >> "$CHECKS"; }
state_value() { jq -r "$1" "$STATE"; }

local_source_hash() {
  local project_id
  project_id="$(awk -F'"' '/^project_id = / {print $2;exit}' "$ROOT/supabase/config.toml")"
  docker exec "supabase_db_$project_id" pg_dump -U postgres postgres 2>/dev/null \
    | sed '/^\\restrict /d; /^\\unrestrict /d' \
    | sha256sum \
    | awk '{print $1}'
}

wait_for_http() {
  local url=$1 pid=$2 attempt code
  for attempt in $(seq 1 120); do
    if ! kill -0 "$pid" 2>/dev/null; then
      return 1
    fi
    code="$(curl -sS -L --max-time 5 -o /dev/null -w '%{http_code}' "$url" 2>/dev/null || true)"
    if [[ "$code" =~ ^[1-5][0-9][0-9]$ ]]; then
      return 0
    fi
    sleep 1
  done
  return 1
}

fetch_page() {
  local name=$1 url=$2
  local status
  status="$(curl -sS -L --max-time 90 -o "$STAGE_DIR/$name.html" -w '%{http_code}' "$url" 2>"$STAGE_DIR/$name.curl.log" || true)"
  if [[ "$status" == "200" ]]; then
    mark "$name" PASS "200"
  else
    mark "$name" FAIL "expected 200, got ${status:-<none>}"
  fi
}

fetch_pdf() {
  local url=$1 status content_type
  status="$(curl -sS -L --max-time 180 -D "$STAGE_DIR/investor_pack.headers" -o "$STAGE_DIR/investor_pack.pdf" -w '%{http_code}' "$url" 2>"$STAGE_DIR/investor_pack.curl.log" || true)"
  content_type="$(tr -d '\r' < "$STAGE_DIR/investor_pack.headers" | awk -F': ' 'tolower($1)=="content-type" {print $2; exit}')"
  if [[ "$status" == "200" && "$content_type" == application/pdf* && "$(head -c 4 "$STAGE_DIR/investor_pack.pdf" 2>/dev/null || true)" == "%PDF" ]]; then
    mark investor_pack PASS "$status ${content_type:-<none>}"
  else
    mark investor_pack FAIL "status ${status:-<none>}, type ${content_type:-<none>}, signature $(head -c 4 "$STAGE_DIR/investor_pack.pdf" 2>/dev/null || true)"
  fi
}

check_preflight() {
  local expected_ref linked_ref status chunk4_status chunk4_target chunk4_summary expected_hash before_hash
  expected_ref="$(state_value '.project_ref')"
  linked_ref="$(cat "$ROOT/supabase/.temp/project-ref" 2>/dev/null || true)"
  chunk4_status="$(jq -r '.status' "$CHUNK4_RESULT")"
  chunk4_target="$(jq -r '.target' "$CHUNK4_RESULT")"
  chunk4_summary="$(jq -c '.summary' "$CHUNK4_RESULT")"

  [[ "$(state_value '.chunks["4"].status')" == "ACCEPTED" ]] && mark chunk4_accepted PASS "ACCEPTED" || mark chunk4_accepted FAIL "Chunk 4 is not accepted"
  [[ "$chunk4_status" == "PASS" && "$chunk4_summary" == '{"pass":18,"fail_or_not_run":0}' ]] \
    && mark chunk4_evidence PASS "$chunk4_summary" \
    || mark chunk4_evidence FAIL "${chunk4_status:-<none>} $chunk4_summary"
  [[ "$chunk4_target" == "$expected_ref" ]] && mark chunk4_target PASS "$expected_ref" || mark chunk4_target FAIL "expected $expected_ref, evidence $chunk4_target"
  [[ "$linked_ref" == "$expected_ref" ]] && mark project_ref PASS "$linked_ref" || mark project_ref FAIL "expected $expected_ref, linked ${linked_ref:-<none>}"

  status="$(supabase projects list --output-format json 2>/dev/null | jq -r --arg ref "$expected_ref" '.projects[] | select(.ref==$ref) | .status')"
  [[ "$status" == "ACTIVE_HEALTHY" ]] && mark project_status PASS "$status" || mark project_status FAIL "expected ACTIVE_HEALTHY, got ${status:-<none>}"

  expected_hash="$(sed -n 's/^normalized: //p' "$REFERENCE_CHECKSUM")"
  before_hash="$(local_source_hash || true)"
  [[ "$before_hash" == "$expected_hash" ]] && mark local_source_before PASS "$before_hash" || mark local_source_before FAIL "expected $expected_hash, got ${before_hash:-<none>}"
}

start_servers() {
  local anon_key service_key cloud_url
  local keys_json
  keys_json="$(supabase projects api-keys --project-ref "$(state_value '.project_ref')" --output json 2>/dev/null)"
  anon_key="$(jq -r '[.[] | select(.name=="anon" or .type=="publishable")][0].api_key // empty' <<<"$keys_json")"
  service_key="$(jq -r '[.[] | select(.name=="service_role" or .type=="secret")][0].api_key // empty' <<<"$keys_json")"
  cloud_url="https://$(state_value '.project_ref').supabase.co"

  if [[ -z "$anon_key" || -z "$service_key" ]]; then
    mark cloud_keys FAIL "required cloud keys unavailable"
    return 1
  fi
  mark cloud_keys PASS "publishable and service keys loaded"

  if ss -ltn 2>/dev/null | awk '{print $4}' | grep -Eq ':(3000|3001)$'; then
    mark pilot_ports FAIL "port 3000 or 3001 already in use"
    return 1
  fi
  mark pilot_ports PASS "3000 and 3001 free"

  record "start Engine on 3001 with cloud Supabase environment"
  setsid env \
    NEXT_TELEMETRY_DISABLED=1 \
    SUPABASE_URL="$cloud_url" \
    SUPABASE_SERVICE_ROLE_KEY="$service_key" \
    pnpm --dir "$ROOT/engine" dev > "$STAGE_DIR/engine.log" 2>&1 &
  ENGINE_PID=$!

  record "start Website on 3000 with cloud Supabase and disabled buying"
  setsid env \
    NEXT_TELEMETRY_DISABLED=1 \
    WEBSITE_SUPABASE_URL="$cloud_url" \
    WEBSITE_SUPABASE_ANON_KEY="$anon_key" \
    NEXT_PUBLIC_SUPABASE_URL="$cloud_url" \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="$anon_key" \
    WEBSITE_ENGINE_URL='http://127.0.0.1:3001' \
    WEBSITE_BUY_ENABLED='false' \
    pnpm --dir "$ROOT/website" dev > "$STAGE_DIR/website.log" 2>&1 &
  WEBSITE_PID=$!

  if wait_for_http 'http://127.0.0.1:3001/' "$ENGINE_PID"; then
    mark engine_start PASS "http://127.0.0.1:3001"
  else
    mark engine_start FAIL "engine did not become ready"
  fi
  if wait_for_http 'http://127.0.0.1:3000/' "$WEBSITE_PID"; then
    mark website_start PASS "http://127.0.0.1:3000"
  else
    mark website_start FAIL "website did not become ready"
  fi

  [[ "$(awk -F'\t' '$1=="engine_start" && $2=="PASS" {n++} END {print n+0}' "$CHECKS")" == "1" ]] \
    && [[ "$(awk -F'\t' '$1=="website_start" && $2=="PASS" {n++} END {print n+0}' "$CHECKS")" == "1" ]]
}

check_pages() {
  local anon_key cloud_url published private parties_status parties_body
  cloud_url="https://$(state_value '.project_ref').supabase.co"
  anon_key="$(supabase projects api-keys --project-ref "$(state_value '.project_ref')" --output json 2>/dev/null | jq -r '[.[] | select(.name=="anon" or .type=="publishable")][0].api_key // empty')"

  fetch_page website_home 'http://127.0.0.1:3000/'
  fetch_page website_marketplace 'http://127.0.0.1:3000/marketplace'
  fetch_page website_mulan 'http://127.0.0.1:3000/marketplace/mulan-the-brave'
  fetch_page engine_dsl "http://127.0.0.1:3001/dsl/$MULAN_DSL_ID"
  fetch_page engine_legal "http://127.0.0.1:3001/dsl/$MULAN_DSL_ID/legal"
  fetch_pdf "http://127.0.0.1:3001/api/dsl/$MULAN_DSL_ID/legal-preview"

  if [[ -f "$STAGE_DIR/website_marketplace.html" ]] \
    && grep -q 'Mulan The Brave' "$STAGE_DIR/website_marketplace.html" \
    && ! grep -Eq 'I Stole A Manolo|Lady Ketchikan|First Gear|Prudentia|Hottathanafantasy' "$STAGE_DIR/website_marketplace.html"; then
    mark marketplace_mulan_only PASS 'Mulan only'
  else
    mark marketplace_mulan_only FAIL 'Mulan missing or another horse visible'
  fi

  [[ -f "$STAGE_DIR/website_mulan.html" ]] && grep -q 'Mulan The Brave' "$STAGE_DIR/website_mulan.html" \
    && mark website_mulan_content PASS 'Mulan rendered' \
    || mark website_mulan_content FAIL 'Mulan content missing'
  [[ -f "$STAGE_DIR/engine_dsl.html" ]] && grep -q 'Mulan The Brave' "$STAGE_DIR/engine_dsl.html" \
    && mark engine_dsl_content PASS 'Mulan rendered' \
    || mark engine_dsl_content FAIL 'Mulan content missing'
  [[ -f "$STAGE_DIR/engine_legal.html" ]] && grep -q 'DRAFT' "$STAGE_DIR/engine_legal.html" \
    && mark engine_legal_content PASS 'draft warning rendered' \
    || mark engine_legal_content FAIL 'draft warning missing'

  if [[ -f "$STAGE_DIR/website_mulan.html" ]] && ! grep -q 'Buy Now' "$STAGE_DIR/website_mulan.html"; then
    mark buy_disabled PASS 'no Buy Now control'
  else
    mark buy_disabled FAIL 'Buy Now control rendered'
  fi

  published="$(curl -sS --max-time 60 -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$cloud_url/rest/v1/dsls?select=id&published=eq.true" | jq 'length' 2>/dev/null || true)"
  private="$(curl -sS --max-time 60 -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$cloud_url/rest/v1/dsls?select=id&published=eq.false" | jq 'length' 2>/dev/null || true)"
  parties_status="$(curl -sS --max-time 60 -o "$STAGE_DIR/anon_parties.json" -w '%{http_code}' -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$cloud_url/rest/v1/parties?select=id" || true)"
  parties_body="$(cat "$STAGE_DIR/anon_parties.json" 2>/dev/null || true)"

  [[ "$published" == "1" ]] && mark anon_published PASS "1" || mark anon_published FAIL "got ${published:-<none>}"
  [[ "$private" == "0" ]] && mark anon_private PASS "0" || mark anon_private FAIL "got ${private:-<none>}"
  if [[ "$parties_status" == "401" || "$parties_status" == "403" ]] || jq -e 'type=="array" and length==0' >/dev/null 2>&1 <<<"$parties_body"; then
    mark anon_operator_private PASS "$parties_status"
  else
    mark anon_operator_private FAIL "status $parties_status body $parties_body"
  fi
}

browser_smoke() {
  local log="$STAGE_DIR/browser_walk.log"
  : > "$log"
  record "agent-browser walk: home, marketplace, Mulan, legal preview"
  if ! AGENT_BROWSER_CONTENT_BOUNDARIES=1 browser_cli --session chunk5 open 'http://127.0.0.1:3000/' >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 wait --load networkidle >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 screenshot "$STAGE_DIR/website_home.png" >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 open 'http://127.0.0.1:3000/marketplace' >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 wait --load networkidle >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 screenshot "$STAGE_DIR/website_marketplace.png" >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 open 'http://127.0.0.1:3000/marketplace/mulan-the-brave' >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 wait --load networkidle >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 screenshot "$STAGE_DIR/website_mulan.png" >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 open "http://127.0.0.1:3001/dsl/$MULAN_DSL_ID/legal" >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 wait --load networkidle >>"$log" 2>&1 \
    || ! browser_cli --session chunk5 screenshot "$STAGE_DIR/engine_legal.png" >>"$log" 2>&1; then
    mark browser_walk FAIL "agent-browser walk failed"
    return
  fi
  mark browser_walk PASS "4 pages and screenshots"
}

run_verify() {
  record "pnpm verify"
  if (cd "$ROOT" && NEXT_TELEMETRY_DISABLED=1 pnpm verify > "$STAGE_DIR/verify.log" 2>&1); then
    mark pnpm_verify PASS "exit 0"
  else
    mark pnpm_verify FAIL "pnpm verify failed"
  fi
}

finalize() {
  local fail_count pass_count blocked_count overall expected_hash after_hash
  if [[ -n "$ENGINE_PID" || -n "$WEBSITE_PID" ]]; then
    stop_group "$ENGINE_PID"
    stop_group "$WEBSITE_PID"
    ENGINE_PID=""
    WEBSITE_PID=""
  fi
  browser_cli --session chunk5 close >/dev/null 2>&1 || true

  expected_hash="$(sed -n 's/^normalized: //p' "$REFERENCE_CHECKSUM")"
  after_hash="$(local_source_hash || true)"
  [[ "$after_hash" == "$expected_hash" ]] && mark local_source_after PASS "$after_hash" || mark local_source_after FAIL "expected $expected_hash, got ${after_hash:-<none>}"

  fail_count="$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")"
  pass_count="$(awk -F'\t' '$2=="PASS" {n++} END {print n+0}' "$CHECKS")"
  blocked_count="$(awk -F'\t' '$2=="BLOCKED" {n++} END {print n+0}' "$CHECKS")"
  if [[ "$blocked_count" -ne 0 ]]; then overall="BLOCKED"; elif [[ "$fail_count" -ne 0 ]]; then overall="FAIL"; else overall="PASS"; fi
  record "checks_pass=$pass_count"
  record "checks_fail_or_not_run=$fail_count"
  record "final_status=$overall"

  jq -Rn --arg chunk "5" --arg target "$(state_value '.project_ref')" --arg overall "$overall" \
    '[inputs | split("\t") | {key:.[0], value:{status:.[1], detail:.[2]}}] | from_entries | {chunk:($chunk|tonumber), status:$overall, target:$target, checks:., summary:{pass:($pass|tonumber), fail_or_not_run:($fail|tonumber)}, blockers:[]}' \
    --arg pass "$pass_count" --arg fail "$fail_count" < "$CHECKS" > "$STAGE_DIR/result.json"

  {
    echo '# Chunk 5 cloud-backed application pilot'
    echo
    echo "Status: **$overall**"
    echo
    echo "- Project ref: \`$(state_value '.project_ref')\`"
    echo '- Engine: `http://127.0.0.1:3001`'
    echo '- Website: `http://127.0.0.1:3000`'
    echo "- Checks passed: $pass_count"
    echo "- Checks failed or not run: $fail_count"
    echo
    echo '## Check summary'
    echo
    echo '```text'
    cat "$CHECKS"
    echo '```'
    echo
    echo 'Cloud credentials are intentionally omitted.'
  } > "$STAGE_DIR/report.md"

  mkdir -p "$OUT_DIR"
  find "$OUT_DIR" -mindepth 1 -maxdepth 1 -type f -delete
  cp "$STAGE_DIR/report.md" "$OUT_DIR/report.md"
  cp "$STAGE_DIR/commands.log" "$OUT_DIR/commands.log"
  cp "$STAGE_DIR/result.json" "$OUT_DIR/result.json"
  cp "$STAGE_DIR/checks.tsv" "$OUT_DIR/checks.tsv"
  for artifact in engine.log website.log verify.log browser_walk.log website_home.png website_marketplace.png website_mulan.png engine_legal.png investor_pack.pdf investor_pack.headers anon_parties.json; do
    [[ -f "$STAGE_DIR/$artifact" ]] && cp "$STAGE_DIR/$artifact" "$OUT_DIR/$artifact"
  done
  find "$OUT_DIR" -maxdepth 1 -type f ! -name artifacts.sha256 -print0 | sort -z | xargs -0 sha256sum > "$OUT_DIR/artifacts.sha256"

  echo "$overall"
  [[ "$overall" == "PASS" ]]
}

check_preflight
if [[ "$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")" -ne 0 ]]; then
  mark pilot BLOCKED "preflight rejected Chunk 5"
  finalize
  exit $?
fi

if start_servers; then
  check_pages
  browser_smoke
else
  mark smoke NOT\ RUN "servers unavailable"
fi

if [[ -n "$ENGINE_PID" || -n "$WEBSITE_PID" ]]; then
  stop_group "$ENGINE_PID"
  stop_group "$WEBSITE_PID"
  ENGINE_PID=""
  WEBSITE_PID=""
fi
browser_cli --session chunk5 close >/dev/null 2>&1 || true
run_verify
finalize
