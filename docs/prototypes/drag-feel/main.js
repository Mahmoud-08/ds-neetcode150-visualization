import { Item, WIDTH, HEIGHT } from './engine/item.js';
import { Link, curveTo } from './engine/link.js';
import { spring, stepSpring, isResting } from './engine/spring.js';
import { Stack } from './structures/stack.js';
import { LinkedList } from './structures/linked-list.js';
import { reverseSteps } from './structures/reverse.js';

const $ = (id) => document.getElementById(id);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * t * (t * (6 * t - 15) + 10);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Feel ----------
const PRESETS = {
  Glide: { settle: 0.42, bounce: 0, lift: 0.05 },
  Crisp: { settle: 0.28, bounce: 0, lift: 0.03 },
  'Soft landing': { settle: 0.46, bounce: 0.18, lift: 0.06 },
};
const feel = { ...PRESETS.Glide };

// ---------- Scene ----------
const world = $('world');
const narrow = $('stage').clientWidth < 620;
const SIZE = narrow ? { w: 620, h: 700 } : { w: 1120, h: 540 };
const stack = narrow ? new Stack(64, 660) : new Stack(100, 480);
const list = narrow ? new LinkedList(36, 130, 4) : new LinkedList(310, 170, 6);
const tray = { x: narrow ? 250 : 310, y: narrow ? 420 : 400, items: [] };
const structures = [stack, list];
const items = new Map();
const history = [];
let drag = null;
let playback = null;
let scale = 1;
let origin = { x: 0, y: 0 };

