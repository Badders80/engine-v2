# Boot local website (:3000), engine (:3001), and Stripe test webhook forwarding together.
dev:
	#!/usr/bin/env bash
	set -euo pipefail
	trap 'kill 0 2>/dev/null || true' EXIT INT TERM
	STRIPE_KEY=""
	if [ -f engine/.env.local ]; then
		STRIPE_KEY="$(grep -E '^STRIPE_SECRET_KEY=' engine/.env.local | tail -n 1 | cut -d= -f2- | sed -E 's/#.*//; s/^[[:space:]]+//; s/[[:space:]]+$//; s/^"(.*)"$/\1/; s/^'\''(.*)'\''$/\1/' || true)"
	fi
	if command -v stripe >/dev/null 2>&1 && [[ "$STRIPE_KEY" == sk_test_* ]]; then
		STRIPE_EVENTS="checkout.session.completed,checkout.session.expired,payment_intent.payment_failed,invoice.payment_failed,customer.subscription.updated,customer.subscription.deleted,identity.verification_session.verified,identity.verification_session.processing,identity.verification_session.requires_input,identity.verification_session.canceled"
		WEBHOOK_SECRET="$(stripe listen --api-key "$STRIPE_KEY" --events "$STRIPE_EVENTS" --print-secret)"
		echo "dev: Stripe test webhook forwarding -> http://127.0.0.1:3001/api/stripe/webhook"
		stripe listen --api-key "$STRIPE_KEY" --events "$STRIPE_EVENTS" --forward-to http://127.0.0.1:3001/api/stripe/webhook &
		STRIPE_WEBHOOK_SECRET="$WEBHOOK_SECRET" pnpm --filter engine dev &
	else
		echo "dev: starting without stripe listen (needs stripe CLI + sk_test_ key in engine/.env.local)"
		pnpm --filter engine dev &
	fi
	echo "dev: website http://localhost:3000 | preview http://localhost:3000/marketplace/mulan-the-brave/invest?preview=1"
	pnpm --filter website dev &
	wait

# Provision or switch the local test buyer (unverified|pending|verified|failed) and optionally reset Mulan.
dev-buyer *args:
	bash scripts/dev-buyer.sh {{args}}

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
