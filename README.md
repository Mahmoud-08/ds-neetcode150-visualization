# DS Visualizer

Drag-and-drop data structures that animate every step, and clear visual solutions to the NeetCode 150 problems.

**Status:** the foundation is in place. The first structure, a stack, comes next.

## Run it

You need Node 24.

```
npm install
npm run dev
```

Then open http://localhost:4321.

## Test it

```
npx playwright install chromium   # once
npm run check
npm test
npm run test:browser
```

## What it will do

- **Play with data structures.** Drag values onto a stack, link a node into a list, and scrub back and forth through each operation.
- **Understand problems.** Compare every well-known approach, from brute force to optimal, with the code and animation in sync.

## Plans

- [Product spec](docs/spec.md)
- [Architecture and file structure](docs/architecture.md)
- [How problems are written and checked](docs/content-pipeline.md)
- [Roadmap](docs/roadmap.md)

This project is not affiliated with NeetCode or LeetCode.
