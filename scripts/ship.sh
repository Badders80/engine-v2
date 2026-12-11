#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

usage() {
  cat <<'EOF'
Usage: scripts/ship.sh "commit message" [options]

Stages must already be explicit with `git add -- <paths>`. The script never
blindly stages the working tree and never applies production migrations.

Options:
  --dry-run                 Run release checks and print the release plan only.
  --web-only                Release/verify the website; refuse engine changes.
  --engine-only             Release/verify the engine; skip website deployment.
  --allow-migration         Permit migration files in the PR. Applying them
                            remains a separate, manually approved workflow.
  --full-check              Force full local `just release-check` even for web-only changes.
  --receipt-dir <path>      Receipt destination (default: out/releases).
  --merge-method <method>   merge, squash, or rebase (default: merge).
  -h, --help                Show this help.
EOF
}

die() {
  printf 'ship: %s\n' "$*" >&2
  exit 1
}

log() {
  printf '\n== %s ==\n' "$*"
}

commit_message=""
dry_run=false
mode="both"
allow_migration=false
full_check=false
receipt_dir="$ROOT/out/releases"
merge_method="${SHIP_MERGE_METHOD:-merge}"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --dry-run) dry_run=true ;;
    --web-only)
      [ "$mode" = "both" ] || die "--web-only and --engine-only are mutually exclusive"
      mode="web"
      ;;
    --engine-only)
      [ "$mode" = "both" ] || die "--web-only and --engine-only are mutually exclusive"
      mode="engine"
      ;;
    --allow-migration) allow_migration=true ;;
    --full-check) full_check=true ;;
    --receipt-dir)
      [ "$#" -ge 2 ] || die "--receipt-dir requires a path"
      receipt_dir="$2"
      shift
      ;;
    --merge-method)
      [ "$#" -ge 2 ] || die "--merge-method requires a value"
      merge_method="$2"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    --*)
      die "unknown option: $1"
      ;;
    *)
      [ -z "$commit_message" ] || die "commit message must be one quoted argument"
      commit_message="$1"
      ;;
  esac
  shift
done

case "$merge_method" in
  merge|squash|rebase) ;;
  *) die "--merge-method must be merge, squash, or rebase" ;;
esac

command -v git >/dev/null || die "git is required"
command -v gh >/dev/null || die "gh is required"
command -v just >/dev/null || die "just is required"
command -v jq >/dev/null || die "jq is required"
command -v curl >/dev/null || die "curl is required"

log "Preflight"
[ -z "$(git ls-files -u)" ] || die "unresolved merge conflicts exist"
branch="$(git branch --show-current)"
[ -n "$branch" ] || die "detached HEAD is not a releasable branch state"

git fetch origin main --quiet
repo="$(gh repo view --json nameWithOwner --jq '.nameWithOwner')"
origin_repo="$(git config --get remote.origin.url)"
case "$origin_repo" in
  *Badders80/engine-v2*) ;;
  *) die "origin is not Badders80/engine-v2: $origin_repo" ;;
esac

required_contexts="$(gh api "repos/$repo/branches/main/protection" --jq '.required_status_checks.contexts | length' 2>/dev/null || true)"
[ -n "$required_contexts" ] && [ "$required_contexts" -gt 0 ] \
  || die "main has no required CI context; apply the Slice B branch protection first"

staged="$(git diff --cached --name-only)"
unstaged="$(git diff --name-only)"
untracked="$(git ls-files --others --exclude-standard)"
ahead="$(git rev-list --count origin/main..HEAD)"

if [ -n "$commit_message" ] && [ -z "$staged" ] && [ "$ahead" -eq 0 ]; then
  die "commit message supplied but there are no staged changes or existing commits ahead of main"
fi
if [ -z "$commit_message" ] && [ -z "$staged" ] && [ "$ahead" -eq 0 ]; then
  die "provide a commit message or an existing committed release branch"
fi
if [ -n "$staged" ] && [ -z "$commit_message" ]; then
  die "staged changes require a commit message"
fi

if [ "$dry_run" = false ]; then
  [ -z "$unstaged" ] || die "unstaged tracked changes exist; stage intended paths or clean them first"
  [ -z "$untracked" ] || die "untracked files exist; stage intended paths or remove/ignore them first"
