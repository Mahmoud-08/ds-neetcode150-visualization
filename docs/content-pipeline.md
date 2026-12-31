# Content pipeline

Dec 31, 2026 · Mahmoud

Claude Code drafts each problem, an automatic checker proves the code and animation agree, and Mahmoud approves the teaching. Nothing goes live without passing both.

## From idea to live page

1. **Outline.** List the approaches, from brute force to optimal, and what each one teaches.
2. **Write the tests first.** Our own inputs, including empty, smallest and tricky cases.
3. **Write the solutions.** C++ and Python, with plain index loops and full variable names.
4. **Write the trace.** A TypeScript version that reports each step and drives the animation.
5. **Run the checker.** It must pass before anyone spends time reviewing.
6. **Write the explanation.** Written last, so it describes code that already works.
7. **Review.** Mahmoud steps through the preview and approves the pull request.

One problem is one pull request, so each review stays small.

## What a problem contains

`problem.md` holds the facts and a short summary in our own words:

```text
---
title: Valid Parentheses
pattern: Stack
difficulty: Easy
link: https://leetcode.com/problems/valid-parentheses/
---
Given a string of brackets, decide whether every bracket is
closed by the right partner, in the right order.
```

`solution.py` marks the lines that matter:

```python
def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    open_brackets = []
    for i in range(len(s)):
        c = s[i]  # @step read
        if c not in pairs:
            open_brackets.append(c)  # @step push
            continue
        if len(open_brackets) == 0:
            return False  # @step nothing-open
        top = open_brackets[-1]  # @step compare
        if top != pairs[c]:
            return False  # @step mismatch
        open_brackets.pop()  # @step pop
    return len(open_brackets) == 0  # @step finish
```

The C++ file uses the same step names on its own lines. Readers never see the markers.

`explanation.md` always has the same seven headings: intuition, key idea, steps, dry run, complexity, common mistakes, and when to use it. The checker rejects a missing heading.

## What the checker proves

| Check | Catches |
| --- | --- |
| Every solution gives the expected answer | Wrong code |
| Every language takes the same steps, in the same order, as the animation | Highlighting that drifts from the picture |
| Every step name exists in every language | Forgotten or misspelled markers |
| All approaches agree on hundreds of random inputs | Mistakes the hand-written tests miss |
| All seven headings are present and the link works | Incomplete pages |

The random check uses the brute force approach as the judge, because it is the easiest one to trust.

## I tried it on Valid Parentheses

A throwaway checker ran two approaches in C++ and Python on 7 inputs. All 28 runs passed, in about 3 seconds including compiling.

Then I swapped two steps in the Python version. Its answers were still right, but the checker flagged 4 of the 7 inputs because the steps no longer matched the animation. An answers-only test would have missed that.

It also showed one rule we need: markers go on plain statements, never on a loop header or an `else`. The random-input and heading checks aren’t built yet.

## Problems that need extra care

| Case | Example | Plan |
| --- | --- | --- |
| Several right answers | Group Anagrams | A small comparer that ignores order |
| Trees and linked lists as input | Invert Binary Tree | One shared text format, converted per language |
| Classes instead of functions | LRU Cache | Tests are a list of calls |
| Very long traces | N-Queens | Cap the input size and let users skip ahead by phase |
| Languages that differ | Heaps in C++ and Python | Same step names, language-specific lines; a separate trace only if the method truly differs |

## Who does what

| Work | Claude Code | Mahmoud |
| --- | --- | --- |
| Code, tests and traces | Drafts and fixes until checks pass | Spot-checks the code |
| Explanations | Drafts in our style | Edits anything unclear or wrong |
| Animation | Picks reusable views | Judges whether it teaches |
| Publishing | Opens the pull request | Approves it |

## Doing this 150 times

- **Work in pattern batches.** All stack problems, then all two-pointer problems. Views and wording get reused, and quality stays even.
- **Start with a style example.** Valid Parentheses gets polished until it is the model for every page after it.
- **Only recheck what changed.** A pull request checks its own problem. An engine change rechecks everything, which I estimate at about 10 minutes at full size.
- **Checks can run for free.** GitHub’s standard runners are [free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
- **Review is the limit.** At 10 to 15 minutes per approach, plan on 50 to 110 hours across all 150. If that slips, publish fewer problems at a time and keep the bar.

## Adding a language later

Add one solution file per approach, plus one small runner that tells the checker how to compile and run that language. The engine, traces, tests and explanations stay untouched.

## Staying original

Summaries, examples, tests and explanations are all ours, with a link to the original problem. Problem titles are used only to identify them. No text, images or test cases come from LeetCode or NeetCode.
