# Clutterbug development and deployment

## Prerequisites

- Bun 1.4 or a compatible current release
- A modern Node.js runtime used by the build toolchain
- Git
- A Gemini API key for live photo analysis

## Local setup

```bash
git clone https://github.com/IbuChibu/clutterbug.git
cd clutterbug
bun install
bun run dev
```

Open the URL printed by Vite. Use the script form `bun run test`; `bun test` invokes Bun's native
runner and does not use this repository's Vitest/jsdom configuration.

Use `/` for a personal game or `/?demo=true` for the populated showcase. In a test profile,
check that the demo flag survives tab changes and refreshes. Reset Demo should return to 225 XP
and four bugs. Clear Local Data should return the personal game to 0 XP and Lady Tidy. Check
that the other game's name, draft and album survive each reset.

## Commands

```bash
bun run dev       # local development server
bun run test      # Vitest suite
bun run lint      # ESLint and Prettier checks
bun run build     # Nitro production build for Node
bun run preview   # preview a completed build
```

Vite serves the app on port 8080 by default. TanStack Start handles file-based routing and server
functions. Vite and Vitest both resolve `@/` imports from `tsconfig.json`. Production builds use
Nitro's `node_server` preset and the custom SSR entry in `src/server.ts`.

## Environment variables

Create an ignored `.env.local` for the Vite development server. Photo analysis uses the following
server settings. No database or authentication service is required.

```env
GEMINI_API_KEY=replace-with-your-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

The current demo model is `gemini-3.5-flash-lite`. Never name the secret
`VITE_GEMINI_API_KEY`; all `VITE_*` values are browser-exposed.

For a local production smoke test, run `npm run build` and then
`node --env-file=.env.local .output/server/index.mjs`. The regular `npm start` command expects
the environment to be provided by the host. Configure Render using the service's Environment settings.

## Generated and managed files

Do not manually edit `src/routeTree.gen.ts` or other files marked as automatically generated.
Route conventions are documented in `src/routes/README.md`.

## Baseline verification

Verified locally on 16 December 2026 during R4.4:

- `npm ci --dry-run`, `npx tsc --noEmit` and `npm run build` passed.
- `npm run test` passed all 103 tests across 9 files. Photo tests use `fake-indexeddb` to
  abort transactions without touching a browser profile.
- `npm audit` reported zero vulnerabilities.
- `npm run lint` passed with three Fast Refresh warnings and one camera cleanup warning.
  See R5 in `docs/MILESTONES.md` for the remaining lint and server function deprecation work.

## Render target

The demo requires a Render deployment created from scratch from the GitHub `main` branch. The user
will create and configure the service manually in the Render dashboard. The verified settings are:

| Setting             | Value                          |
| ------------------- | ------------------------------ |
| Service             | Web Service                    |
| Repository / branch | `IbuChibu/clutterbug` / `main` |
| Region              | Frankfurt                      |
| Runtime             | Node                           |
| Root directory      | Leave blank                    |
| Build command       | `npm ci && npm run build`      |
| Start command       | `npm start`                    |
| Health check path   | `/`                            |
| Auto-deploy         | On commit                      |

Set `HOST=0.0.0.0`, `NODE_VERSION=24.22.1`, `GEMINI_MODEL=gemini-3.5-flash-lite`, and the private
`GEMINI_API_KEY` in Render Environment settings. Do not add `PORT`; Render supplies it. The
production build emits Nitro's `node_server` output and `npm start` runs `.output/server/index.mjs`.
This exact build and start path was verified locally with a Render-style host and port on 29
November 2026; `/`, `/missions`, and `/favicon.svg` returned HTTP 200.

The Free plan is sufficient for testing but sleeps after 15 idle minutes. For a timed live demo,
either open the URL shortly before presenting and keep it active or use a paid instance that does
not sleep.

No secret value belongs in Render build logs, Git history, client bundles, screenshots, or issue
reports.

## Demo verification

Use a narrow Chrome window around 390 × 844 pixels on the presentation laptop. Verify:

1. Open `/?demo=true` and check for the DEMO badge and two sample missions.
2. The before photograph uploads and Gemini returns a mission.
3. The guided flow shows one current action.
4. The timer starts and the presenter finish control advances safely.
5. The after photograph uploads and earns a validated result.
6. The new mission appears in Bug Dex progress and Tidy Album.
7. In a separate local test profile, run the production build without a Gemini key. Check
   that a failed inspection offers retry and keeps the draft. Only the demo should offer
   explicit recovery for the exact desk photos and matching mission.
8. Preview deletion of a disposable completed mission. Cancel once, then confirm. Compare
   the remaining XP, level and bugs with the preview, including after a reload.
9. Reset Demo restores the two samples and leaves the personal game untouched.

Keep a second browser tab at Home before presenting, but do not rely on uncommitted local state as
the only recovery path.

## Git history

This repository was created from a downloaded Lovable codebase and is not connected to the Lovable
editor. Treat GitHub `main` as the source of truth. Do not force-push, rebase, amend, or squash
commits that have already been shared unless the user explicitly requests a history rewrite.
