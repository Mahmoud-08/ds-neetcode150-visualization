// Where list nodes rest, and which gap a dragged item would drop into.

import { WIDTH, HEIGHT } from '../engine/item.js';

const PITCH = WIDTH + 48;

export class LinkedList {
  constructor(x, y, capacity) { Object.assign(this, { x, y, capacity, items: [] }); }

  get approach() { return { x: 0, y: 84 }; } // land from below
  home(index) { return { x: this.x + index * PITCH, y: this.y }; }

  dropIndex(center, current) {
    const { length } = this.items;
    const inside = center.y > this.y - 64 && center.y < this.y + HEIGHT + 64
      && center.x > this.x - 60 && center.x < this.x + (length + 1) * PITCH;
    if (!inside || length >= this.capacity) return -1;
    const exact = (center.x - this.x - WIDTH / 2) / PITCH;
    // Stay in the current gap until clearly past the halfway line, so nothing flickers.
    if (current >= 0 && Math.abs(exact - current) < 0.62) return current;
    return Math.max(0, Math.min(length, Math.round(exact)));
  }

  canTake() { return true; }
}
