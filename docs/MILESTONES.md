# Clutterbug milestones

This is the single roadmap for current and future work. Completed history from the former
`roadmap.md` is preserved at the end of this document.

## Historical demo phase

The original target was a live Render-hosted demonstration at 4:30 PM on 29 November 2026. The D0–D4
milestones preserve the decisions and verification evidence from that phase. The active roadmap now
starts at R0 below.

## Milestone D0 — Repository and documentation baseline

Goal: establish one source of truth before changing runtime behaviour.

- [x] Publish the current project to GitHub on `main`.
- [x] Record the baseline test, lint, and production-build results.
- [x] Separate product, architecture, development, and milestone documentation.
- [x] Preserve the Lovable-authored north star and route-scoped instructions.
- [x] Remove the stale Lovable connection rules and authorize the server-only Gemini migration in
      the project-owned `AGENTS.md`.

Exit criteria:

- Agents can identify current behaviour, target behaviour, and non-negotiable invariants without
  relying on the external handover.
- The Gemini provider change is authorized in the project-owned instructions.

## Milestone D1 — Full Gemini replacement

Goal: make the same photographic inspection path work locally and on Render using the user's Gemini
API account.

Status: complete locally on 29 November 2026. Render verification remains in D4.

- [x] Add the current Google Gen AI server SDK.
- [x] Select and pin a Gemini model that supports image understanding and structured JSON within
      the user's available quota.
- [x] Read `GEMINI_API_KEY` and `GEMINI_MODEL` only in server code.
- [x] Convert validated image blobs into Gemini inline image parts.
- [x] Port mission-generation and before/after-evaluation prompts without weakening safety or
      same-space checks.
- [x] Parse every response with the existing Zod schemas and retain deterministic percentage, XP,
      level, and bug logic.
- [x] Map missing credentials, authentication, quota, safety, timeout, network, and malformed JSON
      failures to specific user-facing recovery messages.
- [x] Add mocked provider tests for successful and failed mission generation and evaluation.
- [x] Remove `@lovable.dev/ai-gateway`, generated gateway types, and `LOVABLE_API_KEY` usage only
      after the Gemini path passes locally.
- [x] Update privacy copy to state that photos are stored locally and sent to Google for analysis.

Exit criteria:

- The fixed before and after photographs complete the real Gemini flow locally.
- No provider key or provider SDK enters the browser bundle.
- Different-space, unchanged, malformed, or failed inspections award no XP or bugs.
- The application no longer requires the Lovable AI Gateway at runtime.

Verification evidence:

- 47 automated tests pass across 4 files.
- TypeScript and the production build pass.
- The Google SDK appears only in the generated server bundle, not the browser assets.
- The supplied desk pair completed through real Gemini calls using `gemini-3.5-flash-lite`:
  same-space verification passed, improvement was 93%, and the validated result earned five stars.

## Milestone D2 — Guided mission sequence

Goal: replace the all-in-one console with a mobile-first sequence that makes the live demonstration
self-explanatory.

- [x] Define explicit states for intro, before upload, analysis, recommendations, timer, after
      upload, inspection, and reward.
- [x] Show only the current photograph, concise instruction, and one dominant primary action.
- [x] Retain the retro palette, sprites, typography, borders, dialogue, and celebrations.
- [x] Keep secondary actions quiet but accessible, including retry and abandon.
- [x] Add a discreet presenter finish control that advances from the timer without waiting and
      records elapsed time honestly.
- [x] Preserve draft recovery across refreshes and recoverable Gemini failures.
- [x] Verify keyboard focus, labels, loading announcements, error focus, reduced motion, and colour
      contrast.
- [x] Verify the journey around 390 × 844 pixels and at a normal laptop width.

Exit criteria:

- A first-time viewer can move from Home to reward without verbal UI instructions.
- Each state has one visually obvious next action.
- Refresh, retry, or presenter finish cannot duplicate a completed mission.

Verification evidence:

- The supplied before and after photographs completed the guided journey in the browser through a
  real Gemini analysis and evaluation.
- The presenter finish control moved immediately from the live timer to the after-photo step and
  retained the elapsed duration.
- The 390 × 844 preview showed each primary action without horizontal overflow; the shared header
  and navigation breakpoint was also corrected for this width.
- Loading and error regions announce their state, controls have accessible names, errors receive
  focus, and the existing reduced-motion rules remain active.
