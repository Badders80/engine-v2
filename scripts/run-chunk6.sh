#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="${V2_PARITY_ROOT:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
OUT_DIR="${V2_CHUNK6_EVIDENCE_DIR:-$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-6}"
STATE="$ROOT/audits/cloud-supabase-pilot-2026-11-24/PILOT_STATE.json"
MANIFEST="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-2/parity_manifest.json"
REFERENCE_CHECKSUM="$ROOT/audits/cloud-supabase-pilot-2026-11-24/chunk-0/local_reference_checksum-scoped.txt"
CRED_DIR='/home/evo/.supabase/pilots'
BACKUP_DIR="$CRED_DIR/backups"
ACCESS_TOKEN='/home/evo/.supabase/access-token'
LOCAL_DB_CONTAINER='supabase_db_website'
TEMP_NAME='evolution-engine-v2-durability-20261124'

STAGE_DIR="$(mktemp -d /tmp/cloud-chunk6-evidence.XXXXXX)"
CHECKS="$STAGE_DIR/checks.tsv"
COMMANDS="$STAGE_DIR/commands.log"
: > "$CHECKS"
: > "$COMMANDS"

TEMP_REF=""
TEMP_PASS=""
TEMP_PASS_FILE=""
TEMP_HOST=""
TEMP_USER=""
PILOT_REF="$(jq -r '.project_ref' "$STATE")"
PILOT_PASS_FILE="$CRED_DIR/$PILOT_REF.dbpass"
BACKUP_FILE=""

record() { printf '%s\n' "$*" >> "$COMMANDS"; }
mark() { printf '%s\t%s\t%s\n' "$1" "$2" "$3" >> "$CHECKS"; }
state_value() { jq -r "$1" "$STATE"; }

project_status() {
  local ref=$1
  supabase projects list --output-format json 2>/dev/null \
    | jq -r --arg ref "$ref" '.projects[] | select(.ref==$ref) | .status'
}

wait_project_status() {
  local ref=$1 wanted=$2 attempt status
  for attempt in $(seq 1 60); do
    status="$(project_status "$ref" || true)"
    if [[ "$status" == "$wanted" ]]; then
      return 0
    fi
    sleep 5
  done
  return 1
}

api_post() {
  local path=$1 token code
  token="$(cat "$ACCESS_TOKEN")"
  code="$(curl -sS -o "$STAGE_DIR/api_response.json" -w '%{http_code}' \
    -X POST -H "Authorization: Bearer $token" "https://api.supabase.com$path" || true)"
  printf '%s' "$code"
}

pause_project() {
  local ref=$1 label=$2 attempt code status
  status="$(project_status "$ref" || true)"
  if [[ "$status" == "INACTIVE" ]]; then
    mark "${label}_pause" PASS "already INACTIVE"
    return 0
  fi
  if [[ "$status" == "PAUSING" ]] && wait_project_status "$ref" INACTIVE; then
    mark "${label}_pause" PASS "INACTIVE"
    return 0
  fi
  record "pause $label project $ref"
  for attempt in $(seq 1 40); do
    code="$(api_post "/v1/projects/$ref/pause")"
    if [[ "$code" == "200" ]] && wait_project_status "$ref" INACTIVE; then
      mark "${label}_pause" PASS "INACTIVE"
      return 0
    fi
    if [[ "$code" == "200" ]] || grep -qiE 'backup is in progress|currently restoring|pause.*progress' "$STAGE_DIR/api_response.json" 2>/dev/null; then
      sleep 15
      continue
    fi
    break
  done
  mark "${label}_pause" BLOCKED "pause request $code or timeout"
  return 1
}

resume_project() {
  local ref=$1 label=$2 code status
  status="$(project_status "$ref" || true)"
  if [[ "$status" == "ACTIVE_HEALTHY" ]]; then
    mark "${label}_resume" PASS "already ACTIVE_HEALTHY"
    return 0
  fi
  record "resume $label project $ref"
  code="$(api_post "/v1/projects/$ref/restore")"
  if [[ "$code" != "200" ]] || ! wait_project_status "$ref" ACTIVE_HEALTHY; then
    mark "${label}_resume" BLOCKED "resume request $code or timeout"
    return 1
  fi
  mark "${label}_resume" PASS "ACTIVE_HEALTHY"
}

