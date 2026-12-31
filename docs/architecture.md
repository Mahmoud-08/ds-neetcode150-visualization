# Tech stack and architecture

Dec 31, 2026 · Mahmoud

Build a static site with Astro, React and TypeScript, and write our own small animation engine that draws with normal page elements and SVG. No drag, graph or animation library sits inside the canvas.

## Recommended stack

| Part | Choice | Why |
| --- | --- | --- |
| Site | Astro 7 with React 19 | Hundreds of explanation pages load as plain HTML; only the interactive parts ship JavaScript ([Astro islands](https://docs.astro.build/en/concepts/islands)) |
| Language | TypeScript | One typed trace format shared by the engine, the content and the tests |
| Canvas drawing | HTML elements plus SVG pointers | Sharp text, easy theming, and enough speed for our sizes |
| Dragging | Browser pointer events | Mouse, touch and pen in one API, with no library to fight |
| Motion | Our own springs and timeline | Dragging and algorithm playback need different rules |
| Interface state | Zustand | Tiny, and it can be read outside React |
| Code display | Shiki, run at build time | Coloured code with no highlighter sent to the browser |
| Tests | Vitest and Playwright | Logic tests, plus real dragging in a real browser |
| Hosting | Cloudflare Workers | Static asset requests are [free and unlimited](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), with up to [20,000 files](https://developers.cloudflare.com/workers/platform/limits/) and [3,000 build minutes a month](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) |

## How it fits together

```mermaid
flowchart LR
  subgraph build["Before publishing"]
    S["C++ and Python code<br/>marked with named steps"] --> V["Verify<br/>same answers, same steps"]
    T["TypeScript version<br/>reports each step"] --> V
  end
  subgraph browser["In the browser"]
    U["User input"] --> R["Trace<br/>made live, no server"]
    R --> L["Timeline<br/>a full picture per step"]
    L --> C["Canvas"]
    L --> P["Code panel"]
    D["Dragging<br/>springs follow the hand"] --> C
  end
  T --> R
```

The same TypeScript version is checked before publishing and then run in the browser, so what users watch is what was tested.

## The engine

- **Two kinds of motion, one owner.** Springs move whatever your hand touches. A timeline moves whatever the algorithm does. The engine writes every position itself, so nothing competes.
- **React stays out of the loop.** React draws the buttons and panels. The engine moves canvas items directly, so a drag never triggers a React re-render.
- **Every step is a full picture.** A step stores where everything is, not only what changed. That makes scrubbing backwards as easy as forwards.
- **Structures are plug-ins.** Each one supplies a layout, its operations and its drop zones. Adding a heap or a trie doesn’t change the engine.
- **The renderer can be replaced.** It sits behind a small interface, so a canvas version can be added later if a view needs it.

## File structure

Each folder answers one question, and each problem lives entirely in its own folder.

```text
ds-neetcode150-visualization/
├─ README.md                  what it is, a short GIF, how to run it
├─ docs/                      spec, architecture, how to add a problem
├─ content/                   everything we teach
│  └─ valid-parentheses/
│     ├─ problem.md           our summary, link, difficulty, pattern
│     ├─ cases.json           test inputs and expected answers
│     ├─ 1-brute-force/
│     └─ 2-stack/
│        ├─ explanation.md
│        ├─ trace.ts          drives the animation
│        ├─ solution.cpp
│        └─ solution.py
├─ src/                       everything that runs in the browser
│  ├─ engine/                 spring, flight, timeline, drag
│  ├─ structures/             stack, linked list, heap: one file each
│  ├─ components/             buttons, code panel, player controls
│  ├─ pages/                  home, visualizer, problem page
│  └─ styles/                 colours, type and spacing in one place
├─ scripts/                   the checker that runs every solution
└─ tests/                     engine tests and real-browser drag tests
```

### Rules that keep it clean

- **One job per file.** Aim for under 200 lines. A file that needs “and” to describe it gets split.
- **Names say what’s inside.** No `utils`, `helpers` or `misc` folders.
- **Content never touches the engine.** Adding a problem adds one folder in `content/` and changes nothing in `src/`.
- **A quiet front page.** Only the config files that tools require sit at the top level.
- **Small pull requests.** One structure or one problem at a time, each with a short clip of the result.
- **Comments explain why.** The code itself should say what it does.

## The trace design, with two changes

The idea in the brief is right: one step trace per approach, shared by every language. Two changes make it hold up at 150 problems.

1. **Generate traces, never write them by hand.** Each approach has one TypeScript version that reports its steps as it runs. It runs in the browser, so custom inputs work without a server.
2. **Link code to steps by name, not line number.** Each solution carries small markers such as `@step compare`. Editing the code can’t silently break the highlighting, and markers are removed before display.

The markers also give a strong check. In tests, each language’s solution prints its markers as it runs, and that order must match the TypeScript trace. If C++ and the animation disagree on any test case, the problem doesn’t get published.

The cost is that all languages must follow the same structure for an approach. When a language needs a genuinely different method, it gets its own trace.

## Options compared

### Canvas drawing

| Option | Good at | Problem for us |
| --- | --- | --- |
| **HTML and SVG (pick)** | Sharp text, CSS styling, quick to build | Slows down with hundreds of moving items |
| Canvas 2D or Konva | Hundreds of moving items | Text, focus and styling all have to be rebuilt |
| PixiJS (graphics card) | Thousands of items | Far more than we need, with more setup |
| React Flow | Node graphs with zoom, ready-made | Built for graphs, and [dragging can cause extra re-renders](https://reactflow.dev/learn/advanced-use/performance) |

### Drag and animation

| Option | Good at | Problem for us |
| --- | --- | --- |
| **Our own (pick)** | Exact control, scrubbing, one owner of position | We maintain it |
| dnd-kit | Sortable lists and keyboard dragging | The new React package is still at 0.5.4 |
| Motion | Springs and interface transitions | Layout animation [doesn’t support SVG](https://motion.dev/docs/react-layout-animations) |
| GSAP | Scrubbable timelines | Custom licence, and dragging and structure logic are still ours |

### Site framework

| Option | Good at | Problem for us |
| --- | --- | --- |
| **Astro with React (pick)** | Content-heavy sites with a few rich widgets | One more tool to learn |
| Next.js | Apps with accounts and servers | Most of its strengths go unused at launch |
| Vite with React only | Simplest setup | Explanation pages would need extra work for search engines |

Next.js becomes the better choice if accounts and running user code move into 1.0.

## Speed test

I animated every item and its pointer at once, in an automated browser with no graphics card. “Slow laptop” means the processor was limited to a quarter of its speed.

| Test | HTML and SVG: frames over 20 ms | Canvas 2D: frames over 20 ms |
| --- | --- | --- |
| 50 items | 0% | 0% |
| 50 items, slow laptop | 0% | 0% |
| 200 items | 25% | 0% |
| 200 items, slow laptop | 36% | 74% |

HTML and SVG meets the 50-item target with room to spare. At 200 moving items it doesn’t, so inputs will be capped and large grids will move only the cells that change. A real laptop’s graphics card should do better, and milestone 2 will confirm that on Mahmoud’s machine.

## Risks

- **We own the engine.** The stage 3 demo shows the core is small, but trees and graphs still need layout code. Balanced trees are simple; for general graphs the user’s own positions will be used first.
- **Keyboard access.** A custom canvas gets none for free, so every drag action must also exist as a button, as in the demo.
- **Hosting terms.** Vercel’s free plan is limited to [non-commercial, personal use](https://flaviocopes.com/hosting-free-tiers/), which is one more reason to prefer Cloudflare if ads or payments ever arrive.