- The completed journey produced a validated 93% improvement, five-star result, Bug Dex link, and
  Tidy Album link.

## Milestone D3 — Seeded demo history and exact-photo recovery

Goal: ensure Bug Dex and Tidy Album are visually useful while preserving an honest AI fallback.

- [x] Define a small deterministic starter history for every fresh browser.
- [x] Use user-supplied bundled photographs for the starter album entry.
- [x] Mark seed records in code so they can be removed from a later public release.
- [x] Keep today's completed mission as the newest, normal record.
- [x] Rehearse the supplied `cluttered desk.jpg` and `clean desk.png` pair through Gemini.
- [x] Store only schema-valid reports keyed by cryptographic digests of the exact source bytes.
- [x] Attempt Gemini first and offer cached data only after a recoverable failure and explicit user
      choice.
- [x] Require exact before image, after image, and mission-contract matches before using cached data.
- [x] Label fallback output “Previously analysed result.”
- [x] Add tests proving that changed bytes cannot receive the cached report.

Exit criteria:

- A fresh browser has useful but clearly seeded collection content.
- The supplied desk pair has a rehearsed, validated recovery path.
- No arbitrary photograph can receive a prepared report.

Verification evidence:

- A fresh 390 × 844 browser showed labelled bedroom and kitchen island stories and exactly four
  discovered bugs: Lady Tidy, Laundry Moth, Crumb Ant, and Cosy Caterpillar.
- Both sample album cards use the supplied photographs, are visibly labelled “Sample adventure,”
  and cannot be deleted as earned missions.
- With Gemini deliberately configured to fail, the exact desk before photo offered an explicit
  pre-analysed mission; the exact pair and cached mission contract then offered the matching result.
- The recovered score was visibly labelled “Previously analysed result.” Different bytes fail the
  SHA-256 comparison in automated tests.
- Navigation from the long reward screen to collection routes now resets to the top of the page.

## Milestone D4 — Render deployment and rehearsal

Goal: deliver a stable independent URL and rehearse the exact presentation path.

- [x] Prepare and verify the exact Render build, start, runtime, and health-check settings locally.
- [x] Give the user a short manual deployment checklist for `IbuChibu/clutterbug` on `main`.
- [ ] User: create the Render service and configure its settings in the Render dashboard.
- [ ] User: add `GEMINI_API_KEY` and `GEMINI_MODEL` as private Render environment variables.
- [ ] Confirm that server functions, multipart image uploads, and Gemini network calls work in the
      deployed runtime.
- [x] Run the complete automated suite and production build.
- [ ] Smoke-test the complete guided flow at a mobile-sized Chrome width.
- [ ] Rehearse both the live Gemini path and exact-photo cached recovery.
- [ ] Confirm the presenter finish control, Bug Dex, Tidy Album, and local reset.
- [ ] Freeze nonessential changes and keep at least one clean rehearsal window before 4:30 PM.

Exit criteria:

- The Render URL completes the full demo path twice consecutively.
- The fixed pair works live and through the honest recovery path.
- The presentation can proceed without DevTools, terminal access, or editing environment variables.

The user will perform all Render dashboard actions. Repository work for this milestone is limited
to preparing a deployable build, documenting the exact settings, and helping verify the resulting
URL without handling or exposing the user's Gemini key.

## Current remediation roadmap

This roadmap records the work identified by the repository audit on 15 December 2026. Each milestone
must remain independently reviewable and deployable. Run the relevant automated checks after every
milestone and smoke-test Render after R1, R2, and R4.

Audit starting baseline before R0:

- 50 tests pass across 5 files.
- TypeScript and the production build pass.
- Lint fails with 173 errors and 10 warnings, mostly in unused generated Supabase sources.
- `npm audit --omit=dev` reports one high-severity production advisory in `ws@8.21.1`.
- No private Gemini key, Supabase secret key, or private-key material was found in tracked files or
  the 27-commit Git history.

## Milestone R0 — Security and reproducible baseline

Goal: remove the known dependency vulnerability and establish a trustworthy starting point.

Status: complete on 15 December 2026.

- [x] Update the dependency lockfile so `ws` resolves to a version that fixes
      `GHSA-37g9-w4hg-h9qr`.
- [x] Run `npm audit --omit=dev` and confirm there are no high or critical production advisories.
- [x] Add or retain focused coverage proving the Gemini server functions remain available.
- [x] Record the resulting test, type-check, build, lint, and audit results.
- [x] Smoke-test the existing Render application before beginning build-system changes.

