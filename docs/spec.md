# Product spec: DS Visualizer and NeetCode 150

Dec 31, 2026 · Mahmoud · Approved

## What we’re building

A web app where data structures feel like physical objects. You drag them, operate on them and watch every step. The same engine then explains all 150 NeetCode problems, with every well-known approach from brute force to optimal.

It succeeds if someone who was stuck on a problem can say why the optimal approach works after stepping through it once.

## Assumptions

Mahmoud confirmed the full scope and that Claude Code will help build it. The rest are defaults from stage 1, and any of them can change.

| Topic | Working assumption |
| --- | --- |
| Goal | Free public tool that doubles as a portfolio piece |
| Audience | Interview prep, clear enough for a beginner |
| Time | About 10 hours a week, no hard deadline |
| Budget | Close to zero, on free tiers |
| Devices | Desktop first; phones get problem pages and playback, not the full canvas |
| Accounts | None at launch; progress is saved in the browser |
| Languages | C++, Python and Java |
| Running code | Our verified solutions only, with the user’s own inputs |
| Site language | English |
| Theme | Dark and light, designed dark first |

## Part 1: DS Visualizer

An infinite canvas with a tray of structures. Each structure you drop is a live entity with its own operations. Dragging is also an operation: drop a value on a stack to push it, pull the top item out to pop it, or drop a value between two list nodes to link it there.

| Structure | Operations |
| --- | --- |
| Array and string | Set, insert, delete, search, swap, reverse, sort |
| Stack | Push, pop, peek |
| Queue and deque | Push and pop at each end, peek |
| Linked list (singly, doubly) | Insert, delete, search, reverse, traverse |
| Hash map and hash set | Put, get, remove, show collisions |
| Binary tree and BST | Insert, delete, search, four traversals |
| Heap | Push, pop, heapify |
| Trie | Insert, search, prefix search |
| Graph (directed, weighted) | Add and remove nodes and edges, BFS, DFS, shortest path |
| Matrix | Set cell, traverse, flood fill |
| Union-find | Union, find with path compression |

Every operation has the same controls: play, pause, step forward, step back, scrub and speed. Each step has a one-line caption saying what happened and why, and shows the operation’s complexity.

## Part 2: NeetCode 150

Each problem page has:

- A short summary in our own words and a link to the original problem.
- A switch for approach and a switch for language.
- The visualization, the code with the current line highlighted, and the current variable values, all in sync.
- The explanation: intuition, key idea, steps, dry run, time and space complexity, common mistakes, and when to use this approach.
- An input box, so users can watch the approach run on their own example.

Switching language keeps the current step. Switching approach keeps the current input, so approaches can be compared fairly.

### Extra views the problems need

These appear on problem pages but aren’t draggable structures at launch.

| View | Used for |
| --- | --- |
| Pointers and window overlays | Two pointers, sliding window, binary search |
| Recursion tree and call stack | Backtracking, tree recursion, top-down DP |
| DP table (1-D and 2-D) | Dynamic programming |
| Interval timeline | Intervals, some greedy problems |
| Bit row | Bit manipulation |

## Main user flows

1. **Play with a structure.** Open the visualizer, drag a stack onto the canvas, push three values, pop one, then step back to see the pop again. The first animation should be under 10 seconds from landing, with no sign-up.
2. **Learn a problem.** Pick Valid Parentheses from the list, choose an approach and a language, press play, then scrub back to the confusing step.
3. **Compare approaches.** Stay on the same input, switch from brute force to optimal, and see the step counts side by side.
4. **Test an edge case.** Type an input, get a clear message if it’s invalid, or watch it run.
5. **Come back later.** See solved problems and the last language used, restored from the browser.

## MVP and later

All 150 problems are committed scope. They ship in waves, because problem 1 sets the quality of the other 149.

| Release | What’s in it |
| --- | --- |
| Slice (private) | Stack on the canvas, plus Valid Parentheses with all approaches in C++ and Python |
| MVP (public) | Stack, queue, array, linked list, hash map, binary tree and heap on the canvas, plus 15 to 20 problems across the main patterns |
| 1.0 | Every structure in Part 1 and all 150 problems, in C++ and Python |
| Later | Java and more languages, accounts and sync, users running their own code, shareable canvases, full canvas on phones, Arabic |

## Not in 1.0

- Running code that users write. It needs secure sandboxed servers, which breaks the near-zero budget.
- Structures that feed each other on the canvas, such as dragging a value from an array into a stack. It’s a great feature, but it multiplies the cases to animate.
- Community features, comments and AI tutoring.

## Biggest risks

- **Content volume.** At a rough 2 to 3 approaches per problem, expect 300 to 450 explanations and traces, and 600 to 900 solutions in two languages. Claude Code can draft them and tests can verify the code, but a person still has to judge whether each explanation and animation teaches well. At 10 to 15 minutes per approach, that review alone is roughly 50 to 110 hours, or 5 to 11 weeks at 10 hours a week.
- **Polish.** Smooth dragging and animation take repeated tuning. The slice exists to settle this before anything scales.
- **Large inputs.** Animations get unreadable with too many elements, so custom inputs will have size limits per problem.

## Decisions to confirm

1. Ship in waves, with all 150 problems in 1.0 and not in the first public release.
2. Launch with C++ and Python, with Java next.
3. Keep structures independent on the canvas until after 1.0.
