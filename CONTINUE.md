# CONTINUE — engine-v2 website

> Shape (LOCKED): **Next action · State · Ledger · Blocked**. Chat is not storage.

**Next action:** Close Sprint 12 with Owner visual acceptance of the purchase flow
on production `8483923`. Sprint 11 is merged and live, the real Stripe Identity
name-capture walk passed, and the tracked polish items are closed in code.

## State — 2026-12-11

- **Production matches `main` (`8483923`); no deployment drift.**
  - Website: Vercel production `dpl_hCqmVb9KsPPrard7sJx5NBH9QSQQ`, built from
    `8483923`, aliased to `https://www.evolutionstables.nz`; GitHub Production
    deployment reports `success` and the live site returns `200`.
  - Engine: Fly `engine-curious-dew-5954` **`v36`** (rollback `v35`), image label
    `GH_SHA=e2ba784`. `git diff e2ba784..main` over `engine/`, `Dockerfile`,
    `fly.toml` and the package manifests is empty, so no engine change is
    waiting to deploy.
  - Prod Supabase `sjzhbssggonojtodcuzb` is at migration `00044`, identical to the
    newest local migration (`kyc_outcomes`, `kyc_identity_name`).
  - CI for `8483923` passed: both the `ci` gate and the `deploy-engine`
    workflow completed `success`.
- **Sprint 11 is merged and live.** PR #5 (`release/sprint-11-slice-5-promotion`,
  `1562681` / `d089800`) carried the identity-first flow, KYC outcomes and
  confirmation/MyStable treatment into `main`. Migrations `00043` and `00044`
  are applied in production; the real Stripe Identity walk produced
  `kyc_status = verified`, `kyc_identity_name = ALEXANDER RICHARD BADDELEY`
  (audit source) and `kyc_verified_name = ALEXANDER BADDELEY` (contract name).
- **Sprint 12 visual work is shipped.** PR #9 (`36dcbf1`) delivered the visual
  contract, identity gate states, documents-own-the-pane, completion alignment
  and typography/figure unification; PR #10 (`9aad718`) restored document
  scrolling and step rhythm.
- **Purchase sheet fixes are live.** PR #11 (`0247727`) gave the sheet one money
  treatment; PR #12 (`8483923`) added `$` to the sheet figures and whitened the
  breakdown labels, with matching test updates.
- **CI was simplified** in PR #8 (`762b51e`): one full release gate on PRs and
  `dsl-sidequest`, plus a tree-identity check on merged `main`. Engine buyer
  transactional email polish shipped in PR #7 (`e2ba784`, Fly `v36`).

## State — 2026-12-08

- **Sprint 11 integration is EVIDENCE READY on `sprint-11/integration` at `bc5a0f6`.**
  - `bcebcbb` merged approved Slice 1 (`08ee746`) with identity-first `e759296`; Step 1 keeps the pinned sheet/two-up card grid and flow order is Terms → KYC → Documents → Payment → Confirmation.
  - `bc5a0f6` added recovery for verified accounts missing `kyc_verified_name`, corrected purchase sign-in to return to Terms, and removed confirm-name routing from active purchase entry.
  - Gate: `pnpm verify` exit 0; website 243 tests passed; engine 492 passed / 1 skipped; design/purchase fences clean; both builds pass.
  - Not merged to `main` and not deployed. Remaining provider gate: one real Stripe Identity walk confirming document `verified_outputs` yields the legal first/last name.
- **Profile-only Coming Soon live (`4f84a95`, Vercel `dpl_5Y91DD8a5xoJ2LMnpHLKvMn3FjZe`, Supabase schema `00042`).**
  - Lady Ketchikan is published from her existing horse profile with no DSL, no commercial terms and no buy path. `/marketplace/lady-ketchikan` returns `200`, shows `COMING SOON`, blurred pricing/return placeholders and `KEEP ME POSTED`.
  - Marketplace now contains Mulan `AVAILABLE`, Lady `COMING SOON`, and Prudentia/First Gear `COMPLETED`; Mulan remains `4.90%` remaining with the single pilot sale unchanged.
  - Gates: `pnpm verify` exit 0 (website `235`, engine `490` pass / `1` skip), `just verify-db` PASS, read-policy/search/purchase fences PASS.
- **Historical completed roster live (`3b2c72a`, Vercel `dpl_BPuodF5WhN3dcNjnNHhbCvh8hBRy`, Supabase schema `00041`).**
  - `Prudentia (NZ)` and `First Gear (NZ)` are published `completed` historical records with explicit provenance notes, null commercial terms, no buy path and no sale row.
  - Public routes `https://www.evolutionstables.nz/marketplace/prudentia` and `/marketplace/first-gear` return `200`; Lady Ketchikan remains unpublished (`404`); Mulan remains `available` at `4.90%` with the single pilot sale unchanged.
  - Gates: `pnpm verify` exit 0 (website `234`, engine `490` pass / `1` skip), `just verify-db` PASS, live Marketplace returns Mulan `AVAILABLE` plus the two `COMPLETED` cards.
