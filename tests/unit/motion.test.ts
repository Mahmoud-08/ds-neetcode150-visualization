import { expect, test } from 'vitest';
import { motion } from '../../src/engine/motion';

// Ranges rather than exact numbers, so tuning never breaks the test.
test('motion values stay in a usable range', () => {
  expect(motion.settle).toBeGreaterThan(0);
  expect(motion.settle).toBeLessThan(2);
  expect(motion.bounce).toBeGreaterThanOrEqual(0);
  expect(motion.bounce).toBeLessThan(1);
  expect(motion.lift).toBeGreaterThanOrEqual(0);
  expect(motion.lift).toBeLessThan(0.5);
});
