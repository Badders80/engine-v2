#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="${V2_PARITY_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
OUT_DIR="${V2_CHUNK4_EVIDENCE_DIR:-$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-4}"
STATE="$ROOT/audits/cloud-supabase-pilot-2026-11-24/PILOT_STATE.json"
PLAN="$ROOT/docs/plans/CLOUD-SUPABASE-PILOT-DOD-2026-11-24.md"
GATE_SCRIPT="$ROOT/scripts/verify-cloud-parity.sh"
MANIFEST="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-2/parity_manifest.json"
REFERENCE_CHECKSUM="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-0/local_reference_checksum.txt"

if [[ "${V2_PARITY_TEST_OUTPUT:-0}" == "1" ]]; then
  case "$OUT_DIR" in /tmp/cloud-chunk4-*) ;; *) echo "refusing test output outside /tmp" >&2; exit 2 ;; esac
else
  case "$OUT_DIR" in "$ROOT"/audits/cloud-supabase-pilot-2026-11-24/chunk-4) ;; *) echo "refusing evidence output: $OUT_DIR" >&2; exit 2 ;; esac
fi
mkdir -p "$OUT_DIR"
find "$OUT_DIR" -mindepth 1 -maxdepth 1 -type f -delete

STAGE_DIR="$(mktemp -d /tmp/cloud-chunk4-evidence.XXXXXX)"
CHECKS="$STAGE_DIR/checks.tsv"
COMMANDS="$STAGE_DIR/commands.log"
: > "$CHECKS"
: > "$COMMANDS"

cleanup() {
  local code=$?
  case "$STAGE_DIR" in /tmp/cloud-chunk4-evidence.*) rm -rf -- "$STAGE_DIR" ;; esac
  exit "$code"
}
trap cleanup EXIT

record() { printf '%s\n' "$*" >> "$COMMANDS"; }
mark() { printf '%s\t%s\t%s\n' "$1" "$2" "$3" >> "$CHECKS"; }
state_value() { jq -r "$1" "$STATE"; }
plan_hash() { sha256sum "$PLAN" | awk '{print $1}'; }
gate_hash() { sha256sum "$GATE_SCRIPT" | awk '{print $1}'; }

cloud_query() {
  local sql=$1
  local res
  res=$(supabase db query --linked "$sql" 2>&1)
  if [[ "$res" == *"does not exist"* ]]; then
    echo "[]"
  else
    echo "$res" | sed -n '/^{/,$p' | jq -r '.rows'
  fi
}

cloud_count_table() {
  local table=$1
  local exists count
  exists="$(cloud_query "select to_regclass('public.${table}') is not null as exists")"
  if [[ "$(jq -r '.[0].exists // false' <<<"$exists")" != "true" ]]; then
    echo "0"
    return
  fi
  count="$(cloud_query "select count(*)::int as count from public.${table}")"
  jq -r '.[0].count // 0' <<<"$count"
}