- **Post-cutover ops closeout COMPLETE (`c9d5fc1`, Fly `v31`).**
  - Archived `ES-DSL-2026-900020` (`107,365` bytes, `1.0.4`, `3e65c3fe…`) + manifest to private R2 (`evolution-v2-legal-archive/legal/ES-DSL-2026-900020/...`) after adding prod `sjzhbssggonojtodcuzb` and pinned `1.0.4` template checksums to `archive.ts` / `archive-executed-pack.ts`.
  - Sent `ES-DSL-2026-900020` executed Investor Pack via Resend (`01a25251-23f6-7860-b8cf-13fd7f28c798`), verified arrival in `baddeley0@gmail.com` (`1a252512d1237df9`), and recorded `investor_pack_delivery = sent` + `confirmation_email = sent` on prod `public.sale_followups`.
  - Fixed `purchase.ts` so initial `sale_written` marks `confirmation_email = sent` (preventing duplicate replay sends), deployed `ENGINE_EMAIL_*` Resend secrets + synced `ENGINE_EXPIRE_SECRET` on Fly `v31` (rollback `v30`), and wired GitHub Actions `expire-checkouts.yml` secrets (`run 47921134443` swept stale hold `ES-DSL-2026-900019` `open → expired`, restoring Mulan `stake_remaining` from `4.8%` to `4.9%` at `0.1%` increments).
  - Removed the two synthetic Sprint 03 `@example.com` accounts from prod `sjzhbssggonojtodcuzb` (leaving only `baddeley0@gmail.com` and `alex@evolutionstables.nz`). Gate: `pnpm verify` exit 0.

## State — 2026-12-07

- **Launch Phase F live walk PASSED (`ES-DSL-2026-900020`) and post-walk fixes are live (`4c4537b`).**
  - Live Stripe secrets deployed on Fly (`v24`→`v30`) and Stripe webhook destination `we_1TsXDLJ2fl0Q0SxYipaLCLIR` repointed to `https://engine-curious-dew-5954.fly.dev/api/stripe/webhook` (`Active`).
  - Whole-dollar final-figure ceiling rounding (`R-DISP-01`) shipped across `pricing.ts`, PDS/SA templates (`SHA256SUMS`), website UI, and prod Supabase `sjzhbssggonojtodcuzb` migration `00040_whole_dollar_rounding.sql` (`794826a`, `ce55197`, `31ce3bb`).
  - Owner live Google sign-in, Stripe Identity (`evt_1Ujtf6J2fl0Q0SxYmLR7ceUv` → `kyc_updated`), and `$33` live card checkout (`evt_1UjxJ6J2fl0Q0SxYB9xg9gZq` → `sale_written`) wrote `ES-DSL-2026-900020` (`0.1%`, `$33`, hashes `PDS 03d0d477…`, `SA cb041a51…`, `PDF 3e65c3fe…` `107,365` bytes, 3 `sale_followups` rows) and served the 15-page PDF from MyStable.
  - Post-walk hardening (`a534d76`, `4c4537b`): account-scoped 2h-TTL `localStorage` acceptance + exact declaration matching, Step 3 unblock + step-back nav, Stripe Identity live capture + biometric selfie (`require_live_capture=true`, `require_matching_selfie=true`), allocated `contractId` propagated into `compileBuyerDocuments` (`R-DOC-04`, zero `DRAFT` in executed headers), legal pack bumped to `1.0.5` (`900020` preserved at `1.0.4`), and ReportLab `LegalSans` bold family + Markdown `<br/>` breaks fixed.
  - Live stack: `main` @ `4c4537b`, Fly Engine `engine-curious-dew-5954` **`v30`** (rollback `v29`), Vercel Production `https://www.evolutionstables.nz` **`evolution-3-0-d2x27q2i4`** (rollback `evolution-3-0-5z9sblmv5`), prod Supabase `sjzhbssggonojtodcuzb` @ schema `00040`. Gates: `pnpm verify` exit 0 (website `232`, engine `488` pass / `1` skip), `just verify-db` PASS.
- **MVP Sprint 09 is COMPLETE and deployed to production.** Pre-09A legal
  lockstep (`a1c73aa`: SA Clauses 7.1/7.6/non-voting/8.2, PDS 6.2/19.5, 4
  canonical NZTR declarations) plus Slices `09A`–`09H` (`40f3007`) passed
  `pnpm verify`, `just verify-db`, desktop/mobile E2E walks, independent audit
  Round 1 PASS (`05c4b34`), and Owner acceptance (`de43996`).

## State — 2026-12-03

- **MVP Sprint 06 is COMPLETE after the independent 06E audit PASS.** Slices 0–E
  all passed: entry/auth, legal-name confirmation, KYC loop, purchase modal and
  public trainer read.
- Slice E is committed at `7775a399203c01232bfb77d43731f7222ebdd798`. Migration
  `00038_public_trainer_profile.sql` exposes trainer-only published profiles with
  approved columns; anon `contact` and `other` return `401/42501`.
- Clean Slice E gate: website 169 passed, engine 482 passed / 1 skipped, both
  builds; `verify-db` passes schema `00038`. The one axe `heading-order`
  best-practice note is explicitly accepted, with no WCAG violation.
- Sprint 06 has no remaining blocker. No sprint is active.
- Sprint 07 remains BLOCKED: Cloudflare zone/Access is unavailable and DNS remains
  at Metaname. Its PLAN v1.4 still awaits Owner acceptance.

## State — 2026-12-02

- **MVP Sprint 06 Slice A is evidence-ready.** Migration `00036_account_names.sql`
  adds first/last capture, makes `full_name` nullable, backfills only exact
  two-token legacy names and preserves every existing `full_name`.
- The signup trigger now accepts empty names, ignores Google display `name`,
  composes Google given/family names, preserves explicit legacy `full_name`, and
  always leaves `legal_name_confirmed_at` null at signup.
- Implementation commit is `04bdcd11ec2d0eccc278e3ec117c4a75e017ef75` on
  `purchase-journey-visual`.
- Gates pass: 5/5 targeted name-model tests; schema `00036`; `just verify-db`;
  149 website tests; 482 engine tests with 1 skipped; both production builds.
- No hosted database or purchase-flow change was made. Slice B remains gated on
  the independent Slice A audit and Google OAuth credentials.