link_project() {
  local ref=$1 pass_file=$2 label=$3 pass
  pass="$(cat "$pass_file")"
  record "link $label project $ref"
  if supabase link --project-ref "$ref" --password "$pass" --yes > "$STAGE_DIR/link_${label}.log" 2>&1; then
    mark "${label}_link" PASS "$ref"
  else
    mark "${label}_link" FAIL "$ref"
    return 1
  fi
}

restore_pilot() {
  if [[ -z "$PILOT_REF" || ! -s "$PILOT_PASS_FILE" ]]; then
    return 1
  fi
  resume_project "$PILOT_REF" pilot >/dev/null 2>&1 || true
  link_project "$PILOT_REF" "$PILOT_PASS_FILE" pilot >/dev/null 2>&1 || true
}

cleanup() {
  local code=$?
  if [[ -n "$TEMP_REF" ]]; then
    pause_project "$TEMP_REF" cleanup_temp >/dev/null 2>&1 || true
  fi
  restore_pilot >/dev/null 2>&1 || true
  case "$STAGE_DIR" in /tmp/cloud-chunk6-evidence.*) rm -rf -- "$STAGE_DIR" ;; esac
  exit "$code"
}
trap cleanup EXIT

local_source_hash() {
  local project_id
  project_id="$(awk -F'"' '/^project_id = / {print $2;exit}' "$ROOT/supabase/config.toml")"
  docker exec "supabase_db_$project_id" pg_dump -U postgres postgres \
    --schema=public --schema=supabase_migrations 2>/dev/null \
    | sed '/^\\restrict /d; /^\\unrestrict /d' \
    | sha256sum \
    | awk '{print $1}'
}

pooler_host() {
  local url=$1
  sed -E 's#^.*@([^:]+):[0-9]+/.*$#\1#' <<<"$url"
}

pooler_user() {
  local url=$1
  sed -E 's#^[a-z]+://([^@]+)@.*$#\1#' <<<"$url"
}

temp_sql() {
  docker exec -e PGPASSWORD="$TEMP_PASS" "$LOCAL_DB_CONTAINER" \
    psql -h "$TEMP_HOST" -p 5432 -U "$TEMP_USER" -d postgres \
    -v ON_ERROR_STOP=1 -Atqc "$1"
}

create_backup() {
  local pilot_pass created_at backup_sha bytes
  mkdir -p "$BACKUP_DIR"
  chmod 700 "$BACKUP_DIR"
  pilot_pass="$(cat "$PILOT_PASS_FILE")"
  created_at="$(date -u +%Y%m%dT%H%M%SZ)"
  BACKUP_FILE="$BACKUP_DIR/${PILOT_REF}-${created_at}.sql"
  record "logical pg_dump backup of active pilot"
  if ! docker exec -e PGPASSWORD="$pilot_pass" "$LOCAL_DB_CONTAINER" \
    pg_dump -h "$TEMP_HOST" -p 5432 -U "postgres.$PILOT_REF" -d postgres \
    --schema=public --data-only --no-owner --no-privileges \
    > "$BACKUP_FILE" 2>"$STAGE_DIR/backup.log"; then
    mark backup BLOCKED "pg_dump failed"
    return 1
  fi
  chmod 600 "$BACKUP_FILE"
  backup_sha="$(sha256sum "$BACKUP_FILE" | awk '{print $1}')"
  bytes="$(stat -c '%s' "$BACKUP_FILE")"
  if [[ "$bytes" -gt 0 ]]; then
    mark backup PASS "$bytes bytes"
  else
    mark backup BLOCKED "empty backup"
    return 1
  fi
  jq -n \
    --arg project_ref "$PILOT_REF" \
    --arg path "$BACKUP_FILE" \
    --arg sha256 "$backup_sha" \
    --argjson bytes "$bytes" \
    --arg created_at "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    '{project_ref:$project_ref,path:$path,sha256:$sha256,bytes:$bytes,created_at:$created_at,format:"plain SQL public data-only"}' \
    > "$STAGE_DIR/backup_manifest.json"
}