check_preflight() {
  local expected_ref linked_ref linked_name plan_expected plan_actual gate_expected gate_actual status migrations remote_list count_rows
  expected_ref="$(state_value '.project_ref')"
  linked_ref="$(cat "$ROOT/supabase/.temp/project-ref" 2>/dev/null || true)"
  linked_name="$(jq -r '.name // ""' "$ROOT/supabase/.temp/linked-project.json" 2>/dev/null || true)"
  plan_expected="$(state_value '.plan_sha256')"
  plan_actual="$(plan_hash)"
  gate_expected="$(state_value '.gate_script_sha256')"
  gate_actual="$(gate_hash)"

  [[ "$(state_value '.chunks["3"].status')" == "ACCEPTED" ]] && mark chunk3_accepted PASS "ACCEPTED" || mark chunk3_accepted FAIL "Chunk 3 is not accepted"
  [[ "$plan_actual" == "$plan_expected" ]] && mark plan_hash PASS "$plan_actual" || mark plan_hash FAIL "state $plan_expected, disk $plan_actual"
  [[ "$gate_actual" == "$gate_expected" ]] && mark gate_script_hash PASS "$gate_actual" || mark gate_script_hash FAIL "state $gate_expected, disk $gate_actual"
  [[ "$linked_ref" == "$expected_ref" ]] && mark project_ref PASS "$linked_ref" || mark project_ref FAIL "expected $expected_ref, linked ${linked_ref:-<none>}"
  [[ "${linked_name,,}" != *prod* ]] && mark production_guard PASS "$linked_name" || mark production_guard FAIL "production-like project name $linked_name"

  status="$(supabase projects list --output-format json 2>/dev/null | jq -r --arg ref "$expected_ref" '.projects[] | select(.ref==$ref) | .status')"
  [[ "$status" == "ACTIVE_HEALTHY" ]] && mark project_status PASS "$status" || mark project_status FAIL "expected ACTIVE_HEALTHY, got ${status:-<none>}"

  local local_hash expected_hash actual_hash
  expected_hash="$(sed -n 's/^normalized: //p' "$REFERENCE_CHECKSUM")"
  actual_hash="$(docker exec "supabase_db_$(awk -F'"' '/^project_id = / {print $2;exit}' "$ROOT/supabase/config.toml")" pg_dump -U postgres postgres 2>/dev/null | sed '/^\\restrict /d; /^\\unrestrict /d' | sha256sum | awk '{print $1}')"
  [[ "$actual_hash" == "$expected_hash" ]] && mark local_source_unchanged PASS "$actual_hash" || mark local_source_unchanged FAIL "expected $expected_hash, got ${actual_hash:-<none>}"

  record "supabase migration list --linked"
  remote_list="$(supabase migration list --linked 2>/dev/null | grep '^{' | head -1 | jq -r '[.migrations[] | select(.remote != "") | .remote] | sort | .[]')"
  local contiguous=true prev=0 value num expected_next
  while IFS= read -r value; do
    [[ -z "$value" ]] && continue
    num=$((10#$value))
    expected_next=$((prev + 1))
    if [[ "$num" -ne "$expected_next" ]]; then contiguous=false; break; fi
    prev="$num"
  done <<<"$remote_list"
  if [[ "$contiguous" == true ]]; then
    mark migration_history_contiguous PASS "${prev:-0} applied"
  else
    mark migration_history_contiguous FAIL "gap before $value"
  fi

  # Check for remote-only migrations
  local remote_only
  remote_only=$(supabase migration list --linked 2>/dev/null | grep '^{' | head -1 | jq -r '.migrations[] | select(.local=="" and .remote!="")')
  if [[ -z "$remote_only" ]]; then
    mark migration_history_known PASS "no remote-only migration"
  else
    mark migration_history_known FAIL "remote-only migration present"
  fi

  record "cloud business-row preflight"
  count_rows="$(
    for table in horses parties party_roles dsls sales checkout_sessions; do
      count="$(cloud_count_table "$table")"
      jq -nc --arg kind "$table" --argjson count "$count" \
        '{kind:$kind,count:$count}'
    done | jq -s '.'
  )"
  local nonzero
  nonzero="$(jq -r '[.[] | select(.count != 0)] | length' <<<"$count_rows")"
  [[ "$nonzero" == "0" ]] && mark target_business_rows_empty PASS "0" || mark target_business_rows_empty FAIL "$(jq -c '.' <<<"$count_rows")"
}

cloud_post_parity() {
  local dsl anon_key cloud_url anon_published anon_private
  local expected
  expected='{"horses":6,"parties":4,"party_roles":5,"dsls":1,"sales":0,"checkout_sessions":0}'
  local actual
  actual="$(
    for table in horses parties party_roles dsls sales checkout_sessions; do
      count="$(cloud_count_table "$table")"
      jq -nc --arg kind "$table" --argjson count "$count" \
        '{key:$kind,value:$count}'
    done | jq -cs 'from_entries'
  )"
  [[ "$actual" == "$expected" ]] && mark cloud_counts PASS "$actual" || mark cloud_counts FAIL "expected $expected, got $actual"

  dsl="$(cloud_query "select wholesale_monthly_per_percent || '|' || retail_monthly_per_percent || '|' || listed_stake || '|' || min_stake || '|' || step || '|' || investor_split || '|' || end_date as facts from public.dsls where published=true")"
  local facts
  facts="$(jq -r '.[0].facts // empty' <<<"$dsl")"
  [[ "$facts" == '60.00|65.00|5.00|0.50|0.50|75.00|2027-06-30' ]] && mark cloud_mulan_facts PASS "$facts" || mark cloud_mulan_facts FAIL "${facts:-<none>}"

  cloud_url="https://$(state_value '.project_ref').supabase.co"
  anon_key="$(supabase projects api-keys --project-ref "$(state_value '.project_ref')" --output json 2>/dev/null | jq -r '.[] | select(.name=="anon") | .api_key')"
  anon_published="$(curl -sS -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$cloud_url/rest/v1/dsls?published=eq.true" | jq 'length')"
  anon_private="$(curl -sS -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$cloud_url/rest/v1/dsls?published=eq.false" | jq 'length')"
  [[ "$anon_published" == "1" ]] && mark cloud_anon_published PASS "1" || mark cloud_anon_published FAIL "got $anon_published"
  [[ "$anon_private" == "0" ]] && mark cloud_anon_private PASS "0" || mark cloud_anon_private FAIL "got $anon_private"
}

check_preflight
fail_count="$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")"
if [[ "$fail_count" -ne 0 ]]; then
  mark cloud_replay BLOCKED "preflight rejected target; no cloud writes attempted"