## State — 2026-11-26

- **Chunk 7 is complete with one accepted operational warning.** The V2 DSL
  Engine cloud DB and runtime connection are accepted as the engine SSOT.
  `pnpm verify`, the local database gate and cloud-to-local rollback all pass.
  Kimi accepts the migration scope; its warning is limited to forced external
  termination potentially bypassing the pilot-restoration EXIT trap.
- **Cloud pilot Chunk 6 is ACCEPTED.** The isolated durability proof passes
  89/89 checks: data-only restore, FK/role integrity, restored parity and RLS,
  schema/data reset, 33-migration replay, two idempotent seed runs, replayed
  parity and RLS, pilot recovery and unchanged protected source.
- **Cloud V2 database is the accepted engine SSOT.** Active pilot
  `sjzhbssggonojtodcuzb` is `ACTIVE_HEALTHY` at schema `00033` with 6 horses,
  4 parties, 5 roles, 1 DSL, 1 Published DSL, 0 sales and 0 checkouts. Disposable
  project `bnxytinikttypaxixemw` is paused.
- **Hosted engine deployment is a separate decision.** Chunk 7 moves the engine
  runtime connection to cloud and proves the cloud DB as SSOT; deploying the
  engine application on remote infrastructure remains deferred.
- **Website scope is explicitly deferred.** Chunk 5 remains useful integration
  evidence, but its website process was started with temporary runtime cloud
  variables. Persistent V2 Website plumbing, deployment and cutover are not part
  of Chunk 7.
- **Protected local source is unchanged.** The scoped application-schema hash is
  `c90b902d0ca917989f8e0ae7a22e0ae4666aabd24b4f48907054224eb40adf2a`; the
  historical all-schema hash is `87022bbd77b62fff4a17926d0b09fed05b1f7fc4906ce366e576d12232450ee1`.

## State — 2026-11-25

- **Cloud pilot Chunks 4 and 5 are accepted.** Chunk 4 passes 18/18 checks on
  pilot `sjzhbssggonojtodcuzb` with 6 horses, 4 parties, 5 roles, 1 DSL, 0 sales
  and 0 checkouts. Chunk 5 passes 27/27 cloud smoke checks, including the
  browser walk, Mulan-only public visibility, private-row denial, disabled buying
  and a real draft Investor Pack PDF.
- **Chunk 5 gate:** `pnpm verify` passes; engine 434 passed / 1 skipped, website
  66 passed, both builds compile. The Supabase SSR read, cookie, and Vitest alias
  defects found during the walk are fixed in the worktree.
- **Chunk 6 is wrapped mid-proof.** Free-plan PITR and preview branches are
  unavailable. A data-only backup exists, disposable project
  `bnxytinikttypaxixemw` is paused, and the active pilot is healthy, relinked and
  still at 6/4/5/1/0/0. The saved Chunk 6 evidence is the earlier restore failure;
  rerun the fixed runner tomorrow.
- **Protected local source is unchanged:** normalized checksum
  `87022bbd77b62fff4a17926d0b09fed05b1f7fc4906ce366e576d12232450ee1`.

## State — 2026-11-24

- **V2 Marketplace and Horse Page visual polish committed on `website-visual-polish`
  (`63ff803`, isolated worktree `/home/evo/evolution/engine_v2-worktrees/website-visual-polish`):**
  - `/marketplace` rebuilt on live `dsls` -> `horses!inner` reads with `font-light`
    intro, `All Thoroughbreds / Available / Coming Soon` filter bar, stacked
    horizontal row cards using global `.listing-aperture` / `.listing-aperture-stage`
    (`210px` fixed height, `clamp(210px, 36%, 360px)` fluid width on `md+`, full-width
    `16:9` below `md`), `hover:-translate-y-1 hover:shadow-card-hover`, zero-to-four
    `rounded-pill` highlight tags, accessible single-anchor stretched click-through,
    and Ownership FAQ accordion.
  - `/marketplace/[slug]` rebuilt on live `horses` + `dsls` data with single `h1`,
    `16:10` `object-contain` `HorseGallery` (brightness-only active thumbnail, no
    gold border, lightbox), untruncated proportional 5-fact strip, approved story,
    five reactive `flex-wrap` detail tabs (zero scrollbars) including a live 15-node
    4-generation `PedigreeTree` and live `race_record` table, sticky desktop
    `HorseOfferRail`, and fixed mobile conversion bar.
  - **Single global design authority updated & pinned:** `website/DESIGN.md` is the
    sole `DESIGN.md` in the repo (Rules 1–27, including Rule 26 aperture frame and
    Rule 27 no-scrollbar navigation); `website/tests/page-foundation.test.ts` pins
    `DESIGN.md`, `globals.css`, `MarketplaceBrowser.tsx`, `HorseGallery.tsx`, and
    `HorseDetailsTabs.tsx`.
  - **Gate:** `pnpm run verify` exit 0 (all 8 `assert-*` checks, engine + website
    typecheck/lint/builds, 73 website tests passed). Zero `supabase/` or `engine/`
    changes; `dsl-sidequest` untouched.
- **Hottathanafantasy soft content is founder-approved and saved locally.** All
  three DB fields match the approved source hashes; the paragraphs are 105 / 127
  / 58 words. The exact approved text remains preserved under Blocked for replay
  because the local proof data is not migration-backed.
- The other five horses have soft content. Local totals remain six horses, three
  trainer roles, two owner roles across four party rows, one **Published DSL**
  (Mulan), zero sales and zero checkouts.

## State — 2026-11-23

