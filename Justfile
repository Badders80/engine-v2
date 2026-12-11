# Boot local website (http://localhost:3000) and engine (http://127.0.0.1:3001) together.
dev:
	#!/usr/bin/env bash
	set -euo pipefail
	trap 'kill 0 2>/dev/null || true' EXIT INT TERM
	pnpm --filter engine dev &
	pnpm --filter website dev &
	wait

# Fast structural fences (<2s). Safe default for docs/config changes.
check-fences:
	bash scripts/assert-no-anti-patterns.sh
	bash scripts/assert-operations-doc.sh
	bash scripts/assert-design-tokens.sh
	bash scripts/assert-read-policies.sh
	bash scripts/assert-search-layer.sh
	bash scripts/assert-legal-templates.sh
	bash scripts/assert-purchase-fences.sh
	bash scripts/assert-email-fences.sh
	bash scripts/assert-release-automation.sh

# Fast website-only local gate (~3-5s). Let PR CI run the cold Next build.
check-web: check-fences
	pnpm --filter website run typecheck
	pnpm --filter website run lint
	pnpm --filter website run test

# Fast engine-only local gate. Let PR CI run the cold build + SQL gate.
check-engine: check-fences
	pnpm --filter engine run typecheck
	pnpm --filter engine run lint
	pnpm --filter engine run test

# Full repo gate (both Next builds + all tests). Reserve for cross-workspace,
# root config, build, or contract changes.
check:
	pnpm verify

# The legal package gate is intentionally separate from `pnpm verify`, which
# must stay usable without Python PDF tooling.
#
# Run all local release checks.
release-check:
	pnpm verify
	bash scripts/legal-package-dod.sh
	bash scripts/assert-release-automation.sh

# Ship a release through the protected PR and deployment path.
ship message *args:
	bash scripts/ship.sh "{{message}}" {{args}}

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
