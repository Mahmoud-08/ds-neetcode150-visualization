// A flight carries an item along one curve when nobody is holding it.
// `approach` is the point it passes just before landing, so it always arrives
// from a sensible side: from above for a stack, from below for a list.

const mix = (a, b, t) => a + (b - a) * t;

// Leaves gently, then takes longer to settle than it took to start.
function ease(t) {
  const s = t * t * (3 - 2 * t);
  return 1 - Math.pow(1 - s, 1.7);
}

export function createFlight(from, to, approach, settle) {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  return { from, approach, time: 0, duration: settle * 1.15 + distance / 2600 };
}

// Reads the landing point every frame, so a flight still lands if its target moves.
export function flightPosition(flight, to) {
  const t = ease(Math.min(1, flight.time / flight.duration));
  const start = flight.from;
  const bend = { x: mix(start.x, to.x, 0.25), y: mix(start.y, to.y + flight.approach.y, 0.7) };
  const enter = { x: to.x + flight.approach.x, y: to.y + flight.approach.y };
  const curve = (a, b, c, d) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  return { x: curve(start.x, bend.x, enter.x, to.x), y: curve(start.y, bend.y, enter.y, to.y) };
}
