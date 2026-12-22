# Clutterbug milestones

## R8 — Evidence-based bug progression

1. Count verified progress across missions. Keep early room discoveries accessible and
   require repeated specialist, speed, difficulty and quality achievements.
2. Award at most one new companion per eligible mission. Prefer a matching room or task,
   carry other completed goals forward and count actual discoveries toward King Clutterbug.
3. Replay historical records under their original rules. Preserve demo starters, XP,
   local photos and drafts. Rebuild later awards after deletion.
4. Explain ready goals on Home and in Bug Dex. Test collisions, evidence, save replay,
   deletion, the final companion and both game modes.

Local verification on 22 December 2026

- All 133 unit tests, lint and the production build pass. The build still reports the existing
  approximately 512 kB main-client chunk advisory.
- R8 progression is implemented and covered by game, component and persistence tests. Gemini
  remains server-only; deterministic code validates evidence, XP and unlocks.
- The guided Bug Cam is implemented locally: it uses a deliberate device-camera capture with
  1×–3× zoom, privacy copy, dismissible progress hints and no inspection until the player asks.
- The demo presentation shell is implemented locally. Demo mode has an optional phone-frame
  toggle with icon navigation and hidden scrollbars; it does not alter game or photo state.
- Render verification and the next clean browser smoke test remain release tasks. The local
  Playwright harness currently exits before serving its configured production port.

The [product guide](PRODUCT.md) defines the player experience. [Development](DEVELOPMENT.md)
covers local checks and the Render service. The [roadmap](ROADMAP.md) defines the post-release
product direction. The annotated release tag records the tested revision, live results and
rollback point. Use `git tag -n99 -l 'v*'` to read release notes.

## Current delivery status

| Area | Status | Notes |
| --- | --- | --- |
| Core mission loop | Complete | Welcome, before photo, Gemini inspection, timer, after photo, verified score and rewards are in place. |
| Personal/demo separation | Complete | `?demo=true` has isolated progress, photos, reset behavior and populated sample history. |
| Evidence-based progression | Complete | R8 rules pace discoveries, keep progress visible and award no more than one bug per eligible mission. |
| Bug Cam | Implemented locally | Deliberate camera preview, zoom, capture and upcoming-bug hints are present; live Render smoke test still needed. |
| Demo phone presentation | Implemented locally | Demo-only phone frame, icon navigation and hidden scrollbars are present; deploy and verify visually on Render. |
| Animated 24×24 Bug Dex | Not started | The experimental sprite branch was reverted; the current larger sprites remain the stable baseline. |
| Bug tank | Planned | R11 remains future work after the Bug Dex foundation is stable. |

The next practical release step is to push the current presentation and Bug Cam commits, wait for
Render, then run the complete demo journey and record the deployed result here. Do not start R9
until the stable collection screen has a shared sprite design that passes a visual review.

## Delivery history

The original D0–D4 work established the repository and guides, moved photo inspection to
the Gemini Developer API, introduced the guided camera and upload flow, added sample history
and exact-photo recovery, and deployed the Node application to Render. R4 subsequently
separated sample data from personal games.

The following milestones addressed the repository audit of 15 December 2026. Detailed
checklists and earlier test records remain in the Git history of this document.

| Completed | Milestone | Outcome |
| --- | --- | --- |
| 15 Dec | R0 · Dependency baseline (`da818b7`) | Updated both lockfiles for the `ws` advisory. Production audit passed and 50 tests were green. |
| 15 Dec | R1 · Independent build (`2381f12`) | Replaced the platform wrapper with standard Vite, React, Tailwind, TanStack Start and Nitro configuration. Verified live Gemini on Render. |
| 15 Dec | R2 · Local persistence (`eacb595`) | Removed unused authentication, database configuration and packages. Kept CSRF protection. Confirmed live uploads and browser saves on Render. |
| 15 Dec | R3 · Frontend cleanup (`b067519`) | Removed 43 unused UI files, the sidebar hook and unused query setup. Compared all four routes on phone and desktop. |
| 16 Dec | R4 · Personal and demo games (`99522e4`) | Isolated game data, protected samples, validated migration and recovery, and tested deletion. |
| 16 Dec | R5 · Production hardening (`526bbf1`) | Removed global error capture, isolated diagnostics, tightened validation and made lint warnings fail the check. |

## Milestone R4 — Separate demo content from user progress

Goal: preserve an optional showcase experience without presenting sample history as earned progress.

- [x] Record the agreed personal and demo policies in [Product](PRODUCT.md#personal-and-demo-games).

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
  size warning remained at this point. The full npm audit reported zero vulnerabilities.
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

Verified locally and on Render on 16 December 2026.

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

On Render, all ten deployed scripts and styles matched the local R5 build. The demo bedroom
mission earned 175 XP and five stars at 92% improvement. The checklist and timer survived reload.
Removing the disposable test entry restored the two samples, 225 XP and four demo companions.
The personal game retained three missions, 430 XP and 13 companions.

## Milestone R6 — Repository and documentation cleanup

- [x] Remove editor error reporting, unused project metadata and package-age exceptions.
- [x] Move the product goal and weekly measure into [Product](PRODUCT.md#north-star).
      Remove the original managed copy with the owner's explicit approval.
- [x] Align the README, contributor instructions, product, architecture, development, route
      guidance and milestones with the current application.
- [x] Keep one brief origin note in the README.
- [x] Explain local storage, Gemini processing, deletion and provider retention in the app
      and README.
- [x] Remove EXIF and editing metadata from all four sample JPEGs without recompression.
- [x] Serve the existing variable fonts and their licences from the app's own origin.

Local verification on 16 December 2026

- All 122 tests passed. TypeScript, lint and the production build passed. The npm audit found
  zero vulnerabilities. Vite still flags the approximately 510 kB main client bundle.
- The built client and server contain no former platform or remote font host references.
  Browser checks confirmed that both fonts loaded locally and all four sample photos decoded
  at their original dimensions. The JPEG scan data matched the originals byte for byte.
- Checked the disclosure in settings and on the mission screen at phone widths, including
  320 pixels. No browser errors were recorded.

## Milestone R7 — Release verification and deployment

The [release procedure](DEVELOPMENT.md#release-procedure) defines how to reproduce these
checks. The `v1.0.0` tag marks completion only after every check passes.

| Gate | Required evidence |
| --- | --- |
| Clean checkout | npm install from lockfile, production audit, lint, TypeScript, Vitest, production build and local production start all succeed. |
| Local browser | Welcome animation and returning player data, simulated camera, upload, failed inspection, draft recovery and independent resets work. |
| Visual regression | Chromium matches the phone welcome (390 × 844), tablet album (768 × 1024), desktop Bug Dex (1440 × 900) and short mission (1280 × 600) references. |
| Render | Two consecutive live Gemini missions pass with timer, checklist after refresh, scoring, validated rewards, Bug Dex, album comparison and deletion. No browser requests go to outside services or remote font hosts. |
| Release | Publish the annotated tag on the tested commit with results and a verified rollback point. |

Rollback for R7 is the R6 deployment at `7c2f969`. On 16 December 2026 its clean local production
build served all four routes and both demo entry checks. All ten JavaScript and CSS assets
matched the prior Render deployment byte for byte.
