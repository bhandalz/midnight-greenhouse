// Deterministic screenshot scenes: ?shot=cover|mid|npc|end&seed=1
// Each arranges a REAL game state — the same scenes, characters, dialogue
// and inventory the player sees — at a story moment, so the maker's
// screenshots are honest renders of the game itself.

import { giveItem } from './state.js';
import { say } from './dialogue.js';

export function arrangeShot(state, mode) {
  state.phase = 'play';
  if (mode === 'cover') {
    state.scene = 'greenhouse';
    state.luma.x = 452; state.luma.y = 525; state.luma.tx = 452; state.luma.ty = 525; state.luma.face = 1;
    giveItem(state, 'can'); giveItem(state, 'seeds');
    state.flags.readJournal = true; state.flags.tookCan = true; state.flags.tookSeeds = true;
    state.taken.seeds = true;
    // cursor resting on the journal: its hover glow burns in the cover
    state.hover = { id: 'journal', name: "Aunt Sable's journal", x: 140, y: 330, w: 130, h: 74 };
    state.mouse = { x: 205, y: 367 };
    say(state, [{ speaker: 'Journal', text: '"Seed by hand. Rain by can. Light by firefly. She blooms for whoever bothers — before the dawn bell, or not at all."' }]);
    return;
  }
  if (mode === 'mid') {
    state.scene = 'cistern';
    state.luma.x = 400; state.luma.y = 525; state.luma.tx = 400; state.luma.ty = 525; state.luma.face = 1;
    giveItem(state, 'can'); giveItem(state, 'seeds'); giveItem(state, 'lantern');
    state.flags.readJournal = true; state.flags.bramHelped = true; state.flags.foundTrowel = true;
    state.hover = { id: 'tank', name: 'Rain cistern', x: 470, y: 200, w: 340, h: 260 };
    state.mouse = { x: 640, y: 330 };
    say(state, 'Filled to the brim with cistern rain. Down to the orchid, gently now.');
    return;
  }
  if (mode === 'npc') {
    state.scene = 'shed';
    state.luma.x = 520; state.luma.y = 520; state.luma.tx = 520; state.luma.ty = 520; state.luma.face = 1;
    giveItem(state, 'lantern'); giveItem(state, 'seeds');
    state.flags.bramHelped = true; state.flags.foundTrowel = true; state.taken.seeds = true;
    state.hover = { id: 'bram', name: 'Bram the gardener', x: 612, y: 258, w: 120, h: 250 };
    state.mouse = { x: 672, y: 383 };
    say(state, [{ speaker: 'Bram', text: 'Take my firefly lantern for your trouble, Luma — and mark this: Bram pays his debts. The orchid will want that light.' }]);
    return;
  }
  if (mode === 'end') {
    state.scene = 'greenhouse';
    state.phase = 'end';
    state.luma.x = 470; state.luma.y = 525; state.luma.tx = 470; state.luma.ty = 525; state.luma.face = 1;
    giveItem(state, 'lantern'); giveItem(state, 'can');
    state.flags.readJournal = true; state.flags.planted = true; state.flags.watered = true;
    state.flags.bloomed = true; state.flags.bramHelped = true; state.taken.can = true; state.taken.seeds = true;
    return;
  }
}
