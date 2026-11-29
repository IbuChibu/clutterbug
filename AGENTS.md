<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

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

## Current migration constraint

The user has approved a planned full Gemini replacement for the demo, documented in
`docs/MILESTONES.md`. The Lovable-managed block above still requires Lovable's gateway and must be
updated through Lovable before implementation switches providers. Until that managed rule is
changed, treat the Gemini work as planned rather than active architecture.