else
  [ -z "$unstaged" ] || printf 'Dry run warning: unstaged tracked changes will not be committed.\n' >&2
  [ -z "$untracked" ] || printf 'Dry run warning: untracked files will not be committed.\n' >&2
fi

changed_paths="$(
  {
    git diff --name-only origin/main...HEAD
    printf '%s\n' "$staged"
    if [ "$dry_run" = true ]; then
      printf '%s\n' "$unstaged"
      printf '%s\n' "$untracked"
    fi
  } | sed '/^$/d' | sort -u
)"
migration_changed=false
engine_changed=false
web_source_changed=false
if grep -q '^supabase/migrations/' <<<"$changed_paths"; then
  migration_changed=true
fi
if grep -Eq '^(engine/|Dockerfile$|fly\.toml$|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$)' <<<"$changed_paths"; then
  engine_changed=true
fi
if grep -Eq '^(website/(src|tests|public|package\.json|next\.config|tsconfig|eslint)|pnpm-lock\.yaml$|package\.json$)' <<<"$changed_paths"; then
  web_source_changed=true
fi

if [ "$migration_changed" = true ] && [ "$allow_migration" = false ]; then
  die "migration files changed; rerun with --allow-migration, then apply the production migration workflow separately"
fi
if [ "$mode" = "web" ] && [ "$engine_changed" = true ]; then
  die "engine-related files changed; --web-only would leave the engine release incomplete"
fi
if [ "$mode" = "engine" ] && [ "$engine_changed" = false ]; then
  die "--engine-only was requested but the release contains no engine changes"
fi
if [ "$mode" = "engine" ] && [ "$web_source_changed" = true ]; then
  die "website source changed; --engine-only would leave the website release incomplete"
fi

printf 'branch=%s\nmode=%s\nmerge_method=%s\nchanged_files=%s\n' \
  "$branch" "$mode" "$merge_method" "$(printf '%s\n' "$changed_paths" | sed '/^$/d' | wc -l | tr -d ' ')"
if [ "$migration_changed" = true ]; then
  printf 'migration_files=present (production application remains manual)\n'
fi

log "Release checks"
if [ "$full_check" = true ] || [ "$engine_changed" = true ]; then
  just release-check
elif [ "$web_source_changed" = true ]; then
  just check-web
else
  just check-fences
fi

if [ "$dry_run" = true ]; then
  log "Dry-run plan"
  if [ "$branch" = "main" ]; then
    printf 'create release branch from main\n'
  else
    printf 'use current branch %s\n' "$branch"
  fi
  [ -z "$commit_message" ] || printf 'commit: %s\n' "$commit_message"
  printf 'push, open/reuse PR, wait for required checks, merge with %s\n' "$merge_method"
  printf 'watch main CI'
  [ "$mode" = "engine" ] || printf ', Vercel production'
  [ "$engine_changed" = false ] || [ "$mode" = "web" ] || printf ', Fly deployment'
  printf '\nrun smoke checks and write receipt under %s\n' "$receipt_dir"
  exit 0
fi

if [ "$branch" = "main" ]; then
  slug="$(printf '%s' "$commit_message" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//' | cut -c1-40)"
  [ -n "$slug" ] || slug="release"
  branch="release/${slug}-$(date -u +%Y%m%d%H%M%S)"
  log "Creating branch $branch"
  git switch -c "$branch"
fi

if [ -n "$(git diff --cached --name-only)" ]; then
  log "Committing staged paths"
  git commit -m "$commit_message"
fi

log "Pushing branch"
git push --set-upstream origin "$branch"

pr_json="$(gh pr list --head "$branch" --state open --json number,url --jq '.[0] // empty')"
if [ -n "$pr_json" ]; then
  pr_number="$(jq -r '.number' <<<"$pr_json")"
  pr_url="$(jq -r '.url' <<<"$pr_json")"
else
  body="Release mode: ${mode}. Merge method: ${merge_method}."
  if [ "$migration_changed" = true ]; then
    body="${body} Migration files are present; production application remains a separate approved workflow."
  fi
  pr_url="$(gh pr create --base main --head "$branch" --title "${commit_message%%$'\n'*}" --body "$body")"
  pr_number="${pr_url##*/}"
fi
printf 'pr=%s\n' "$pr_url"