- **The local horse set now contains all six production horses:** First Gear,
  Hottathanafantasy, I Stole A Manolo, Lady Ketchikan, Mulan The Brave and
  Prudentia. First Gear's three soft-content paragraphs are approved and saved.
  Every horse's R2 image `01` is byte-identical to the corresponding production
  cover in `engine/website/apps/web/public/images/content/horses`; gallery image
  counts and order are recorded on the horse rows.
- **Current local database count:** six horses, three trainer roles, two owner
  roles across four party rows (Stephen Gray Racing is trainer and owner), one
  **Published DSL** (Mulan), zero sales and zero checkouts. Manolo's three soft
  sections are approved and saved; Hottathanafantasy still needs soft content.
  Neither horse has a DSL yet. The operating rule is one horse, one DSL for the
  pilot; no schema constraint is being added.
- **Existing production cover images live in the legacy build at
  `/home/evo/evolution/engine/website/apps/web/public/images/content/horses/`.**
  Horse gallery images live separately at
  `/home/evo/evolution/engine/website/apps/web/public/horses/{slug}/`. Use these
  local production assets when migrating media; do not scrape the live website.
- **DSL lifecycle terminology is live across operator surfaces.** The DSL list,
  term sheet, horse profile and sales ledger now render **DSL**, **Published
  DSL** or **Executed DSL**. The state is derived from the existing `published`
  flag plus the presence of at least one sale; inventory status remains intact.
- **Gate:** `pnpm verify` exit 0; engine **434 passed / 1 skipped**, website
  **66 passed**, both production builds pass.

## State — 2026-11-22

- **Mulan soft content is founder-approved and locked locally.** The three
  Records blocks pass preflight at 121, 136 and 58 words. Their source hashes
  are `13d7b6ac…3432`, `3f7e2517…d784` and `1455ef9c…9240`.
- **Mulan race record refreshed from Loveracing:** one start, ninth over 1300m
  in the Central ITM Carterton Maiden at Tauherenikau on 2026-11-08, with
  NZ$370 stakes recorded.
- **Barbara Kennedy trainer profile refreshed from official sources.** The bio,
  achievements, contact block, Facebook presence and five source links are
  updated. Loveracing snapshot at 2026-11-22: 28 wins from 209 starts,
  NZ$838,810 stakes and one Group or Listed win; 25 horses in training.
- **Wexford and Stephen Gray trainer profiles refreshed from official sources.**
  Both pages now carry dated achievements, verified stable biographies,
  contacts, social links and official source links. X is linked to
  `@WexfordStables` and `@copperbelt_stc`. Loveracing snapshots at 2026-11-22:
  O'Sullivan & Scott have 612 wins from 4,619 starts and 82 horses in training;
  the Kevin & Stephen Gray partnership has 64 wins from 490 starts and 78
  horses. The Stephen Gray website is linked over HTTP because its HTTPS
  certificate does not match the hostname. The Records display name is
  **Stephen Gray Racing**, the stable company is **Stephen Gray Racing (SGR)**,
  and the licensed trainer partnership is recorded as Kevin & Stephen Gray.
- **Stephen Gray Racing is the first owner record.** The existing SGR party now
  holds both `trainer` and `owner` roles; there is no duplicate owner party.
  Both `/trainers/{id}` and `/owners/{id}` resolve the same shared profile.
- **B.A.X Bloodstock is the second owner record, with Kylie Bax as contact.**
  The profile was migrated from `engine/content/owners/kylie-bax.md` and
  `bax-bloodstock.md`: the legal owner is B.A.X Bloodstock Achieving Xcellence
  Limited, the public/display name is B.A.X Bloodstock, and Kylie Bax is the
  principal and manager. No duplicate person-as-owner row was created. Her two
  verified X accounts are recorded: `@BAXLTD` as the primary social handle and
  `@conistonlodge` in the owner links. The profile now includes her Cambridge /
  Waikato base, official website, Facebook, Instagram, public contact details,
  boutique ownership and lease-syndication model, and the notable winners
  published by B.A.X. NZTR authorised-syndicator status and horse purchase
  prices are not asserted because the current official sources do not verify
  them.
- **Owner profile parity restored.** The owner view now shows company/stable and
  location alongside contact and website, so shared SGR fields no longer drop
  when switching from the trainer route to the owner route.
- **DSL term-sheet layout polished.** Header actions now meet 44px touch
  targets, narrative/publication are grouped as responsive panels, term rows
  use compact labels with constrained prose measure, and horse images render
  as a responsive gallery. No DSL business logic changed.
- **Legal preview is now a real draft Investor Pack PDF.** `/dsl/{id}/legal`
  compiles through the shared draft resolver, renders the same cover + contents
  + PDS + SA ReportLab pack as execution, and serves it through a no-store PDF
  endpoint. The page displays the exact PDF SHA-256 and page count, downloads
  the draft bytes and embeds a page-navigable PDF viewer. Current Mulan preview:
  15 A4 pages with declarations on PDS pages 8–9 and SA page 15. It writes no
  sale row and stores no document.
- **Operator lifecycle terminology is locked and derived in code:** **DSL**
  means assembled but not live, **Published DSL** means live on the website,
  and **Executed DSL** means at least one completed investment has written a
  sale. The stored inventory status and `published` flag remain unchanged.
- This approval pins the three Records paragraphs only. No DSL exists, so the
  DSL-level four-slot `narrative_signoff` is not set. Identity, pedigree and
  images were not changed.

## State — 2026-11-21

- **Horse image cover and gallery order are implemented locally.** Migration
  `00033` stores `horses.image_order`; position 1 is the cover. The Records image
  section has an explicit edit mode with drag-and-drop cards plus arrow controls
  for touch and keyboard, and the engine cards, DSL term sheet, Marketplace hero
  and Marketplace gallery consume the saved sequence. R2 keys remain immutable
  `01..NN`; upload appends, delete remaps and recount reconciles.
