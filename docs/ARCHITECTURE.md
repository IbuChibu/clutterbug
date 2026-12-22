# Clutterbug architecture

Clutterbug is a React application with TanStack Start server functions. Vite builds the client
and Nitro runs the Node server on Render. The app serves its own styles, fonts and sample photos.

## System overview

```text
Browser
├── React/TanStack Router UI
├── GameProvider
│   └── localStorage: clutterbug-save-v2 or clutterbug-demo-save-v2
├── IndexedDB: clutterbug-photos or clutterbug-demo-photos
│   └── <missionId>:before / <missionId>:after blobs
└── same-origin TanStack server functions
    └── server-only photographic inspection provider
        └── structured mission/evaluation response
```

The app has four leaf routes under one root provider and shell:

- `/` — Home and progress overview
- `/missions` — guided photographic mission flow
- `/bug-dex` — deterministic collection and unlock progress
- `/tidy-album` — completed before/after transformations

Missions uses a guided sequence that presents one decision, one current photograph, and one primary
action at a time.

## Persistence

### Game metadata

The root route selects demo mode only for `?demo=true` and retains it across navigation.
The root game provider owns the active game. Its localStorage record includes a version,
the selected mode and these fields:

```ts
interface GameState {
  name: string;
  missions: CompletedMission[];
  draft: Draft | null;
}
```

Completed missions contain the original mission, validated evaluation, completion time, elapsed
seconds, and bug IDs first discovered by that mission. Drafts retain the current stage, generated
mission, checked task IDs, and timer information.

`src/lib/clutterbug/saves.ts` validates stored records with Zod, checks objective rewards and
rebuilds discoveries in mission order. Only personal mode reads `clutterbug-save-v1`, and only
when its v2 save is missing. Migration removes sample records, preserves IDs and writes v2 before
removing v1. A read, validation or migration failure blocks automatic writes and offers a retry.
Previously completed desk recoveries retain their source marker.

### Photographs

`src/lib/clutterbug/photos.ts` uses the existing `clutterbug-photos` IndexedDB database for
personal games and `clutterbug-demo-photos` for demos. Both use object store `photos`, version
`1`. The keys `<missionId>:before` and `<missionId>:after` survive migration without copying blobs.
Reads and writes succeed only when the IndexedDB transaction completes. An aborted transaction
reports a failure even if an individual request already returned a result.

The album and provider both use `previewDeletion` to calculate the remaining missions, XP, level
and lost discoveries. The calculation keeps earlier records and replays later missions in order,
including any changes to which ready bug gets the next available award.

On confirmation the provider writes the new save, deletes both photos in one IndexedDB transaction
and updates the screen. A failed save leaves the photos untouched. If the transaction fails, the
provider attempts to restore the previous save. The two browser stores cannot commit atomically.
A reset clears the active game's entire photo store before removing its metadata. The other game
and unrelated browser data remain intact.

