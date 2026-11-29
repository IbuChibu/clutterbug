# Clutterbug agent instructions

## Repository status

This codebase was downloaded from Lovable and is now maintained in the independent GitHub
repository `IbuChibu/clutterbug`. It is not connected back to a Lovable project, so pushes do not
sync to the Lovable editor. Preserve ordinary published Git history; do not force-push or rewrite
shared commits unless the user explicitly requests it.

Do not edit files whose headers say they are automatically generated. Do not add database schema,
migrations, authentication, or remote persistence unless the user explicitly expands the product
scope.

## Project instructions

Read the relevant document before changing behaviour:

- Product intent and demo journey: `docs/PRODUCT.md`
- Current and target system boundaries: `docs/ARCHITECTURE.md`
- Local development, secrets, checks, and deployment: `docs/DEVELOPMENT.md`
- Ordered work and acceptance criteria: `docs/MILESTONES.md`
- Route-file conventions: `src/routes/README.md`

## Non-negotiable invariants

- Keep game metadata in `localStorage` and photograph blobs in IndexedDB. Do not introduce user
  accounts, remote game persistence, or remote photo storage without explicit approval.
- AI may assess photographs and objective completion. Deterministic code must calculate validated
  XP, levels, and bug unlocks; never fabricate a successful inspection.
- Keep credentials and model calls in bounded same-origin server code. No API key may enter the
  browser bundle or be committed to the repository.
- Validate image type, size, file signature, and every structured model response before changing
  game state.
- Clear Clutterbug data through the root game provider, clear the entire photo store, and then
  return Home without wiping unrelated browser storage.
- Preserve one root game provider and shell across the four leaf routes.
- Keep original bug sprites as hand-authored pixel grids with semantic palette classes; silhouettes
  must derive from the same grids.

## AI provider direction

The user has authorized a full replacement of the Lovable AI Gateway with the Gemini Developer API,
as documented in `docs/MILESTONES.md`. Keep the migration server-only, use `GEMINI_API_KEY` only in
server runtime configuration, preserve structured response validation, and remove the old gateway
only after the Gemini path is verified.
