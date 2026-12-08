#!/usr/bin/env bash
#
# Step 6b-i read-policy enforcement.
#
# Migration 00009 is the whole of what the public site can read, and it can be
# wrong in two ways that are both silent.
#
#   1. A policy drifts. Turning `published = true` into `true` on `dsls`
#      publishes every DSL at once, drafts included, and nothing else in the
#      gate would notice: the site would simply show more horses.
#   2. The client stops honouring the fence. `horses` is readable to `anon` in
#      full, unregistered rows included, which is safe only while the site reads
#      `dsls` and joins outward. A direct read of `horses` leaks the rest.
#   3. The table grants disappear. A policy with no matching GRANT is inert:
#      postgres-owned default ACLs in schema public give anon only `Dxtm`, with no
#      `r`, so an anon read fails 42501 before the policy is consulted. This was
#      found by running the probe, not by reading the law.
#
# The file is checked as CODE, not as text: SQL line comments are stripped first,
# because this project's migrations document the rules they follow and the
# documentation must not trip the assertions.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MIGRATIONS="$ROOT/supabase/migrations"
POLICIES="$MIGRATIONS/00009_website_read_policies.sql"
PUBLIC_TRAINER_POLICIES="$MIGRATIONS/00038_public_trainer_profile.sql"
PROFILE_ONLY_POLICIES="$MIGRATIONS/00042_profile_only_coming_soon.sql"
WEBSITE_SRC="$ROOT/website/src"

RED=$'\033[31m'; GREEN=$'\033[32m'; DIM=$'\033[2m'; OFF=$'\033[0m'
fail=0

for path in "$POLICIES" "$PUBLIC_TRAINER_POLICIES" "$PROFILE_ONLY_POLICIES"; do
  if [ ! -f "$path" ]; then
    printf '%sFAIL%s migration missing: %s\n' "$RED" "$OFF" "${path#"$ROOT"/}"
    exit 1
  fi
done

# Comments are documentation, not policy. Drop them before asserting.
CODE="$({
  sed 's/--.*$//' "$POLICIES"
  sed 's/--.*$//' "$PUBLIC_TRAINER_POLICIES"
  awk '
    /^create policy horse_profile_publications_read_published/ { show = 1 }
    show { print }
    show && /;/ { show = 0 }
    /^grant select on public[.]horse_profile_publications/ { print }
  ' "$PROFILE_ONLY_POLICIES"
} | tr '\n' ' ' | tr -s ' ')"

# The seven policies the law rules: the original public/read-own set plus the
# published-trainer projection. Spelled out whole so a reordered or reworded
# statement is a failure rather than a near miss.
EXPECTED=(
  'create policy trainers_read_public on public.trainers for select using (true);'
  'create policy owners_read_public on public.owners for select using (true);'
  'create policy horses_read_public on public.horses for select using (true);'
  'create policy dsls_read_published on public.dsls for select using (published = true);'
  'create policy accounts_read_own on public.accounts for select using (auth.uid() = id);'
  'create policy sales_read_own on public.sales for select using (auth.uid() = user_id);'
  'create policy parties_read_public_trainer on public.parties for select to anon, authenticated using (public.is_public_trainer(id));'
  'create policy horse_profile_publications_read_published on public.horse_profile_publications for select using (published = true);'
)

for want in "${EXPECTED[@]}"; do
  case "$CODE" in
    *"$want"*) ;;
    *)
      printf '%sFAIL%s policy missing or drifted:\n  %s\n' "$RED" "$OFF" "$want"
      fail=1
      ;;
  esac
done

# The grants that make those policies reachable. Without them the policy is inert
# and the site fails with 42501 instead of returning rows. Public tables go to
# anon; accounts and sales go to authenticated only. Parties receives only the
# approved public-trainer columns, never contact or other.
GRANTS=(
  'grant select on public.trainers to anon, authenticated;'
  'grant select on public.owners to anon, authenticated;'
  'grant select on public.horses to anon, authenticated;'
  'grant select on public.dsls to anon, authenticated;'
  'grant select on public.accounts to authenticated;'
  'grant select on public.sales to authenticated;'
  'grant select (id, display_name, company, location, website, bio, achievements, x_url, facebook_url, instagram_url, links) on public.parties to anon, authenticated;'
  'grant select on public.horse_profile_publications to anon, authenticated;'
)

for want in "${GRANTS[@]}"; do
  case "$CODE" in
    *"$want"*) ;;
    *)
      printf '%sFAIL%s grant missing; the policy it backs is inert:\n  %s\n' "$RED" "$OFF" "$want"
      fail=1
      ;;
  esac
done

# Exactly this set. An unlisted policy would widen the public read surface silently.
declared="$(grep -o 'create policy' <<<"$CODE" | wc -l | tr -d ' ')"
if [ "$declared" -ne "${#EXPECTED[@]}" ]; then
  printf '%sFAIL%s migration declares %s policies, the ruling is %s\n' \
    "$RED" "$OFF" "$declared" "${#EXPECTED[@]}"
  fail=1
fi

# Policies only. Tables and RLS flags belong to 00001-00008 and are not repeated.
if grep -nE '\b(create|drop|alter)[[:space:]]+table\b|enable[[:space:]]+row[[:space:]]+level[[:space:]]+security' <<<"$CODE" >/dev/null; then
  printf '%sFAIL%s migration touches a table or re-enables RLS; it adds policies only\n' "$RED" "$OFF"
  grep -nE '\b(create|drop|alter)[[:space:]]+table\b|enable[[:space:]]+row[[:space:]]+level[[:space:]]+security' <<<"$CODE" | head -3
  fail=1
fi

# No migration prefix may be shared (PLAN.md:243, :315).
others="$(find "$MIGRATIONS" -maxdepth 1 -type f -name '00009*' ! -name '00009_website_read_policies.sql' | wc -l | tr -d ' ')"
if [ "$others" -ne 0 ]; then
  printf '%sFAIL%s another migration shares the 00009 prefix\n' "$RED" "$OFF"
  find "$MIGRATIONS" -maxdepth 1 -type f -name '00009*' ! -name '00009_website_read_policies.sql'
  fail=1
fi

# The client fence. `published` lives only on `dsls`; reaching horses, trainers,
# owners or parties directly bypasses the published-DSL boundary.
if grep -rnE "\.from\([[:space:]]*['\"](horses|trainers|owners|parties)['\"]" "$WEBSITE_SRC" >/dev/null 2>&1; then
  printf '%sFAIL%s direct read of a fenced table under website/src/\n' "$RED" "$OFF"
  grep -rnE "\.from\([[:space:]]*['\"](horses|trainers|owners|parties)['\"]" "$WEBSITE_SRC" | head -3
  printf '%s     %s\n' "$DIM" "read dsls and embed the horse instead; see website/src/lib/listings.ts" "$OFF"
  fail=1
fi

if [ "$fail" -ne 0 ]; then
  printf '%sread policy enforcement: FAILED%s\n' "$RED" "$OFF"
  exit 1
fi

printf '%sread policy enforcement: clean%s %s(%s policies, %s grants, no direct reads)%s\n' \
  "$GREEN" "$OFF" "$DIM" "${#EXPECTED[@]}" "${#GRANTS[@]}" "$OFF"
