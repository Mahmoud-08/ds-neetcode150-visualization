// One value on the canvas. It has a home to rest at, and exactly one thing
// moves it at any moment: the hand, a flight, the timeline, or its spring.

import { spring, stepSpring, isResting } from './spring.js';
import { createFlight, flightPosition } from './flight.js';

export const WIDTH = 84;
export const HEIGHT = 52;
let nextId = 1;

export class Item {
  constructor(value, world, id = nextId++) {
    this.id = id;
    this.value = value;
    this.home = { x: 0, y: 0 };
    this.x = spring();
    this.y = spring();
    this.raise = spring(); // 0 on the table, 1 in the hand
    this.held = false;
    this.pinned = false; // true while the timeline decides the position
    this.flight = null;
    this.element = document.createElement('div');
    this.element.className = 'item new';
    this.element.innerHTML = '<div class="shadow"></div><div class="face"></div>';
    this.element.lastChild.textContent = value;
    world.append(this.element);
  }

  get position() { return { x: this.x.value, y: this.y.value }; }

  place(x, y) {
    this.x.value = x; this.y.value = y;
    this.x.velocity = this.y.velocity = 0;
  }

  goHome() { this.place(this.home.x, this.home.y); this.flight = null; }

  fly(approach, feel) { this.flight = createFlight(this.position, this.home, approach, feel.settle); }

  // Returns true while it is still moving.
  update(dt, feel, instant) {
    let moving = this.held;
    if (instant && !this.held && !this.pinned) this.goHome();
    if (this.flight) {
      this.flight.time += dt;
      const p = flightPosition(this.flight, this.home);
      this.place(p.x, p.y);
      if (this.flight.time >= this.flight.duration) this.flight = null;
      moving = true;
    } else if (!this.held && !this.pinned) {
      stepSpring(this.x, this.home.x, dt, feel);
      stepSpring(this.y, this.home.y, dt, feel);
      if (isResting(this.x, this.home.x) && isResting(this.y, this.home.y)) this.goHome();
      else moving = true;
    }
    const inAir = this.flight && this.flight.time < this.flight.duration * 0.55;
    const target = this.held ? 1 : inAir ? 0.7 : 0;
    stepSpring(this.raise, target, dt, { settle: 0.26, bounce: 0 });
    if (isResting(this.raise, target, 0.002)) this.raise.value = target; else moving = true;
    return moving;
  }

  draw(feel) {
    const raise = this.raise.value;
    const { style } = this.element;
    style.transform = `translate(${this.x.value.toFixed(2)}px, ${this.y.value.toFixed(2)}px) scale(${(1 + raise * feel.lift).toFixed(4)})`;
    style.zIndex = this.held ? 9 : raise > 0.02 ? 8 : 1;
    this.element.firstChild.style.opacity = Math.max(0, raise).toFixed(3);
  }
}
