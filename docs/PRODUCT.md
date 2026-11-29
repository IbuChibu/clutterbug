# Clutterbug product definition

## North star

Clutterbug turns a real messy space into a small, kind game: snap it, tidy it, score it, and collect
a new companion. The primary outcome is not time spent in the app; it is a real space becoming
more usable.

The Lovable-authored north star remains in `.lovable/north-star/north-star.md`.

## Immediate goal

The current release target is a polished live demonstration at 4:30 PM on 29 November 2026. It
will run as an independent Render deployment and be presented in Chrome on a laptop using a narrow,
mobile-sized browser window. It does not need to be installable as a PWA.

Success means the presenter can complete this journey without explaining the interface:

1. Open Home and understand the game immediately.
2. Start a mission.
3. Upload a cluttered-space photograph.
4. Receive concise AI-generated recommendations.
5. Start the timer and view one task at a time.
6. Use a discreet presenter control to finish the tidying stage without waiting.
7. Upload the after photograph.
8. Receive a verified score, XP, stars, and any new bug discovery.
9. Show the populated Bug Dex.
10. Show the populated Tidy Album, including the just-completed mission.

## Experience principles

- **Game first.** It should feel like a gentle retro creature-collection game, not a productivity
  dashboard.
- **One decision at a time.** The guided mission sequence shows the current photograph,
  instruction, and one obvious primary action. Secondary controls stay visually quiet.
- **Keep the identity.** Retain pixel sprites, the warm retro palette, pixel typography, chunky
  borders, and celebratory dialogue while simplifying layout and copy.
- **Kind, never punitive.** Overtime, partial progress, retries, and missed objectives do not shame
  the player.
- **Evidence before rewards.** Different-space, unchanged, or unverifiable photographs cannot earn
  XP or bugs.
- **Honest fallback.** A failed live AI call may offer a previously validated report only for the
  exact same image bytes, clearly labelled as previously analysed. It must never invent a live
  result or apply a report to different photographs.
- **Local persistence.** Game history and photo storage remain on the device. Photographs may be
  transmitted to the configured AI provider for analysis, which must be disclosed before the first
  inspection.

## Demo content

Every fresh browser receives two clearly labelled sample transformations so the Bug Dex and Tidy
Album feel inhabited. They use the supplied bedroom and kitchen island pairs and unlock four
starter companions. The mission completed during the demonstration appears as the newest entry and
remains visually distinct from the samples.

Starter content is a demo-release decision, not a permanent promise for a public product. It should
be easy to remove or convert to an explicit sample mode later.

The fixed live demonstration pair is:

- Before: `cluttered desk.jpg`
- After: `clean desk.png`

Reference SHA-256 digests for the supplied bytes:

- Before: `eac5b2a404116c0b2d3c237cb946ee3f00cf1ba2f1aed7515c6be91ef784da1f`
- After: `a0a5f515eca828f09a7943e1907a4781d45f0dbb151e6a505a04df76ba2a4700`

The desk images remain outside the repository and are used only through the upload flow. Optimized
copies of the user-supplied bedroom and kitchen island samples are bundled under `public/samples/`.

## Product boundaries for this demo

- No accounts, social features, cloud save, subscriptions, notifications, or admin interface.
- No PWA installation, service worker, or offline AI inspection.
- No general-purpose AI chat.
- No silent sample-result substitution.
- No redesign that removes the retro Clutterbug identity.

## Post-demo questions

After the demonstration, revisit whether new users should receive starter history, whether cached
reports belong in the public product, and whether a presenter-only control should remain in normal
builds.
