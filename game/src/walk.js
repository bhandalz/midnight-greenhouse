// Walking: Luma glides to a target point inside the scene's walk band,
// bobbing as she goes. When she arrives, the pending hotspot action runs —
// so Use and Talk always answer from beside the thing, never from afar.

const SPEED = 340; // px per second

export function walkTo(state, x, y, pending, scene) {
  const minX = scene.walkMin.x, maxX = scene.walkMax.x;
  const minY = scene.walkMin.y, maxY = scene.walkMax.y;
  state.luma.tx = Math.max(minX, Math.min(maxX, x));
  state.luma.ty = Math.max(minY, Math.min(maxY, y));
  state.luma.moving = true;
  state.pending = pending || null;
}

export function updateWalk(state, dt, sounds) {
  const l = state.luma;
  // footstep dust: spawn a soft puff at her heel on each step beat
  if (l.moving && Math.floor(l.step) !== Math.floor(l.step - dt * 11)) {
    state.puffs.push({ x: l.x - l.face * 8, y: l.y + 2, born: state.time });
    if (state.puffs.length > 14) state.puffs.shift();
  }
  state.puffs = state.puffs.filter((p) => state.time - p.born < 0.7);
  if (!l.moving) return;
  const dx = l.tx - l.x, dy = l.ty - l.y;
  const dist = Math.hypot(dx, dy);
  const stepLen = SPEED * dt;
  if (dist <= stepLen || dist < 2) {
    l.x = l.tx; l.y = l.ty; l.moving = false;
    const p = state.pending;
    state.pending = null;
    if (p) p();
    return;
  }
  l.x += (dx / dist) * stepLen;
  l.y += (dy / dist) * stepLen;
  l.face = dx >= 0 ? 1 : -1;
  l.step += dt * 11;
  if (sounds && Math.floor(l.step) % 4 === 0 && Math.random() < 0.3) sounds.step();
}
