# Roadmap

Dec 31, 2026 · Mahmoud

The public MVP should take about 4 to 6 weeks and all 150 problems about 10 to 18 weeks, at 10 hours a week of Mahmoud’s time. Nothing scales until the first slice feels great.

## At a glance

Hours are Mahmoud’s: reviewing, tuning and deciding. Claude Code writes most of the code and content. These are estimates, and the first two milestones will show how accurate they are.

| Milestone | Result | Mahmoud’s hours |
| --- | --- | --- |
| 1. Foundation | An empty app that runs, tests and deploys | 1 to 2 |
| 2. Stack | One structure that feels great to drag | 6 to 10 |
| 3. Valid Parentheses | One complete problem page | 5 to 8 |
| 4. Core structures | Six more structures on the canvas | 12 to 18 |
| 5. Public MVP | 15 to 20 problems, live | 10 to 19 |
| 6. All structures | Everything the 150 problems need | 12 to 20 |
| 7. All 150 | The full problem set | 44 to 97 |
| 8. Version 1.0 | Polished and announced | 5 to 10 |
| **Total** |  | **95 to 184** |

## 1. Foundation

Set up the repository with the agreed file structure, colours, type, tests and automatic deploys.

Done when:

- [ ] A fresh copy runs with two commands from the README
- [ ] Every pull request runs the tests and gets its own preview link
- [ ] Motion settings live in one short file

## 2. Stack

Build the engine and prove it on one structure.

Done when:

- [ ] Push, pop and peek work by dragging and by button
- [ ] Playback can pause, step, scrub both ways and change speed
- [ ] 50 items hold 60 fps on Mahmoud’s laptop
- [ ] Everything works with a keyboard and with reduced motion
- [ ] Mahmoud says the motion is good enough to copy to every other structure

## 3. Valid Parentheses

Build one full problem with brute force and stack approaches, in C++ and Python.

Done when:

- [ ] Code, variables, captions and animation stay in step while scrubbing
- [ ] Switching language keeps the step, and switching approach keeps the input
- [ ] A custom input runs, and a bad one gets a clear message
- [ ] The checker passes, and it fails when a step is deliberately swapped
- [ ] The page is good enough to be the model for the other 149

**Stop and decide here.** If the slice doesn’t feel great, fix it before going further. Changing the engine now costs days; after 50 problems it costs weeks.

## 4. Core structures

Add queue, array, linked list, hash map, binary tree and heap, one pull request each.

Done when:

- [ ] Each one works by dragging, by button and by playback
- [ ] No structure needed a special case inside the engine
- [ ] Several structures can sit on one canvas and move independently

## 5. Public MVP

Write 15 to 20 problems using the structures that already exist, then go live.

Done when:

- [ ] The problems cover arrays and hashing, two pointers, sliding window, stack, binary search, linked list, trees and heap
- [ ] Search, filters and saved progress work
- [ ] Problem pages and playback work well on a phone
- [ ] The site has its final public name and address
- [ ] Five people outside the project have tried it, and the worst confusion is fixed

## 6. All structures

Add deque, trie, graph, matrix and union-find, plus the recursion tree, DP table, interval and bit views.

Done when:

- [ ] Each new view has one finished problem using it
- [ ] A planning pass over all 150 problems finds none that need a view we don’t have

## 7. All 150

Finish the remaining problems one pattern at a time, and publish each batch as it’s ready.

Done when:

- [ ] All 150 problems have every well-known approach in C++ and Python
- [ ] Every solution passes the checker
- [ ] Mahmoud has approved every page

## 8. Version 1.0

Done when:

- [ ] Every page has been checked on desktop and phone, in dark and light
- [ ] The README has a short clip and a guide to adding a problem
- [ ] Known bugs that block learning are fixed

Java, accounts, running user code and sharing canvases come after 1.0.

## If time runs short

Cut in this order: fewer problems per batch, then the light theme, then phone polish. Don’t cut the checker or the motion quality, because those are what make the project worth using.

## Still to decide

1. **Public name.** “NeetCode” is someone else’s brand, so the site should have its own name and say it isn’t affiliated. This is needed before milestone 5.
2. **Licence.** Choose how others may reuse the code and explanations before the repository goes public.
3. **Unconfirmed defaults.** Hours per week, budget, audience and launch languages are still the stage 1 assumptions.