log "Waiting for required PR checks"
head_ref_oid="$(gh pr view "$pr_number" --json headRefOid --jq '.headRefOid')"
check_registered=false
for _attempt in $(seq 1 60); do
  if gh pr view "$pr_number" --json statusCheckRollup \
    --jq '.statusCheckRollup | any(.[]; .workflowName == "ci" and .name == "verify")' \
    | grep -qx true; then
    check_registered=true
    break
  fi
  sleep 5
done
[ "$check_registered" = true ] || die "ci / verify did not register for $head_ref_oid"
gh pr checks "$pr_number" --required --watch

pr_state="$(gh pr view "$pr_number" --json mergeable,mergeStateStatus)"
[ "$(jq -r '.mergeable' <<<"$pr_state")" = "MERGEABLE" ] \
  || die "PR is not mergeable: $(jq -r '.mergeStateStatus' <<<"$pr_state")"
case "$(jq -r '.mergeStateStatus' <<<"$pr_state")" in
  BLOCKED|DIRTY|DRAFT) die "PR merge state is $(jq -r '.mergeStateStatus' <<<"$pr_state")" ;;
esac

log "Merging PR"
gh pr merge "$pr_number" "--${merge_method}" --delete-branch
merge_sha="$(gh pr view "$pr_number" --json mergeCommit --jq '.mergeCommit.oid')"
[ -n "$merge_sha" ] && [ "$merge_sha" != "null" ] || die "PR merge did not return a commit SHA"

git fetch origin main --quiet
git switch main
git pull --ff-only origin main --quiet

wait_for_run() {
  local workflow="$1"
  local event="$2"
  local run_id=""
  for _attempt in $(seq 1 60); do
    run_id="$(gh run list --branch main --commit "$merge_sha" --workflow "$workflow" --event "$event" --limit 1 --json databaseId --jq '.[0].databaseId // empty')"
    if [ -n "$run_id" ]; then
      printf '%s' "$run_id"
      return 0
    fi
    sleep 5
  done
  return 1
}

log "Waiting for main CI"
ci_run_id="$(wait_for_run ci push)" || die "main CI run did not appear"
gh run watch "$ci_run_id" --exit-status
ci_json="$(gh run view "$ci_run_id" --json url,conclusion)"
ci_url="$(jq -r '.url' <<<"$ci_json")"
ci_conclusion="$(jq -r '.conclusion' <<<"$ci_json")"
[ "$ci_conclusion" = "success" ] || die "main CI concluded $ci_conclusion"

engine_run_url=""
engine_run_id=""
if [ "$engine_changed" = true ] && [ "$mode" != "web" ]; then
  log "Waiting for Fly deployment workflow"
  engine_run_id="$(wait_for_run deploy-engine workflow_run)" \
    || die "deploy-engine workflow run did not appear"
  gh run watch "$engine_run_id" --exit-status
  engine_state="$(gh run view "$engine_run_id" --json url,conclusion)"
  engine_run_url="$(jq -r '.url' <<<"$engine_state")"
  [ "$(jq -r '.conclusion' <<<"$engine_state")" = "success" ] \
    || die "deploy-engine workflow failed"
fi

vercel_id=""
vercel_status="skipped"
vercel_url=""
if [ "$mode" != "engine" ]; then
  command -v vercel >/dev/null || die "vercel CLI is required for website releases"
  log "Waiting for Vercel production deployment"
  for _attempt in $(seq 1 90); do
    vercel_json="$(vercel ls evolution-3-0 --format=json --yes --environment production \
      --meta "githubCommitSha=$merge_sha" 2>/dev/null || true)"
    vercel_id="$(jq -r '.deployments[0].id // empty' <<<"$vercel_json" 2>/dev/null || true)"
    vercel_status="$(jq -r '.deployments[0].state // empty' <<<"$vercel_json" 2>/dev/null || true)"
    vercel_url="$(jq -r '.deployments[0].url // empty' <<<"$vercel_json" 2>/dev/null || true)"
    case "$vercel_status" in
      READY) break ;;
      ERROR|CANCELED) die "Vercel deployment for $merge_sha concluded $vercel_status" ;;
    esac
    sleep 10
  done
  [ "$vercel_status" = "READY" ] || die "Vercel deployment for $merge_sha did not become ready"
fi

