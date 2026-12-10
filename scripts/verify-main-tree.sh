#!/usr/bin/env bash
# Verify that a main-branch merge landed exactly the tree the required PR gate
# already approved, without repeating tests or builds after merge.
set -euo pipefail

COMMIT_SHA="${1:-${GITHUB_SHA:-}}"
REPO="${GITHUB_REPOSITORY:-Badders80/engine-v2}"
REQUIRED_CHECK="${REQUIRED_CHECK_NAME:-verify}"
EXPECTED_BASE="${EXPECTED_BASE_BRANCH:-main}"

fail() { printf 'FAIL main tree identity: %s\n' "$1" >&2; exit 1; }

[ -n "$COMMIT_SHA" ] || fail "commit SHA is required"
command -v git >/dev/null || fail "git is required"
command -v gh >/dev/null || fail "gh is required"
command -v jq >/dev/null || fail "jq is required"

resolved="$(git rev-parse "$COMMIT_SHA^{commit}")"

read -r commit parent_one parent_two extra <<<"$(git rev-list --parents -n1 "$resolved")"
[ "$commit" = "$resolved" ] || fail "could not resolve commit"
[ -n "$parent_one" ] || fail "merge commit has no first parent"
[ -n "$parent_two" ] || fail "main must land through a two-parent merge commit"
[ -z "${extra:-}" ] || fail "octopus merges are not supported by the release contract"

actual_tree="$(git rev-parse "$resolved^{tree}")"
merged_tree="$(git merge-tree --write-tree "$parent_one" "$parent_two" | sed -n '1p')"
[ -n "$merged_tree" ] || fail "git merge-tree returned no tree"
[ "$actual_tree" = "$merged_tree" ] || \
  fail "merge tree $actual_tree does not match recomputed tree $merged_tree"

prs="$(gh api "repos/$REPO/commits/$resolved/pulls")"
[ "$(jq 'length' <<<"$prs")" = "1" ] || fail "expected exactly one merged PR for $resolved"

base_ref="$(jq -r '.[0].base.ref' <<<"$prs")"
head_sha="$(jq -r '.[0].head.sha' <<<"$prs")"
merge_sha="$(jq -r '.[0].merge_commit_sha' <<<"$prs")"
merged_at="$(jq -r '.[0].merged_at // empty' <<<"$prs")"

[ "$base_ref" = "$EXPECTED_BASE" ] || fail "PR base is $base_ref, expected $EXPECTED_BASE"
[ "$head_sha" = "$parent_two" ] || fail "PR head $head_sha is not merge parent $parent_two"
[ "$merge_sha" = "$resolved" ] || fail "PR merge commit $merge_sha is not $resolved"
[ -n "$merged_at" ] || fail "PR is not recorded as merged"

check_count="$(
  gh api "repos/$REPO/commits/$head_sha/check-runs?per_page=100" \
    --jq "[.check_runs[]? | select(.name == \"$REQUIRED_CHECK\" and .conclusion == \"success\")] | length"
)"
[ "$check_count" -ge 1 ] || fail "PR head $head_sha has no successful '$REQUIRED_CHECK' check"

printf 'main tree identity: PASS\n'
printf 'commit=%s\ntree=%s\nbase=%s\nhead=%s\nrequired_check=%s\n' \
  "$resolved" "$actual_tree" "$parent_one" "$head_sha" "$REQUIRED_CHECK"