create_temp_project() {
  local existing_ref draft_pass_file result
  existing_ref="$(supabase projects list --output-format json 2>/dev/null | jq -r --arg name "$TEMP_NAME" '.projects[] | select(.name==$name) | .ref' | head -1)"
  if [[ -n "$existing_ref" ]]; then
    TEMP_REF="$existing_ref"
    TEMP_PASS_FILE="$CRED_DIR/$TEMP_REF.dbpass"
    if [[ ! -s "$TEMP_PASS_FILE" ]]; then
      mark temp_project BLOCKED "existing temp project password unavailable"
      return 1
    fi
    mark temp_project PASS "reused $TEMP_REF"
  else
    draft_pass_file="$CRED_DIR/$TEMP_NAME.dbpass"
    if [[ -e "$draft_pass_file" ]]; then
      mark temp_project BLOCKED "stale temp credential file exists"
      return 1
    fi
    umask 077
    openssl rand -base64 48 | tr -d '\n' > "$draft_pass_file"
    record "create disposable durability project"
    if ! result="$(supabase projects create "$TEMP_NAME" --org-id tnbqzpwxuykhngwcfykn --region ap-southeast-2 --db-password "$(cat "$draft_pass_file")" --output-format json --yes 2>"$STAGE_DIR/create_temp.err")"; then
      mark temp_project BLOCKED "project creation failed"
      return 1
    fi
    TEMP_REF="$(jq -r '.ref // empty' <<<"$result")"
    if [[ -z "$TEMP_REF" ]]; then
      mark temp_project BLOCKED "project ref missing from create response"
      return 1
    fi
    TEMP_PASS_FILE="$CRED_DIR/$TEMP_REF.dbpass"
    mv -f -- "$draft_pass_file" "$TEMP_PASS_FILE"
    mark temp_project PASS "$TEMP_REF"
  fi
  TEMP_PASS="$(cat "$TEMP_PASS_FILE")"
  jq -n --arg ref "$TEMP_REF" --arg name "$TEMP_NAME" --arg region ap-southeast-2 \
    '{ref:$ref,name:$name,region:$region}' > "$STAGE_DIR/temp_project.json"
}

prepare_temp() {
  local temp_pooler_url
  TEMP_PASS="$(cat "$TEMP_PASS_FILE")"
  resume_project "$TEMP_REF" temp || return 1
  link_project "$TEMP_REF" "$TEMP_PASS_FILE" temp || return 1
  temp_pooler_url="$(cat "$ROOT/supabase/.temp/pooler-url" 2>/dev/null || true)"
  TEMP_HOST="$(pooler_host "$temp_pooler_url")"
  TEMP_USER="$(pooler_user "$temp_pooler_url")"
  if [[ -z "$TEMP_HOST" || -z "$TEMP_USER" ]]; then
    mark temp_connection BLOCKED "pooler details unavailable"
    return 1
  fi
  mark temp_connection PASS "$TEMP_HOST"
}

reset_public_data() {
  local tables
  record "clear disposable public data before restore"
  tables="$(temp_sql "select coalesce(string_agg(format('%I.%I', schemaname, tablename), ', '), '') from pg_catalog.pg_tables where schemaname='public'" || true)"
  if [[ -z "$tables" ]]; then
    mark temp_data_reset FAIL "public tables unavailable"
    return 1
  fi
  if temp_sql "begin; set local session_replication_role = replica; truncate table $tables restart identity cascade; commit" > "$STAGE_DIR/temp_data_reset.log" 2>&1; then
    mark temp_data_reset PASS "public data cleared"
  else
    mark temp_data_reset FAIL "public data reset failed"
    return 1
  fi
}

