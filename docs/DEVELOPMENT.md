# Clutterbug development and deployment

## Local setup

Use Git, Node.js 24 and npm. A Gemini Developer API key is needed for live photo inspections.
You can explore the interface and both game modes without a key.

```bash
git clone https://github.com/IbuChibu/clutterbug.git
cd clutterbug
npm ci
npm run dev
```

Vite defaults to port 8080. Open the printed URL for a personal game or append
`?demo=true` for the populated demo. Each origin, including each local port, has separate browser
storage. Both modes retain their own progress across visits to the same origin.

## Commands

```bash
npm run dev       # Vite development server
npm test          # Vitest suite
npm run lint      # ESLint and Prettier, zero warnings allowed
npx tsc --noEmit  # TypeScript checks
npm audit         # npm lockfile advisories
npm run build     # Nitro production build for Node
npm start         # run the build with the host environment
```

Render uses the npm lockfile. If using Bun locally, install with `bun install --frozen-lockfile`
and use `bun run test` to invoke Vitest. Keep both lockfiles consistent when changing packages.
Vite and Vitest resolve `@/` from `tsconfig.json`. Production uses Nitro's `node_server` preset
with the entry in `src/server.ts`.

## Environment variables

Create an ignored `.env.local` for the Vite development server. Photo analysis uses the following
server settings. No database or authentication service is required.

```env
GEMINI_API_KEY=replace-with-your-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

The default model is `gemini-3.5-flash-lite`. Never name the secret
`VITE_GEMINI_API_KEY`; all `VITE_*` values are browser-exposed.

For a local production smoke test, run `npm run build` and then
`node --env-file=.env.local .output/server/index.mjs`. The regular `npm start` command expects
the environment to be provided by the host. Configure Render using the service's Environment settings.

## Routes and assets

Do not manually edit `src/routeTree.gen.ts` or other files marked as automatically generated.
Route conventions are documented in `src/routes/README.md`.

The Latin variable fonts in `public/fonts/` come from Google Fonts. Nunito covers weights
400–800 and Pixelify Sans covers 400–700. Keep the SIL Open Font License files alongside them.
The browser uses system fallbacks for missing glyphs. Serve fonts locally to avoid sending page
visits to an external font service. Keep public sample photos free of EXIF and editing metadata.
The desk recovery digests refer to separate, unbundled files.

## Browser support and limits

Target current Chrome, Edge, Firefox and Safari, including Chrome on Android and Safari on iOS.
Use HTTPS or localhost with JavaScript, localStorage, IndexedDB and Web Crypto enabled. Storage
is specific to the browser profile and origin. Private browsing may restrict or discard it.
These are support targets. See the R5 verification record for the environments actually tested.

| Operation | Limit or expected behaviour |
| --- | --- |
| Camera | Requires permission and `getUserMedia`. Audio is disabled. Closing the dialog or switching to upload stops the stream. Upload remains available if access fails. |
| Upload | Non-empty JPEG, PNG or WebP up to 6 MiB (6,291,456 bytes) per photo. Convert HEIC first. Use a smaller image if needed. |
| Inspection | Generation sends one photo. Scoring sends both photos and up to 20,000 characters of mission JSON. The SDK request timeout is 45 seconds and the output limit is 5,000 tokens. Automatic continuation is off. |
| Availability | Gemini quotas depend on the configured project and model. An outage, rejection, timeout or invalid report awards no progress. Retry the saved draft. Only demo mode offers explicit recovery for a matching rehearsed pair or before photo after a recoverable outage. |
| Storage failure | A failed photo write cannot advance the quest. Allow storage or free space and retry. A failed save load blocks automatic overwrites. Avoid clearing browser data to fix a load error. |
| Page failure | A failed page render before headers are sent shows a retry page. For server diagnosis, match the response's `X-Request-ID` with the server log. Keep photos, prompts and secrets out of bug reports. |

## Render deployment

The [live app](https://clutterbug.onrender.com/) uses a Node web service connected to GitHub.
Use these settings when reproducing the service.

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
`GEMINI_API_KEY` in Render Environment settings. Render supplies `PORT`. The
production build emits Nitro's `node_server` output and `npm start` runs `.output/server/index.mjs`.

Keep secrets out of build logs, Git history, client bundles, screenshots and issue reports.

## Browser checks

After `npm ci`, install the Chromium headless shell once per Playwright version.

```bash
npx playwright install chromium --only-shell
npm run build
npm run test:browser
```

The local suite starts `npm start` on 127.0.0.1:4782 with an empty Gemini key and a simulated
camera. The missing-credentials diagnostic is expected. The test checks that the draft survives
this failure. Each test uses a fresh browser profile.

The four reference images were reviewed on macOS using the locked Chromium build. Font rendering
varies by platform. On another OS, run just the functional check with
`npm run test:browser -- -g "returning player"`. For intentional design changes, review the
diffs in `test-results/`, then regenerate the affected image, for example with
`npm run test:browser -- -g "phone layout" --update-snapshots=all`. Inspect the new PNG before
committing it and run the comparisons again without the update flag.

### Release procedure

1. Set the release version in `package.json` and the npm lockfile. From a clean checkout run
   `npm ci`, `npm audit --omit=dev`, `npm run lint`, `npx tsc --noEmit`, `npm test` and the browser
   checks above. Record the current working Render deployment and its Git commit for rollback.
2. Deploy the checked commit from `main`. Verify the `X-Clutterbug-Version` response header
   on the live home page and compare its assets with the local production build.
3. Run `npm run test:release` explicitly. This uses the live Render service and consumes Gemini
   quota for two analyses and two comparisons. It uploads only the public bedroom and kitchen
   pairs into a disposable demo profile. Both journeys must pass in one run without recovery.
4. Tag the exact tested commit with an annotated version tag. Record the verification results
   and rollback commit in the annotation, then push the tag. If a gate fails, withhold the tag.
   For a production regression, redeploy the recorded working revision in Render, check Home
   and the mission flow, and restore the code on `main` with a normal revert or fix.

## Smoke test

Use a disposable browser profile for resets. Verify the mobile layout around 390 × 844 and
repeat the core journey on desktop. For live inspections, use the public bedroom or kitchen
pair from `public/samples/`.

1. Check the personal game starts at 0 XP with Lady Tidy and an empty album.
2. Open `/?demo=true` and check for the DEMO badge, 225 XP, four bugs and two samples.
3. Check the photo disclosure before submitting. Verify a live briefing, timer, checklist,
   reload, early finish, after photo, score and album comparison.
4. Confirm the new discoveries in Bug Dex. Preview deletion of the test entry, cancel once,
   then confirm. Compare the remaining XP, level, bugs and photos with the preview after reload.
5. In a separate local instance without a Gemini key, check that failure preserves the draft
   and offers retry. Only the demo can offer explicit recovery for the exact desk photos and
   matching mission. The public bedroom and kitchen pairs cannot trigger this recovery.
6. With disposable saves, reset each mode and confirm the other game's progress and photos survive.

See [Milestones](MILESTONES.md) for verification history and outstanding release checks.
