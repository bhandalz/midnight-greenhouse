// Input: mouse hover (hotspot detection + cursor label), clicks that walk
// Luma to a hotspot before its verb action runs, verb buttons, inventory
// selection (click an item, then a hotspot to use it there), and keys.

import { VERBS } from './config.js';
import { advance, say } from './dialogue.js';
import { itemAt, itemHint, itemName } from './inventory.js';
import { verbRect } from './render.js';
import { walkTo } from './walk.js';

export function hotspotAt(scene, state, x, y) {
  for (const s of scene.hotspots) {
    if (s.hidden && s.hidden(state)) continue;
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

export function verbAt(x, y) {
  for (let i = 0; i < VERBS.length; i++) {
    const r = verbRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return VERBS[i].id;
  }
  return null;
}

export function attachInput(canvas, state, scenes, api, toGame) {
  function pos(ev) {
    const r = canvas.getBoundingClientRect();
    return toGame((ev.clientX - r.left), (ev.clientY - r.top), r);
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    state.mouse = p;
    state.hover = state.phase === 'play' ? hotspotAt(scenes[state.scene], state, p.x, p.y) : null;
  });

  canvas.addEventListener('click', (ev) => {
    api.sounds.unlock();
    const p = pos(ev);
    state.mouse = p;
    if (state.phase === 'title') { state.phase = 'play'; api.say('Right. One orchid, one night. Journal first — Aunt Sable always said journal first.'); return; }
    if (state.phase === 'end') { state.phase = 'play'; return; }
    if (state.line) { advance(state); return; }

    const v = verbAt(p.x, p.y);
    if (v) { state.verb = v; return; }

    const item = itemAt(state, p.x, p.y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      if (state.selectedItem) say(state, `${itemName(item)} — ${itemHint(item)} (Now click where to use it.)`);
      return;
    }

    const scene = scenes[state.scene];
    const spot = hotspotAt(scene, state, p.x, p.y);
    if (spot) {
      const selected = state.selectedItem;
      walkTo(state, spot.walk.x, spot.walk.y, () => runSpot(state, api, spot, selected), scene);
      state.selectedItem = null;
      return;
    }
    // plain floor click: just walk there
    if (p.y < 612) walkTo(state, p.x, Math.max(450, p.y), null, scene);
  });

  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    const v = VERBS.find((x) => x.key.toLowerCase() === k);
    if (v) state.verb = v.id;
    if (k === ' ' || k === 'enter') {
      if (state.phase === 'title') state.phase = 'play';
      else if (state.line) advance(state);
    }
  });
}

function runSpot(state, api, spot, selectedItem) {
  // face the hotspot
  state.luma.face = spot.x + spot.w / 2 >= state.luma.x ? 1 : -1;
  if (selectedItem) {
    if (spot.useItem) { spot.useItem(state, selectedItem); return; }
    say(state, `Using the ${itemName(selectedItem).toLowerCase()} on the ${spot.name.toLowerCase()} does nothing.`);
    api.sounds.error();
    return;
  }
  const verb = state.verb;
  const fn = spot[verb];
  if (fn) { fn(state, spot); return; }
  if (verb === 'talk') say(state, `The ${spot.name.toLowerCase()} has nothing to say.`);
  else say(state, 'Nothing happens.');
}
