# Moonshot Golf

> A short game. A long feeling.

A minimalist, browser-based mini golf game built with Next.js, TypeScript, and an HTML5 canvas. Drag to aim, release to shoot putt your way through procedurally generated holes with a custom 2D physics engine.

## Features

- **Custom physics** — friction, wall reflection, and obstacle collision implemented from scratch (no engine dependency).
- **Procedural levels** — deterministic, seedable level generation; the same index always produces the same hole.
- **Drag-to-aim controls** — pointer-based input, works on touch and mouse.
- **Persistent progress** — round position and lifetime stats survive a refresh via `localStorage`.
- **Light / dark themes** — system-aware, toggleable.
- **Ambient audio** — optional soundscape powered by Howler.
- **Zero external font fetches** — system font stack only, builds work offline.

## Tech Stack

| Layer         | Choice                                                           |
| ------------- | ---------------------------------------------------------------- |
| Framework     | [Next.js 14](https://nextjs.org) (App Router)                    |
| Language      | TypeScript 5                                                     |
| Rendering     | HTML5 Canvas 2D                                                  |
| Styling       | Tailwind CSS                                                     |
| Audio         | [Howler.js](https://howlerjs.com)                                |
| Smooth scroll | [@studio-freight/lenis](https://github.com/studio-freight/lenis) |

## Getting Started

Requires **Node.js 18+** and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and play.

### Scripts

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server with hot reload |
| `npm run build`     | Production build                     |
| `npm run start`     | Serve the production build           |
| `npm run lint`      | ESLint                               |
| `npm run typecheck` | `tsc --noEmit`                       |
| `npm run format`    | Prettier write                       |

## Project Layout

```
app/            Next.js App Router entry (layout, page, providers)
components/    React components — GameShell, GameCanvas, HUD, overlays
hooks/         React hooks — physics, drag, game loop, audio, theme, persistence
lib/           Pure logic — physics, level generator, constants, types, strings
styles/        Tailwind globals and CSS variables
public/audio/  Static audio assets
```

A few files worth knowing:

- [components/GameShell.tsx](components/GameShell.tsx) — top-level state machine (intro → play → complete → final).
- [components/GameCanvas.tsx](components/GameCanvas.tsx) — canvas mount, rendering, and input wiring.
- [lib/physics.ts](lib/physics.ts) — collision, friction, sink detection.
- [lib/levelGenerator.ts](lib/levelGenerator.ts) — seeded level layouts.
- [lib/constants.ts](lib/constants.ts) — tunable gameplay values (friction, power scale, ball radius).
- [lib/strings.ts](lib/strings.ts) — all user-facing copy in one place.

## How It Plays

1. Press and hold near the ball.
2. Drag opposite the direction you want it to travel — distance sets power.
3. Release to shoot. Hit the cup in as few strokes as possible.

Keyboard shortcuts during play:

- `Space` — replay the current stroke (reset ball to hole start).
- `Esc` — back to title screen.

## Contributing

PRs and issues are welcome. A few notes to keep things smooth:

- All user-facing strings live in [lib/strings.ts](lib/strings.ts) — please don't hardcode copy in components.
- Shared types belong in [lib/types.ts](lib/types.ts) so consumers have a single import surface.
- Run `npm run lint && npm run typecheck` before opening a PR.
- Gameplay tweaks (feel, difficulty) belong in [lib/constants.ts](lib/constants.ts), not scattered across components.

## License

MIT
