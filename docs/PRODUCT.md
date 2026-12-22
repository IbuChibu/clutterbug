# Clutterbug product definition

## North star

Players turn messy spaces into tidy ones they live in.

The weekly measure of success is the number of tidying quests verified complete by the photo check.
This guides product decisions. Clutterbug collects no central analytics for it.

## Player journey

Clutterbug runs as a mobile-first web application on Render. The personal game and the optional
showcase share the same welcome animation, pixel art and guided mission flow.

The interface guides players through one quest at a time.

1. Enter from the welcome screen and start or resume a mission on Home.
2. Take or upload a photo of one cluttered area.
3. Request a Gemini inspection and review the suggested tasks.
4. Start the timer and work through one task at a time. Finish early or keep going after zero.
5. Take or upload a second photo from a similar angle and request a comparison.
6. See the verified improvement, XP, stars and any new companions.
7. Visit Bug Dex and compare the two photos in Tidy Album.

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
- **Honest fallback.** Only the demo can offer a previously validated report for the
  exact same image bytes, clearly labelled as previously analysed. It must never invent a live
  result or apply a report to different photographs.
- **Local persistence.** Game history and photo storage remain on the device. Photographs may be
  transmitted to the configured AI provider for analysis, which must be disclosed before the first
  inspection.

## Personal and demo games

| Decision | Personal game | Demo game |
| --- | --- | --- |
| Entry | [Standard URL](https://clutterbug.onrender.com/) | [Demo URL](https://clutterbug.onrender.com/?demo=true) |
| Starting progress | Level 1, 0 XP, no completed missions | Level 1, 225 XP from two labelled sample missions |
| Bug Dex | Lady Tidy is a permanent welcome companion, with 19 bugs to earn | Lady Tidy, Laundry Moth, Crumb Ant and Cosy Caterpillar |
| Tidy Album | Lady Tidy, an encouraging message and “Start your first mission” | Bedroom and kitchen island examples alongside new demo missions |
| Timer | Finish early at any time, without checking every task | Same |
| Gemini failure | Preserve photos and draft, explain the problem and offer retry | Same, plus explicit recovery for the exact rehearsed desk photos |
| Settings | Clear Local Data resets the personal game | Reset Demo restores the two samples. Exit Demo returns to the personal game without resetting either one |

The DEMO badge and URL flag persist through tab changes and refreshes.
Each mode remembers its own name, progress, draft and photos across visits. Neither reset may
affect the other game or unrelated browser data.

On a laptop, demo mode also offers a phone-preview toggle in the header. This only changes the
presentation shell for showcasing the mobile layout; it does not change game state or photo data.

When upgrading existing saves, keep personal missions, names, photos and unfinished quests.
Remove bundled sample history and recalculate XP, levels and discoveries. Displayed totals may
decrease. Preserve previously completed desk recoveries with their provenance. Never insert
examples into a personal save.

Before deleting an earned mission, show the player which photos, XP, levels and discoveries they
will lose. After confirmation, remove both photos and the mission, then recalculate progress
and replay the remaining missions in order. Lady Tidy always stays.

## Bug discoveries

Bug Cam frames both photos with a centred 1×–3× digital zoom. The two closest locked
bugs from Home can visit the preview. Players can hide them. These are progress hints
only. The camera saves just the cropped video frame and sends nothing for inspection
until the player requests it.

Each new mission can welcome one bug at most. A verified improvement with at least one
fully completed task earning XP counts. Partial work still earns its verified XP.
The game prioritises a matching task, then a matching space, then other ready goals in
Dex order. Goals that reach their target together stay ready until awarded. A player
can see their progress by opening a locked entry.

- A first workspace, kitchen or dining mission, or verified clothing tidy can earn a friend.
- Paperwork, shelves, cables, drawers, bedrooms and quick finishes each take two matching
  missions. Quick finishes take between one second and five minutes.
- Busy Bee needs three missions. Rare bugs need three matching results each, and Chaos
  Crusher needs three difficulty-five missions.
- Rainbow Moth needs five space types, Queen Bee needs 20 missions and Golden Scarab needs
  10,000 lifetime XP. After collecting the other 19 bugs, finish another qualifying mission
  for King Clutterbug.

Existing discoveries keep their original rules. The two demo stories retain their three
starter awards. A first qualifying demo desk mission can earn Desk Beetle while Busy Bee waits.

## Demo photographs

The fixed live demonstration pair is:

- Before: `cluttered desk.jpg`
- After: `clean desk.png`

Reference SHA-256 digests for the supplied bytes:

- Before: `eac5b2a404116c0b2d3c237cb946ee3f00cf1ba2f1aed7515c6be91ef784da1f`
- After: `a0a5f515eca828f09a7943e1907a4781d45f0dbb151e6a505a04df76ba2a4700`

The desk images remain outside the repository and are used only through the upload flow. Optimized
copies of the user-supplied bedroom and kitchen island samples are bundled under `public/samples/`.

## Product boundaries

- No accounts, social features, cloud save, subscriptions, notifications, or admin interface.
- No PWA installation, service worker, or offline AI inspection.
- No general-purpose AI chat.
- No silent sample-result substitution.
- No redesign that removes the retro Clutterbug identity.