restore_backup() {
  record "replay schema into disposable target before data restore"
  if SUPABASE_DB_PASSWORD="$TEMP_PASS" supabase db push --linked --yes > "$STAGE_DIR/restore_schema.log" 2>&1; then
    mark restore_schema PASS "schema replayed"
  else
    mark restore_schema FAIL "schema replay failed"
    return 1
  fi
  if temp_sql 'grant usage on schema public to anon, authenticated, service_role' > "$STAGE_DIR/temp_schema_grants.log" 2>&1; then
    mark temp_schema_grants PASS "schema usage restored"
  else
    mark temp_schema_grants FAIL "schema usage grant failed"
    return 1
  fi
  reset_public_data || return 1
  record "restore logical backup atomically with constraint and trigger enforcement deferred"
  if {
    printf 'BEGIN;\nSET LOCAL session_replication_role = replica;\n'
    cat "$BACKUP_FILE"
    printf '\nCOMMIT;\n'
  } | docker exec -i -e PGPASSWORD="$TEMP_PASS" "$LOCAL_DB_CONTAINER" \
    psql -h "$TEMP_HOST" -p 5432 -U "$TEMP_USER" -d postgres \
    -v ON_ERROR_STOP=1 -f - > "$STAGE_DIR/restore.log" 2>&1; then
    mark restore PASS "backup restored"
  else
    mark restore FAIL "backup restore failed"
    return 1
  fi
}

check_restore_integrity() {
  local orphan_refs bad_roles
  record "verify restored foreign keys and DSL party roles"
  orphan_refs="$(temp_sql "
    select count(*) from (
      select 1
        from public.party_roles pr
        left join public.parties p on p.id = pr.party_id
       where p.id is null
      union all
      select 1
        from public.dsls d
        left join public.horses h on h.id = d.horse_id
       where h.id is null
      union all
      select 1
        from public.dsls d
        left join public.parties p on p.id = d.owner_id
       where d.owner_id is not null and p.id is null
      union all
      select 1
        from public.dsls d
        left join public.parties p on p.id = d.trainer_id
       where d.trainer_id is not null and p.id is null
      union all
      select 1
        from public.checkout_sessions c
        left join public.dsls d on d.id = c.dsl_id
       where c.dsl_id is not null and d.id is null
      union all
      select 1
        from public.checkout_sessions c
        left join public.accounts a on a.id = c.account_id
       where c.account_id is not null and a.id is null
      union all
      select 1
        from public.sales s
        left join public.dsls d on d.id = s.dsl_id
       where s.dsl_id is not null and d.id is null
      union all
      select 1
        from public.sales s
        left join public.checkout_sessions c on c.id = s.checkout_session_id
       where s.checkout_session_id is not null and c.id is null
    ) violations" || true)"
  bad_roles="$(temp_sql "
    select count(*)
      from public.dsls d
     where (
       d.owner_id is not null
       and not exists (
         select 1
           from public.party_roles r
          where r.party_id = d.owner_id and r.role = 'owner'
       )
     ) or (
       d.trainer_id is not null
       and not exists (
         select 1
           from public.party_roles r
          where r.party_id = d.trainer_id and r.role = 'trainer'
       )
     )" || true)"
  [[ "$orphan_refs" == "0" ]] \
    && mark restore_integrity_refs PASS "0 orphan references" \
    || mark restore_integrity_refs FAIL "got ${orphan_refs:-<none>}"
  [[ "$bad_roles" == "0" ]] \
    && mark restore_integrity_roles PASS "0 invalid DSL party roles" \
    || mark restore_integrity_roles FAIL "got ${bad_roles:-<none>}"
}

