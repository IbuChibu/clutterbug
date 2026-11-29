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
progress, and no reward unless the photographs provide enough evidence.

## The player journey

1. Open Clutterbug and start a mission.
2. Take or upload a photograph of one cluttered space.
3. Let Gemini identify the space and generate a few visible, achievable objectives.
4. Follow one task at a time while the mission timer runs.
5. Take or upload an after photograph.
6. Verify that it is the same space and measure the visible improvement.
7. Earn validated XP and stars, discover new bugs, and save the transformation to the album.

## Features

- **Guided photo missions** with camera and file-upload options.
- **Gemini-powered image understanding** through server-only calls and structured responses.
- **Evidence-based scoring** that rejects different spaces, unverifiable results, and unchanged
  photographs.
- **Deterministic progression** for XP, levels, stars, and all 20 Bug Dex unlock rules.
- **Local-first saves** using `localStorage` for game state and IndexedDB for photographs.
- **Tidy Album comparisons** with accessible before-and-after controls for touch and desktop.
- **Seeded starter stories** so a new browser immediately has an inhabited collection to explore.
- **Honest demo recovery** that can reuse a previously validated report only when the uploaded
  image bytes exactly match the rehearsed photographs.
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

```text
Browser
├── React and TanStack Router interface
├── GameProvider
│   └── localStorage: player, mission, XP and collection metadata
├── IndexedDB
│   └── before and after photograph blobs
└── Same-origin TanStack server functions
    └── Gemini Developer API
        └── structured mission and evaluation responses
```

The AI is responsible for understanding photographs and describing visible evidence. It does not
control the game economy. Zod schemas validate every model response, server code bounds the earned
XP, and deterministic functions calculate levels and bug discoveries.

Accepted photographs are JPEG, PNG, or WebP files up to 6 MB. The server checks the actual file
signature before sending an image to Gemini.

## Privacy and storage

Clutterbug currently has no accounts or cloud save.

- Game metadata stays in the browser's `localStorage`.
- Original photographs stay in IndexedDB on that device.
- Photographs are sent to Google Gemini only when the user requests analysis or evaluation.
- API credentials remain in server runtime configuration and never enter the browser bundle.
- Clearing Clutterbug data removes its game save and photo store without wiping unrelated browser
  storage.

Because progress is local, using another browser or device starts a separate game.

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
# Optional: this is the current default
GEMINI_MODEL=gemini-3.5-flash-lite
```

Never prefix the key with `VITE_`; Vite exposes those variables to browser code.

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

The public demo runs as a Node web service on Render from the GitHub `main` branch.

```text
Build command: npm ci && npm run build
Start command: npm start
Health check:  /
```

Render must provide `GEMINI_API_KEY`, `GEMINI_MODEL`, `HOST=0.0.0.0`, and the documented Node
version as private environment configuration. Do not commit secrets or add a custom `PORT`; Render
provides the port at runtime.

See [Development and deployment](docs/DEVELOPMENT.md) for the complete configuration and rehearsal
checklist.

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
deployment are working. The next phase is broader public-release hardening: versioned save
migrations, privacy documentation, safer diagnostics, visual regression coverage, and decisions
about which demo-only features should remain.

## Documentation

- [Product definition](docs/PRODUCT.md)
- [Architecture and system boundaries](docs/ARCHITECTURE.md)
- [Development and Render deployment](docs/DEVELOPMENT.md)
- [Milestones and future work](docs/MILESTONES.md)
- [Repository agent instructions](AGENTS.md)
