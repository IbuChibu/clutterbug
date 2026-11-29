# Clutterbug milestones

This plan starts from the current playable Lovable build. `roadmap.md` remains the record of work
already completed; this file describes the next release milestones.

## Milestone 0 — Repository baseline

Goal: establish a reproducible, reviewable starting point before changing product behaviour.

- [x] Publish the current project to the `main` branch.
- [ ] Confirm a clean install, test, lint, and production build from the committed lockfile.
- [ ] Document local development, environment variables, and the hosted-only limitation of the
      current Lovable AI Gateway integration.
- [ ] Record the live bug catalogue and unlock rules as the source of truth, replacing the drifted
      rules in the handover document.

Exit criteria:

- A fresh checkout can install and run using the documented commands.
- The baseline checks pass, or any existing failures are recorded without being hidden.

Baseline recorded on 29 November 2026:

- `bun run test`: 42 tests passed across 3 files.
- `bun run build`: passed; existing deprecation and bundle-size warnings remain.
- `bun run lint`: failed with 185 errors and 9 warnings. Most errors are formatting reports
  against generated AI Gateway and Supabase files, which must not be edited by hand; one lint
  error is in `src/lib/clutterbug/game.test.ts`. Lint configuration and the hand-written test
  should be corrected in a follow-up without modifying generated files.

## Milestone 1 — State and progression hardening

Goal: make local saves and deterministic rewards safe to evolve.

- [ ] Add versioned parsing and migration for `clutterbug-save-v1` instead of trusting a shallow
      `JSON.parse` result.
- [ ] Recompute per-mission discovery presentation after mission deletion so album entries cannot
      show stale bug awards.
- [ ] Add tests for corrupted saves, older saves, deletion-driven relocking, and interrupted photo
      storage operations.
- [ ] Reconcile implementation, tests, UI copy, and the technical handover around bug names,
      unlock rules, level titles, objective counts, and XP limits.

Exit criteria:

- Invalid local state fails safely without breaking the app.
- Deleting a mission produces consistent XP and bug state everywhere.
- Progression rules have one documented and tested definition.

## Milestone 2 — Full Gemini inspection replacement

Goal: replace the Lovable AI Gateway with a server-only Gemini integration that behaves the same
locally and in production.

- [ ] Update the project architecture decision and instructions to authorize Gemini as the photo
      inspection provider.
- [ ] Add the current Google Gen AI server SDK and remove the Lovable AI Gateway dependency after
      migration.
- [ ] Read `GEMINI_API_KEY` and a configurable Gemini model only in server code; use `.env.local`
      locally and Lovable Secrets in hosted environments.
- [ ] Send validated JPEG, PNG, and WebP images as inline image parts without adding remote photo
      persistence.
- [ ] Request structured JSON for mission generation and transformation evaluation, then validate
      every response with the existing Zod contracts.
- [ ] Preserve deterministic percentage, XP, level, and bug calculations outside the model.
- [ ] Map Gemini authentication, quota, safety, malformed-output, timeout, and network failures to
      honest user-facing messages.
- [ ] Add provider tests with mocked Gemini responses plus fixture-based contract tests for both
      phases of inspection.
- [ ] Update privacy copy to say that photographs are stored locally but transmitted to Google for
      analysis.
- [ ] Verify the complete before/after workflow locally and in the hosted app before removing the
      old gateway path.

Exit criteria:

- The same Gemini-backed inspection flow works locally and after deployment.
- No AI credential or provider call is present in the browser bundle.
- Invalid, unchanged, or different-space photographs cannot award XP or bugs.
- The Lovable AI Gateway package and `LOVABLE_API_KEY` are no longer required.

## Milestone 3 — Mission-flow resilience and accessibility

Goal: make the core loop dependable across real devices and failure states.

- [ ] Test camera capture, file upload, reload recovery, overtime, retry, and abandonment on current
      mobile browsers.
- [ ] Preserve an in-progress mission through recoverable AI failures without duplicating rewards.
- [ ] Audit keyboard navigation, focus management, labels, contrast, reduced motion, and screen
      reader announcements across all four routes.
- [ ] Add visual regression coverage for the zero-scroll mission console at representative phone,
      tablet, desktop, and short-viewport sizes.
- [ ] Clarify photo-processing consent immediately before the first AI inspection.

Exit criteria:

- The core mission can be completed with keyboard and common assistive technology.
- Supported viewport sizes do not introduce page-level scrolling on the mission console.
- Retrying or reloading cannot lose photographs or duplicate a completed mission.

## Milestone 4 — Release readiness

Goal: ship a privacy-clear, observable, and supportable first public release.

- [ ] Add a concise privacy explanation covering local persistence, Gemini processing, deletion,
      and provider retention considerations.
- [ ] Add server-side diagnostics that identify provider error categories without logging images,
      image data URLs, prompts containing mission data, or API keys.
- [ ] Define supported browsers, image limits, AI usage limits, and expected failure behaviour.
- [ ] Run the complete automated suite and a production smoke test against the deployed build.
- [ ] Tag the release only after the deployed mission flow, local reset, album deletion, and Bug Dex
      progression have been verified.

Exit criteria:

- Release checks pass and operational failures can be diagnosed without exposing user data.
- Public-facing privacy language matches the implementation.
- A tagged release can be reproduced from the repository.

## Sequencing

Milestone 0 is the immediate baseline. Milestone 1 should precede the provider migration so that
save-state regressions are easier to distinguish from AI integration issues. Milestone 2 is the
Gemini replacement. Milestones 3 and 4 then harden the completed provider path for release.