check_parity() {
  local prefix=$1 version table expected actual horse_id name expected_hash actual_content actual_hash
  local expected_order actual_order expected_ped actual_ped dsl_id json expected actual_dsl
  version="$(temp_sql "select max(version) from supabase_migrations.schema_migrations" || true)"
  [[ "$version" == "00033" ]] && mark "${prefix}_schema" PASS "00033" || mark "${prefix}_schema" FAIL "got ${version:-<none>}"

  for table in horses parties party_roles dsls; do
    expected="$(jq -r ".${table}.count" "$MANIFEST")"
    actual="$(temp_sql "select count(*) from public.${table}" || true)"
    [[ "$actual" == "$expected" ]] && mark "${prefix}_count_${table}" PASS "$actual" || mark "${prefix}_count_${table}" FAIL "expected $expected got ${actual:-<none>}"
  done
  for table in sales checkout_sessions; do
    actual="$(temp_sql "select count(*) from public.${table}" || true)"
    [[ "$actual" == "0" ]] && mark "${prefix}_zero_${table}" PASS "0" || mark "${prefix}_zero_${table}" FAIL "got ${actual:-<none>}"
  done

  while IFS=$'\t' read -r horse_id name expected_hash expected_order expected_ped; do
    actual_content="$(temp_sql "select coalesce(about_horse,'') || '|' || coalesce(racing_outlook_and_pedigree,'') || '|' || coalesce(race_expectation,'') from public.horses where id='$horse_id'" || true)"
    actual_hash="$(printf '%s' "$actual_content" | tr -d '\r' | sha256sum | awk '{print $1}')"
    [[ "$actual_hash" == "$expected_hash" ]] && mark "${prefix}_hash_$horse_id" PASS "$name" || mark "${prefix}_hash_$horse_id" FAIL "$name"
    actual_order="$(temp_sql "select array_to_json(image_order)::text from public.horses where id='$horse_id'" || true)"
    [[ "$actual_order" == "$expected_order" ]] && mark "${prefix}_order_$horse_id" PASS "$name" || mark "${prefix}_order_$horse_id" FAIL "expected $expected_order got $actual_order"
    actual_ped="$(temp_sql "select jsonb_array_length(pedigree->'nodes') from public.horses where id='$horse_id'" || true)"
    [[ "$actual_ped" == "$expected_ped" ]] && mark "${prefix}_pedigree_$horse_id" PASS "$name" || mark "${prefix}_pedigree_$horse_id" FAIL "expected $expected_ped got $actual_ped"
  done < <(jq -r '.horses.records | to_entries[] | [.key,.value.name,.value.content_hash,(.value.image_order|tojson),(.value.pedigree_count|tostring)] | @tsv' "$MANIFEST")

  dsl_id="$(jq -r '.dsls.records | keys[0]' "$MANIFEST")"
  json="$(jq -c ".dsls.records[\"$dsl_id\"]" "$MANIFEST")"
  expected="$(jq -r '[.wholesale,.retail,.listed_stake,.min_stake,.step,.investor_split,.end_date] | join("|")' <<<"$json")"
  actual_dsl="$(temp_sql "select wholesale_monthly_per_percent || '|' || retail_monthly_per_percent || '|' || listed_stake || '|' || min_stake || '|' || step || '|' || investor_split || '|' || end_date from public.dsls where id='$dsl_id' and published=true" || true)"
  [[ "$actual_dsl" == "$expected" ]] && mark "${prefix}_mulan_dsl" PASS "$expected" || mark "${prefix}_mulan_dsl" FAIL "expected $expected got ${actual_dsl:-<none>}"
}

