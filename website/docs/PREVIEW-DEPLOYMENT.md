# Persistent website preview contract

Status: Sprint 03 Slice A contract. The preview is not deployed by this document.

## Purpose

This contract configures a Vercel preview for the accepted website baseline against
the accepted cloud Supabase pilot without changing local development. Sprint 03 is
read/auth/RLS/rollback work only: buying is disabled and the engine is not hosted.

Authority:

- `/home/evo/sandbox/mvp/LAUNCH-DOD.md`
- `/home/evo/sandbox/mvp/sessions/sprints/03-persistent-website/PLAN.md`
- `website/PRODUCT.md`

## Command roots

- Implementation root: `/home/evo/evolution/engine_v2/website`
- Next.js app: `/home/evo/evolution/engine_v2/website/website`
- Sprint root: `/home/evo/sandbox/mvp/sessions/sprints/03-persistent-website`
- Sprint governance root: `/home/evo/sandbox/mvp`

Run `pnpm`, build, repository and secret-scan commands from the implementation root.
Run `just -f sessions/sprints/justfile ...` only from the MVP root. Run preview
HTTP/HAR evidence commands from the Sprint root.

## Environment matrix

Record names and observations, never private values.

| Variable | Local development | Vercel Preview | Notes |
|---|---|---|---|
| `WEBSITE_SUPABASE_URL` | Local Supabase API URL | `https://<cloud-project-ref>.supabase.co` | Never localhost in Preview |
| `WEBSITE_SUPABASE_ANON_KEY` | Local anon key | Cloud publishable/anon key | Publishable only |
| `WEBSITE_R2_PUBLIC_URL` | Existing local/optional value | Approved public R2 origin | No R2 credentials |
| `WEBSITE_ENGINE_URL` | Existing local engine origin | **Unset** | No remote engine in Sprint 03 |
| `WEBSITE_BUY_ENABLED` | Existing local value | `false` | Missing/false means fail closed |
| `WEBSITE_PREVIEW_STACK` | Unset | Unset | Fixture stack is not preview evidence |

The accepted preview project ref is `sjzhbssggonojtodcuzb`. The cloud URL is public;
the publishable key is retrieved from the Supabase project settings and entered only
into Vercel or a local gitignored environment file.

Local development remains in `website/.env.local`. Preview values belong only in the
Vercel project's Preview scope. Never copy Preview values into `.env.local`, and never
copy local values into Preview.

## Secret boundary

The website must never contain `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET` or R2 upload credentials. The website uses the publishable key
under RLS; service-role access remains engine-only.

Do not place secrets in this document, committed env files, screenshots, command logs,
HAR files or error messages. Supabase Auth access tokens and cookies are evidence by
metadata only; never record their values.

## Vercel project contract

- Provider: Vercel.
- Project root directory: `website/` within the implementation repository.
- Framework: Next.js.
- Package manager: pnpm workspace root at the implementation repo root.
- Deployment type for Sprint 03: preview only.
- Production alias and production environment: out of scope.

Create or link the project from the app directory:

```bash
cd /home/evo/evolution/engine_v2/website/website
vercel link
```

Configure Preview-scope variables through the Vercel dashboard or CLI. Use the names
from the matrix. `WEBSITE_ENGINE_URL` must be absent rather than set to an empty local
placeholder. Confirm the resulting variable names without printing values:

```bash
vercel env ls preview
```

Deploy a preview only when Slice B has completed and been audited:

```bash
cd /home/evo/evolution/engine_v2/website/website
vercel deploy
vercel inspect <preview-url>
```

Record the project ID, deployment ID, deployed commit and preview URL in the current
sprint evidence. Do not promote the deployment to production.

## Preview verification

The expected public surfaces are:

- `/`
- `/marketplace`
- `/marketplace/mulan-the-brave`

Each must return HTTP 200 and show Mulan content from the cloud pilot. Deployed HTML
must not contain `localhost`, `127.0.0.1`, the local Supabase API port or a localhost
engine URL.

With `WEBSITE_BUY_ENABLED=false`, the listing must not show Buy Now. Direct
`/marketplace/mulan-the-brave/invest` must return a server-rendered disabled surface
carrying `data-purchase-state="disabled"`, and it must produce no `/api/purchase/*`
network request. This boundary is implemented and gated in Slice C.

## Failure handling

Stop and record the condition when:

- any Preview request points to a localhost service;
- the cloud project is not the accepted pilot;
- the publishable key is missing or a private key appears in the website;
- `WEBSITE_BUY_ENABLED` is not exactly `false` for preview;
- `WEBSITE_ENGINE_URL` is present;
- the public page fails or renders a different content source;
- a purchase request occurs while buying is disabled.

No credential or environment value should be invented to bypass a gate.
