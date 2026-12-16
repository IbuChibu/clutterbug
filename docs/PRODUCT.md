# Clutterbug product definition

## North star

Clutterbug turns a real messy space into a small, kind game: snap it, tidy it, score it, and collect
a new companion. The primary outcome is not time spent in the app; it is a real space becoming
more usable.

The Lovable-authored north star remains in `.lovable/north-star/north-star.md`.

## User journey

Clutterbug runs as a mobile-first web application on Render. The personal game and the optional
showcase share the same welcome animation, pixel art and guided mission flow.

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

## R4 product specification

These decisions define the target behaviour. See `docs/MILESTONES.md` for implementation status.

| Decision | Personal game | Demo game |
| --- | --- | --- |
| Entry | [Standard URL](https://clutterbug.onrender.com/) | [Demo URL](https://clutterbug.onrender.com/?demo=true) |
| Starting progress | Level 1, 0 XP, no completed missions | Level 1, 225 XP from two labelled sample missions |
| Bug Dex | Lady Tidy is a permanent welcome companion, with 19 bugs to earn | Lady Tidy, Laundry Moth, Crumb Ant and Cosy Caterpillar |
| Tidy Album | Lady Tidy, an encouraging message and “Start your first mission” | Bedroom and kitchen island examples alongside new demo missions |
| Timer | Finish early at any time, without checking every task | Same |
| Gemini failure | Preserve photos and draft, explain the problem and offer retry | Same, plus explicit recovery for the exact rehearsed desk photos |
| Settings | Clear Local Data resets the personal game | Reset Demo restores the two samples. Exit Demo returns to the personal game without resetting either one |

Show a small retro DEMO badge in the demo header. Keep the mode through navigation and refresh.
Each mode remembers its own name, progress, draft and photos across visits. Neither reset may
affect the other game or unrelated browser data.

When upgrading existing saves, keep personal missions, names, photos and unfinished quests.
Remove bundled sample history and recalculate XP, levels and discoveries. Displayed totals may
decrease. Preserve previously completed desk recoveries with their provenance. Never insert
examples into a personal save.

Before deleting an earned mission, show the player which photos, XP, levels and discoveries they
will lose. After confirmation, remove both photos and the mission, then recalculate progress
and attribute discoveries to the earliest remaining qualifying mission. Lady Tidy always stays.

## Demo photographs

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
