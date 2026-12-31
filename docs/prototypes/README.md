# Prototypes

References only. They prove ideas; rebuild them properly in `src/` and `scripts/` instead of copying them over. Delete this folder once milestone 3 is done.

## drag-feel

The approved starting point for motion and look: a stack and a linked list you can drag. It has no dependencies, but it needs a local server:

```
npx serve docs/prototypes/drag-feel
```

- `engine/spring.js`: frame-rate-independent spring, for anything the hand moved
- `engine/flight.js`: the curve an item follows when a button moves it
- `engine/link.js`: arrows that stay attached to nodes and glide between targets
- `style.css`: the Graphite colours
- `main.js`: does too much for the real app; split it by the rules in `architecture.md`

## checker

Runs Valid Parentheses, two approaches in C++ and Python, and compares every step with the trace that drives the animation. Needs Node 22.6 or newer, `g++` and Python 3:

```
cd docs/prototypes/checker
node --experimental-strip-types verify.mjs
```