check_temp_anon() {
  local prefix=$1 ref=$2 anon_key url published private status body
  anon_key="$(supabase projects api-keys --project-ref "$ref" --output json 2>/dev/null | jq -r '[.[] | select(.name=="anon" or .type=="publishable")][0].api_key // empty')"
  url="https://$ref.supabase.co"
  if [[ -z "$anon_key" ]]; then
    mark "${prefix}_anon_key" FAIL "key unavailable"
    return
  fi
  published="$(curl -sS --max-time 90 -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$url/rest/v1/dsls?select=id&published=eq.true" | jq 'length' 2>/dev/null || true)"
  private="$(curl -sS --max-time 90 -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$url/rest/v1/dsls?select=id&published=eq.false" | jq 'length' 2>/dev/null || true)"
  status="$(curl -sS --max-time 90 -o "$STAGE_DIR/${prefix}_parties.json" -w '%{http_code}' -H "apikey: $anon_key" -H "Authorization: Bearer $anon_key" "$url/rest/v1/parties?select=id" || true)"
  body="$(cat "$STAGE_DIR/${prefix}_parties.json" 2>/dev/null || true)"
  [[ "$published" == "1" ]] && mark "${prefix}_anon_published" PASS "1" || mark "${prefix}_anon_published" FAIL "got ${published:-<none>}"
  [[ "$private" == "0" ]] && mark "${prefix}_anon_private" PASS "0" || mark "${prefix}_anon_private" FAIL "got ${private:-<none>}"
  if [[ "$status" == "401" || "$status" == "403" ]] || jq -e 'type=="array" and length==0' >/dev/null 2>&1 <<<"$body"; then
    mark "${prefix}_anon_operator_private" PASS "$status"
  else
    mark "${prefix}_anon_operator_private" FAIL "status $status"
  fi
}

reset_and_replay_temp() {
  record "reset disposable target schemas"
  if ! temp_sql 'drop schema if exists public cascade; create schema public; grant usage on schema public to anon, authenticated, service_role; drop schema if exists supabase_migrations cascade;' > "$STAGE_DIR/reset.log" 2>&1; then
    mark temp_reset FAIL "schema reset failed"
    return 1
  fi
  mark temp_reset PASS "public and migration history cleared"
  record "replay migrations to disposable target"
  if SUPABASE_DB_PASSWORD="$TEMP_PASS" supabase db push --linked --yes > "$STAGE_DIR/migration.log" 2>&1; then
    mark temp_migrations PASS "db push completed"
  else
    mark temp_migrations FAIL "db push failed"
    return 1
  fi
  record "seed disposable target twice"
  if supabase db query --linked --file "$ROOT/supabase/seed.sql" > "$STAGE_DIR/seed_run_1.log" 2>&1 \
    && ! grep -q '"_tag":"Help"' "$STAGE_DIR/seed_run_1.log"; then
    mark temp_seed_run_1 PASS "seed.sql executed"
  else
    mark temp_seed_run_1 FAIL "seed.sql failed"
    return 1
  fi
  if supabase db query --linked --file "$ROOT/supabase/seed.sql" > "$STAGE_DIR/seed_run_2.log" 2>&1 \
    && ! grep -q '"_tag":"Help"' "$STAGE_DIR/seed_run_2.log"; then
    mark temp_seed_run_2 PASS "seed.sql executed idempotently"
  else
    mark temp_seed_run_2 FAIL "second seed failed"
    return 1
  fi
}

check_pilot_after_resume() {
  local counts schema
  record "verify active pilot after temp cleanup"
  schema="$(SUPABASE_DB_PASSWORD="$(cat "$PILOT_PASS_FILE")" supabase db query --linked "select max(version) from supabase_migrations.schema_migrations" 2>/dev/null | sed -n '/^{/,$p' | jq -r '.rows[0].max // empty' || true)"
  counts="$(supabase db query --linked "select 'horses' kind,count(*)::int count from public.horses union all select 'parties',count(*)::int from public.parties union all select 'party_roles',count(*)::int from public.party_roles union all select 'dsls',count(*)::int from public.dsls union all select 'sales',count(*)::int from public.sales union all select 'checkout_sessions',count(*)::int from public.checkout_sessions" 2>/dev/null | sed -n '/^{/,$p' | jq -c '.rows' || true)"
  [[ "$schema" == "00033" ]] && mark pilot_after_schema PASS "$schema" || mark pilot_after_schema FAIL "got ${schema:-<none>}"
  [[ "$counts" == '[{"count":6,"kind":"horses"},{"count":4,"kind":"parties"},{"count":5,"kind":"party_roles"},{"count":1,"kind":"dsls"},{"count":0,"kind":"sales"},{"count":0,"kind":"checkout_sessions"}]' ]] \
    && mark pilot_after_counts PASS "6/4/5/1/0/0" \
    || mark pilot_after_counts FAIL "${counts:-<none>}"
}