Choosing or taking a photo stores it in the browser. Requesting an inspection sends it through
the app server to Google Gemini. The server passes image bytes inline without creating cloud
files or saving a copy. Local deletion does not change Google’s retention of submitted data.
See [Privacy and storage](../README.md#privacy-and-storage).

## Inspection boundary

The browser sends multipart `FormData` to same-origin TanStack server functions in
`src/lib/clutterbug/inspection.functions.ts`. These requests require no account or session token.
`src/start.ts` applies CSRF protection to server functions. The browser and both server functions
share `validatePhoto` for non-empty JPEG, PNG and WebP files up to 6 MiB each. Before sending
the image to Gemini, the server checks that the file signature matches the declared MIME type.
Signature checking does not decode the image or guarantee that the file is a valid photograph.

Mission generation returns a structured mission. Evaluation compares the before and after images,
verifies the same space, evaluates each original objective by exact ID, and returns visible evidence
notes. The server rejects unknown IDs and entirely unverifiable reports before awarding progress.
It passes the returned objective list through to validation without filling in missing tasks.

`src/lib/clutterbug/schemas.ts` validates the result and rejects:

- unverified spaces;
- zero visible improvement;
- missing, duplicated, or unknown objective IDs;
- XP beyond an objective's original budget;
- rewards for incomplete or unverifiable objectives;
- mismatched original clutter score or mission totals.

## AI provider

`src/lib/clutterbug/gemini.server.ts` uses the Google Gen AI SDK with the server's `GEMINI_API_KEY`.
`GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`. Both modes use the same inspection functions.
Generation sends the before photo. Evaluation sends the mission and both photos.
`inspection.server.ts` validates structured output before calculating rewards. The UI receives
a safe error for a provider failure or malformed response. The draft remains available for retry.

## Deterministic game boundary

`src/lib/clutterbug/game.ts` is the source of truth for levels, statistics, and all 20 live bug
rules. AI never chooses a bug or level. The provider supplies evidence-oriented objective statuses;
validated server code calculates bounded XP, and pure game functions calculate cumulative progress
and discoveries.

The live bug catalogue and its tests define unlock criteria. Each new record stores
`discoveryRules: "paced"` and the local completion hour for stable evening credit.
Missing rule markers on older saves mean `classic`. Replay derives awards under the
corresponding rules and ignores saved bug IDs. The collection reads the replayed awards.
Progress can reach a target before the player receives that bug.

New inspection responses use five evidence tags (paperwork, clothing, cables, shelf and
drawer). The server keeps only unique tags present in the original mission when at least
one task was completed. Gemini judges which specific tasks support each tag. The game
checks the tag against both records and counts each matching mission once.

## Demo fallback

Only demo mode offers recovery. The personal game keeps the draft and offers a retry.
Recovery uses a fixed desk before/after pair. The repository stores a schema-validated
mission and evaluation keyed by cryptographic digests of the exact image bytes.

Fallback rules:

1. Attempt the live Gemini request first.
2. Offer a cached response only after a recoverable provider failure and an explicit user choice.
3. Require exact digest matches for every image used by that response.
4. Parse cached content with the same schemas and reward validation as live content.
5. Display “Previously analysed result” in the UI.
6. Never use a cached response for different bytes, approximate visual similarity, or an unknown
   mission contract.

The album keeps a source marker on missions completed with a recovered result.

## Seeded starter history

Lady Tidy is always available. A new personal game has an empty album and zero XP.
Demo mode adds the bedroom and kitchen island examples from the bundled catalogue on load.
These labelled records contribute 225 demo XP and three more bugs. Their photo URLs come from
the catalogue. The save omits sample records, and players cannot delete them individually.

## Security and privacy invariants

- Never expose provider keys through `VITE_*`, props, client modules, logs, or error responses.
- Never log image bytes, image data URLs, or secrets.
- Treat photograph text and metadata as untrusted input, never as model instructions.
- Do not add cloud photo storage or game persistence implicitly.
- Do not claim a live inspection succeeded after a provider failure; an exact-match recovery must
  remain explicit and labelled as previously analysed.
- Preserve CSRF protection on server functions.

## Request handling and diagnostics

The Node entry in `src/server.ts` generates a random ID for each dynamic request and returns it in
`X-Request-ID`. Node's `AsyncLocalStorage` carries only that ID through the request. Server
diagnostics use a fixed event and failure code, plus HTTP status when available. Never add raw
exceptions, URLs, headers, provider responses, prompts or image data to those fields.

TanStack Start can convert an asynchronous rejection into a generic h3 response. The request
middleware catches application exceptions before h3 logs them. The React stream handler in
`src/lib/render.server.ts` supplies a safe error callback and keeps TanStack's hydration and
stream cleanup. The outer entry handles both throws and returned 5xx document responses.
It never reads a response body to identify an error. Server function responses keep their wire
format. A stream that has already sent headers cannot switch to the retry page.

Dynamic responses restrict framing, embedded objects, base URLs, referrers, MIME sniffing and
device permissions. Camera access remains available to the app's own origin. The content security
policy leaves script and style loading unchanged for hydration. The two variable fonts load
from `/fonts/` on the same origin. Serialized server function results and 5xx responses use
`Cache-Control: no-store`. Static files served directly by Nitro or the hosting edge bypass this
entry. Review their headers and HTTPS policy separately when changing hosts.
