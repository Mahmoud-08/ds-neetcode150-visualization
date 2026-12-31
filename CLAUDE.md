# DS Visualizer and NeetCode 150

A web app with two parts that share one animation engine:

1. **DS Visualizer:** a canvas where data structures are live. Drag them, operate on them, watch each step.
2. **NeetCode 150:** every problem with every well-known approach, explained and visualized. The user picks a problem, an approach and a language.

## Read before working

- `docs/spec.md`: what we're building, user flows, what's in each release
- `docs/architecture.md`: stack, engine, trace design, file structure
- `docs/content-pipeline.md`: how a problem is written, checked and reviewed
- `docs/roadmap.md`: milestones, each with a "done when" list
- `docs/prototypes/`: working references for drag feel and the checker

## Status

- Nothing is built yet. Start with milestone 1 in `docs/roadmap.md`.
- Spec, look, stack, file structure and content pipeline are approved. The roadmap is a proposal: confirm it with Mahmoud before starting.
- Update this section when a milestone is finished.

## Decisions

- **Stack:** Astro, React, TypeScript, Zustand, Shiki, Vitest, Playwright, hosted on Cloudflare.
- **Canvas:** our own engine, drawing with HTML elements and SVG. No drag, graph or animation library inside the canvas.
- **Motion:** springs for what the hand moves, a fixed timeline for what the algorithm does. React never re-renders during a drag.
- **Look:** dark Graphite, with colours from `docs/prototypes/drag-feel/style.css`.
- **Starting motion values:** settle 420 ms, bounce 0, lift 5%. No tilt or wobble. Mahmoud will keep tuning these, so keep them in one small file.
- **Traces:** a TypeScript version of each approach generates the steps. Solutions link to steps by name with `@step` markers, never by line number.

## Not confirmed

These are assumptions. Ask before relying on one in a way that's hard to undo.

- About 10 hours a week, close to zero budget, no deadline
- Interview-prep audience, English only, desktop first, no accounts at launch
- C++ and Python first, then Java
- The public name and licence. "NeetCode" is someone else's brand, so the site needs its own name before launch.

## Rules

- Smooth, clean motion is a core feature, not a final polish pass. Target 60 fps with 50 items moving.
- One engine for everything. No custom animation for one problem if a reusable one can do it.
- Adding a problem adds one folder in `content/` and changes nothing in `src/`. Adding a language never touches the engine.
- Every solution in every language is run against tests before it is published.
- Write all explanations, examples and tests in our own words. Link to the original problem and copy nothing from LeetCode or NeetCode.
- Every drag action also works with a button and a keyboard. Respect reduced motion.

## Code style

- Solutions: plain index loops (`for (int i = 0; ...)`), readable names, no `auto`, no clever syntax.
- One job per file, under about 200 lines. No `utils`, `helpers` or `misc` folders.
- Comments explain why, not what.
- Keep the top level of the repo tidy. It should be easy to review and look good to someone visiting on GitHub.

## Working with Mahmoud

- Be casual, direct and concise. Recommend one option instead of listing many.
- Say plainly when something is too big, risky or a bad idea, and estimate the real effort.
- Work in small pull requests: one structure or one problem at a time.
- Stop for approval after each milestone. After milestone 3, decide together whether the slice feels great before scaling.