finalize() {
  local fail_count pass_count blocked_count overall expected_hash after_hash
  expected_hash="$(sed -n 's/^normalized: //p' "$REFERENCE_CHECKSUM")"
  after_hash="$(local_source_hash || true)"
  [[ "$after_hash" == "$expected_hash" ]] && mark local_source_after PASS "$after_hash" || mark local_source_after FAIL "expected $expected_hash got ${after_hash:-<none>}"

  fail_count="$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")"
  pass_count="$(awk -F'\t' '$2=="PASS" {n++} END {print n+0}' "$CHECKS")"
  blocked_count="$(awk -F'\t' '$2=="BLOCKED" {n++} END {print n+0}' "$CHECKS")"
  if [[ "$blocked_count" -ne 0 ]]; then overall="BLOCKED"; elif [[ "$fail_count" -ne 0 ]]; then overall="FAIL"; else overall="PASS"; fi
  record "checks_pass=$pass_count"
  record "checks_fail_or_not_run=$fail_count"
  record "final_status=$overall"

  jq -Rn --arg chunk "6" --arg target "$PILOT_REF" --arg overall "$overall" \
    '[inputs | split("\t") | {key:.[0], value:{status:.[1], detail:.[2]}}] | from_entries | {chunk:($chunk|tonumber), status:$overall, target:$target, checks:., summary:{pass:($pass|tonumber), fail_or_not_run:($fail|tonumber)}, blockers:[]}' \
    --arg pass "$pass_count" --arg fail "$fail_count" < "$CHECKS" > "$STAGE_DIR/result.json"

  {
    echo '# Chunk 6 durability proof'
    echo
    echo "Status: **$overall**"
    echo
    echo "- Active pilot: \`$PILOT_REF\`"
    [[ -n "$TEMP_REF" ]] && echo "- Disposable target: \`$TEMP_REF\`"
    echo "- Checks passed: $pass_count"
    echo "- Checks failed or not run: $fail_count"
    echo
    echo '## Check summary'
    echo
    echo '```text'
    cat "$CHECKS"
    echo '```'
    echo
    echo 'Credentials and backup contents are intentionally omitted.'
  } > "$STAGE_DIR/report.md"

  mkdir -p "$OUT_DIR"
  find "$OUT_DIR" -mindepth 1 -maxdepth 1 -type f -delete
  cp "$STAGE_DIR/report.md" "$OUT_DIR/report.md"
  cp "$STAGE_DIR/commands.log" "$OUT_DIR/commands.log"
  cp "$STAGE_DIR/result.json" "$OUT_DIR/result.json"
  cp "$STAGE_DIR/checks.tsv" "$OUT_DIR/checks.tsv"
  for artifact in backup_manifest.json backup.log restore_schema.log temp_schema_grants.log temp_data_reset.log restore.log restore_integrity.log link_temp.log reset.log migration.log seed_run_1.log seed_run_2.log temp_project.json temp_connection.json parity_restore.log parity_reset.log pilot_after.log; do
    [[ -f "$STAGE_DIR/$artifact" ]] && cp "$STAGE_DIR/$artifact" "$OUT_DIR/$artifact"
  done
  find "$OUT_DIR" -maxdepth 1 -type f ! -name artifacts.sha256 -print0 | sort -z | xargs -0 sha256sum > "$OUT_DIR/artifacts.sha256"

  echo "$overall"
  [[ "$overall" == "PASS" ]]
}

