# Cloud preview and local-development rollback

Status: Sprint 03 Slice A contract. No deployment or cloud mutation is performed here.

## Scope

This procedure rolls back the website application and returns to the existing local
development environment. It does not restore or reset cloud data, reverse migrations,
delete auth users or run a production cutover. Database durability and offsite restore
belong to a later launch-assurance slice.

## Command roots

- Implementation root: `/home/evo/evolution/engine_v2/website`
- App directory: `/home/evo/evolution/engine_v2/website/website`
- Sprint evidence root: `/home/evo/sandbox/mvp/sessions/sprints/03-persistent-website`
- Sprint governance root: `/home/evo/sandbox/mvp`

## Preconditions

Before changing any deployment or local process, record:

- current preview URL, Vercel project ID and deployment ID;
- previous known-good preview URL and deployment ID;
- implementation branch and commit;
- cloud Supabase project ref and migration version;
- local `.env.local` modification time and variable names only;
- local Supabase, engine and website process status.

Do not print values for keys, cookies or connection strings.

## Preview deployment rollback

Use this when a preview is unhealthy, points at the wrong Supabase project or fails a
Slice C/D gate.

1. Identify the current and previous deployments:

   ```bash
   cd /home/evo/evolution/engine_v2/website/website
   vercel inspect <current-preview-url>
   vercel inspect <previous-known-good-preview-url>
   ```

2. Roll back to the previous known-good deployment using the Vercel dashboard or:

   ```bash
   vercel rollback <previous-known-good-deployment-id>
   ```

3. Verify the restored deployment:

   ```bash
   curl -sS -o /dev/null -w '%{http_code}\n' <restored-preview-url>/
   curl -sS -o /dev/null -w '%{http_code}\n' <restored-preview-url>/marketplace/mulan-the-brave
   ```

4. Restore the current audited deployment when it is healthy, then inspect it again.

Expected result: the previous preview serves the expected public pages and cloud
target, and the audited deployment can be restored without changing cloud data.

If the rollback cannot identify a known-good deployment, stop. Do not point preview at
localhost or a disposable database to manufacture a pass.

## Local-development rollback

Use this when preview work has changed tooling assumptions or when the operator needs
to prove local development remains independent of cloud Preview configuration.

1. Confirm the existing `website/.env.local` is unchanged. Do not copy Preview values
   into it.

2. From the implementation root, confirm or start local Supabase:

   ```bash
   cd /home/evo/evolution/engine_v2/website
   supabase status
   supabase start
   ```

3. Run the local engine and website in separate terminals:

   ```bash
   cd /home/evo/evolution/engine_v2/website
   pnpm -C engine dev
   ```

   ```bash
   cd /home/evo/evolution/engine_v2/website
   pnpm -C website dev
   ```

4. Verify local pages and the database gate:

   ```bash
   curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/
   curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/marketplace/mulan-the-brave
   just verify-db
   ```

Expected result: the local website renders Mulan from local Supabase and the local
database gate passes. Local development remains independently configurable from the
Vercel Preview environment.

## Cloud-data guard

Rollback does not authorise a cloud reset. Capture before and after read-only values
for schema version, sales count, checkout count and Mulan inventory. Recorded values
must be unchanged unless a separately approved slice changed them.

## Stop conditions

Stop for Owner disposition when:

- the known-good deployment cannot be identified;
- rollback changes the cloud target or local `.env.local`;
- cloud counts or inventory change unexpectedly;
- a private key appears in a website environment or log;
- local Supabase requires a destructive reset to recover;
- the procedure starts to require a production alias, DNS or engine deployment.

## Evidence

Save commands, exit status, HTTP status and deployment IDs in the current sprint's
`evidence/slice-e-rollback.log`. Include screenshots or HTML assertions for the
restored preview and local page. Redact all cookies, tokens and connection strings.
