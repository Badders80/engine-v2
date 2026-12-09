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

The script refuses to run unless `main` exposes at least one required GitHub check. It never stages the working tree itself: stage only the intended paths before invoking it. Unstaged tracked files and untracked files stop a real release.

## Ship command

Supported modes:

- default: website plus engine when engine-related paths changed
- `--web-only`: reject engine-related changes and release the website only
- `--engine-only`: reject website-source changes and release the engine only
- `--allow-migration`: permit migration files in the PR; this never applies them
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

Secrets required by the workflow are `SUPABASE_ACCESS_TOKEN` and `SUPABASE_DB_PASSWORD`. The Owner must add them before the workflow can run. Supabase MCP, when used, remains read-only for diagnosis and is never a production write path.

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