function addElement(className, text = '') {
  const element = document.createElement('div');
  element.className = className;
  element.textContent = text;
  world.append(element);
  return element;
}
const base = addElement('base');
const hint = addElement('hint', 'Drag a value up into the list, or onto the stack');
const titles = [[addElement('title', 'Stack'), stack, 0, -424], [addElement('title', 'Linked list'), list, 0, -112]];
const tags = [
  { element: addElement('tag', 'top'), x: spring(), y: spring(), on: false, home: () => stack.items.length && { x: stack.x - 42, y: stack.home(stack.items.length - 1).y + 14 } },
  { element: addElement('tag', 'head'), x: spring(), y: spring(), on: false, home: () => arrangement(list).length && !playback && { x: list.x + 2, y: list.y + 64 } },
];
const moveTo = (element, x, y) => { element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`; };
const say = (text) => { $('message').textContent = text; };

function createItem(value, id) {
  const item = new Item(value, world, id);
  item.link = new Link($('links'));
  item.element.addEventListener('pointerdown', (event) => startDrag(event, item));
  items.set(item.id, item);
  return item;
}

function discard(item, dy = 0) {
  item.leaving = true;
  item.home = { x: item.x.value, y: item.y.value + dy };
  item.element.classList.add('gone');
  setTimeout(() => {
    if (!item.leaving) return;
    item.element.remove(); item.link.remove(); items.delete(item.id);
  }, 260);
}

function fillTray() {
  while (tray.items.length < 3) {
    const item = createItem(1 + Math.floor(Math.random() * 98));
    tray.items.push(item);
    setHomes();
    item.goHome();
  }
}

// ---------- Layout ----------
// The structure's items, with a gap held open for the item in the hand.
function arrangement(structure) {
  if (drag?.over !== structure) return structure.items;
  const arranged = [...structure.items];
  arranged.splice(drag.index, 0, drag.item);
  return arranged;
}

function setHomes() {
  for (const structure of structures) {
    arrangement(structure).forEach((item, i) => { item.home = structure.home(i); });
  }
  tray.items.forEach((item, i) => { item.home = { x: tray.x + i * (WIDTH + 16), y: tray.y + 36 }; });
}

// ---------- History ----------
const snapshot = () => JSON.stringify(structures.map((s) => s.items.map((i) => [i.id, i.value])));
const remember = (state = snapshot()) => { history.push(state); if (history.length > 40) history.shift(); };

function undo() {
  if (!history.length) return say('Nothing to undo.');
  const saved = JSON.parse(history.pop());
  const kept = new Set();
  const revived = [];
  saved.forEach((entries, s) => {
    structures[s].items = entries.map(([id, value]) => {
      let item = items.get(id);
      if (!item) revived.push(item = createItem(value, id));
      item.leaving = false;
      if (!revived.includes(item)) item.element.classList.remove('gone');
      kept.add(item);
      return item;
    });
  });
  tray.items = tray.items.filter((i) => !kept.has(i));
  for (const item of items.values()) if (!kept.has(item) && !tray.items.includes(item) && !item.leaving) discard(item);
  setHomes();
  revived.forEach((item) => item.goHome());
  fillTray();
  say('Undone.');
}

// ---------- Drag ----------
function toWorld(event) {
  const box = $('stage').getBoundingClientRect();
  return { x: (event.clientX - box.left) / scale - origin.x, y: (event.clientY - box.top) / scale - origin.y };
}

function capture(element, event, onMove, onEnd) {
  element.setPointerCapture(event.pointerId);
  const end = (e) => {
    for (const [type, handler] of [['pointermove', onMove], ['pointerup', end], ['pointercancel', end]]) element.removeEventListener(type, handler);
    onEnd(e.type === 'pointercancel');
    wake();
  };
  for (const [type, handler] of [['pointermove', onMove], ['pointerup', end], ['pointercancel', end]]) element.addEventListener(type, handler);
}

function startDrag(event, item) {
  if (event.button || drag || item.leaving) return;
  event.preventDefault();
  endPlayback();
  const source = [...structures, tray].find((s) => s.items.includes(item));
  const from = source.items.indexOf(item);
  if (source !== tray && !source.canTake(from)) return say('Only the top item can leave a stack.');
  const before = snapshot();
  const start = toWorld(event);
  const grip = { x: start.x - item.x.value, y: start.y - item.y.value };
  const trail = [{ ...start, time: event.timeStamp }];

  source.items.splice(from, 1);
  drag = { item, over: source === tray ? null : source, index: from };
  Object.assign(item, { held: true, flight: null });
  item.element.classList.add('held');
  wake();

  capture(item.element, event, (e) => {
    const point = toWorld(e);
    trail.push({ ...point, time: e.timeStamp });
    while (trail.length > 2 && e.timeStamp - trail[0].time > 80) trail.shift();
    item.place(point.x - grip.x, point.y - grip.y);
    const center = { x: item.x.value + WIDTH / 2, y: item.y.value + HEIGHT / 2 };
    const over = structures.find((s) => s.dropIndex(center, drag.over === s ? drag.index : -1) >= 0) ?? null;
    if (over) drag.index = over.dropIndex(center, drag.over === over ? drag.index : -1);
    drag.over = over;
    wake();
  }, (cancelled) => {
    const { over, index } = drag;
    drag = null;
    item.held = false;
    item.element.classList.remove('held');
    // Hand the item over at the speed the hand was moving, measured over the last 80 ms.
    const [first, latest] = [trail[0], trail.at(-1)];
    const seconds = Math.max(0.016, (performance.now() - first.time) / 1000);
    item.x.velocity = clamp((latest.x - first.x) / seconds, -1400, 1400);
    item.y.velocity = clamp((latest.y - first.y) / seconds, -1400, 1400);

    if (cancelled) source.items.splice(from, 0, item);
    else if (over) {
      over.items.splice(index, 0, item);
      if (over === source && index === from) say('Back where it was.');
      else say(over === stack ? `push(${item.value}) in O(1).` : `Linked ${item.value} at position ${index}.`);
    } else if (source === tray) tray.items.splice(from, 0, item);
    else { discard(item); say(source === stack ? `pop() returned ${item.value} in O(1).` : `Unlinked ${item.value}.`); }
    fillTray();
    if (snapshot() !== before) remember(before);
  });
}

// Moving a whole structure: everything in it moves as one solid piece.
for (const [title, structure] of titles) {
  title.addEventListener('pointerdown', (event) => {
    if (event.button || drag) return;
    event.preventDefault();
    endPlayback();
    let previous = toWorld(event);
    capture(title, event, (e) => {
      const point = toWorld(e);
      const x = clamp(structure.x + point.x - previous.x, structure === stack ? 50 : 8, SIZE.w - 220);
      const y = clamp(structure.y + point.y - previous.y, structure === stack ? 430 : 116, SIZE.h - (structure === stack ? 12 : 110));
      const [dx, dy] = [x - structure.x, y - structure.y];
      Object.assign(structure, { x, y });
      for (const item of structure.items) { item.x.value += dx; item.y.value += dy; }
      const tag = tags[structures.indexOf(structure)];
      tag.x.value += dx; tag.y.value += dy;
      previous = { x: previous.x + dx, y: previous.y + dy };
      wake();
    }, () => {});
  });
}

// ---------- Buttons ----------
function sendFromTray(structure, index) {
  remember();
  const item = tray.items.shift();
  structure.items.splice(index, 0, item);
  setHomes();
  item.fly(structure.approach, feel);
  fillTray();
  return item;
}

const operations = {
  push() {
    if (stack.items.length >= stack.capacity) return say('The stack is full.');
    say(`push(${sendFromTray(stack, stack.items.length).value}) in O(1).`);
  },
  pop() {
    if (!stack.items.length) return say('The stack is empty.');
    remember();
    const item = stack.items.pop();
    discard(item, -72);
    say(`pop() returned ${item.value} in O(1).`);
  },
  insert() {
    if (list.items.length >= list.capacity) return say(`This demo list holds ${list.capacity} nodes.`);
    say(`Inserted ${sendFromTray(list, 0).value} at the head in O(1).`);
  },
  remove() {
    if (!list.items.length) return say('The list is empty.');
    remember();
    const item = list.items.shift();
    discard(item, -56);
    say(`Deleted head ${item.value} in O(1).`);
  },
  reverse() {
    if (list.items.length < 2) return say('Add at least two nodes first.');
    remember();
    playback = { items: [...list.items], steps: reverseSteps(list.items), time: 0, shown: -1 };
    playback.offsets = playback.items.map((item, i) => { item.flight = null; item.pinned = true; const h = list.home(i); return { x: item.x.value - h.x, y: item.y.value - h.y }; });
  },
  undo,
};
$('operations').addEventListener('click', (event) => {
  const operation = event.target.dataset.op;
  if (!operation || drag) return;
  endPlayback();
  operations[operation]();
  wake();
});

// ---------- Playback ----------
function endPlayback() {
  if (!playback) return;
  const { items: nodes, steps } = playback;
  list.items = nodes.map((_, i) => nodes[steps.at(-1).order.indexOf(i)]);
  for (const node of nodes) { node.pinned = false; node.link.target = 'changed'; node.element.classList.remove('active', 'done'); }
  playback = null;
}

function drawPlayback(dt) {
  const { items: nodes, steps, offsets } = playback;
  const stepTime = 0.45 + feel.settle;
  playback.time = Math.min(playback.time + dt / stepTime, steps.length - 1);
  const now = Math.min(Math.floor(playback.time), steps.length - 1);
  const [a, b] = [steps[now], steps[Math.min(now + 1, steps.length - 1)]];
  const t = reducedMotion.matches ? 1 : smooth(clamp((playback.time - now) / 0.78, 0, 1));
  nodes.forEach((node, i) => {
    const [p, q] = [list.home(a.order[i]), list.home(b.order[i])];
    const fade = Math.exp(-playback.time * 6);
    node.place(mix(p.x, q.x, t) + offsets[i].x * fade, p.y - Math.sin(Math.PI * t) * (q.x - p.x) * 0.16 + offsets[i].y * fade);
    const state = t > 0.5 ? b : a;
    node.element.classList.toggle('active', state.active === i);
    node.element.classList.toggle('done', i <= state.done);
  });
  nodes.forEach((node, i) => {
    const curve = (link) => curveTo(node, link.to === null ? null : nodes[link.to], link.backward);
    const [p, q] = [curve(a.links[i]), curve(b.links[i])];
    // A flipping arrow swings over the node instead of passing through it.
    const swing = a.links[i].backward !== b.links[i].backward && b.links[i].to !== null ? Math.sin(Math.PI * t) * 58 : 0;
    node.link.show(p.map((v, k) => mix(v, q[k], t) - (k === 3 || k === 5 || k === 7 ? swing : 0)));
  });
  const shown = Math.min(now + 1, steps.length - 1);
  if (shown !== playback.shown) { playback.shown = shown; say(steps[shown].message); }
  if (playback.time >= steps.length - 1) endPlayback();
}

// ---------- Loop ----------
let frame = 0;
let lastTime = 0;
function wake() { if (!frame) { lastTime = performance.now(); frame = requestAnimationFrame(tick); } }

function tick(time) {
  const dt = clamp((time - lastTime) / 1000, 0.001, 0.034);
  lastTime = time;
  let moving = Boolean(playback);
  setHomes();
  for (const item of items.values()) moving = item.update(dt, feel, reducedMotion.matches) || moving;
  if (playback) drawPlayback(dt);
  const chain = arrangement(list);
  for (const item of items.values()) {
    if (!playback?.items.includes(item)) {
      const i = chain.indexOf(item);
      moving = item.link.follow(item, i < 0 ? undefined : chain[i + 1] ?? null, dt, feel) || moving;
    }
    if (!item.leaving) item.element.classList.remove('new');
    item.draw(feel);
  }
  for (const tag of tags) {
    const home = tag.home();
    if (home) {
      if (!tag.on || reducedMotion.matches) { tag.x.value = home.x; tag.y.value = home.y; }
      stepSpring(tag.x, home.x, dt, { ...feel, bounce: 0 });
      stepSpring(tag.y, home.y, dt, { ...feel, bounce: 0 });
      moving = moving || !isResting(tag.x, home.x) || !isResting(tag.y, home.y);
    }
    tag.on = Boolean(home);
    tag.element.style.opacity = home ? 1 : 0;
    moveTo(tag.element, tag.x.value, tag.y.value);
  }
  if (drag?.over) moveTo($('slot'), drag.item.home.x, drag.item.home.y);
  $('slot').style.opacity = drag?.over ? 1 : 0;
  moveTo(base, stack.x, stack.y - 4);
  moveTo(hint, tray.x, tray.y);
  for (const [title, structure, dx, dy] of titles) moveTo(title, structure.x + dx, structure.y + dy);
  frame = moving ? requestAnimationFrame(tick) : 0;
}

// ---------- Controls ----------
function showFeel() {
  $('speed').value = feel.settle; $('bounce').value = feel.bounce; $('lift').value = feel.lift;
  $('speed-out').textContent = `${Math.round(feel.settle * 1000)} ms`;
  $('bounce-out').textContent = `${Math.round(feel.bounce * 100)}%`;
  $('lift-out').textContent = `${Math.round(feel.lift * 100)}%`;
  for (const button of $('presets').children) {
    const p = PRESETS[button.textContent];
    button.setAttribute('aria-pressed', Object.keys(p).every((k) => Math.abs(p[k] - feel[k]) < 0.001));
  }
}
for (const [name, preset] of Object.entries(PRESETS)) {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => { Object.assign(feel, preset); showFeel(); });
  $('presets').append(button);
}
for (const [id, key] of [['speed', 'settle'], ['bounce', 'bounce'], ['lift', 'lift']]) {
  $(id).addEventListener('input', (event) => { feel[key] = Number(event.target.value); showFeel(); });
}

// `zoom` redraws text at its real size, so it stays sharp. A scale transform would blur it.
function fit() {
  const { clientWidth: w, clientHeight: h } = $('stage');
  scale = Math.min(w / SIZE.w, h / SIZE.h, 1.35);
  origin = { x: (w / scale - SIZE.w) / 2, y: (h / scale - SIZE.h) / 2 };
  world.style.zoom = scale;
  world.style.left = `${origin.x}px`;
  world.style.top = `${origin.y}px`;
  wake();
}

stack.items = [7, 42, 16].map((v) => createItem(v));
list.items = (narrow ? [12, 8, 23] : [12, 8, 23, 35]).map((v) => createItem(v));
fillTray();
setHomes();
for (const item of items.values()) item.goHome();
showFeel();
const resize = new ResizeObserver(fit);
resize.observe($('stage'));
