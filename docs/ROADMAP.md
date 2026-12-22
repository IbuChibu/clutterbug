# Clutterbug roadmap

Clutterbug turns real tidying into a small creature-collection adventure.

The core loop remains the centre of the product.

**Spot a messy space → get a focused quest → tidy it → prove the change → discover a bug → care for that bug.**

This roadmap describes the direction after the completed `v1.0.0` release. It is ordered so that
each layer strengthens the existing mission loop before adding a larger world around it.

## Product pillars

### Tidying and proof

Keep the current guided flow simple.

- Take or upload a before photo.
- Ask Gemini for practical, visible tasks.
- Work through the mission with a timer and checklist.
- Take an after photo.
- Use Gemini to verify the transformation.
- Let deterministic game rules award XP and unlock progress.

Gemini supplies evidence. The application decides whether that evidence satisfies a reward rule.

### Bug progression

Make unlocks represent different kinds of tidying behaviour. A bug should appear because the player
met a clear condition, not because a model invented a reward.

Possible criteria include organising clothing, improving a drawer, clearing paperwork, grouping
cables, completing several missions in one space type, finishing every task, improving the same
space across multiple attempts, or achieving a substantial verified transformation.

Each bug should expose its condition, progress, rarity and a short reason for its discovery.

### Living bug characters

Move the catalogue toward larger, more expressive sprites.

- Use 24×24 source grids for prominent bug artwork.
- Add a reusable animation frame system.
- Animate discovery celebrations and Bug Dex detail views.
- Let players tap a bug to replay its animation.
- Derive silhouettes from the same source grids.
- Respect reduced-motion preferences.

Lady Tidy should be the reference implementation before the whole catalogue is converted.

### Bug Cam

Make looking at a messy space feel playful while keeping rewards evidence-based.

The first version should be a user-triggered scan of a submitted photo. It can return a possible
sighting, but only a verified mission can turn that sighting into a permanent discovery.

- Possible sighting means the camera found something interesting and gives no reward.
- Confirmed discovery means the player met the bug's validated mission criteria.
- Keep camera access deliberate, explain what is sent for analysis, and avoid continuous scanning.
- Apply image validation, rate limits and structured responses to every scan.

### Bug tank

Give discovered bugs a persistent home. Start with a small 2.5D scene that is fast on mobile and
can grow into a richer 3D space later.

- Place discovered bugs in the tank.
- Add a small set of decorations.
- Give bugs idle and tap interactions.
- Let the player customise the layout and theme.
- Add more complex 3D interactions only after the first tank is enjoyable.

Use a separate spendable currency for decorations. Lifetime XP should continue to represent progress
so buying a plant does not make a player's level go backwards.

## Delivery sequence

### R8 — Evidence-based bug progression

Implemented locally. See [R8 checks](MILESTONES.md#r8--evidence-based-bug-progression)
and the [discovery rules](PRODUCT.md#bug-discoveries).

- Define a small set of evidence tags returned by Gemini.
- Add deterministic unlock rules for the first group of harder bugs.
- Show progress and explanations in Bug Dex.
- Test that invalid, incomplete or unverifiable evidence cannot unlock a bug.

### R9 — 24×24 sprites and animated Bug Dex

- Implement the 24×24 Lady Tidy sprite.
- Add the reusable animation engine.
- Add an animated detail popup and discovery celebration.
- Add reduced-motion and keyboard interaction support.
- Convert the next two or three prominent bugs.

### R10 — Bug Cam

Implemented locally as a guided camera capture experience.

- [x] Add a user-triggered camera entry point with upload fallback.
- [x] Show clearly labelled upcoming-bug hints rather than claiming a confirmed discovery.
- [x] Add zoom, dismissal, privacy messaging and camera failure states.
- [ ] Run the full deployed Render smoke test and decide whether camera hints improve mission completion.
- [ ] Do not add continuous scanning until the deliberate capture flow has evidence of value.

### R11 — First bug tank

- Create a lightweight tank scene.
- Place discovered bugs inside it.
- Add a small decoration catalogue.
- Add basic tap and idle interactions.
- Introduce a separate decoration currency and deterministic purchase rules.

### R12 — Expanded world

- Add more bugs, rarities and animation types.
- Add tank themes and larger customisation options.
- Add bug behaviours and interactions.
- Add seasonal or themed tidying quests if they support the core loop.

## Product guardrails

- Real tidying remains the purpose.
- Bug collecting is the reward.
- The tank is the emotional home.
- Gemini provides observations and evidence, never unchecked rewards.
- Possible sightings never silently become discoveries.
- No feature should require accounts, cloud photo storage or remote game persistence without a
  separate product decision.
- New interactions must remain usable on a mobile web app.

## Open decisions

- Should Bug Cam scan a still image first, or is a live camera experience essential to the concept?
- Should the tank begin as a CSS/SVG scene or use a 3D rendering library immediately?
- What decoration currency feels rewarding without making XP confusing?
- Which repeat-use behaviour should Clutterbug optimise for after the demo?
