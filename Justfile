# Repo gate. `just check` is what dispatch runs on a worktree.
check:
	pnpm verify

# Run the local release checks shared with GitHub CI.
#
# The legal package gate is intentionally separate from `pnpm verify`, which
# must stay usable without Python PDF tooling.
release-check:
	pnpm verify
	bash scripts/legal-package-dod.sh

# Local-only parity gate. Not part of `check` or `pnpm verify`: CI and
# worktrees may have no Postgres. Run it where the local Supabase stack is up.
#
# The brief calls this `just check:db`, but just 1.21.0 rejects ':' in a recipe
# name, so the recipe is `check-db`. Same command, legal name.
check-db:
	bash scripts/check-db.sh
alias db := check-db

# The SQL gate. Runs every scripts/probe-*.sql against the local stack, then
# the narrative parity check. Refuses a non-local database, asserts the schema
# version, and takes an advisory lock so two runs cannot collide.
#
# Not part of `check` or `pnpm verify`: CI runs it in the verify job after
# `pnpm verify`, with `supabase start`; locally it is best-effort.
verify-db:
	bash scripts/verify-db.sh
alias vdb := verify-db
