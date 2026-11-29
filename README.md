# Clutterbug

Clutterbug turns tidying a real space into a small, kind game: take a photo, receive a focused
quest, tidy one step at a time, verify the result, and collect pixel bug companions.

<p align="center">
  <img src="docs/images/readme-welcome.jpg" alt="Clutterbug welcome screen" width="390" />
</p>

<p align="center">
  <strong>Small spaces. Big victories.</strong><br />
  <a href="https://clutterbug.onrender.com/">Try the live demo</a>
</p>

## What is Clutterbug?

Clutterbug is a mobile-first web app that makes an overwhelming room or surface feel like an
achievable adventure. Instead of presenting a long productivity checklist, it asks for one photo
and uses Gemini image analysis to turn the visible clutter into a short mission.

After the user tidies the space, a second photograph is checked against the original. Verified
progress earns XP, stars, and deterministic Bug Dex discoveries. The result is saved as a
before-and-after story in the Tidy Album.

The experience is deliberately gentle and game-like: one decision at a time, no shame for partial
progress, and plenty of celebration for making a space feel better.

## The player journey

1. Open Clutterbug and start a mission.
2. Take or upload a photograph of one cluttered space.
3. Let Gemini identify the space and generate a few visible, achievable objectives.
4. Follow one task at a time while the mission timer runs.
5. Take or upload an after photograph.
6. Let Clutterbug compare the transformation and score the visible improvement.
7. Earn XP and stars, discover new bugs, and save the transformation to the album.

## Features

- **Guided photo missions** with camera and file-upload options.
- **Gemini-powered recommendations** based on the space in front of you.
- **One-task-at-a-time guidance** with a simple mission timer.
- **XP, levels, stars, and 20 collectible bug companions.**
- **A Tidy Album** for revisiting before-and-after transformations.
- **Local progress** that stays with the current browser.
- **Seeded starter stories** so a new browser immediately has an inhabited collection to explore.
- **Responsive retro interface** designed around a narrow mobile viewport while remaining usable
  on a laptop.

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

## How it works

The first photograph gives Gemini enough context to recognise the type of space and suggest a small
set of achievable tasks. The after photograph is compared with the original to create a score and
mission result. Clutterbug then turns that result into XP, stars, and new Bug Dex discoveries.

Progress and photographs are saved in the browser, so a player can refresh the page and continue
their current mission.

## Privacy and storage

Clutterbug currently has no accounts or cloud save. Progress and original photographs are kept in
the current browser. Photographs are sent to Google Gemini when the user asks Clutterbug to analyse
or compare them. Using another browser or device starts a separate game.

More detail is available in the [architecture document](docs/ARCHITECTURE.md).

## Run locally

### Requirements

- Node.js 24 or a compatible current release
- npm or Bun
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
| `npm start`     | Run the completed production build                  |
| `npm run lint`  | Run ESLint and formatting checks                    |

The repository also supports the equivalent `bun run ...` commands. Use `bun run test`, not
`bun test`, so the project uses its configured Vitest environment.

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

## Project status

Clutterbug began as a Lovable project and is now maintained independently in
[`IbuChibu/clutterbug`](https://github.com/IbuChibu/clutterbug). GitHub is the source of truth;
changes do not sync back to the Lovable editor.

The demonstration journey, Gemini provider, seeded collection, mobile interface, and Render
deployment are working. The next phase includes stronger save migration, broader visual testing,
and decisions about which demo-only features should remain in a public release.

## Documentation

- [Product definition](docs/PRODUCT.md)
- [Architecture and system boundaries](docs/ARCHITECTURE.md)
- [Development and Render deployment](docs/DEVELOPMENT.md)
- [Milestones and future work](docs/MILESTONES.md)
- [Repository agent instructions](AGENTS.md)