Exit criteria:

- No high or critical production vulnerability remains.
- Tests, TypeScript, and the production build pass.
- Existing deployed behaviour has not regressed.

Verification evidence:

- Both lockfiles resolve `ws` to `8.23.2`; compatible development-tool fixes also moved
  `cross-spawn` to `7.1.2` and the affected nested `minimatch` to `11.0.13`.
- `npm audit --omit=dev` reports zero vulnerabilities. The full audit has no high or critical
  findings; its four remaining moderate findings belong to the unused Drizzle toolchain scheduled
  for removal in R2.
- All 50 tests pass across 5 files, including the focused Gemini provider tests; TypeScript and the
  production build pass.
- Lint is unchanged at 173 errors and 10 warnings, matching the audit baseline and remaining assigned
  to R2 and R5.
- The rebuilt local production server returned HTTP 200 for Home, Missions, Bug Dex, and Tidy Album.
- The existing Render deployment returned HTTP 200 for Home, Missions, and the Lady Tidy favicon.

## Milestone R1 — Platform-independent build configuration

Goal: build and run Clutterbug without any Lovable-maintained build package.

Status: complete on 15 December 2026. Verified locally and on Render.

- [x] Replace `@lovable.dev/vite-tanstack-config` with standard Vite, React, Tailwind, TanStack Start,
      TanStack Router, and Nitro configuration.
- [x] Preserve the `node_server` Nitro preset, `src/server.ts` entry, `@/` aliases, development
      server behaviour, and server-function handling.
- [x] Use Vite's native TypeScript path resolution in Vite and Vitest.
- [x] Remove the Lovable build package and its platform-specific configuration comments.
- [x] Verify `npm run dev`, `npm run build`, `npm start`, multipart server functions, and a
      Render-style local start.
- [x] Confirm the R1 revision starts on Render and repeat the four-route smoke test.

Exit criteria:

- No `@lovable.dev` package is needed to install, build, or run the application.
- Home, Missions, Bug Dex, and Tidy Album render correctly.
- Gemini server functions accept and process photographs.
- The Render deployment still starts successfully.

Verification evidence:

- A clean `npm ci`, frozen Bun lockfile check, TypeScript, all 50 tests and the production build
  passed. Neither lockfile contains the wrapper or `vite-tsconfig-paths`. The production audit
  found zero vulnerabilities. Lint remains at the R0 baseline of 173 errors and 10 warnings.
- Both local servers returned HTTP 200 for the four routes and favicon. Browser navigation from
  the welcome screen through Home, Missions, Bug Dex and Tidy Album worked in the Node build.
- Using the public bedroom samples, live Gemini generated four objectives through the development
  server and evaluated the pair through the production server. Both used multipart requests.
  The reverse paths rejected invalid image bytes. Browser assets contained no Gemini key or SDK.
- The project owner confirmed R1 (`2381f12`) was live on Render. All four routes and the favicon
  returned HTTP 200 before and after deployment.
- On Render, Gemini generated three objectives from the public kitchen sample. The timer counted
  down, early finish opened the after-photo step, and the completed mission showed 92% less clutter,
  five stars and 125 XP. Both unlocked bugs appeared in the Bug Dex. The Tidy Album comparison
  control worked, and both photos and the result were still available after a reload.

## Milestone R2 — Remove unused Supabase and database infrastructure

Goal: align the implementation with the documented local-only persistence boundary.

Completed on 15 December 2026. Verified locally and on Render.

- [x] Remove `attachSupabaseAuth` from the global server-function middleware while preserving CSRF
      protection.
- [x] Remove the generated Supabase integration directory and committed Supabase environment values.
- [x] Remove the unused Supabase configuration, empty Drizzle schema, and empty migration journal.
- [x] Remove `@supabase/supabase-js`, `drizzle-kit`, `drizzle-orm`, and `postgres`.
- [x] Remove obsolete Supabase and Lovable Cloud instructions from active documentation.
- [x] Confirm game metadata remains in `localStorage` and photos remain in IndexedDB.
- [x] Confirm R2 is live on Render and repeat the four-route and Gemini smoke tests.

Exit criteria:

- Runtime code contains no Supabase or `lovable.cloud` dependency.
- Gemini works without Supabase environment variables.
- The production bundle contains no Supabase packages.
- Tests, TypeScript, lint, and the production build pass or improve against the recorded baseline.

Verification evidence:

- A clean `npm ci`, frozen Bun lockfile check, TypeScript, all 50 tests and the production build
  passed. Both npm audits reported zero vulnerabilities. Lint fell from 173 errors to one existing
  test error, with 10 warnings remaining.
- No Supabase references were found in the application source or production output. Nitro's
  transitive dependency `db0` still declares Drizzle as an optional peer. No Drizzle package is
  installed.
- The local production server returned HTTP 200 for all four routes and the favicon. Both inspection
  functions rejected cross-site POST requests with HTTP 403.
- With only Gemini configured, the browser restored a draft and before photo after a reload.
  Gemini generated four objectives for the public bedroom samples. The app awarded 170 XP at
  92% less clutter. Bug Dex showed the new discoveries. Both photos and the score remained in
  Tidy Album after another reload.
- On Render, all four routes and the favicon returned HTTP 200. All 11 deployed scripts and
  styles matched the local R2 build (`eacb595`) byte for byte and contained no Supabase or
  Lovable Cloud references.
- The returning browser retained 525 XP from R1. The kitchen draft survived a reload, Gemini
  generated three objectives, and the timer counted down. Finishing early and submitting the
  after photo earned 130 XP. After refreshing, Bug Dex showed 655 XP and Shelf Snail, and
  Tidy Album displayed both photos alongside the previous missions.

## Milestone R3 — Remove unused frontend scaffolding

Goal: reduce the code and dependency surface without redesigning the working interface.

Completed locally on 15 December 2026.

- [x] Retain the live Button, Dialog, and Hover Card primitives and remove unreachable UI catalogue
      files.
- [x] Remove Radix and third-party packages that have no remaining consumer.
- [x] Remove unused React Query context, provider, router plumbing, and test setup.
- [x] Rename the package from `tanstack_start_ts` to `clutterbug` and regenerate both lockfiles.
- [x] Compare the four routes at mobile and desktop widths for visual regressions.

Exit criteria:

- No unreachable UI catalogue or unused direct dependency remains.
- All four routes retain their appearance and behaviour.
- Tests, TypeScript, lint, audit, and the production build pass.

Verification evidence:

- Removed 43 unused UI files and the sidebar-only mobile hook. Direct dependencies, including
  development tools, fell from 72 to 35. The production scripts and styles totalled 641,427 bytes,
  down from 710,371 bytes in R2.
- The clean npm install, frozen Bun lockfile check, TypeScript, 53 tests and production build passed.
  Both npm audits reported zero vulnerabilities after patching the two transitive `semver` versions.
  Lint passed with four warnings after correcting the existing unverifiable-objective test.
- Compared R2 and R3 with identical starter data at 390 × 844 and 1280 × 720. All four routes
  matched in layout. Seven screenshot pairs were identical. Mobile Home showed the floating
  ladybird at a different point in its animation.
- Verified the player-name, bug and album dialogs and the photo comparison toggle. A live Gemini
  kitchen mission earned 175 XP and five stars. Both photos and the score survived an album reload.

## Milestone R4 — Separate demo content from user progress

Goal: preserve an optional showcase experience without presenting sample history as earned progress.