- **Gate:** `pnpm verify` exit 0; engine **426 passed / 1 skipped**, website
  **66 passed**, both builds. `just verify-db` passes schema `00033` and its new
  image-order probe.
- **Founder Prudentia ordering walk passed on 2026-11-21.** The saved vector is
  `{5,2,3,1,4}`: image 5 is the cover, followed by images 2, 3, 1 and 4. The local
  dev engine is served against local Supabase at `http://127.0.0.1:3001`.

## State — 2026-11-20

- **Horse intake is merged and pushed on `dsl-sidequest`.** A Loveracing Stud Book
  URL now captures the horse record, a strict 15-node four-generation pedigree and
  the NZTR aggregate race summary. The summary stores starts, wins, seconds,
  thirds, stakes, source and retrieval time; the full Performance Profile remains
  deferred. A missing or malformed summary refuses the import rather than writing
  false zeroes. Merge `8432fd4`; branch proof `00af8a7` and `38fdf02` are pushed.
- **Soft-content authoring is integrated at `7b55702`.** The reusable brief is
  `engine/public/soft-content-guide.md` and is linked from every horse profile.
  Saves block empty fields, Markdown and the legal compiler's banned terms;
  section-length targets are non-blocking warnings. The engine stores and gates
  the prose but never generates it.
- **Local v2 proof database:** three horse rows and zero DSLs. Mulan has 15
  pedigree nodes and 3 active R2 images; Lady Ketchikan has 15 nodes, 0-start race
  summary, 6 images and all three soft blocks saved; Prudentia has 15 nodes, 10
  starts / 2 wins / NZ$36,585, 5 images and all three soft blocks saved. Mulan's
  three soft blocks are still empty and its local `race_record` predates the new
  summary shape.
- **R2 is clean for the active slugs:** `mulan-the-brave/01..03`,
  `lady-ketchikan/01..06`, `prudentia/01..05`. The obsolete
  `mulan-the-brave-nz/01..03` objects were permanently removed.
- **Local trainer proof exists but is on hold:** Barbara Kennedy, the joint
  Wexford partnership of Lance O'Sullivan & Andrew Scott, and Stephen Gray exist
  in local `parties` + `party_roles` with bios. They are manual test data, not a
  migration, and do not exist in hosted v2.
- **Gate:** `pnpm verify` exit 0 at the soft-content commit; engine **417 passed
  / 1 skipped**, website **64 passed**, both builds. `just verify-db` passed at
  schema `00032`.
- **Hosted v2 was not updated:** the target Supabase hostname cannot be resolved
  from this environment. All horse, trainer, soft-content and image-count work in
  that target still needs a deliberate replay/verification.
- Unrelated local work remains preserved: modified `engine/tsconfig.json` and
  untracked `website/.impeccable/`.

## State — 2026-11-13

- **Four-generation pedigree capture — done on
  `pedigree-capture-2026-11-13`:** the add-horse Loveracing loader accepts a
  Stud Book URL, follows the sire and dam profile links, and stores exactly 15
  nodes with provenance: 1 horse, 2 parents, 4 grandparents and 8
  great-grandparents. Migration `00032_horse_pedigree.sql` adds the versioned
  `horses.pedigree` jsonb snapshot; the load, profile and edit screens consume
  it. Live Mulan proof: `460867` persisted as `0:1, 1:2, 2:4, 3:8`.
- **Race summary capture — done on the same branch:** the loader also calls
  NZTR's pedigree endpoint for the exact aggregate summary (starts, wins,
  seconds, thirds, stakes) and stores it with source and retrieval time inside
  `race_record`. The runner-by-runner Performance Profile remains deferred; a
  summary failure refuses the import rather than presenting a false zero.
- **Soft-content authoring brief — integrated:** `engine/public/soft-content-guide.md`
  is the reusable external-chat brief, linked from every horse profile. The
  soft-content save now refuses empty fields, Markdown and compiler-banned terms;
  section-length targets are warnings. The engine remains the store and gate, not
  the prose generator.
- **Landing parity is merged and pushed** on `dsl-sidequest` at merge commit
  `03ea397`; founder visual walk accepted.
- **Shared page foundation is locked and pushed** at `ade0cc3`: global
  `ScrollReveal`, `--duration-reveal: 750ms`, `PageShell`, `PageContainer`,
  `PageIntro`, `PageSection`, no page-level separator rule, and pathname-scoped
  reveal re-arming on client navigation.
- Marketplace, horse page and MyStable now consume the shared primitives; the
  Marketplace production audit and visual implementation remain the next work.
- Integrated gate after the foundation: **402 engine passed / 1 skipped, 63
  website passed**, both builds.
- The shared checkout still contains unrelated uncommitted legal/checkout work;
  preserve it and isolate new website work in a separate worktree.

**The original DSL side quest closed on `dsl-sidequest`; it is now pushed and
continues through the horse-intake work above.**

- **Chunk 4 — ledger — done** (`be5b3d4`, merged `72d7335`, audit 12/12 PASS):
  one atomic `record_sale_atomically`; the sale stores the executed snapshot and
  the sale-time start; the ledger reads the snapshot; close refuses open or
  unresolved holds; `sales` is append-only (update, delete, truncate refused).
- **Follow-ons this session:** `00026` paid_unfulfilled resolution (`014ad4b`);
  `just verify-db` (`221e25f`, hardened `6caffd2`); `00027` draft
  archive-in-place (`bae753f`); `00028` dateless-draft index (`5d8fc86`);
  `00029` closed-row immutability (`740c7e6`).
