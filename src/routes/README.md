# Clutterbug routes

TanStack Start generates the route tree from the files in this directory.

| File | Path | Responsibility |
| --- | --- | --- |
| `__root.tsx` | All routes | Document head, search validation, error handling, one GameProvider and GameShell around the Outlet |
| `index.tsx` | `/` | Home, progress, companions and latest transformation |
| `missions.tsx` | `/missions` | Camera, uploads, mission briefing, timer, comparison and result |
| `bug-dex.tsx` | `/bug-dex` | Discoveries, unlock criteria, filters and sorting |
| `tidy-album.tsx` | `/tidy-album` | Photo comparison, mission details and confirmed deletion |

Use router links for navigation. The root retains `?demo=true` and keys the provider by game mode.
Keep the shell mounted across tab changes. Its welcome screen runs on a fresh Home visit, including
returning visits, and direct links open their requested route.

Keep shared UI in `src/components/clutterbug/`, game rules in `src/lib/clutterbug/` and route
tests in `src/test/`. Use `pageMeta` from `src/lib/page-meta.ts` for leaf page metadata.
Never edit `src/routeTree.gen.ts` by hand.
