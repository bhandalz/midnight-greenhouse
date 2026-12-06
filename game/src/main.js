// The Midnight Greenhouse — entry point. Wires state, scenes, input and
// rendering into the main loop; handles scene travel, the bloom ending,
// responsive scaling, and the ?shot= screenshot arrangements.

import { VIEW_W, VIEW_H } from './config.js';
import { createState } from './state.js';
import { createAudio } from './audio.js';
import { say } from './dialogue.js';
import { buildScenes } from './scenes.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { updateWalk } from './walk.js';
import { arrangeShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createState();
const sounds = createAudio();

const api = {
  sounds,
  say: (lines) => { say(state, lines); syncStatus(); },
  go: (sceneId) => {
    state.scene = sceneId;
    const s = scenes[sceneId];
    state.luma.x = s.entry.x; state.luma.y = s.entry.y;
    state.luma.tx = s.entry.x; state.luma.ty = s.entry.y;
    state.luma.moving = false; state.pending = null; state.hover = null;
    syncStatus();
  },
  finish: () => { state.phase = 'end'; syncStatus(); },
};

const scenes = buildScenes(api);
window.__game = { state, scenes };

function syncStatus() {
  const parts = [scenes[state.scene].title];
  if (state.line) parts.push(`${state.line.speaker}: ${state.line.text}`);
  status.textContent = parts.join(' — ');
}

function toGame(px, py, rect) {
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2;
  const oy = (rect.height - VIEW_H * scale) / 2;
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

attachInput(canvas, state, scenes, api, toGame);

// screenshot arrangement (maker's renders; honest states of the real game)
const params = new URLSearchParams(location.search);
if (params.get('shot')) arrangeShot(state, params.get('shot'));
syncStatus();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  updateWalk(state, dt, sounds);
  // draw with letterboxed fit
  const cw = canvas.width, ch = canvas.height;
  const scale = Math.min(cw / VIEW_W, ch / VIEW_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1410';
  ctx.fillRect(0, 0, cw, ch);
  ctx.setTransform(scale, 0, 0, scale, (cw - VIEW_W * scale) / 2, (ch - VIEW_H * scale) / 2);
  drawFrame(ctx, state, scenes);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
