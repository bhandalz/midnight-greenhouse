// Inventory strip geometry and hit-testing. The strip lives in the UI band
// at the bottom of the canvas; each item gets a labelled slot.

import { ITEMS } from './config.js';

export const STRIP = { x: 430, y: 640, slot: 96, gap: 10, h: 92 };

export function slotRect(index) {
  return { x: STRIP.x + index * (STRIP.slot + STRIP.gap), y: STRIP.y, w: STRIP.slot, h: STRIP.h };
}

export function itemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

export function itemHint(id) {
  return ITEMS[id] ? ITEMS[id].hint : '';
}
