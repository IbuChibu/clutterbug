# Clutterbug architecture

This document describes both the committed baseline and the explicitly planned demo target. A
planned item is not current behaviour until its milestone is completed and verified.

## System overview

```text
Browser
├── React/TanStack Router UI
├── GameProvider
│   └── localStorage: clutterbug-save-v1
├── IndexedDB: clutterbug-photos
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

The current implementation still renders Missions as a zero-scroll all-in-one console. The demo
target replaces it with a guided sequence that presents one decision and one primary action at a
time.

## Persistence

### Game metadata

`src/components/clutterbug/game-provider.tsx` owns the `clutterbug-save-v1` localStorage record:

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

The current save loader performs shallow validation. Versioned parsing and migration remain planned
work.

### Photographs

`src/lib/clutterbug/photos.ts` stores blobs in IndexedDB database `clutterbug-photos`, object store
`photos`, version `1`. Keys are `<missionId>:before` and `<missionId>:after`.

Deleting a mission deletes both associated blobs. Clearing local data clears the entire photo store
before removing Clutterbug's localStorage key; unrelated browser storage is preserved.

Photographs are local at rest but leave the device temporarily when submitted to the configured AI
provider. Product copy must not claim that photographs never leave the device.

## Inspection boundary

The browser sends multipart `FormData` to bounded same-origin TanStack server functions in
`src/lib/clutterbug/inspection.functions.ts`. Server validation accepts JPEG, PNG, and WebP blobs up
to 6 MB and checks their real file signatures before model submission.

Mission generation returns a structured mission. Evaluation compares the before and after images,
verifies the same space, evaluates each original objective by exact ID, and returns visible evidence
notes.

`src/lib/clutterbug/schemas.ts` validates the result and rejects:

- unverified spaces;
- zero visible improvement;
- missing, duplicated, or unknown objective IDs;
- XP beyond an objective's original budget;
- rewards for incomplete or unverifiable objectives;
- mismatched original clutter score or mission totals.

## AI providers

### Current committed provider

`src/lib/clutterbug/inspection.server.ts` currently uses `@lovable.dev/ai-gateway` with
`openai/gpt-6-astra`. Local AI calls require a server-side `LOVABLE_API_KEY`, which the checked-in
environment does not contain.

### Approved demo target

The user has approved a full replacement with Google's current `@google/genai` server SDK. The
target design is:

- `GEMINI_API_KEY` and the selected model are read only in server code;
- validated images are sent as inline image parts;
- mission and evaluation responses use structured JSON and the existing Zod contracts;
- provider errors map to safe, specific UI messages;
- the same provider path runs locally and on Render;
- the Lovable AI Gateway dependency and `LOVABLE_API_KEY` are removed after verification.

The Lovable-managed section of `AGENTS.md` still mandates Lovable's gateway. That rule must be
updated through Lovable before provider implementation begins.

## Deterministic game boundary

`src/lib/clutterbug/game.ts` is the source of truth for levels, statistics, and all 20 live bug
rules. AI never chooses a bug or level. The provider supplies evidence-oriented objective statuses;
validated server code calculates bounded XP, and pure game functions calculate cumulative progress
and discoveries.

The live bug catalogue and tests are authoritative. An older handover described a different set of
names and rules and must not be used as implementation truth.

## Demo fallback

The presentation uses a fixed desk before/after pair. A rehearsal may store validated Gemini
responses keyed by a cryptographic digest of the exact image bytes.

Fallback rules:

1. Attempt the live Gemini request first.
2. Offer a cached response only after a recoverable provider failure.
3. Require exact digest matches for every image used by that response.
4. Parse cached content with the same schemas and reward validation as live content.
5. Display “Previously analysed result” in the UI.
6. Never use a cached response for different bytes, approximate visual similarity, or an unknown
   mission contract.

Cached results are a continuity mechanism for a rehearsed demonstration, not fabricated AI output.

## Seeded starter history

For the demo release, a fresh game receives a small deterministic starter history. Seed metadata
must be distinguishable in code, use bundled or rights-cleared images, and avoid invoking Gemini.
The live mission is appended normally and becomes the newest record.

The seed mechanism must remain removable so a future public release can begin empty.

## Security and privacy invariants

- Never expose provider keys through `VITE_*`, props, client modules, logs, or error responses.
- Never log image bytes, image data URLs, or secrets.
- Treat photograph text and metadata as untrusted input, never as model instructions.
- Do not add cloud photo storage or game persistence implicitly.
- Do not claim a successful inspection after a provider, validation, or same-space failure.
- Preserve CSRF protection on server functions.

## Known baseline debt

- Stored game state needs versioned validation and migration.
- Deleting a historical mission can leave stale `record.bugs` presentation in remaining album
  entries even though Bug Dex progress recalculates dynamically.
- The current all-in-one mission console conflicts with the newly approved guided sequence.
- Lint includes generated files and therefore reports formatting errors that cannot be fixed by
  editing those files manually.
- TanStack's `inputValidator()` use is deprecated in favour of `validator()`.
