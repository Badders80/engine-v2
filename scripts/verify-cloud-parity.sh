#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="${V2_PARITY_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
OUT_DIR="${V2_PARITY_EVIDENCE_DIR:-$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-3}"
if [[ "${V2_PARITY_TEST_OUTPUT:-0}" == "1" ]]; then
  case "$OUT_DIR" in /tmp/cloud-parity-*) ;; *) echo "refusing test output outside /tmp" >&2; exit 2 ;; esac
else
  case "$OUT_DIR" in "$ROOT"/audits/cloud-supabase-pilot-2026-11-24/chunk-*) ;; *) echo "refusing evidence output outside chunk evidence root: $OUT_DIR" >&2; exit 2 ;; esac
fi
mkdir -p "$OUT_DIR"
find "$OUT_DIR" -mindepth 1 -maxdepth 1 -type f -delete
MANIFEST="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-2/parity_manifest.json"
R2_MANIFEST="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-2/r2_manifest.json"
REFERENCE_CHECKSUM="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-0/local_reference_checksum.txt"
R2_PUBLIC_URL="${V2_R2_PUBLIC_URL:-https://pub-9c312b6c990143c9be2d837682f667c7.r2.dev}"
EXPECTED_REF="${V2_PILOT_REF:-rkcptsghxovoeaycabah}"
LOCAL_PROJECT_ID="$(awk -F'"' '/^project_id = / { print $2; exit }' "$ROOT/supabase/config.toml")"
LOCAL_DB_PORT="$(awk '/^\[db\]/{inside=1;next} /^\[/{inside=0} inside && /^port = /{print $3;exit}' "$ROOT/supabase/config.toml")"
LOCAL_DB_URL="${VERIFY_DB_URL:-postgresql://postgres:postgres@127.0.0.1:${LOCAL_DB_PORT}/postgres}"

STAGE_DIR="$(mktemp -d /tmp/cloud-parity-evidence.XXXXXX)"
STACK_DIR=""
CHECKS="$STAGE_DIR/checks.tsv"
COMMANDS="$STAGE_DIR/commands.log"
: > "$CHECKS"
: > "$COMMANDS"

cleanup() {
  local code=$?
  if [[ -n "$STACK_DIR" && -d "$STACK_DIR" ]]; then
    supabase stop --workdir "$STACK_DIR" --no-backup >/dev/null 2>&1 || true
    case "$STACK_DIR" in
      /tmp/cloud-parity-rls.*) rm -rf -- "$STACK_DIR" ;;
    esac
  fi
  case "$STAGE_DIR" in
    /tmp/cloud-parity-evidence.*) rm -rf -- "$STAGE_DIR" ;;
  esac
  exit "$code"
}
trap cleanup EXIT

record() {
  printf '%s\n' "$*" >> "$COMMANDS"
}

mark() {
  local name=$1 status=$2 detail=$3
  printf '%s\t%s\t%s\n' "$name" "$status" "$detail" >> "$CHECKS"
}

sql_value() {
  local db_url=$1 sql=$2
  psql "$db_url" -v ON_ERROR_STOP=1 -Atqc "$sql"
}

