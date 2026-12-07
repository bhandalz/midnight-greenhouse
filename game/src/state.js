// The single game state: where Luma stands, what she carries, and every
// story flag the puzzles and Bram's memory depend on.

export function createState() {
  return {
    phase: 'title', // title | play | end
    scene: 'greenhouse',
    verb: 'use',
    hover: null, // hotspot under the cursor
    mouse: { x: 0, y: 0 },
    luma: { x: 300, y: 520, tx: 300, ty: 520, moving: false, face: 1, step: 0 },
    pending: null, // action to run when Luma reaches her target
    dialogue: [], // queue of {speaker, text}
    line: null, // currently shown dialogue line
    inventory: [],
    selectedItem: null,
    flags: {
      readJournal: false,
      tookCan: false,
      tookSeeds: false,
      foundTrowel: false,
      bramAsked: false,
      bramHelped: false,
      canFilled: false,
      metBee: false,
      pruned: false,
      planted: false,
      watered: false,
      bloomed: false,
    },
    taken: {},
    time: 0,
    puffs: [], // footstep dust: {x, y, born} — walk.js spawns, render.js fades
    fireflies: [],
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function loseItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function swapItem(state, from, to) {
  state.inventory = state.inventory.map((i) => (i === from ? to : i));
  if (state.selectedItem === from) state.selectedItem = to;
}
