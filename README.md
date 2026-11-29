# Clutterbug

Clutterbug is a cozy retro tidying game: photograph a cluttered space, receive a short quest, tidy
it, verify the transformation, and collect pixel bug companions.

Game metadata is stored in localStorage and photographs are stored in IndexedDB. AI inspection runs
through bounded server functions; deterministic code validates rewards and unlocks.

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

This repository is connected to Lovable. Do not rewrite published history on the connected branch.