check_local_parity() {
  local db_url=$1 prefix=$2
  local version actual expected

  version="$(sql_value "$db_url" "select max(version) from supabase_migrations.schema_migrations")"
  if [[ "$version" == "00033" ]]; then
    mark "${prefix}_schema_version" PASS "00033"
  else
    mark "${prefix}_schema_version" FAIL "expected 00033, got ${version:-<none>}"
  fi

  for table in horses parties party_roles dsls; do
    expected="$(jq -r ".${table}.count" "$MANIFEST")"
    actual="$(sql_value "$db_url" "select count(*) from public.${table}")"
    if [[ "$actual" == "$expected" ]]; then
      mark "${prefix}_count_${table}" PASS "$actual"
    else
      mark "${prefix}_count_${table}" FAIL "expected $expected, got $actual"
    fi
  done

  for check in sales checkout_sessions; do
    actual="$(sql_value "$db_url" "select count(*) from public.${check}")"
    if [[ "$actual" == "0" ]]; then
      mark "${prefix}_zero_${check}" PASS "0"
    else
      mark "${prefix}_zero_${check}" FAIL "expected 0, got $actual"
    fi
  done

  while IFS=$'\t' read -r horse_id horse_json; do
    local name expected_hash actual_content actual_hash expected_order actual_order expected_ped actual_ped
    name="$(jq -r '.name' <<<"$horse_json")"
    expected_hash="$(jq -r '.content_hash' <<<"$horse_json")"
    actual_content="$(sql_value "$db_url" "select coalesce(about_horse,'') || '|' || coalesce(racing_outlook_and_pedigree,'') || '|' || coalesce(race_expectation,'') from public.horses where id = '$horse_id'")"
    actual_hash="$(printf '%s' "$actual_content" | tr -d '\r' | sha256sum | awk '{print $1}')"
    if [[ "$actual_hash" == "$expected_hash" ]]; then
      mark "${prefix}_hash_$horse_id" PASS "$name"
    else
      mark "${prefix}_hash_$horse_id" FAIL "$name expected $expected_hash got $actual_hash"
    fi

    expected_order="$(jq -c '.image_order' <<<"$horse_json")"
    actual_order="$(sql_value "$db_url" "select array_to_json(image_order)::text from public.horses where id = '$horse_id'")"
    if [[ "$actual_order" == "$expected_order" ]]; then
      mark "${prefix}_order_$horse_id" PASS "$name"
    else
      mark "${prefix}_order_$horse_id" FAIL "$name expected $expected_order got $actual_order"
    fi

    expected_ped="$(jq -r '.pedigree_count' <<<"$horse_json")"
    actual_ped="$(sql_value "$db_url" "select jsonb_array_length(pedigree->'nodes') from public.horses where id = '$horse_id'")"
    if [[ "$actual_ped" == "$expected_ped" ]]; then
      mark "${prefix}_pedigree_$horse_id" PASS "$name"
    else
      mark "${prefix}_pedigree_$horse_id" FAIL "$name expected $expected_ped got $actual_ped"
    fi
  done < <(jq -r '.horses.records | to_entries[] | [.key, (.value|tojson)] | @tsv' "$MANIFEST")

  local dsl_id json expected actual
  dsl_id="$(jq -r '.dsls.records | keys[0]' "$MANIFEST")"
  json="$(jq -c ".dsls.records[\"$dsl_id\"]" "$MANIFEST")"
  expected="$(jq -r '[.wholesale,.retail,.listed_stake,.min_stake,.step,.investor_split,.end_date] | join("|")' <<<"$json")"
  actual="$(sql_value "$db_url" "select wholesale_monthly_per_percent || '|' || retail_monthly_per_percent || '|' || listed_stake || '|' || min_stake || '|' || step || '|' || investor_split || '|' || end_date from public.dsls where id = '$dsl_id' and published = true")"
  if [[ "$actual" == "$expected" ]]; then
    mark "${prefix}_mulan_dsl" PASS "$expected"
  else
    mark "${prefix}_mulan_dsl" FAIL "expected $expected got $actual"
  fi
}

check_r2() {
  local errors=0 key status
  while IFS= read -r key; do
    status="$(curl -L -sS -o /dev/null -w '%{http_code}' "$R2_PUBLIC_URL/$key")"
    if [[ "$status" == "200" ]]; then
      mark "r2_$key" PASS "200"
    else
      mark "r2_$key" FAIL "status $status"
      errors=$((errors + 1))
    fi
  done < <(jq -r 'to_entries[].value[]' "$R2_MANIFEST")
  if [[ "$errors" -eq 0 ]]; then
    mark r2_overall PASS "all $(jq '[to_entries[].value[]]|length' "$R2_MANIFEST") objects"
  else
    mark r2_overall FAIL "$errors inaccessible"
  fi
}

check_local_source_unchanged() {
  local expected actual dump
  expected="$(sed -n 's/^normalized: //p' "$REFERENCE_CHECKSUM")"
  if [[ -z "$expected" ]]; then
    mark local_source_unchanged FAIL "normalized reference missing"
    return
  fi
  dump="/tmp/cloud-parity-local-after-$$.sql"
  if ! docker exec "supabase_db_${LOCAL_PROJECT_ID}" pg_dump -U postgres postgres > "$dump"; then
    mark local_source_unchanged FAIL "local pg_dump unavailable"
    return
  fi
  actual="$(sed '/^\\restrict /d; /^\\unrestrict /d' "$dump" | sha256sum | awk '{print $1}')"
  rm -f "$dump"
  if [[ "$actual" == "$expected" ]]; then
    mark local_source_unchanged PASS "$actual"
  else
    mark local_source_unchanged FAIL "expected $expected got $actual"
  fi
}