- **Images:** the checkout bucket check is removed (`567e052`); the generic
  placeholder was dropped (`81b5f5d`). The gallery stays blank until real images
  are added; `image_count` stays truthful.
- **Gate:** `pnpm verify` **393 engine / 1 skipped, 54 website**, both builds.
  `just verify-db` **27 + 7 + 2 + 3 + 5 probes**, `check-db` 6/6.
- **CI** (`482b6d6`): `pnpm verify` then `supabase start` + `db reset` +
  `just verify-db`, on every PR and branch push, no secrets.
- **Target database:** `evolution-engine` (`rkcptsghxovoeaycabah`, Sydney),
  **30 migrations** (`00001`–`00030`). 1 Mulan draft (`coming_soon`,
  unpublished, narrative approved), 0 sales, 1 horse, 1 party. The old project
  `ejdenhlpvtldiljxawtd` stays with the public site.
- **Plan of record + handoff:** `/home/evo/sandbox/v2/dsl-sidequest/` —
  `STATE.md`, `PLAN.md`, `EXECUTION-DOD-2026-11-09.md`, `PUBLIC-WRAP.md`,
  `HANDOFF-2026-11-11.md`; the rulebook is `sandbox/v2/rulebook/`.
- **Investor Pack (PDS + SA) — done:** `engine/scripts/legal-package.ts` loads
  the saved DSL/horse/trainer/owner or a checked-in fixture, renders one
  combined Investor Pack PDF with ReportLab, and writes the exact-byte hash,
  PDS/SA source hashes, eight template hashes, provenance and six-field manifest
  into a write-once local directory. Gate: `bash scripts/legal-package-dod.sh`.
- **Formal Investor Pack assembly — done 2026-11-13:** page 1 is a cover, page 2
  is one contents page indexing both legal sections and all subsections, the PDS
  starts on a fresh page and the SA starts on a later fresh page. Contents page
  numbers are generated from final pagination. The gate verifies every indexed
  heading against the PDF body. Typography uses justified `9.5/13.9` body prose,
  a three-level heading hierarchy, 20mm margins, restrained rules, section-aware
  running headers and `Page N of M` page furniture.
- **Saved-record proof:** current Mulan DSL
  `5a46be50-41be-4fca-a554-793d5f1562fa` produced
  `/home/evo/sandbox/mvp/out/legal/ES-DSL-2026-900018/contract.pdf`; verifier
  PASS, 15 pages, legal pack `1.0.4`, PDS page 3, SA page 10 and 54 indexed
  headings. This is the current formal **Investor Pack (PDS + SA)**.
- **Previous proofs:** `ES-DSL-2026-900006` remains the pre-cover proof and
  `ES-DSL-2026-900007` remains the formal pre-polish proof. `ES-DSL-2026-900008`
  remains the polish proof before true body justification. `ES-DSL-2026-900009`
  remains the justified proof before the v1.0.3 legal redlines.
  `ES-DSL-2026-900011` remains the v1.0.3 proof before structural pagination
  fixes. `ES-DSL-2026-900012` remains the structural proof with dot-leader
  contents. `ES-DSL-2026-900013` remains the no-dot-leader proof before final
  density tuning. `ES-DSL-2026-900014` remains the density proof before the
  declarations and proof-of-address wording were aligned. None may be overwritten.
- **Mulan terms:** $60 wholesale / $65 retail per 1% per month; 75% investor
  return; 5% listed; 0.5% minimum; 0.5% step; subscription float; 14-day break;
  quarterly distributions; expiry 30 Jun 2027. Status remains `coming_soon` and
  unpublished.
- **Expense pricing:** expense rates are additive against wholesale. The current
  5% margin + 3% platform fee applies `ceil(wholesale × 1.08)`, not
  `ceil(wholesale × 1.05 × 1.03)`. Future expense rates join the same sum.
- **Gate:** `pnpm verify` exit 0; engine **402 passed / 1 skipped**, website
  **64 passed**, both builds. `just verify-db` PASS at schema `00031`.
- **Independent audit:** raw Ollama `kimi-k2.7-code` passed claims 1–5 and 7.
  Its initial claim-6 WARN found that the DOD was not wired into CI. CI now
  installs ReportLab + Poppler and runs the DOD after `pnpm verify`. The
  re-audit passed all three CI claims; its extra action-version warning was a
  false positive verified against live tags (`actions/checkout@v7`,
  `pnpm/action-setup@v6`, `actions/setup-node@v7` all exist).
- **Audit record:** `/home/evo/sandbox/mvp/audits/RAW-OLLAMA-AUDIT-2026-11-12.md`.
- **F1 acceptance persistence — done 2026-11-13:** checkout sessions now store
  PDS/SA acceptance timestamps, the canonical declaration snapshot, typed
  signature and recording time. The evidence is immutable and Stripe cannot bind
  the checkout until it exists. The sale remains linked by `checkout_session_id`.
- **Feature commit:** legal pack `1.0.4`, Investor Pack presentation and
  acceptance persistence are committed at `dbd0184` on `dsl-sidequest`.
- **Marketplace plan preserved:** `/home/evo/sandbox/mvp/sessions/active/2026-11-13-marketplace-mystable.md`
  remains active after the checkout scroll-mapping session.

## Ledger

