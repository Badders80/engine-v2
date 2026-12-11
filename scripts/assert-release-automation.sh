#!/usr/bin/env bash
# Keep the release contract executable and difficult to bypass.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SHIP="$ROOT/scripts/ship.sh"
ENGINE="$ROOT/.github/workflows/deploy-engine.yml"
MIGRATIONS="$ROOT/.github/workflows/production-migrations.yml"
CI="$ROOT/.github/workflows/ci.yml"
TREE="$ROOT/scripts/verify-main-tree.sh"
DOC="$ROOT/website/docs/RELEASE-PROCESS.md"
fail=0

ok() { printf 'ok   %s\n' "$1"; }
bad() { printf 'FAIL %s\n' "$1" >&2; fail=1; }

require_file() {
  [ -f "$1" ] || bad "missing ${1#"$ROOT"/}"
}

require_file "$SHIP"
require_file "$ENGINE"
require_file "$MIGRATIONS"
require_file "$TREE"
require_file "$DOC"

if [ -f "$SHIP" ]; then
  bash -n "$SHIP" || bad "scripts/ship.sh does not parse"
  grep -q 'set -euo pipefail' "$SHIP" || bad "ship.sh must use strict shell mode"
  for flag in --dry-run --web-only --engine-only --allow-migration; do
    grep -q -- "$flag" "$SHIP" || bad "ship.sh is missing $flag"
  done
  grep -q 'gh pr checks .*--required --watch' "$SHIP" || bad "ship.sh must wait for required checks"
  grep -q 'gh run watch' "$SHIP" || bad "ship.sh must watch main workflow runs"
  grep -q 'vercel ls evolution-3-0' "$SHIP" || bad "ship.sh must verify the production deployment"
  grep -q 'production_migration_required' "$SHIP" || bad "ship.sh must record the migration boundary"
  if grep -q 'supabase db push' "$SHIP"; then
    bad "ship.sh must never apply production migrations"
  fi
  [ "$fail" -eq 0 ] && ok "ship command contract"
fi

if [ -f "$TREE" ]; then
  bash -n "$TREE" || bad "scripts/verify-main-tree.sh does not parse"
  grep -q 'merge-tree --write-tree' "$TREE" || bad "main tree check must recompute the merge tree"
  grep -q 'commits/.*/pulls' "$TREE" || bad "main tree check must resolve the merged PR"
  grep -q 'check-runs' "$TREE" || bad "main tree check must require the successful PR verify check"
  [ "$fail" -eq 0 ] && ok "main tree identity contract"
fi

if [ -f "$CI" ]; then
  grep -q 'branches: \[main, dsl-sidequest\]' "$CI" || bad "push CI must be limited to main and dsl-sidequest"
  grep -q 'pull_request:' "$CI" || bad "CI must run on pull requests"
  gate_jobs=(changes fences website engine sql-verify main-tree)
  for job in "${gate_jobs[@]}"; do
    grep -q "^  $job:" "$CI" || bad "ci workflow is missing $job"
  done
  grep -q 'needs: \[changes, fences, website, engine, sql-verify, main-tree\]' "$CI" || bad "aggregate verify must wait for every gate"
  for job in "${gate_jobs[@]}"; do
    grep -q "needs.$job.result" "$CI" || bad "aggregate verify must check $job"
  done
  grep -q 'assert-purchase-fences.sh' "$CI" || bad "fences job must run the repository fences"
  grep -q 'pnpm --filter website run build' "$CI" || bad "website job must build the website"
  grep -q 'pnpm --filter engine run build' "$CI" || bad "engine job must build the engine"
  grep -q 'legal-package-dod.sh' "$CI" || bad "engine job must run the legal package gate"
  grep -q 'just verify-db' "$CI" || bad "sql-verify must run the SQL gate"
  [ "$fail" -eq 0 ] && ok "path-filtered parallel gate plus main tree identity"
fi

if [ -f "$CI" ] && [ -f "$MIGRATIONS" ]; then
  for workflow in "$CI" "$MIGRATIONS"; do
    grep -q 'version: 2.113.0' "$workflow" || bad "${workflow#"$ROOT"/} must pin the verified Supabase CLI version"
    if grep -q 'version: latest' "$workflow"; then
      bad "${workflow#"$ROOT"/} must not resolve the Supabase CLI as latest"
    fi
  done
  [ "$fail" -eq 0 ] && ok "Supabase CLI version pin"
fi

if [ -f "$ENGINE" ]; then
  grep -q 'workflow_run:' "$ENGINE" || bad "engine deploy must follow a workflow run"
  grep -q 'workflows: \["ci"\]' "$ENGINE" || bad "engine deploy must follow CI"
  grep -q "github.event.workflow_run.conclusion == 'success'" "$ENGINE" || bad "engine deploy must require successful CI"
  grep -q 'FLY_API_TOKEN' "$ENGINE" || bad "engine deploy must use FLY_API_TOKEN"
  grep -q 'flyctl deploy --remote-only' "$ENGINE" || bad "engine deploy must use flyctl remote deploy"
  grep -q 'engine/|Dockerfile' "$ENGINE" || bad "engine deploy path filter is missing"
  [ "$fail" -eq 0 ] && ok "engine deployment contract"
fi

if [ -f "$MIGRATIONS" ]; then
  grep -q 'workflow_dispatch:' "$MIGRATIONS" || bad "migrations must be manually dispatched"
  grep -q 'type: boolean' "$MIGRATIONS" || bad "migrations need an explicit boolean input"
  grep -q "BACKUP VERIFIED" "$MIGRATIONS" || bad "migrations need literal backup confirmation"
  grep -q 'environment: production-migrations' "$MIGRATIONS" || bad "migrations need the production environment gate"
  grep -q 'supabase db dump' "$MIGRATIONS" || bad "migrations must create a backup"
  grep -q 'supabase db lint' "$MIGRATIONS" || bad "migrations must lint before push"
  grep -q 'supabase db push' "$MIGRATIONS" || bad "approved migrations must end in one db push"
  [ "$fail" -eq 0 ] && ok "production migration contract"
fi

if [ -f "$DOC" ]; then
  for heading in 'Protected branch flow' 'Ship command' 'Vercel deployment ownership' 'Fly engine deployment' 'Production migration boundary' 'Credential ownership' 'Rollback' 'Release receipt'; do
    grep -q "$heading" "$DOC" || bad "release documentation is missing '$heading'"
  done
  [ "$fail" -eq 0 ] && ok "release documentation"
fi

if [ "$fail" -ne 0 ]; then
  printf 'FAIL release automation\n' >&2
  exit 1
fi

printf 'release automation: clean\n'