check_cloud_pre_migration() {
  local linked_ref linked_name migration_json remote
  linked_ref="$(cat "$ROOT/supabase/.temp/project-ref" 2>/dev/null || true)"
  linked_name="$(jq -r '.name // ""' "$ROOT/supabase/.temp/linked-project.json" 2>/dev/null || true)"
  if [[ "$linked_ref" != "$EXPECTED_REF" ]]; then
    mark cloud_pre_migration FAIL "linked ref mismatch: ${linked_ref:-<none>}"
    return
  fi
  if [[ "${linked_name,,}" == *prod* ]]; then
    mark cloud_pre_migration FAIL "production-like target name: $linked_name"
    return
  fi
  record "supabase migration list --linked"
  if ! migration_json="$(supabase migration list --linked 2>&1 | grep '^{' | head -1)"; then
    mark cloud_pre_migration FAIL "migration list unavailable"
    return
  fi
  remote="$(jq -r '.migrations[] | select(.local=="00033") | .remote' <<<"$migration_json")"
  if [[ -z "$remote" ]]; then
    mark cloud_pre_migration PASS "expected: 00033 not yet applied"
  else
    mark cloud_pre_migration FAIL "00033 unexpectedly already applied"
  fi
}

start_disposable_stack() {
  STACK_DIR="$(mktemp -d /tmp/cloud-parity-rls.XXXXXX)"
  mkdir -p "$STACK_DIR/supabase"
  cp "$ROOT/supabase/config.toml" "$STACK_DIR/supabase/config.toml"
  cp -a "$ROOT/supabase/migrations" "$STACK_DIR/supabase/migrations"
  cp "$ROOT/supabase/seed.sql" "$STACK_DIR/supabase/seed.sql"
  sed -i 's/^project_id = "website"/project_id = "parityrls"/; s/54420/54720/g; s/54421/54721/g; s/54422/54722/g; s/54423/54723/g; s/54424/54724/g; s/54427/54727/g; s/54429/54729/g' "$STACK_DIR/supabase/config.toml"
  record "supabase start --workdir <disposable-stack> --yes"
  if ! supabase start --workdir "$STACK_DIR" --yes >/dev/null 2>&1; then
    mark disposable_stack_start FAIL "supabase start failed"
    return 1
  fi
  local status
  status="$(supabase status --workdir "$STACK_DIR" -o json 2>/dev/null)"
  TEMP_DB_URL="$(jq -r '.DB_URL' <<<"$status")"
  TEMP_API_URL="$(jq -r '.API_URL' <<<"$status")"
  TEMP_ANON_KEY="$(jq -r '.ANON_KEY' <<<"$status")"
  TEMP_SERVICE_KEY="$(jq -r '.SERVICE_ROLE_KEY' <<<"$status")"
  if [[ -z "$TEMP_DB_URL" || -z "$TEMP_API_URL" || -z "$TEMP_ANON_KEY" || -z "$TEMP_SERVICE_KEY" ]]; then
    mark disposable_stack_start FAIL "status missing DB/API/keys"
    return 1
  fi
  mark disposable_stack_start PASS "isolated full Supabase stack"
}

check_disposable_rls() {
  local fixture_id='00000000-0000-4000-8000-000000000001'
  local mulan_id anon_published anon_private service_private before after anon_status service_status
  mulan_id="$(jq -r '.horses.records | keys[0]' "$MANIFEST")"
  sql_value "$TEMP_DB_URL" "insert into public.dsls (id,horse_id,status,published) values ('$fixture_id','$mulan_id','coming_soon',false) on conflict (id) do update set published=false" >/dev/null
  mark disposable_unpublished_fixture PASS "$fixture_id"

  anon_published="$(curl -sS -H "apikey: $TEMP_ANON_KEY" -H "Authorization: Bearer $TEMP_ANON_KEY" "$TEMP_API_URL/rest/v1/dsls?published=eq.true" | jq 'length')"
  [[ "$anon_published" == "1" ]] && mark anon_published PASS "1" || mark anon_published FAIL "expected 1 got $anon_published"
  anon_private="$(curl -sS -H "apikey: $TEMP_ANON_KEY" -H "Authorization: Bearer $TEMP_ANON_KEY" "$TEMP_API_URL/rest/v1/dsls?published=eq.false" | jq 'length')"
  [[ "$anon_private" == "0" ]] && mark anon_private PASS "0" || mark anon_private FAIL "expected 0 got $anon_private"
  service_private="$(curl -sS -H "apikey: $TEMP_SERVICE_KEY" -H "Authorization: Bearer $TEMP_SERVICE_KEY" "$TEMP_API_URL/rest/v1/dsls?published=eq.false" | jq 'length')"
  [[ "$service_private" == "1" ]] && mark service_private PASS "1" || mark service_private FAIL "expected 1 got $service_private"

  before="$(sql_value "$TEMP_DB_URL" 'select count(*) from public.horses')"
  anon_status="$(curl -sS -o /dev/null -w '%{http_code}' -X POST -H "apikey: $TEMP_ANON_KEY" -H "Authorization: Bearer $TEMP_ANON_KEY" -H 'Content-Type: application/json' --data '{}' "$TEMP_API_URL/rest/v1/horses")"
  if [[ "$anon_status" == "401" || "$anon_status" == "403" ]]; then
    mark anon_write_denied PASS "$anon_status"
  else
    mark anon_write_denied FAIL "expected 401/403 got $anon_status"
  fi
  service_status="$(curl -sS -o /dev/null -w '%{http_code}' -X POST -H "apikey: $TEMP_SERVICE_KEY" -H "Authorization: Bearer $TEMP_SERVICE_KEY" -H 'Content-Type: application/json' --data '{}' "$TEMP_API_URL/rest/v1/horses")"
  if [[ "$service_status" != "401" && "$service_status" != "403" && "$service_status" =~ ^4 ]]; then
    mark service_write_reaches_constraints PASS "$service_status"
  else
    mark service_write_reaches_constraints FAIL "expected authorized 4xx got $service_status"
  fi
  after="$(sql_value "$TEMP_DB_URL" 'select count(*) from public.horses')"
  [[ "$before" == "$after" ]] && mark write_boundary_no_mutation PASS "$before" || mark write_boundary_no_mutation FAIL "$before -> $after"
}

