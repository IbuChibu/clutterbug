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

## Application architecture

- Keep game metadata in localStorage and photograph blobs in IndexedDB; this preserves the requested device-local privacy without requiring accounts.
- Clear local data through the game provider and clear the entire photo store, then reload Home; this removes orphaned photos and resets transient quest views without wiping unrelated browser storage.
- Keep deterministic levels, reward validation, and bug unlocks in browser-safe game modules with concrete rule tests; AI assesses photos, not game unlocks.
- Run photographic analysis through bounded same-origin server functions using the AI Gateway SDK; validate input images and structured output, and never fabricate success.
- Use the root game provider and shell for the four leaf content routes; this preserves a single game state across navigation.
- Compose Home as a single constrained feed with unframed sections and one reused album card; this keeps phone scrolling cohesive without duplicating photo interactions.
- Define original pixel sprites as hand-authored pixel grids with semantic CSS palettes; each undiscovered silhouette derives from its actual sprite.