check_preflight() {
  local expected_hash before_hash status pilot_pass
  [[ "$(state_value '.chunks["5"].status')" == "ACCEPTED" ]] && mark chunk5_accepted PASS "ACCEPTED" || mark chunk5_accepted FAIL "Chunk 5 is not accepted"
  [[ "$(cat "$ROOT/supabase/.temp/project-ref" 2>/dev/null || true)" == "$PILOT_REF" ]] && mark project_ref PASS "$PILOT_REF" || mark project_ref FAIL "linked project mismatch"
  status="$(project_status "$PILOT_REF" || true)"
  [[ "$status" == "ACTIVE_HEALTHY" ]] && mark project_status PASS "$status" || mark project_status FAIL "got ${status:-<none>}"
  expected_hash="$(sed -n 's/^normalized: //p' "$REFERENCE_CHECKSUM")"
  before_hash="$(local_source_hash || true)"
  [[ "$before_hash" == "$expected_hash" ]] && mark local_source_before PASS "$before_hash" || mark local_source_before FAIL "expected $expected_hash got ${before_hash:-<none>}"
  [[ -s "$PILOT_PASS_FILE" ]] && mark pilot_password_file PASS "mode $(stat -c '%a' "$PILOT_PASS_FILE")" || mark pilot_password_file FAIL "password file missing"
  pilot_pass="$(cat "$PILOT_PASS_FILE")"
  [[ -n "$pilot_pass" ]] && mark pilot_password_loaded PASS "loaded" || mark pilot_password_loaded FAIL "empty"
}

check_preflight
if [[ "$(awk -F'\t' '$2=="FAIL" || $2=="NOT RUN" {n++} END {print n+0}' "$CHECKS")" -ne 0 ]]; then
  mark durability BLOCKED "preflight rejected Chunk 6"
  finalize
  exit $?
fi

record "record backup and branch capability"
supabase backups list --project-ref "$PILOT_REF" > "$STAGE_DIR/backup_config.json" 2>&1 || true
supabase branches list --project-ref "$PILOT_REF" > "$STAGE_DIR/branch_probe.json" 2>&1 || true
jq -e '.pitr_enabled == false' "$STAGE_DIR/backup_config.json" >/dev/null 2>&1 \
  && mark backup_capability PASS "PITR unavailable; logical backup required" \
  || mark backup_capability PASS "backup capability recorded"
[[ "$(jq -r '.branches | length' "$STAGE_DIR/branch_probe.json" 2>/dev/null || echo 0)" == "0" ]] \
  && mark branch_capability PASS "no preview branches" \
  || mark branch_capability FAIL "unexpected branch state"

PILOT_POOLER_URL="$(cat "$ROOT/supabase/.temp/pooler-url" 2>/dev/null || true)"
TEMP_HOST="$(pooler_host "$PILOT_POOLER_URL")"
if [[ -z "$TEMP_HOST" ]]; then
  mark pilot_pooler BLOCKED "pooler host unavailable"
  finalize
  exit $?
fi
mark pilot_pooler PASS "$TEMP_HOST"

if ! create_backup; then
  finalize
  exit $?
fi
if ! pause_project "$PILOT_REF" pilot; then
  finalize
  exit $?
fi
if ! create_temp_project || ! prepare_temp; then
  finalize
  exit $?
fi
if ! restore_backup; then
  finalize
  exit $?
fi
check_restore_integrity > "$STAGE_DIR/restore_integrity.log"
check_parity restored > "$STAGE_DIR/parity_restore.log"
check_temp_anon restored "$TEMP_REF"
if ! reset_and_replay_temp; then
  finalize
  exit $?
fi
check_parity replayed > "$STAGE_DIR/parity_reset.log"
check_temp_anon replayed "$TEMP_REF"

if ! pause_project "$TEMP_REF" temp; then
  finalize
  exit $?
fi
if ! resume_project "$PILOT_REF" pilot; then
  finalize
  exit $?
fi
if ! link_project "$PILOT_REF" "$PILOT_PASS_FILE" pilot; then
  finalize
  exit $?
fi
check_pilot_after_resume > "$STAGE_DIR/pilot_after.log"
finalize