- [x] Record the agreed personal and demo policies in [Product](PRODUCT.md#r4-product-specification).

### R4.1 — Separate storage and migrate saves

- [x] Keep `?demo=true` through navigation and refresh. Isolate both saves and photo stores.
- [x] Validate and migrate `clutterbug-save-v1` using Zod. Preserve genuine missions, names,
      photos and drafts, remove sample contributions and recalculate discoveries.
- [x] Test invalid saves, migration, mode isolation and resets.

### R4.2 — Welcome companion and mode controls

- [x] Keep Lady Tidy permanently unlocked and show her in the empty personal album with a
      “Start your first mission” action.
- [x] Show the DEMO badge, Reset Demo and Exit Demo. Verify the welcome animation and mobile layout.

Local verification on 16 December 2026

- All 70 tests passed across six files. TypeScript and the production build passed. ESLint
  reported the four existing warnings. Vite flagged the main client bundle at about 509 kB.
- Opening the demo first left the existing R3 personal game available for migration. Its kitchen
  mission retained 175 XP and both 1200-pixel photos after migration, refresh and Reset Demo.
  The two samples and their 225 XP appeared only in the demo.
- Checked desktop and mobile layouts, including the first-mission link from the empty album,
  the demo badge and navigation. At 320 pixels the tab icons now sit above the labels.

### R4.3 — Recovery and deletion

- [x] Restrict cached recovery to demo mode with exact SHA-256 checks and explicit labels.
- [x] Exercise early finish, retry and provider failures through the UI in both modes.
- [x] Preview deletion consequences and recompute discovery attribution and unlocks after deletion.

Local verification on 16 December 2026

- All 81 tests passed across seven files. TypeScript, lint and the production build passed with
  the existing lint, server function deprecation and client bundle size warnings.
- Component tests exercised early finish with no checked tasks, analysis and scoring retries,
  and failed inspections in both modes. Provider tests covered saving errors, photo deletion
  failures, protected samples and draft preservation. Game tests checked discovery transfers
  and the loss of awards earned on later missions.
- With Gemini disabled on a separate local origin, the exact desk photo offered retry in the
  personal game and explicit recovery in the demo. A mismatched after photo offered no recovery.
  The correct pair produced a labelled, previously analysed result after explicit selection.
- At 390 × 844, cancelling deletion kept the mission. Confirming deletion of the test record
  changed 400 XP to 225 XP and level 2 to level 1. Six bugs returned to undiscovered. The two
  samples and four demo companions remained after reload. The personal draft and photo survived.

### R4.4 — Regression and deployment checks

- [x] Cover deletion-driven relocking, interrupted IndexedDB operations, failed inspections,
      legacy saves and reset behaviour in both modes.
- [x] Verify both modes on mobile and desktop, then repeat the complete journey on Render.

Verification on 16 December 2026

- All 103 tests across nine files passed. TypeScript, lint, the production build and the npm
  lockfile dry run passed. The four lint warnings, server function deprecation and client bundle
  size warning remain. The full npm audit reported zero vulnerabilities.
- In both photo databases, tests aborted reads, replacements, paired deletions and resets after
  a request succeeded. Reads now wait for transaction completion. Failed writes preserved the
  originals and retries succeeded. The IndexedDB emulator is a test-only dependency.
- Regression tests caught malformed Gemini reports that the scoring code previously normalised
  into valid-looking results. New inspections reject missing, duplicate, extra, unknown or
  entirely unverifiable objectives. Partial results can still earn verified XP. A rejected
  comparison cannot offer recovery based on outage wording in the model's notes.
- The updated local production build completed a live bedroom mission for 225 XP. The timer
  resumed after refresh. Reset Demo preserved the personal mission and both photos. Clearing
  the disposable personal game returned to Lady Tidy, zero XP and an empty album.
- The existing Render deployment passed both live journeys with the public sample photos.
  The personal bedroom mission earned 175 XP and the demo kitchen mission earned 140 XP.
  Checked phone and desktop layouts, timer and checklist persistence, early finish, Bug Dex,
  album photos after refresh, tap-to-compare, protected samples and both deletion previews.
  Removing only the test entries restored the original personal game (three missions, six
  photos, 430 XP, 13 bugs) and demo (two samples, 225 XP, four bugs).
- Repeated the Render checks after `99522e4`. The personal bedroom run earned 175 XP at 93%
  and the demo kitchen run earned 220 XP at 92%. Removing the test entries restored both games.

Exit criteria:

- Normal users cannot mistake sample history for their own.
- Demo mode remains reliable for showcasing the populated collection and recovery journey.
- Valid existing progress survives migration and malformed state cannot enter the game provider.
- Failed or unverifiable AI inspections never award progress.

## Milestone R5 — Quality and production hardening

Goal: establish a clean engineering gate and simplify fragile error handling.

Completed locally on 16 December 2026. Deployment verification remains in R7.

- [x] Separate hooks and metadata from component exports and release camera streams on dismissal,
      delayed permission, navigation and playback failure. Fail lint on warnings.
- [x] Move both server functions to `validator()` and share photo size and type checks.
- [x] Reproduce the generic h3 500 on an asynchronous rejection with the installed TanStack stack.
- [x] Remove process-wide error capture and the console override. Handle page failures by request.
- [x] Cover provider failures, malformed output, SSR failures, camera dismissal and failed photo writes.
- [x] Restrict server diagnostics to request IDs, fixed events and codes, and optional status.
- [x] Review dynamic response headers and document browser targets, limits and recovery behaviour.

Verification on the local production build

- Lint reported zero warnings. All 121 tests in 10 files, TypeScript and the build passed.
  The npm audit reported no vulnerabilities. Vite retains its client chunk size advisory.
- All four routes and demo entry returned 200. Checked 404, HEAD, security headers, a cross-site
  inspection rejection (403) and a same-origin missing-key response with caching disabled.
- Injected three concurrent React render failures in memory. Each returned its own request ID,
  a 500 retry page and matching diagnostics. The private test marker appeared in neither the
  responses nor the logs.
- At 390 × 844, a live Gemini bedroom mission earned 225 XP and five stars at 92% improvement.
  Checked early finish, Bug Dex, reload, album comparison and the two separate demo samples.
  No browser errors were recorded. Camera lifecycle checks used simulated devices.

Exit criteria:

- Lint, tests, TypeScript, audit, and the production build all pass.
- SSR failures retain a friendly response and useful request-scoped diagnostics.
- Concurrent requests cannot mix error information.
- Logs contain no credentials, image content, or sensitive local state.

## Milestone R6 — Residual artifact and documentation cleanup

Goal: make repository ownership, product status, and system boundaries unambiguous.

- [ ] Remove the Lovable editor telemetry helper and its root error-boundary call.
- [ ] Remove obsolete Lovable package exceptions from `bunfig.toml`.
- [ ] Remove `.lovable/project.json`, which has no runtime consumer.
- [ ] Consolidate the north-star wording into `docs/PRODUCT.md`; remove the Lovable-managed copy only
      after the repository instruction requiring its preservation is explicitly changed.
- [ ] Update Product, Architecture, Development, Milestones, README, route guidance, and `AGENTS.md`
      so they describe the current application rather than the past demo deadline.
- [ ] Retain only a brief and accurate historical note about the project's Lovable origin.
- [ ] Publish a concise privacy explanation covering local storage, Google processing, deletion, and
      relevant provider retention.
- [ ] Strip unnecessary metadata from public sample images and decide whether to self-host fonts.

Exit criteria:

- No build-time or runtime Lovable dependency remains.
- Any remaining Lovable mention is clearly historical.
- Documentation matches the code, deployment, checks, and supported product behaviour.
- Public assets contain no unnecessary metadata.

## Milestone R7 — Release verification and deployment

Goal: prove the remediated application is reproducible and reliable in production.

- [ ] Run `npm ci`, `npm audit --omit=dev`, lint, TypeScript, tests, build, and local production start
      from a clean checkout.
- [ ] Verify the welcome animation, returning-user data, camera and upload paths, Gemini generation,
      timer, evaluation, validated rewards, Bug Dex, Tidy Album, refresh recovery, and local reset.
- [ ] Add visual regression coverage for representative phone, tablet, desktop, and short viewports.
- [ ] Deploy the completed work to Render and complete the real Gemini journey twice consecutively.
- [ ] Confirm browser network activity contains no Lovable or Supabase requests.
- [ ] Tag a reproducible release after all deployed smoke tests pass.

Exit criteria:

- Every automated gate passes from a clean checkout.
- Two consecutive production journeys complete successfully.
- No Lovable build, runtime, authentication, or deployment dependency remains.
- The preceding Git commit and Render deployment provide a tested rollback point.

## Completed history

The following work was completed before this milestone plan was consolidated:

- [x] Built the retro design system, original pixel sprites, and four working tabs.
- [x] Implemented the photo mission flow and honest AI error states.
- [x] Implemented local progression, 20 deterministic bug unlocks, and the private photo album.
- [x] Added concrete game-rule, provider-state, reset, and routing tests.
- [x] Connected Lovable Cloud AI while keeping game metadata and photographs locally persisted.
- [x] Replaced the original multi-screen mission flow with a zero-scroll console.
- [x] Added confirmed local-data clearing without wiping unrelated browser storage.
- [x] Streamlined Home into a flowing mobile feed.

## Baseline health record

Recorded on 29 November 2026:

- `bun run test`: 42 tests passed across 3 files.
- `bun run build`: passed with deprecation and bundle-size warnings.
- `bun run lint`: failed with 185 errors and 9 warnings, primarily because generated AI Gateway and
  Supabase files are included in formatting checks. One hand-written test lint error also remains.
