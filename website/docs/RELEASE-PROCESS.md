# Production release process

The supported release entry point is:

```bash
git add -- <paths>
scripts/ship.sh "feat: describe the change"
```

The script verifies the staged release, commits it, pushes the branch, opens or reuses a pull request, waits for required checks, merges it, waits for main CI and the relevant deployment providers, runs smoke checks, and writes a machine-readable receipt.

Use `scripts/ship.sh "message" --dry-run` to inspect the plan without committing, pushing, merging, deploying, or writing a receipt.

## Protected branch flow

`main` requires a pull request and the successful GitHub Actions check context `verify` (`ci / verify` in the workflow/job display). Force pushes and branch deletion are blocked, and the rules apply to administrators so the route cannot be bypassed casually.

Pull requests run repository fences on every PR and classify changed paths into parallel domain gates: website checks and build (`website/**`, root manifests, CI), engine checks, build and legal package gate (`engine/**`, legal scripts, root manifests, CI), and the local Supabase/SQL gate (`supabase/**`, `engine/**`, DB scripts, root manifests, CI). A lightweight aggregate job named `verify` requires every applicable gate to succeed and every unapplicable gate to remain cleanly skipped. Branch pushes are limited to `main` and the long-lived `dsl-sidequest` integration branch (which runs all gates).

After merge, the main CI job does not repeat tests, builds or migrations. It verifies that the landed two-parent merge commit has the same tree as merging the PR head into its recorded base, that the PR is merged into `main`, and that the PR head carries a successful `verify` check. The job retains the `ci` workflow and `verify` check identity required by deployment automation.

The script refuses to run unless `main` exposes at least one required GitHub check. It never stages the working tree itself: stage only the intended paths before invoking it. Unstaged tracked files and untracked files stop a real release.

## Ship command

Supported modes:

- default: website plus engine when engine-related paths changed
- `--web-only`: reject engine-related changes and release the website only
- `--engine-only`: reject website-source changes and release the engine only
- `--allow-migration`: permit migration files in the PR; this never applies them
- `--full-check`: force full local `just release-check` even for website-only or docs-only changes (by default local pre-push checks scope to `just check-web` or `just check-fences` and let PR CI run the cold production build)
- `--receipt-dir PATH`: write the receipt somewhere other than `out/releases`
- `--merge-method merge|squash|rebase`: choose the repository merge strategy

The receipt contains the merge commit, PR URL, changed paths, main CI URL and conclusion, Vercel deployment ID/status, Fly release and health when applicable, smoke results, timestamp, and whether a production migration remains required.

## Vercel deployment ownership

The production project is `evolution-3-0`, connected to `Badders80/engine-v2`, with root directory `website` and production branch `main`.

Pull requests receive previews. A merge to `main` triggers a production deployment only after branch protection has required successful CI. Production is `https://www.evolutionstables.nz`.

The smoke contract accepts the login entry resolving to `/login` or the canonical `/mystable?auth=signup` destination.

Rollback:

```bash
vercel ls evolution-3-0
vercel rollback <previous-ready-deployment-id>
curl --fail https://www.evolutionstables.nz/
```

## Fly engine deployment

`deploy-engine.yml` runs after a successful `ci` run on `main`. It deploys only when the merged change touches `engine/**`, `Dockerfile`, `fly.toml`, or root package/pnpm metadata.

It runs:

```bash
flyctl deploy --remote-only --app engine-curious-dew-5954
```

The workflow waits for `https://engine-curious-dew-5954.fly.dev/api/health` to return `{"ok":true}` before reporting success. It requires the repository secret `FLY_API_TOKEN`.

Rollback:

```bash
/home/evo/.fly/bin/flyctl releases --app engine-curious-dew-5954
/home/evo/.fly/bin/flyctl releases --app engine-curious-dew-5954 --json
/home/evo/.fly/bin/flyctl deploy --image <previous-image> --app engine-curious-dew-5954
```

Prefer the Fly dashboard rollback when the previous image reference is already known.

## Production migration boundary

`production-migrations.yml` is never connected to ordinary website or engine releases. Run it manually from `main` with:

- `migrate=true`
- `backup_confirmation=BACKUP VERIFIED`
- approval of the `production-migrations` environment

It runs release checks and the local SQL gate, links project `sjzhbssggonojtodcuzb`, creates and uploads a verified database dump, lists pending migrations, lints the production schema, and only then runs one `supabase db push`.

Secrets required by the workflow are `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`. Both are configured in GitHub Actions. Supabase MCP, when used, remains read-only for diagnosis and is never a production write path.

## Credential ownership

Provider storage is authoritative; local copies exist only for authenticated operator tooling. Never copy a value into source, a receipt or a workflow log.

GitHub Actions, used only by release automation:

- `FLY_API_TOKEN` — sourced from the authenticated Fly CLI profile in `~/.fly/config.yml`. Rotate with `fly tokens create deploy --app engine-curious-dew-5954`, then replace this secret.
- `SUPABASE_ACCESS_TOKEN` — sourced from `~/.supabase/access-token`. Rotate through the Supabase account access-token settings, then replace this file and the GitHub secret.
- `SUPABASE_DB_PASSWORD` — sourced from `~/.supabase/pilots/sjzhbssggonojtodcuzb.dbpass`. Rotate through Supabase database settings, then update this file, the GitHub secret and any runtime that connects directly to Postgres.
- `ENGINE_EXPIRE_URL` and `ENGINE_EXPIRE_TOKEN` — the scheduled hold-expiry endpoint and its bearer token. Rotate the token on Fly, then update this secret.

Runtime:

- Vercel project `evolution-3-0` owns the website's production environment, including Supabase public keys, Google OAuth, Cloudflare Access service credentials and the engine bridge token.
- Fly app `engine-curious-dew-5954` owns the engine's Supabase service role, Stripe, Resend and operator credentials.
- Supabase owns database, Auth, Storage and provider secrets. Database schema remains migration-owned, not dashboard-owned.

Local operator files:

- Ignored `.env.local` files and credential stores must remain mode `0600`.
- `pnpm verify` and release checks inspect names and contracts, never secret values.

## Release receipt

Receipts are written under `out/releases/` by default. `out/` is gitignored. To place receipts in a record repository, pass an explicit directory:

```bash
scripts/ship.sh "fix: release note" --receipt-dir /home/evo/sandbox/mvp/releases
```

No sprint `STATE.md` path is hard-coded. Updating another repository is always an explicit path choice.

## Rollback

Website: redeploy the previous ready Vercel production deployment and run the homepage/login smoke checks.

Engine: deploy the previous Fly image/version and require `/api/health` to be healthy.

Database: restore from the uploaded migration backup or a provider backup. Never run `supabase db reset` against production. Database rollback is a separate incident action and is not automated by `ship.sh`.
