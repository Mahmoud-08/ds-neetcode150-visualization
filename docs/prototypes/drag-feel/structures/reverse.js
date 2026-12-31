// Reversing a list, described as full pictures. Each step says where every
// arrow points and which node is active, so playback can stop anywhere.

export function reverseSteps(items) {
  const last = items.length - 1;
  const links = items.map((_, i) => ({ to: i < last ? i + 1 : null, backward: false }));
  const steps = [];
  const add = (message, state) => steps.push({ message, order: items.map((_, i) => i), links: links.map((l) => ({ ...l })), active: -1, done: -1, ...state });

  add('Start at the head.', { active: 0 });
  for (let i = 0; i <= last; i++) {
    links[i] = { to: i ? i - 1 : null, backward: true };
    add(i ? `Point ${items[i].value} back at ${items[i - 1].value}.` : `${items[0].value} becomes the tail, so it points to null.`, { active: i, done: i - 1 });
  }
  add('Every arrow is flipped.', { done: last });
  steps.push({
    ...steps.at(-1), done: -1,
    message: 'Same nodes, drawn from the new head. O(n) time, O(1) space.',
    order: items.map((_, i) => last - i),
    links: items.map((_, i) => ({ to: i ? i - 1 : null, backward: false })),
  });
  return steps;
}
