// The arrow from one list node to the next. Its ends stay glued to the nodes.
// When it changes target, it glides from the old curve to the new one.

import { WIDTH, HEIGHT } from './item.js';

const SVG = 'http://www.w3.org/2000/svg';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Eight numbers for the curve, then how visible the "null" label is.
export function curveTo(from, to, backward = false) {
  const x = from.x.value + WIDTH + 1;
  const y = from.y.value + HEIGHT / 2;
  if (backward) {
    const sx = from.x.value + WIDTH / 2 + 12, sy = from.y.value - 2;
    const below = from.y.value + HEIGHT + 2;
    if (!to) return [sx, below, sx, below + 12, sx, below + 20, sx, below + 34, 1];
    const tx = to.x.value + WIDTH / 2 - 12, ty = to.y.value - 7;
    const rise = 40 + Math.abs(sx - tx) * 0.12;
    return [sx, sy, sx, sy - rise, tx, ty - rise, tx, ty, 0];
  }
  if (!to) return [x, y, x + 12, y, x + 22, y, x + 34, y, 1];
  const tx = to.x.value - 7, ty = to.y.value + HEIGHT / 2;
  const bend = clamp(Math.abs(tx - x) * 0.5 + Math.abs(ty - y) * 0.3, 8, 120);
  return [x, y, x + bend, y, tx - bend, ty, tx, ty, 0];
}

export class Link {
  constructor(layer) {
    this.path = layer.appendChild(document.createElementNS(SVG, 'path'));
    this.label = layer.appendChild(document.createElementNS(SVG, 'text'));
    this.path.setAttribute('class', 'link');
    this.label.setAttribute('class', 'null');
    this.label.textContent = 'null';
    this.target = undefined; // undefined: no arrow, null: points to null
    this.offset = null;
    this.curve = null;
    this.opacity = 0;
  }

  // Returns true while it is still moving.
  follow(from, target, dt, feel) {
    const visible = target !== undefined;
    if (visible) {
      const goal = curveTo(from, target);
      if (target !== this.target) {
        this.offset = this.curve && this.opacity > 0.05 ? this.curve.map((v, i) => v - goal[i]) : goal.map(() => 0);
        this.target = target;
      }
      const decay = Math.exp((-dt * 6) / feel.settle);
      this.offset = this.offset.map((v) => v * decay);
      this.curve = goal.map((v, i) => v + this.offset[i]);
    } else if (this.curve) this.target = undefined;
    // Fades out when two nodes are too close for an arrow to read well.
    const c = this.curve;
    const room = c ? clamp((c[6] - c[0] - 10 + Math.max(0, Math.abs(c[7] - c[1]) - 60)) / 22, 0, 1) : 0;
    const goal = visible ? room : 0;
    this.opacity += (goal - this.opacity) * (1 - Math.exp(-dt * 18));
    if (Math.abs(goal - this.opacity) < 0.01) this.opacity = goal;
    this.draw();
    return this.opacity !== goal || (visible && this.offset.some((v) => Math.abs(v) > 0.1));
  }

  show(curve) { this.curve = curve; this.opacity = 1; this.draw(); }

  draw() {
    this.path.style.opacity = this.opacity;
    if (!this.curve) { this.label.style.opacity = 0; return; }
    const c = this.curve.map((v) => +v.toFixed(2));
    const angle = Math.atan2(c[7] - c[5], c[6] - c[4]);
    const wing = (side) => `${(c[6] - 7 * Math.cos(angle + side)).toFixed(2)} ${(c[7] - 7 * Math.sin(angle + side)).toFixed(2)}`;
    this.path.setAttribute('d', `M${c[0]} ${c[1]}C${c.slice(2, 8).join(' ')}M${wing(0.62)}L${c[6]} ${c[7]}L${wing(-0.62)}`);
    const upright = Math.abs(c[7] - c[1]) > Math.abs(c[6] - c[0]);
    this.label.setAttribute('x', c[6] + 9);
    this.label.setAttribute('y', c[7] + (upright ? -4 : 1));
    this.label.style.opacity = c[8] * this.opacity;
  }

  remove() { this.path.remove(); this.label.remove(); }
}