flyctl_bin="${FLYCTL:-$(command -v flyctl || true)}"
if [ -z "$flyctl_bin" ] && [ -x "${HOME:-}/.fly/bin/flyctl" ]; then
  flyctl_bin="${HOME}/.fly/bin/flyctl"
fi

fly_version="not-deployed"
engine_health="not-checked"
if [ "$engine_changed" = true ] && [ "$mode" != "web" ]; then
  [ -n "$flyctl_bin" ] || die "flyctl is required to record the engine release"
  fly_version="$("$flyctl_bin" releases --app engine-curious-dew-5954 --json | jq -r '.[0] | "v\(.Version)"')"
  body="$(curl --fail --silent --show-error --max-time 15 \
    https://engine-curious-dew-5954.fly.dev/api/health)"
  jq -e '.ok == true' <<<"$body" >/dev/null || die "engine health is not OK"
  engine_health="ok"
elif [ "$mode" = "engine" ]; then
  body="$(curl --fail --silent --show-error --max-time 15 \
    https://engine-curious-dew-5954.fly.dev/api/health)"
  jq -e '.ok == true' <<<"$body" >/dev/null || die "engine health is not OK"
  engine_health="ok-but-not-redeployed"
fi

log "Smoke checks"
homepage_status="skipped"
login_status="skipped"
if [ "$mode" != "engine" ]; then
  smoke_body="$(mktemp)"
  trap 'rm -f "$smoke_body"' EXIT
  homepage_result="$(curl --silent --show-error --location --max-time 20 \
    -o /dev/null -w '%{http_code} %{url_effective}' https://www.evolutionstables.nz/)"
  homepage_status="${homepage_result%% *}"
  [ "$homepage_status" = "200" ] || die "homepage returned $homepage_result"
  login_result="$(curl --silent --show-error --location --max-time 20 \
    -o "$smoke_body" -w '%{http_code} %{url_effective}' \
    'https://www.evolutionstables.nz/login?next=%2Fmystable&mode=signup')"
  login_status="${login_result%% *}"
  login_url="${login_result#* }"
  [ "$login_status" = "200" ] || die "login route returned $login_result"
  case "$login_url" in
    https://www.evolutionstables.nz/login*|https://www.evolutionstables.nz/mystable?auth=signup*) ;;
    *) die "login route resolved unexpectedly: $login_url" ;;
  esac
fi

timestamp="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
mkdir -p "$receipt_dir"
receipt="$receipt_dir/${timestamp//:/-}-${merge_sha:0:12}.json"
jq -n \
  --arg timestamp "$timestamp" \
  --arg commit_sha "$merge_sha" \
  --arg branch "$branch" \
  --arg pr_url "$pr_url" \
  --arg merge_method "$merge_method" \
  --arg mode "$mode" \
  --arg changed_paths "$changed_paths" \
  --arg ci_run_id "$ci_run_id" \
  --arg ci_url "$ci_url" \
  --arg ci_conclusion "$ci_conclusion" \
  --arg vercel_id "$vercel_id" \
  --arg vercel_status "$vercel_status" \
  --arg vercel_url "$vercel_url" \
  --arg engine_run_id "$engine_run_id" \
  --arg engine_run_url "$engine_run_url" \
  --arg fly_version "$fly_version" \
  --arg engine_health "$engine_health" \
  --arg homepage_status "$homepage_status" \
  --arg login_status "$login_status" \
  --argjson migration_required "$migration_changed" \
  '{
    timestamp: $timestamp,
    commit_sha: $commit_sha,
    branch: $branch,
    pr_url: $pr_url,
    merge_method: $merge_method,
    mode: $mode,
    changed_paths: ($changed_paths | split("\n") | map(select(length > 0))),
    ci: {run_id: $ci_run_id, url: $ci_url, conclusion: $ci_conclusion},
    vercel: {deployment_id: ($vercel_id | if length > 0 then . else null end), status: $vercel_status, url: ($vercel_url | if length > 0 then . else null end)},
    engine: {run_id: ($engine_run_id | if length > 0 then . else null end), run_url: ($engine_run_url | if length > 0 then . else null end), release: $fly_version, health: $engine_health},
    smoke: {homepage_status: $homepage_status, login_status: $login_status},
    production_migration_required: $migration_required
  }' > "$receipt"

log "Release complete"
printf 'commit=%s\nci=%s\nreceipt=%s\n' "$merge_sha" "$ci_url" "$receipt"