else
  record "supabase db push --linked --yes"
  if supabase db push --linked --yes > "$STAGE_DIR/migration.log" 2>&1; then
    mark cloud_migrations PASS "db push completed"
  else
    mark cloud_migrations FAIL "db push failed"
  fi

  # Verify schema via direct SQL to avoid CLI bugs
  current_version=""
  current_version=$(supabase db query --linked "SELECT version FROM supabase_migrations.schema_migrations ORDER BY version DESC LIMIT 1;" | jq -r '.rows[0].version // empty')
  if [[ "$current_version" == "00033" ]]; then
    mark cloud_schema_00033 PASS "00033"
  else
    mark cloud_schema_00033 FAIL "expected 00033, got ${current_version:-<none>}"
  fi

  record "supabase db query --linked --file supabase/seed.sql (run 1)"
  if supabase db query --linked --file "$ROOT/supabase/seed.sql" > "$STAGE_DIR/seed_run_1.log" 2>&1 \
    && ! grep -q '"_tag":"Help"' "$STAGE_DIR/seed_run_1.log"; then
    mark seed_run_1 PASS "seed.sql executed"
  else
    mark seed_run_1 FAIL "seed.sql execution failed or CLI returned help"
  fi
  record "supabase db query --linked --file supabase/seed.sql (run 2)"
  if supabase db query --linked --file "$ROOT/supabase/seed.sql" > "$STAGE_DIR/seed_run_2.log" 2>&1 \
    && ! grep -q '"_tag":"Help"' "$STAGE_DIR/seed_run_2.log"; then
    mark seed_run_2 PASS "seed.sql executed idempotently"
  else
    mark seed_run_2 FAIL "seed.sql execution failed or CLI returned help"
  fi
  cloud_post_parity
fi

fail_count="$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")"
pass_count="$(awk -F'\t' '$2=="PASS" {n++} END {print n+0}' "$CHECKS")"
blocked_count="$(awk -F'\t' '$2=="BLOCKED" {n++} END {print n+0}' "$CHECKS")"
if [[ "$blocked_count" -ne 0 ]]; then overall="BLOCKED"; elif [[ "$fail_count" -ne 0 ]]; then overall="FAIL"; else overall="PASS"; fi
record "checks_pass=$pass_count"
record "checks_fail_or_not_run=$fail_count"
record "final_status=$overall"

jq -Rn --arg chunk "4" --arg target "$(state_value '.project_ref')" --arg overall "$overall" \
  '[inputs | split("\t") | {key:.[0], value:{status:.[1], detail:.[2]}}] | from_entries | {chunk:($chunk|tonumber), status:$overall, target:$target, checks:., summary:{pass:($pass|tonumber), fail_or_not_run:($fail|tonumber)}, blockers:[]}' \
  --arg pass "$pass_count" --arg fail "$fail_count" < "$CHECKS" > "$STAGE_DIR/result.json"

{
  echo "# Chunk 4 cloud replay"
  echo
  echo "Status: **$overall**"
  echo
  echo "- Project ref: \`$(state_value '.project_ref')\`"
  echo "- Checks passed: $pass_count"
  echo "- Checks failed or not run: $fail_count"
  echo
  if [[ "$overall" == "BLOCKED" ]]; then
    echo "The target was rejected during preflight. No cloud writes were attempted."
    echo "Provision or link a fresh V2 pilot project before rerunning Chunk 4."
    echo
  fi
  echo "## Check summary"
  echo
  echo '```text'
  cat "$CHECKS"
  echo '```'
  echo
  echo "Cloud credentials are intentionally omitted."
} > "$STAGE_DIR/report.md"

cp "$STAGE_DIR/report.md" "$OUT_DIR/report.md"
cp "$STAGE_DIR/commands.log" "$OUT_DIR/commands.log"
cp "$STAGE_DIR/result.json" "$OUT_DIR/result.json"
awk -F'\t' '$1 ~ /^(chunk3|plan_hash|gate_script|project_|production|local_source|migration_history|target_business)/ {print $1 "	" $2 "	" $3}' "$CHECKS" > "$OUT_DIR/preflight.log"
awk -F'\t' '$1 ~ /^cloud_|^seed_/ {print $1 "	" $2 "	" $3}' "$CHECKS" > "$OUT_DIR/cloud_replay.log"
[[ -f "$STAGE_DIR/migration.log" ]] && cp "$STAGE_DIR/migration.log" "$OUT_DIR/migration.log"
[[ -f "$STAGE_DIR/seed_run_1.log" ]] && cp "$STAGE_DIR/seed_run_1.log" "$OUT_DIR/seed_run_1.log"
[[ -f "$STAGE_DIR/seed_run_2.log" ]] && cp "$STAGE_DIR/seed_run_2.log" "$OUT_DIR/seed_run_2.log"
find "$OUT_DIR" -maxdepth 1 -type f ! -name artifacts.sha256 -print0 | sort -z | xargs -0 sha256sum > "$OUT_DIR/artifacts.sha256"

echo "$overall"
if [[ "$overall" != "PASS" ]]; then exit 1; fi
