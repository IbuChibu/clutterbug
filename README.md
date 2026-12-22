# Clutterbug

Turn one cluttered corner into a short tidying quest. Take a photo, follow a few tasks,
then compare the result and collect pixel bug companions.

<p align="center">
  <img src="docs/images/readme-welcome.jpg" alt="Clutterbug welcome screen" width="390" />
</p>

<p align="center">
  <strong>Small spaces. Big victories.</strong><br />
  <a href="https://clutterbug.onrender.com/">Play Clutterbug</a> ·
  <a href="https://clutterbug.onrender.com/?demo=true">Try the live demo</a>
</p>

## How to play

1. Take or upload a photo of a space you want to tidy. Choose **Analyse space** to ask
   Google Gemini for a short list of tasks based on what it can see.
2. Start the timer and focus on one task at a time. Finish early or take extra time.
   You can refresh the page and come back to the same quest.
3. Photograph the same space from a similar angle. Choose **Score transformation** to
   compare the photos. Clutterbug calculates stars and XP from verified progress.
4. Find new companions in **Bug Dex** and revisit your photos in **Tidy Album**.
   Tap the comparison control to switch between the before and after views.

## Pick a game

| | [Personal game](https://clutterbug.onrender.com/) | [Demo](https://clutterbug.onrender.com/?demo=true) |
| --- | --- | --- |
| Starting XP | 0 | 225 |
| Companions | Lady Tidy, with 19 to discover | Lady Tidy and three sample discoveries |
| Album | Empty until your first completed quest | Two labelled bedroom and kitchen examples |

Both modes use live Gemini inspections. Each keeps its own progress and photos in this browser.
If an inspection fails, retry from the saved draft. Only the demo can offer a previously
analysed report for the exact rehearsed desk photos. Using it is optional.

## App tour

<table>
  <tr>
    <td align="center"><strong>Your tidy adventure</strong></td>
    <td align="center"><strong>A guided photo mission</strong></td>
  </tr>
  <tr>
    <td><img src="docs/images/readme-home.jpg" alt="Clutterbug Home dashboard" /></td>
    <td><img src="docs/images/readme-mission.jpg" alt="Starting a Clutterbug photo mission" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Collect tiny companions</strong></td>
    <td align="center"><strong>Revisit transformations</strong></td>
  </tr>
  <tr>
    <td><img src="docs/images/readme-bug-dex.jpg" alt="The Clutterbug Bug Dex" /></td>
    <td><img src="docs/images/readme-tidy-album.jpg" alt="The Clutterbug Tidy Album" /></td>
  </tr>
</table>

### Desktop Bug Dex

<img src="docs/images/readme-desktop-bug-dex.jpg" alt="The Clutterbug Bug Dex on desktop" />

## Privacy and storage

Clutterbug saves your name, progress and photos in this browser. There are no accounts or cloud
saves. Choosing analysis sends the before photo through the app server to Google Gemini. Scoring
sends both photos and the mission. Keep people, addresses and private documents out of frame.

Delete individual missions and their photos in Tidy Album, or use **Clear Local Data** or
**Reset Demo** in settings to clear the active game. This affects browser copies only.
Google describes a [55-day abuse monitoring period](https://ai.google.dev/gemini-api/docs/usage-policies)
for prompts, context and responses. Other processing depends on the
[Gemini API terms](https://ai.google.dev/gemini-api/terms) for the deployment.

## Run locally

### Requirements

- Node.js 24 and npm
- A Gemini Developer API key for live photograph analysis

### Setup

```bash
git clone https://github.com/IbuChibu/clutterbug.git
cd clutterbug
npm ci
```

Create an ignored `.env.local` file:

```env
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Useful commands

| Command         | Purpose                                             |
| --------------- | --------------------------------------------------- |
| `npm run dev`   | Start the local development server                  |
| `npm test`      | Run the Vitest suite                                |
| `npm run build` | Create the production client and Node server output |
| `npm run test:browser` | Check local camera, saves and visual layouts after building |
| `npm start`     | Run the completed production build                  |
| `npm run lint`  | Run ESLint and formatting checks                    |

Use `npx tsc --noEmit` for type checking and `npm audit` for dependency advisories.
If using Bun, run `bun run test` to use the configured Vitest environment.
See [browser checks](docs/DEVELOPMENT.md#browser-checks) for Chromium setup and the
separate live release test.

## Deployment

The public demo runs on Render from the GitHub `main` branch. See
[Development and deployment](docs/DEVELOPMENT.md) for the build command, environment variables,
and deployment checklist.

## Technology

- TanStack Start and TanStack Router
- React 19 and TypeScript
- Tailwind CSS 4 and Radix/shadcn primitives
- Google Gen AI SDK and Gemini structured output
- Zod response validation
- `localStorage` and IndexedDB persistence
- Vitest
- Render

## Project history

Clutterbug began in Lovable and is now maintained independently on
[GitHub](https://github.com/IbuChibu/clutterbug).

## Documentation

- [Product definition](docs/PRODUCT.md)
- [Architecture and system boundaries](docs/ARCHITECTURE.md)
- [Development and Render deployment](docs/DEVELOPMENT.md)
- [Milestones and future work](docs/MILESTONES.md)
- [Product roadmap](docs/ROADMAP.md)
- [Repository agent instructions](AGENTS.md)
