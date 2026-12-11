# Evolution Stables — Engine V2

Monorepo for the Evolution Stables public investor storefront, private DSL Engine, and authoritative database schema.

## Workspace layout

| Path | Role | Production runtime |
|---|---|---|
| `website/` | Public investor storefront, horse profiles, purchase UI, MyStable | Vercel (`evolution-3-0` → `https://www.evolutionstables.nz`) |
| `engine/` | Private operator console, pricing authority, legal pack compiler, Stripe Identity/Checkout & webhooks | Fly.io (`engine-curious-dew-5954`) behind Cloudflare Access |
| `supabase/` | Authoritative Postgres migrations, RLS read policies, local config & seeds | Supabase (`sjzhbssggonojtodcuzb`) |
| `scripts/` | Executable fence assertions (`assert-*.sh`), SQL probes (`probe-*.sql`), and `ship.sh` | GitHub Actions (`ci.yml`) & local pre-commit |

## Trust-floor invariants

Every change must preserve five mechanically enforced boundaries:

1. **No oversell** — stake holds and sales cannot exceed remaining allocation (`scripts/probe-*.sql`).
2. **No silent sale** — every settled payment writes one immutable sale row or records an explicit exception; sales are append-only.
3. **Frozen, verifiable Investor Pack** — PDS + SA templates (`engine/`) carry pinned SHA-256 checksums (`scripts/assert-legal-templates.sh`) and compile to a reproducible PDF (`scripts/legal-package-dod.sh`).
4. **Strict storefront / engine separation** — `website/` holds no Stripe or service-role secrets, imports nothing from `engine/`, and performs zero pricing math or legal compilation (`scripts/assert-purchase-fences.sh`, `scripts/assert-read-policies.sh`).
5. **Enforced visual tokens** — all colours, typography, and spacing in `website/src` derive from `website/DESIGN.md` and `website/src/app/globals.css` (`scripts/assert-design-tokens.sh`).

## In-repo authorities

- Visual rulings & token system: `website/DESIGN.md`
- Product scope & UX principles: `website/PRODUCT.md`
- Operator procedures & commercial rules: `engine/OPERATIONS.md`
- Release flow, credential boundaries & rollback: `website/docs/RELEASE-PROCESS.md`

## Production suppliers

Live secret values live only in the named provider or gitignored local `.env.local` files; key names are documented in `website/.env.example` and `engine/.env.example`.

| Capability | Provider & stable ID |
|---|---|
| Source & CI | GitHub `Badders80/engine-v2` (protected `main`, required `verify` check) |
| Public storefront | Vercel `evolution-3-0` (`https://www.evolutionstables.nz`, root directory `website`) |
| DSL Engine | Fly.io `engine-curious-dew-5954` |
| Database & Auth | Supabase `sjzhbssggonojtodcuzb` (schema owned strictly by `supabase/migrations/`) |
| KYC & Payments | Stripe (Evolution Stables Limited — secrets in Fly only) |
| Transactional email | Resend (`evolutionstables.nz` — secrets in Fly only) |
| DNS, Media & Access | Cloudflare DNS (`evolutionstables.nz`), R2 (`evolution-v2-horse-images`, `evolution-v2-legal-archive`), Cloudflare Access |

## Daily workflow

```bash
# 1. Local stack (local Docker Supabase + engine:3001 + website:3000)
supabase start
just dev

# 2. Fast blast-radius checks during development
just check-fences   # structural, design, RLS, legal, and boundary fences (<2s)
just check-web      # fences + website typecheck, lint, and unit tests (~7s)
just check-engine   # fences + engine typecheck, lint, and unit tests

# 3. Full cross-workspace / database gates (when touching shared configs, engine, or SQL)
just check          # full pnpm verify (both Next builds + all tests)
just verify-db      # local Supabase SQL probes + narrative parity

# 4. Ship through protected PR + CI verify + auto-merge
git add -- <paths>
scripts/ship.sh "feat: concise summary"
```

Production database migrations are never applied automatically on merge; run `.github/workflows/production-migrations.yml` manually per `website/docs/RELEASE-PROCESS.md`.
