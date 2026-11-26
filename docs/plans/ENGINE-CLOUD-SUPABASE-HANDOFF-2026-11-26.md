# V2 DSL Engine Cloud Handoff — Definition of Done

Date: 2026-11-26

Status: PASS_WITH_ACCEPTED_WARNING

Completed: 2026-11-26

## Scope lock

This plan defines Chunk 7 only. It preserves the accepted Chunks 0–6 evidence and
narrows the final handoff to the **V2 DSL Engine and its cloud database as the
engine SSOT**. Persistent V2 Website plumbing and deployment are deferred. The
engine runtime connection to cloud is in scope; hosting the engine application
on remote infrastructure is a separate deployment decision.

## Done

The V2 DSL Engine runs against the durable, reproducible cloud V2 Supabase pilot,
its data and RLS surfaces match the approved manifest, and an operator can stop
using the local Supabase instance without losing the pilot's source of truth.

## Accepted inputs

- Pilot project: `sjzhbssggonojtodcuzb`
- Schema: `00033`
- Counts: 6 horses, 4 parties, 5 role rows, 1 DSL, 1 Published DSL, 0 sales,
  0 checkouts
- Chunk 4 cloud replay and seed: accepted, 18/18 checks
- Chunk 5 temporary application smoke: accepted, 27/27 checks; not the permanent
  website connection
- Chunk 6 isolated durability proof: accepted, 89/89 checks
- Disposable project `bnxytinikttypaxixemw`: paused after proof
- Scoped local source hash: `c90b902d0ca917989f8e0ae7a22e0ae4666aabd24b4f48907054224eb40adf2a`

## Chunk 7 — final engine cloud handoff

1. Review only the mergeable engine, database, seed, migration and cloud-runner
   changes. Exclude the dirty permanent-website SSR/middleware work.
2. Resolve unrelated dirty files by preserving them outside the engine release
   commit; do not reset or overwrite them.
3. Run `pnpm verify`.
4. Run the local database gate with `just verify-db` or the documented explicit
   database URL override.
5. Run an independent Tier A audit over the engine-cloud diff and resolve or
   record any residual risk.
6. Verify the final linked cloud target, schema, counts, parity evidence, RLS
   evidence, backup identity and restore/reset evidence.
7. Exercise and document engine rollback between cloud and local Supabase.
8. Verify the V2 Website's persistent configuration and deployment were not
   changed. Record `website_plumbing: DEFERRED`.
9. Update `CONTINUE.md`, `PILOT_STATE.json` and the MVP ledger with the reviewed
   commit, final gate results and deferred website milestone.

## Exit gate

- Reviewed engine-focused commit exists.
- `pnpm verify` passes.
- Database gate passes at `00033`.
- Cloud pilot is `ACTIVE_HEALTHY` with the accepted counts and parity.
- Cloud and local rollback are documented and exercised.
- No secrets, production DNS/traffic changes or website deployment changes exist.
- Chunk 7 evidence packet records the engine SSOT acceptance and website deferral.

## Out of scope

- Pointing the persistent V2 Website at the cloud pilot.
- Merging the dirty SSR/middleware website integration.
- Hosting/deploying the engine application on remote infrastructure.
- Website deployment, production traffic or DNS.
- Additional DSL publication.
- Live payments, KYC, completed sales or additional legal-document changes.
- In-place destructive resets of local Supabase or the active cloud pilot.
