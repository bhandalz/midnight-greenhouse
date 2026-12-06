// Rendering: characters (Luma with her green coat and satchel, Bram with
// his flat cap and beard), hotspot glows, and the whole UI band — scene
// title, verb buttons, the dialogue box and the inventory strip.

import { FLOOR_Y, ITEMS, VERBS } from './config.js';
import { paintScene, SCENE_TITLES } from './scenes.js';
import { slotRect } from './inventory.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

export function drawLuma(ctx, state) {
  const { x, y } = state.luma;
  const bob = state.luma.moving ? Math.abs(Math.sin(state.luma.step)) * 5 : Math.sin(state.time * 2) * 1.6;
  const yy = y - bob;
  ctx.save();
  ctx.translate(x, yy);
  ctx.scale(state.luma.face, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 6 + bob, 30, 8, 0, 0, 7); ctx.fill();
  // legs
  ctx.strokeStyle = '#3a2e22'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  const swing = state.luma.moving ? Math.sin(state.luma.step) * 14 : 0;
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-8 + swing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(10 - swing, -4); ctx.stroke();
  // coat
  ctx.fillStyle = '#2e7d4f';
  rr(ctx, -24, -118, 50, 72, 12); ctx.fill();
  ctx.fillStyle = '#256b42'; rr(ctx, -24, -70, 50, 24, 8); ctx.fill();
  // satchel
  ctx.fillStyle = '#a5713a'; rr(ctx, 12, -96, 26, 30, 5); ctx.fill();
  ctx.strokeStyle = '#7a4f24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-16, -112); ctx.lineTo(24, -70); ctx.stroke();
  // head + hair
  ctx.fillStyle = '#eec39a'; ctx.beginPath(); ctx.arc(2, -140, 21, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(0, -148, 22, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-19, -128, 7, 16, 0.2, 0, 7); ctx.fill();
  // leaf hairpin
  ctx.fillStyle = '#8fd07a'; ctx.beginPath(); ctx.ellipse(15, -156, 9, 5, -0.6, 0, 7); ctx.fill();
  // eyes
  ctx.fillStyle = '#26221e';
  ctx.beginPath(); ctx.arc(9, -140, 2.6, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawBram(ctx, state) {
  const x = 672, y = 508 + Math.sin(state.time * 1.6) * 1.5;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 6, 34, 8, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2e2620'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -56); ctx.lineTo(-10, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -56); ctx.lineTo(14, -4); ctx.stroke();
  // apron body
  ctx.fillStyle = '#7a5c38'; rr(ctx, -28, -126, 58, 76, 10); ctx.fill();
  ctx.fillStyle = '#5d7a4a'; rr(ctx, -18, -112, 38, 58, 6); ctx.fill();
  // arms
  ctx.strokeStyle = '#7a5c38'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-24, -112); ctx.lineTo(-38, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, -112); ctx.lineTo(40, -70); ctx.stroke();
  // head, beard, cap
  ctx.fillStyle = '#dfa878'; ctx.beginPath(); ctx.arc(2, -152, 23, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8d3c8';
  ctx.beginPath(); ctx.ellipse(2, -134, 17, 14, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#4d4438'; rr(ctx, -24, -176, 52, 13, 6); ctx.fill();
  ctx.fillRect(14, -170, 22, 6);
  ctx.fillStyle = '#26221e'; ctx.beginPath(); ctx.arc(-6, -152, 2.6, 0, 7); ctx.fill();
  // trowel in belt once helped — he keeps it visible, a small memory
  if (state.flags.bramHelped) {
    ctx.strokeStyle = '#c8c8d4'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(20, -58); ctx.lineTo(34, -44); ctx.stroke();
  }
  ctx.restore();
}

const ITEM_ICONS = {
  can: (ctx, x, y) => { ctx.fillStyle = '#b5763a'; rr(ctx, x + 22, y + 28, 52, 38, 7); ctx.fill(); ctx.strokeStyle = '#b5763a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(22 + x, 38 + y); ctx.lineTo(6 + x, 24 + y); ctx.stroke(); },
  canFull: (ctx, x, y) => { ctx.fillStyle = '#b5763a'; rr(ctx, x + 22, y + 28, 52, 38, 7); ctx.fill(); ctx.fillStyle = '#9fc6d8'; rr(ctx, x + 26, y + 20, 44, 12, 5); ctx.fill(); ctx.strokeStyle = '#b5763a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(22 + x, 38 + y); ctx.lineTo(6 + x, 24 + y); ctx.stroke(); },
  seeds: (ctx, x, y) => { ctx.fillStyle = '#dfe8ff'; rr(ctx, x + 24, y + 16, 48, 58, 4); ctx.fill(); ctx.fillStyle = '#33507a'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center'; ctx.fillText('MOON', x + 48, y + 40); ctx.fillText('SEED', x + 48, y + 54); },
  trowel: (ctx, x, y) => { ctx.strokeStyle = '#c8c8d4'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + 26, y + 62); ctx.lineTo(x + 52, y + 36); ctx.stroke(); ctx.fillStyle = '#8a5a2a'; rr(ctx, x + 48, y + 18, 30, 13, 6); ctx.fill(); },
  lantern: (ctx, x, y) => { ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4; rr(ctx, x + 28, y + 22, 40, 48, 8); ctx.stroke(); ctx.fillStyle = 'rgba(245,220,120,0.9)'; ctx.beginPath(); ctx.arc(x + 48, y + 46, 11, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(245,220,120,0.3)'; ctx.beginPath(); ctx.arc(x + 48, y + 46, 20, 0, 7); ctx.fill(); },
  journal: (ctx, x, y) => { ctx.fillStyle = '#e8dfc2'; rr(ctx, x + 20, y + 18, 56, 54, 3); ctx.fill(); ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 2; ctx.strokeRect(x + 20, y + 18, 56, 54); },
};

export function drawItemIcon(ctx, id, x, y) {
  if (ITEM_ICONS[id]) ITEM_ICONS[id](ctx, x, y);
}

export function verbRect(i) { return { x: 24 + i * 128, y: 648, w: 116, h: 56 }; }

export function drawFrame(ctx, state, scenes) {
  const W = 1280, H = 800;
  const scene = scenes[state.scene];
  paintScene(ctx, state, state.scene, W, H);
  if (state.scene === 'shed') drawBram(ctx, state);
  // hotspot hover glow
  if (state.phase === 'play' && state.hover) {
    const s = state.hover;
    ctx.strokeStyle = 'rgba(245,220,120,0.85)'; ctx.lineWidth = 3;
    rr(ctx, s.x, s.y, s.w, s.h, 8); ctx.stroke();
    ctx.fillStyle = 'rgba(245,220,120,0.10)'; ctx.fill();
  }
  drawLuma(ctx, state);
  drawUI(ctx, state, scene);
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'end') drawEnding(ctx, state);
  drawCursor(ctx, state);
}

function drawUI(ctx, state, scene) {
  const W = 1280;
  ctx.fillStyle = '#101c14'; ctx.fillRect(0, FLOOR_Y, W, 800 - FLOOR_Y);
  ctx.fillStyle = '#c9a86a'; ctx.fillRect(0, FLOOR_Y, W, 3);
  // scene title
  ctx.fillStyle = '#e8dfc2'; ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'left';
  ctx.fillText(SCENE_TITLES[state.scene], 24, FLOOR_Y + 30);
  // verbs
  VERBS.forEach((v, i) => {
    const r = verbRect(i);
    const active = state.verb === v.id;
    ctx.fillStyle = active ? '#c9a86a' : '#22382a';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.fillStyle = active ? '#1d2b1a' : '#e8dfc2';
    ctx.font = 'bold 19px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(v.label, r.x + r.w / 2, r.y + 36);
  });
  // inventory strip
  ctx.fillStyle = '#8fa88f'; ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 430, FLOOR_Y + 24);
  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    ctx.fillStyle = state.selectedItem === id ? '#3d5a34' : '#1b2b20';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = state.selectedItem === id ? '#f5dc78' : '#46604c';
    ctx.lineWidth = 2; ctx.stroke();
    drawItemIcon(ctx, id, r.x, r.y - 6);
    ctx.fillStyle = '#e8dfc2'; ctx.font = '10px Georgia'; ctx.textAlign = 'center';
    const name = ITEMS[id] ? ITEMS[id].name : id;
    ctx.fillText(name.length > 15 ? name.slice(0, 14) + '…' : name, r.x + r.w / 2, r.y + r.h - 6);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#5d7263'; ctx.font = 'italic 14px Georgia'; ctx.textAlign = 'left';
    ctx.fillText('(empty — for now)', 430, 690);
  }
  // dialogue box
  if (state.line) {
    ctx.fillStyle = 'rgba(10,18,12,0.88)';
    rr(ctx, 416, 520, 840, 82, 10); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f5c95e'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left';
    ctx.fillText(state.line.speaker, 436, 548);
    ctx.fillStyle = '#f2ecd8'; ctx.font = '17px Georgia';
    wrapText(ctx, state.line.text, 436, 574, 800, 21);
    ctx.fillStyle = '#8fa88f'; ctx.font = '12px Georgia'; ctx.textAlign = 'right';
    ctx.fillText('click ▸', 1236, 592);
  }
  // hover label near cursor
  if (state.phase === 'play' && state.hover && !state.line) {
    const label = `${cap(state.verb)} ${state.hover.name}${state.selectedItem ? ' with ' + ITEMS[state.selectedItem].name : ''}`;
    ctx.font = 'bold 15px Georgia';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(1264 - w, state.mouse.x + 14), ly = Math.max(8, state.mouse.y - 34);
    ctx.fillStyle = 'rgba(10,18,12,0.9)'; rr(ctx, lx, ly, w, 26, 6); ctx.fill();
    ctx.fillStyle = '#f5dc78'; ctx.textAlign = 'left';
    ctx.fillText(label, lx + 10, ly + 18);
  }
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(6,12,8,0.62)'; ctx.fillRect(0, 0, 1280, 612);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5c95e'; ctx.font = 'bold 54px Georgia';
  ctx.fillText('The Midnight Greenhouse', 640, 210);
  ctx.fillStyle = '#eef1ff'; ctx.font = 'italic 26px Georgia';
  ctx.fillText('Luma and the Moon Orchid', 640, 254);
  ctx.fillStyle = '#dfe8d8'; ctx.font = '19px Georgia';
  ctx.fillText('The Moon Orchid blooms once — tonight, before the dawn bell.', 640, 330);
  ctx.fillText('Read the journal. Gather seed, rain and firefly light. Bloom her in time.', 640, 360);
  ctx.fillStyle = '#c9a86a'; rr(ctx, 490, 420, 300, 62, 10); ctx.fill();
  ctx.fillStyle = '#1d2b1a'; ctx.font = 'bold 24px Georgia';
  ctx.fillText('Begin the night ▸', 640, 459);
  ctx.fillStyle = '#8fa88f'; ctx.font = '15px Georgia';
  ctx.fillText('Click to walk · verbs: Look / Use / Talk · keys L, U, T · click items to select them', 640, 530);
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(6,12,8,0.55)'; ctx.fillRect(0, 0, 1280, 612);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eef1ff'; ctx.font = 'bold 48px Georgia';
  ctx.fillText('🌙 She Blooms 🌙', 640, 240);
  ctx.fillStyle = '#dfe8d8'; ctx.font = '20px Georgia';
  ctx.fillText('The Moon Orchid opens silver under firefly light, minutes before the dawn bell.', 640, 310);
  ctx.fillText('Bram tips his cap. The moth applauds, in her way. The festival has its flower.', 640, 344);
  ctx.fillStyle = '#f5c95e'; ctx.font = 'italic 19px Georgia';
  ctx.fillText('The Midnight Greenhouse — fin. Thank you for playing.', 640, 420);
  ctx.fillStyle = '#8fa88f'; ctx.font = '15px Georgia';
  ctx.fillText('Click anywhere to wander the greenhouse again.', 640, 470);
}

function drawCursor(ctx, state) {
  const { x, y } = state.mouse;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = state.hover ? '#f5dc78' : '#e8dfc2';
  ctx.strokeStyle = '#1d2b1a'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(15, 12); ctx.lineTo(7, 13); ctx.lineTo(10, 21); ctx.lineTo(6, 23); ctx.lineTo(3, 15); ctx.lineTo(-1, 19);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
