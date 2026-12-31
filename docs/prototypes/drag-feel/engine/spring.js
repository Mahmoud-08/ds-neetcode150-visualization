// A spring solved exactly, so it looks the same at 60, 120 or 144 Hz.
// settle: roughly how long it takes, in seconds. bounce: 0 is none, 0.4 is a lot.

export const spring = (value = 0) => ({ value, velocity: 0 });

export function stepSpring(s, target, dt, { settle, bounce }) {
  const w = (2 * Math.PI) / settle;
  const damping = 1 - bounce;
  const x = s.value - target;
  const v = s.velocity;

  if (damping >= 1) {
    const b = v + w * x;
    const decay = Math.exp(-w * dt);
    s.value = target + (x + b * dt) * decay;
    s.velocity = (b - w * (x + b * dt)) * decay;
  } else {
    const wd = w * Math.sqrt(1 - damping * damping);
    const c = (v + damping * w * x) / wd;
    const decay = Math.exp(-damping * w * dt);
    const cos = Math.cos(wd * dt);
    const sin = Math.sin(wd * dt);
    s.value = target + decay * (x * cos + c * sin);
    s.velocity = decay * ((c * wd - damping * w * x) * cos - (x * wd + damping * w * c) * sin);
  }
}

export const isResting = (s, target, slack = 0.05) =>
  Math.abs(s.value - target) < slack && Math.abs(s.velocity) < slack * 20;