| date | what | repo | commit | state |
|---|---|---|---|---|
| 2026-12-11 | Purchase sheet one-money treatment and labelled `$` figures (PR #11, #12); website live from `8483923` on Vercel `dpl_hCqmVb9KsPPrard7sJx5NBH9QSQQ`; engine unchanged at Fly `v36`; prod schema `00044` | engine_v2/website + sandbox/mvp | `e91649c`, `6030451` | done; live |
| 2026-12-10 | Sprint 12 visual polish and scrolling/rhythm fix (PR #9, #10); Sprint 11 slice-5 promotion merged (PR #5); engine buyer-email polish live on Fly `v36`; single full CI gate (PR #8) | engine_v2/website + sandbox/mvp | `36dcbf1`, `9aad718`, `1562681`, `e2ba784`, `762b51e` | done; live |
| 2026-12-08 | Sprint 11 integration: approved Slice 1 + identity-first flow, verified-name recovery, auth return fix; full gate PASS; production untouched | engine_v2/website (`sprint-11/integration`) + sandbox/mvp | `bcebcbb`, `bc5a0f6` | superseded 2026-12-10: merged in PR #5 and deployed |
| 2026-12-08 | Post-cutover ops closeout: `ES-DSL-2026-900020` archived to R2 + delivered via Resend (`01a25251-23f6-7860-b8cf-13fd7f28c798`), `confirmation_email` outbox fix + Fly `v31` live `ENGINE_EMAIL_*` secrets, GitHub `expire-checkouts.yml` hold sweep (`4.8% → 4.9%`), synthetic `@example.com` prod accounts purged, Mulan kept at `0.1%` increments | engine_v2/website + sandbox/mvp | `c9d5fc1` | done; live |
| 2026-12-07 | Launch Phase F live walk PASSED (`ES-DSL-2026-900020`, `0.1%`, `$33`, MyStable PDF verified); `00040` whole-dollar ceiling rounding, Stripe webhook repoint + live secrets, biometric KYC, Step 3 cross-tab persistence, contract-ID header propagation & legal pack `1.0.5` deployed to Fly `v30` + Vercel `evolution-3-0-d2x27q2i4` | engine_v2/website + sandbox/mvp | `794826a`, `ce55197`, `31ce3bb`, `a534d76`, `4c4537b` | done; live |
| 2026-12-07 | MVP Sprint 09 COMPLETE (09A–09H + Round 1 audit PASS + Owner accepted); merged to `main`, deployed Fly `v23` + Vercel `www.evolutionstables.nz` (`039ef81` with mobile bar + `emailRedirectTo` fixes) | engine_v2/website + sandbox/mvp | `40f3007`, `039ef81`, `de43996` | live; blocked on Fly `STRIPE_SECRET_KEY` rotation + Owner live walk |
| 2026-12-03 | MVP Sprint 06 complete after 06E audit PASS; public trainer read shipped; Sprint 07 remains blocked | sandbox/mvp + engine_v2/website | `7775a39` + this wrap | done |
| 2026-12-02 | MVP Sprint 06 Slice 0 PASS; Slice A first/last name model | engine_v2/website | `04bdcd1`; this wrap | evidence ready; independent audit pending |
| 2026-11-26 | V2 DSL Engine cloud SSOT handoff | engine_v2/website; Supabase cloud | this commit | Chunk 7 PASS with accepted warning; gates and rollback pass; website plumbing and engine hosting deferred |
| 2026-11-26 | Cloud pilot Chunk 6 isolated restore/reset durability proof | engine_v2/website; Supabase cloud | this commit | ACCEPTED; 89/89 checks; pilot healthy, disposable paused; website plumbing deferred |
| 2026-11-25 | Cloud pilot Chunks 4–5 accepted; Chunk 6 durability proof wrapped mid-run | engine_v2/website; Supabase cloud | this commit | Chunk 5 PASS 27/27; pilot healthy; Chunk 6 BLOCKED pending rerun |
| 2026-11-24 | V2 Marketplace & horse-page production visual alignment, 4-gen pedigree tree, global `DESIGN.md` Rules 26–27 & `.listing-aperture` | engine_v2/website (`website-visual-polish`) | `63ff803` | done; `pnpm verify` exit 0 (73 website tests, both builds); awaiting merge to `dsl-sidequest` post cloud DB migration |
| 2026-11-24 | Hottathanafantasy soft content founder-approved and saved | engine_v2/website; local Supabase | this commit | done; DB hashes match approved source; 105 / 127 / 58 words |
| 2026-11-24 | Wrap after interrupted Hottathanafantasy soft-content save | engine_v2/website; local Supabase | this commit | approved copy preserved; DB remains unfilled |
| 2026-11-23 | I Stole A Manolo soft content approved and saved | engine_v2/website; local Supabase | this commit | done; 112 / 139 / 52 words |
| 2026-11-23 | Six-horse local seed, canonical covers and approved First Gear soft content | engine_v2/website; local Supabase/R2 | this commit | done; one published DSL, zero sales; cloud replay pending |
| 2026-11-23 | DSL / Published DSL / Executed DSL lifecycle wired into operator surfaces | engine_v2/website | local uncommitted | verified; 434 engine / 1 skipped, 66 website, both builds |
| 2026-11-22 | Real draft Investor Pack PDF preview with page navigation, hash and download | engine_v2/website | `8efdbeb` | verified; 15-page PDF, typecheck/lint/426 tests and production build pass |
| 2026-11-22 | DSL term-sheet formatting improved for desktop and mobile | engine_v2/website | local uncommitted | verified; typecheck, lint, detector and 426 tests pass |
| 2026-11-22 | B.A.X / Kylie Bax owner profile enriched from official BAX and public sources | engine_v2/website; local Supabase | — | verified; unconfirmed syndicator-status and purchase-price claims omitted |
| 2026-11-22 | B.A.X Bloodstock migrated as second owner; Kylie Bax stored as contact | engine_v2/website; local Supabase | — | done; legacy profile and locked entity name preserved |
| 2026-11-22 | Owner profile now displays shared company/stable and location fields | engine_v2/website | local uncommitted | verified; engine typecheck, lint and 426 tests pass |
| 2026-11-22 | Stephen Gray Racing added as first owner without duplicating the trainer party | engine_v2/website; local Supabase | — | role `owner` added; shared party holds trainer + owner |
| 2026-11-22 | Wexford and Stephen Gray trainer profiles enriched and source-linked | engine_v2/website; local Supabase | — | done; official stats snapshot dated 2026-11-22 |
| 2026-11-22 | Barbara Kennedy trainer profile enriched and source-linked | engine_v2/website; local Supabase | — | done; official stats snapshot dated 2026-11-22 |
| 2026-11-22 | Mulan soft content approved and source-hashed; race record refreshed | engine_v2/website; local Supabase | — | locked locally; DSL sign-off pending when a DSL exists |
| 2026-11-21 | Horse image cover/order vector: migration `00033`, drag-and-drop edit mode, accessible arrows, engine and public hero/gallery consumption | engine_v2/website | local uncommitted | done; founder walk passed with Prudentia `{5,2,3,1,4}` |
| 2026-11-21 | Prudentia fifth-image upload founder-walked; local DB count and public R2 object verified | engine_v2/website | local DB/R2 | done |
| 2026-11-20 | Horse intake end-to-end: pedigree + race summary, soft-content brief/preflight, three local horse proofs and clean R2 image sets | engine_v2/website | `8432fd4`, `7b55702`; local DB/R2 | done; hosted replay pending |
| 2026-11-13 | Four-generation Loveracing pedigree capture, storage and live Mulan proof | engine_v2/website | — | done; uncommitted branch |
| 2026-11-13 | Legal pack 1.0.4, Investor Pack presentation and checkout acceptance persistence | engine_v2/website | `dbd0184` | committed |
| 2026-11-13 | Checkout scroll-mapping next-session plan created | sandbox/mvp | — | ready |
| 2026-11-13 | F1 acceptance persistence: immutable PDS/SA declarations, typed signature and Stripe precondition | engine_v2/website | — | done |
| 2026-11-13 | Landing parity merged; shared page foundation locked | engine_v2/website | `03ea397`, `ade0cc3` | done; pushed |
| 2026-11-13 | Legal pack 1.0.4 aligned SA and checkout declarations; KYC and proof of address deferred as future obligations | engine_v2/website | — | done |
| 2026-11-13 | Investor Pack presentation baseline checkpointed at legal pack 1.0.3 | engine_v2/website | — | done |
| 2026-11-13 | Final density pass: compact type, uppercase subsections and signature grids | engine_v2/website | — | done |
| 2026-11-13 | Contents page refined to whitespace-aligned hierarchy without dot leaders | engine_v2/website | — | done |
| 2026-11-13 | Structural layout pass: break control, clause hierarchy and schedule tables | engine_v2/website | — | done |
| 2026-11-13 | Legal pack 1.0.3 redlines, Investor terminology and grayscale polish | engine_v2/website | — | done |
| 2026-11-13 | Body prose corrected to true justified alignment | engine_v2/website | — | done |
| 2026-11-13 | Legal-document typography polish and running page furniture | engine_v2/website | — | done |
| 2026-11-13 | Formal Investor Pack cover, indexed contents and fresh-page sections | engine_v2/website | — | done |
| 2026-11-12 | docs: wrap 2026-11-12 — resume at F1 | engine_v2/website | this commit | done |
| 2026-11-12 | Voluntary exit, default notice, wind-up, additive pricing, headless PDS/SA package and CI gate | engine_v2/website | `89ac971` | done |
| 2026-11-11 | Images — checkout unblocked; placeholder dropped | engine_v2/website | `81b5f5d` | done |
| 2026-11-11 | DSL 4 — ledger, resolution, archive, SQL gate, CI | engine_v2/website | `482b6d6` | done |
| 2026-11-10 | Images never block; wizard polish; wrap | engine_v2/website | `97598c4` | done |
| 2026-11-10 | DSL 3 — deal assembly | engine_v2/website | `73f65bb` / merge `3dfdac6` | done |
| 2026-11-10 | DSL 2 — profiles/roles + hardening | engine_v2/website | `e1f12f9` | done |
| 2026-11-10 | DSL 1d — profile polish (names, links, handles, edit routes, dev cache) | engine_v2/website | `d387225` | done |
| 2026-11-09 | DSL 1c — horse edit + trainer | engine_v2/website | `82a702d` | done |
| 2026-11-09 | DSL 1b — loveracing, barn name, slug law | engine_v2/website | `e30e50c` | done |
| 2026-11-09 | DSL 1 — records, home, forms | engine_v2/website | `8b6baf4` | done |
| 2026-11-09 | Target Supabase created, replayed, parity, connected | — | — | done |
| 2026-11-09 | Wrap | engine_v2/website | — | done |

## Blocked

- **Sprint 12 final visual acceptance:** code is live on production (`8483923`);
  Owner visual sign-off is the remaining gate per `/home/evo/sandbox/mvp/CONTINUE.md`.
- **Operational:** archive + manually email executed Investor Packs for new `ES-DSL-2026-900021+` sales. Pilot sale `ES-DSL-2026-900020` remains archived and delivered; its `proof_of_address` follow-up stays manual.
- **Pre-promotion:** key rotation remains the last action before public promotion (per MVP `CONTINUE.md`).
- **Post-launch polish — closed in code 2026-12-11:** one money treatment and `$` figure labels (PR #11/#12), legal Markdown tables render as tables (`website/src/components/purchase/legalMarkdown.tsx`), the `Step1Terms` sub-caption is plain copy with no branch, and the legacy `bg-gold` MyStable download button is gone. Remaining work is acceptance, not code.
