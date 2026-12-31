// Where stack items rest, and when a dragged item counts as "over the stack".

import { WIDTH, HEIGHT } from '../engine/item.js';

export class Stack {
  constructor(x, y) { Object.assign(this, { x, y, items: [], capacity: 6 }); }

  get approach() { return { x: 0, y: -96 }; } // land from above
  home(index) { return { x: this.x + 16, y: this.y - 10 - HEIGHT - index * 58 }; }

  dropIndex(center) {
    const near = Math.abs(center.x - this.x - 58) < 84 && center.y > this.y - 440 && center.y < this.y + 60;
    return near && this.items.length < this.capacity ? this.items.length : -1;
  }

  canTake(index) { return index === this.items.length - 1; }
}
