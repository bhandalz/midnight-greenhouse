// World constants for The Midnight Greenhouse: canvas size, the verb set and
// the inventory item catalogue (id, display name, one-line description).

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const FLOOR_Y = 612; // top of the UI strip; scenes paint above it

export const VERBS = [
  { id: 'look', label: 'Look', key: 'L' },
  { id: 'use', label: 'Use', key: 'U' },
  { id: 'talk', label: 'Talk', key: 'T' },
];

export const ITEMS = {
  can: { name: 'Watering can', hint: 'Copper, dented, faithful.' },
  canFull: { name: 'Full watering can', hint: 'Heavy with cistern rainwater.' },
  seeds: { name: 'Moonseed packet', hint: 'Pale seeds that only wake at night.' },
  trowel: { name: "Bram's trowel", hint: 'Still muddy. Bram will want this back.' },
  lantern: { name: 'Firefly lantern', hint: 'Six fireflies, blinking in turns.' },
  shears: { name: 'Pruning shears', hint: 'Bram\'s sharpest shears. Vine-bane.' },
  journal: { name: "Aunt Sable's journal", hint: 'The Moon Orchid recipe, in green ink.' },
};