record "local parity check against protected local database"
check_local_parity "$LOCAL_DB_URL" local
record "R2 public object check"
check_r2
record "protected local source normalized checksum check"
check_local_source_unchanged
record "disposable full Supabase RLS/service-role check"
if start_disposable_stack; then
  check_local_parity "$TEMP_DB_URL" disposable
  check_disposable_rls
else
  mark rls_behavior NOT\ RUN "disposable stack unavailable"
  mark service_role NOT\ RUN "disposable stack unavailable"
fi
record "cloud pre-migration linked project check"
check_cloud_pre_migration

fail_count="$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")"
pass_count="$(awk -F'\t' '$2=="PASS" {n++} END {print n+0}' "$CHECKS")"
overall="PASS"
if [[ "$fail_count" -ne 0 ]]; then overall="FAIL"; fi
record "checks_pass=$pass_count"
record "checks_fail_or_not_run=$fail_count"
record "final_status=$overall"

jq -Rn --arg chunk "3" --arg target "$EXPECTED_REF" --arg overall "$overall" \
  '[inputs | split("\t") | {key:.[0], value:{status:.[1], detail:.[2]}}] | from_entries | {chunk:($chunk|tonumber), status:$overall, target:$target, checks:., summary:{pass:($pass|tonumber), fail_or_not_run:($fail|tonumber)}, blockers:[]}' \
  --arg pass "$pass_count" --arg fail "$fail_count" < "$CHECKS" > "$STAGE_DIR/result.json"

{
  echo "# Chunk 3 cloud parity gate"
  echo
  echo "Status: **$overall**"
  echo
  echo "- Protected local target: \`$LOCAL_DB_URL\`"
  echo "- Disposable full Supabase stack: isolated on ports 54721-54727"
  echo "- Cloud linked target: \`$EXPECTED_REF\` (pre-migration rejection expected)"
  echo "- Checks passed: $pass_count"
  echo "- Checks failed or not run: $fail_count"
  echo
  echo "## Check summary"
  echo
  echo '```text'
  cat "$CHECKS"
  echo '```'
  echo
  echo "Keys and connection credentials are intentionally omitted."
} > "$STAGE_DIR/report.md"

cp "$STAGE_DIR/report.md" "$OUT_DIR/report.md"
cp "$STAGE_DIR/commands.log" "$OUT_DIR/commands.log"
cp "$STAGE_DIR/result.json" "$OUT_DIR/result.json"
awk -F'\t' '$1 ~ /^local_/ {print $1 "	" $2 "	" $3}' "$CHECKS" > "$OUT_DIR/local_parity.log"
awk -F'\t' '$1 ~ /^r2_/ {print $1 "	" $2 "	" $3}' "$CHECKS" > "$OUT_DIR/r2.log"
awk -F'\t' '$1 ~ /^(cloud_|disposable_|anon_|service_|write_|local_source)/ {print $1 "	" $2 "	" $3}' "$CHECKS" > "$OUT_DIR/cloud_check.log"
find "$OUT_DIR" -maxdepth 1 -type f ! -name artifacts.sha256 -print0 | sort -z | xargs -0 sha256sum > "$OUT_DIR/artifacts.sha256"

echo "$overall"
if [[ "$overall" != "PASS" ]]; then exit 1; fi
