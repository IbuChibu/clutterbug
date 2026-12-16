# Clutterbug agent instructions

## Repository status

GitHub repository `IbuChibu/clutterbug` is the source of truth. Render deploys from `main`.
Preserve published Git history. Do not force-push or rewrite shared commits unless the user
explicitly requests it.

Do not edit files whose headers say they are automatically generated. Do not add database schema,
migrations, authentication, or remote persistence unless the user explicitly expands the product
scope.

## Project instructions

Read the relevant document before changing behaviour:

- Product goal, weekly metric and personal and demo journeys: `docs/PRODUCT.md`
- System boundaries and data flows: `docs/ARCHITECTURE.md`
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
- Keep personal and demo saves and photos separate. Reset through the root game provider,
  clear the active game's entire photo store, then return Home. Preserve the other mode
  and unrelated browser storage.
- Preserve one root game provider and shell across the four leaf routes.
- Keep original bug sprites as hand-authored pixel grids with semantic palette classes; silhouettes
  must derive from the same grids.

## Inspection and verification

Use the Gemini Developer API with `GEMINI_API_KEY` in server runtime configuration only.
Keep diagnostic events free of raw errors, credentials, photos, prompts and game data.
Offer previously analysed results only in demo mode after a recoverable live failure,
an exact digest and mission match as applicable, and explicit player choice.

Use `npm ci` for the Render-compatible install. Check changes with `npm run lint`,
`npx tsc --noEmit`, `npm test` and `npm run build`. Use an isolated profile or disposable
demo mission for smoke tests. Preserve existing player data.
