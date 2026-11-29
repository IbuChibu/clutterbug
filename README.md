# Clutterbug

Clutterbug is a cozy retro tidying game: photograph a cluttered space, receive a short quest, tidy
it, verify the transformation, and collect pixel bug companions.

<p align="center">
  <img src="docs/images/readme-welcome.jpg" alt="Clutterbug welcome screen" width="390" />
</p>

<p align="center">
  <a href="https://clutterbug.onrender.com/">Try the live demo</a>
</p>

Game metadata is stored in localStorage and photographs are stored in IndexedDB. AI inspection runs
through bounded server functions; deterministic code validates rewards and unlocks.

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

## Documentation

- [Product definition](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Development and deployment](docs/DEVELOPMENT.md)
- [Milestones](docs/MILESTONES.md)
- [Agent instructions](AGENTS.md)

## Local development

```bash
bun install
bun run dev
```

See `docs/DEVELOPMENT.md` for environment variables, verification commands, generated-file rules,
and the planned Render deployment.

## Current stack

- TanStack Start and TanStack Router
- React 19 and TypeScript
- Tailwind CSS 4 and Radix/shadcn primitives
- Zod validation
- localStorage and IndexedDB persistence
- Vitest

This project originated in Lovable and is now maintained independently in GitHub.
