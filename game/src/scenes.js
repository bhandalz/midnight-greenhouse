// Scene definitions and painted backgrounds for The Midnight Greenhouse.
// Three rooms — the Greenhouse, the Potting Shed and the Rooftop Cistern —
// each with hotspots that answer Look, Use and Talk, and item uses that
// chain the story: journal → can + seeds → Bram's trowel → lantern →
// filled can → plant, water, light → the Moon Orchid blooms.

import { say, bramGreeting, bramHint } from './dialogue.js';
import { giveItem, hasItem, loseItem, swapItem } from './state.js';

export const SCENE_TITLES = {
  greenhouse: 'The Midnight Greenhouse',
  shed: 'The Potting Shed',
  cistern: 'The Rooftop Cistern',
};

function pickup(api, state, spot, item, line) {
  if (state.taken[spot.id]) { api.say('Already taken.'); return; }
  state.taken[spot.id] = true;
  giveItem(state, item);
  api.sounds.pickup();
  api.say(line);
}

export function buildScenes(api) {
  return {
    greenhouse: {
      title: SCENE_TITLES.greenhouse,
      walkMin: { x: 90, y: 445 }, walkMax: { x: 1190, y: 590 },
      entry: { x: 300, y: 520 },
      hotspots: [
        {
          id: 'journal', name: "Aunt Sable's journal", x: 140, y: 330, w: 130, h: 74, walk: { x: 205, y: 500 },
          look: (s) => { s.flags.readJournal = true; api.sounds.page(); api.say([
            { speaker: 'Luma', text: 'Aunt Sable\'s journal, open at the Moon Orchid page, in green ink:' },
            { speaker: 'Journal', text: '"Seed by hand. Rain by can. Light by firefly. She blooms for whoever bothers — before the dawn bell, or not at all."' },
          ]); },
          use: (s) => api.say(s.flags.readJournal ? 'Seed, rain, firefly light. I have the recipe by heart now.' : 'I should read it properly first.'),
          useItem: (s, item) => {
            if (item === 'lantern') return api.say([{ speaker: 'Journal', text: 'By firefly light a postscript glows on the last page, in fresher ink: "P.S. — Mind the strangler vine. And Bram\'s shears. And Bram."' }]);
            if (item === 'seeds') return api.say('The moonseed packet on the journal page. Seed by hand — the hand comes later, on the orchid herself.');
            return api.say('The journal accepts knowledge, not objects.');
          },
        },
        {
          id: 'can', name: 'Watering can', x: 972, y: 428, w: 86, h: 76, walk: { x: 1005, y: 525 },
          hidden: (s) => s.taken.can,
          look: () => api.say('A copper watering can, dented from twenty summers of faithful service.'),
          use: (s, spot) => { s.flags.tookCan = true; pickup(api, s, spot, 'can', 'Got the watering can. Now for rain — the cistern, up top.'); },
        },
        {
          id: 'orchid', name: 'Moon Orchid pot', x: 552, y: 268, w: 180, h: 210, walk: { x: 642, y: 525 },
          look: (s) => api.say(s.flags.bloomed
            ? 'She bloomed. Silver petals, wide open, drinking the moonlight.'
            : s.flags.planted
              ? (s.flags.watered ? 'Planted and watered. She only wants light now — firefly light.' : 'A pale shoot, planted and thirsty. Rainwater, from the cistern.')
              : 'The Moon Orchid pot. Bare soil, one hopeful label: BLOOMS ONCE. TONIGHT?'),
          use: (s) => api.say('With my bare hands? The journal was clear: seed, rain, firefly light. I should use the right thing on her.'),
          useItem: (s, item) => {
            if (item === 'shears') {
              if (s.flags.pruned) return api.say('The vine is cut back already. She breathes freely now.');
              s.flags.pruned = true; api.sounds.plant();
              return api.say('Snip, snip — the strangler vine falls away from her pot. Forty years of Bram\'s sharpening, put to good use.');
            }
            if (item === 'seeds') {
              if (!s.flags.pruned) return api.say('That strangler vine would choke a seedling in one night. Something sharp first — Bram keeps shears on his tool wall.');
              if (s.flags.planted) return api.say('Already planted. One shoot is promise enough.');
              s.flags.planted = true; loseItem(s, 'seeds'); api.sounds.plant();
              return api.say('Moonseeds tucked into the soil, point-up, like Sable taught me. Now — rain.');
            }
            if (item === 'can') return api.say('The can is empty. The cistern on the roof holds last night\'s rain.');
            if (item === 'canFull') {
              if (!s.flags.planted) return api.say('Watering bare soil would only make mud. Plant the moonseeds first.');
              if (s.flags.watered) return api.say('She has had her rain. Any more and she will sulk.');
              s.flags.watered = true; swapItem(s, 'canFull', 'can'); api.sounds.water();
              return api.say('Rainwater, all over her roots. One thing left: firefly light.');
            }
            if (item === 'lantern') {
              if (!s.flags.planted) return api.say('Fireflies over bare soil? She needs to be planted first.');
              if (!s.flags.watered) return api.say('Light alone will not do it. She is thirsty — rain first.');
              s.flags.bloomed = true; api.sounds.bloom();
              api.say([
                { speaker: 'Luma', text: 'The fireflies rise… the bud stirs… she is opening!' },
                { speaker: 'Luma', text: 'The Moon Orchid blooms — silver and impossible — minutes before the dawn bell.' },
              ]);
              setTimeout(() => api.finish(), 2600);
              return;
            }
            return api.say('That will not help her bloom.');
          },
        },
        {
          id: 'bee', name: 'Wren the bee', x: 322, y: 352, w: 96, h: 76, walk: { x: 395, y: 508 }, npc: true,
          look: () => api.say('Wren, the greenhouse bee. She has opinions about every flower here and a favourite: the Moon Orchid, obviously.'),
          talk: (s) => {
            s.flags.metBee = true;
            if (s.flags.bloomed) return api.say([{ speaker: 'Luma', text: 'We did it, Wren.' }, { speaker: 'Wren', text: 'Bzz-bzz! (She is doing a loop-the-loop. Bee for: I always believed in you.)' }]);
            if (s.flags.planted) return api.say([{ speaker: 'Luma', text: 'Seed is in, Wren. Cross your wings for her.' }, { speaker: 'Wren', text: 'Bzz. (Solemnly: she will supervise the shoot personally.)' }]);
            return api.say([{ speaker: 'Luma', text: 'Big night, Wren. One bloom before the bell — think she will make it?' }, { speaker: 'Wren', text: 'Bzz-bzz-bzz. (Bee for: only if somebody bothers. It is basically the journal, in bee.)' }]);
          },
          use: () => api.say('Wren is a colleague, not a tool. A very small, very senior colleague.'),
          useItem: (s, item) => {
            if (item === 'lantern') return api.say([{ speaker: 'Luma', text: 'Look, Wren — fireflies, in a lantern.' }, { speaker: 'Wren', text: 'Bzz! (She inspects them like a tiny night manager approving new staff.)' }]);
            if (item === 'seeds') return api.say('Wren buzzes at the moonseed packet approvingly. Pollinator union rules: she only works on open flowers.');
            return api.say('Wren ignores that completely. Bees have standards.');
          },
        },
        {
          id: 'doorShed', name: 'Door to the potting shed', x: 1172, y: 210, w: 96, h: 280, walk: { x: 1145, y: 520 },
          look: () => api.say('The potting shed, where Bram the gardener keeps seeds, crates and strong opinions.'),
          use: () => { api.sounds.door(); api.go('shed'); },
        },
        {
          id: 'stairs', name: 'Stairs to the rooftop', x: 14, y: 210, w: 96, h: 280, walk: { x: 140, y: 520 },
          look: () => api.say('Iron stairs up to the roof, and the rain cistern that feeds the whole greenhouse.'),
          use: () => { api.sounds.door(); api.go('cistern'); },
        },
      ],
    },

    shed: {
      title: SCENE_TITLES.shed,
      walkMin: { x: 90, y: 445 }, walkMax: { x: 1190, y: 590 },
      entry: { x: 1080, y: 520 },
      hotspots: [
        {
          id: 'bram', name: 'Bram the gardener', x: 612, y: 258, w: 120, h: 250, walk: { x: 560, y: 520 }, npc: true,
          look: () => api.say('Bram, head gardener for forty years. Hands like roots, heart like compost — everything grows in it eventually.'),
          talk: (s) => {
            const g = bramGreeting(s);
            const hint = bramHint(s);
            if (!s.flags.bramHelped && !s.flags.foundTrowel) s.flags.bramAsked = true;
            api.sounds.talk();
            api.say([g, ...(hint ? [hint] : []), ...(s.flags.bramAsked && !s.flags.bramHelped && !s.flags.foundTrowel
              ? [{ speaker: 'Luma', text: 'I will keep an eye out, Bram. Near the seed crates, you said.' }] : [])]);
          },
          use: (s) => api.say('Bram is not a tool, however handy he is. Talking works better.'),
          useItem: (s, item) => {
            if (item === 'trowel') {
              s.flags.bramHelped = true; loseItem(s, 'trowel'); giveItem(s, 'lantern'); api.sounds.pickup();
              return api.say([
                { speaker: 'Bram', text: 'My trowel! Found her, did you? Forty years she and I have dug together.' },
                { speaker: 'Bram', text: 'Take my firefly lantern for your trouble, Luma — and mark this: Bram pays his debts. The orchid will want that light.' },
              ]);
            }
            return api.say('Bram shakes his head. "Not for me, that."');
          },
        },
        {
          id: 'shears', name: 'Pruning shears', x: 348, y: 158, w: 64, h: 96, walk: { x: 420, y: 505 },
          hidden: (s) => s.taken.shears,
          look: () => api.say('Bram\'s pruning shears hang on the tool wall, oiled and wickedly sharp. Vine-bane, he calls them.'),
          use: (s, spot) => pickup(api, s, spot, 'shears', 'Got the pruning shears. Somewhere a strangler vine just felt a chill.'),
        },
        {
          id: 'seeds', name: 'Seed crates', x: 128, y: 318, w: 210, h: 130, walk: { x: 235, y: 510 },
          hidden: (s) => s.taken.seeds,
          look: () => api.say('Crates of seed packets, sorted by moon phase. One packet glows faintly: MOONSEED.'),
          use: (s, spot) => { s.flags.tookSeeds = true; pickup(api, s, spot, 'seeds', 'Got the moonseed packet. It hums, very slightly, against my palm.'); },
        },
        {
          id: 'crate', name: 'Fallen crate', x: 990, y: 350, w: 180, h: 110, walk: { x: 1075, y: 515 },
          look: (s) => api.say(s.flags.foundTrowel ? 'An overturned crate, straw everywhere. Nothing left under it.' : 'A crate tipped off the pile, straw spilling out. Something metal glints underneath…'),
          use: (s, spot) => {
            if (s.flags.foundTrowel) return api.say('Nothing else under there but straw and one surprised beetle.');
            s.flags.foundTrowel = true; giveItem(s, 'trowel'); api.sounds.pickup();
            api.say('Under the crate — a trowel, still muddy. Bram\'s lost trowel! He will remember this.');
          },
          useItem: (s, item) => {
            if (item === 'lantern' && !s.flags.foundTrowel) return api.say('Lantern light under the crate: straw, dust — and something metal winking back. Hands will do the rest.');
            if (item === 'shears') return api.say('The shears are vine-bane, not crate-bane. Even Bram draws a line somewhere.');
            return api.say('Under a fallen crate is no place for that.');
          },
        },
        {
          id: 'doorGreen', name: 'Door to the greenhouse', x: 14, y: 210, w: 96, h: 280, walk: { x: 140, y: 520 },
          look: () => api.say('Back to the greenhouse, and the orchid who is waiting on me.'),
          use: () => { api.sounds.door(); api.go('greenhouse'); },
        },
      ],
    },

    cistern: {
      title: SCENE_TITLES.cistern,
      walkMin: { x: 90, y: 445 }, walkMax: { x: 1190, y: 590 },
      entry: { x: 200, y: 520 },
      hotspots: [
        {
          id: 'tank', name: 'Rain cistern', x: 470, y: 200, w: 340, h: 260, walk: { x: 640, y: 525 },
          look: () => api.say('The rooftop cistern, brimming with last night\'s rain. The orchid can taste it already, probably.'),
          use: (s) => {
            if (hasItem(s, 'canFull')) return api.say('The can is full already. Careful down the stairs with it.');
            if (!hasItem(s, 'can')) return api.say('I need something to carry the rain in. A watering can, ideally.');
            s.flags.canFilled = true; swapItem(s, 'can', 'canFull'); api.sounds.water();
            api.say('Filled to the brim with cistern rain. Down to the orchid, gently now.');
          },
          useItem: (s, item) => {
            if (item === 'can') {
              s.flags.canFilled = true; swapItem(s, 'can', 'canFull'); api.sounds.water();
              return api.say('Filled to the brim with cistern rain. Down to the orchid, gently now.');
            }
            if (item === 'canFull') return api.say('Already full. Any more is just showing off.');
            return api.say('Dipping that in the drinking rain? No.');
          },
        },
        {
          id: 'moth', name: 'Moth on the railing', x: 1020, y: 330, w: 90, h: 70, walk: { x: 1050, y: 520 },
          look: () => api.say('A great pale moth, watching the greenhouse lights like a tiny night manager.'),
          talk: () => api.say([{ speaker: 'Luma', text: 'Big night, is it?' }, { speaker: 'Moth', text: '… (It approves of the orchid plan.)' }]),
          use: () => api.say('Better not. She is supervising.'),
          useItem: (s, item) => {
            if (item === 'lantern') return api.say('The moth drifts toward the lantern light, then remembers she has a rooftop to manage. Priorities.');
            if (item === 'canFull') return api.say('The moth regards the full watering can the way managers regard weather: professionally, from a distance.');
            return api.say('The moth is not interested. She has seen every tool in this greenhouse twice.');
          },
        },
        {
          id: 'stairsDown', name: 'Stairs down', x: 14, y: 210, w: 96, h: 280, walk: { x: 140, y: 520 },
          look: () => api.say('Down to the greenhouse. The dawn bell is getting closer — I can feel it.'),
          use: () => { api.sounds.door(); api.go('greenhouse'); },
        },
      ],
    },
  };
}

// ---------- painted backgrounds ----------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function paintScene(ctx, state, id, W, H) {
  if (id === 'greenhouse') paintGreenhouse(ctx, state, W, H);
  else if (id === 'shed') paintShed(ctx, state, W, H);
  else paintCistern(ctx, state, W, H);
  finishPainting(ctx, W, H);
}

// A painterly finish over every scene: a soft vignette that pulls the
// eye to the middle of the room, a warm moonlight wash from the top,
// and deterministic grain (fixed seed — the same specks every frame,
// so screenshots stay honest renders and nothing flickers).
function finishPainting(ctx, W, H) {
  const wash = ctx.createLinearGradient(0, 0, 0, 612);
  wash.addColorStop(0, 'rgba(190,205,255,0.07)'); wash.addColorStop(0.5, 'rgba(0,0,0,0)'); wash.addColorStop(1, 'rgba(30,20,8,0.10)');
  ctx.fillStyle = wash; ctx.fillRect(0, 0, W, 612);
  const vig = ctx.createRadialGradient(640, 300, 260, 640, 300, 780);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(2,6,4,0.38)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, 612);
  let s = 424243;
  for (let i = 0; i < 900; i++) {
    s = (s * 16807) % 2147483647;
    const x = s % W; s = (s * 16807) % 2147483647;
    const y = s % 612; s = (s * 16807) % 2147483647;
    const tone = s % 3;
    ctx.fillStyle = tone === 0 ? 'rgba(255,246,220,0.05)' : tone === 1 ? 'rgba(0,0,0,0.05)' : 'rgba(190,220,255,0.04)';
    ctx.fillRect(x, y, 2, 2);
  }
}

function stars(ctx, W, seedN) {
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  let s = seedN;
  for (let i = 0; i < 70; i++) {
    s = (s * 16807) % 2147483647;
    const x = (s % W), y = (s % 260);
    ctx.fillRect(x, y, 2, 2);
  }
}

function floor(ctx, W, H, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, 470, W, H - 470);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < W; x += 64) ctx.fillRect(x, 470, 2, H - 470);
}

function paintGreenhouse(ctx, state, W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#0d2138'); sky.addColorStop(1, '#1d4034');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  stars(ctx, W, 12345);
  // moon
  ctx.fillStyle = '#f4ecd2'; ctx.beginPath(); ctx.arc(1060, 96, 44, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(244,236,210,0.18)'; ctx.beginPath(); ctx.arc(1060, 96, 74, 0, 7); ctx.fill();
  // glass panes
  ctx.strokeStyle = 'rgba(190,230,210,0.35)'; ctx.lineWidth = 5;
  for (let x = 0; x <= W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 60, 480); ctx.stroke(); }
  for (let y = 40; y < 500; y += 110) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y - 30); ctx.stroke(); }
  ctx.strokeStyle = '#274b3a'; ctx.lineWidth = 14;
  ctx.strokeRect(4, 4, W - 8, 486);
  floor(ctx, W, H, '#2c4a33');
  // festival string lights sagging between the panes — Sable's one vanity
  const bulbColours = ['#f5c95e', '#e2795b', '#8fd07a', '#9fc6d8', '#e8a2c8'];
  ctx.strokeStyle = 'rgba(20,30,22,0.8)'; ctx.lineWidth = 2;
  for (const [y0, sag] of [[58, 34], [128, 26]]) {
    ctx.beginPath(); ctx.moveTo(0, y0);
    for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, y0 + sag, x + 80, y0);
    ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const bx = 40 + i * 80, by = y0 + sag * 0.92;
      const col = bulbColours[i % bulbColours.length];
      ctx.fillStyle = col + '55'; ctx.beginPath(); ctx.arc(bx, by + 7, 10, 0, 7); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(bx, by + 7, 4.5, 0, 7); ctx.fill();
    }
  }
  // moonlight pool on the floorboards
  const pool = ctx.createRadialGradient(760, 520, 20, 760, 520, 300);
  pool.addColorStop(0, 'rgba(210,225,255,0.13)'); pool.addColorStop(1, 'rgba(210,225,255,0)');
  ctx.fillStyle = pool; ctx.fillRect(430, 470, 660, 142);
  // hanging plants
  for (const hx of [220, 470, 880]) {
    ctx.strokeStyle = '#3d6b45'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx, 10); ctx.lineTo(hx, 74); ctx.stroke();
    ctx.fillStyle = '#3f7d4c';
    ctx.beginPath(); ctx.ellipse(hx, 100, 44, 26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#57a05f';
    ctx.beginPath(); ctx.ellipse(hx - 18, 88, 22, 13, 0, 0, 7); ctx.fill();
  }
  // bench with journal
  ctx.fillStyle = '#6d4c2f'; rr(ctx, 110, 392, 210, 22, 4); ctx.fill();
  ctx.fillRect(126, 414, 14, 62); ctx.fillRect(290, 414, 14, 62);
  ctx.fillStyle = '#e8dfc2'; rr(ctx, 152, 348, 116, 52, 3); ctx.fill();
  ctx.strokeStyle = '#7a6a45'; ctx.strokeRect(152, 348, 116, 52);
  ctx.beginPath(); ctx.moveTo(210, 348); ctx.lineTo(210, 400); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,120,80,0.7)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(162, 362 + i * 12); ctx.lineTo(200, 362 + i * 12); ctx.stroke(); ctx.beginPath(); ctx.moveTo(220, 362 + i * 12); ctx.lineTo(258, 362 + i * 12); ctx.stroke(); }
  // side plants
  for (const px of [360, 830, 1120]) {
    ctx.fillStyle = '#7a4a2a'; rr(ctx, px, 430, 56, 44, 5); ctx.fill();
    ctx.fillStyle = '#3f7d4c';
    ctx.beginPath(); ctx.ellipse(px + 28, 408, 40, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e2795b'; ctx.beginPath(); ctx.arc(px + 14, 396, 7, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(px + 42, 402, 6, 0, 7); ctx.fill();
  }
  // Wren the bee, on her rounds — she drifts and her wings blur
  const beeX = 370 + Math.sin(state.time * 0.7) * 22, beeY = 386 + Math.sin(state.time * 1.9) * 8;
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  const flap = Math.sin(state.time * 34) * 4;
  ctx.beginPath(); ctx.ellipse(beeX - 5, beeY - 10 - flap * 0.4, 9, 5, -0.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(beeX + 6, beeY - 10 - flap * 0.4, 9, 5, 0.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#f5c95e'; ctx.beginPath(); ctx.ellipse(beeX, beeY, 13, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e2620'; ctx.fillRect(beeX - 3, beeY - 9, 5, 18); ctx.fillRect(beeX + 5, beeY - 8, 4, 16);
  // watering can prop
  if (!state.taken.can) {
    ctx.fillStyle = '#b5763a';
    rr(ctx, 984, 452, 62, 42, 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(984, 462); ctx.lineTo(952, 442); ctx.lineWidth = 9; ctx.strokeStyle = '#b5763a'; ctx.stroke();
    ctx.beginPath(); ctx.arc(1046, 458, 14, -1.2, 1.6); ctx.stroke();
  }
  // THE ORCHID — hero pot, centre
  ctx.fillStyle = '#8a5130'; rr(ctx, 584, 428, 116, 54, 6); ctx.fill();
  ctx.fillStyle = '#6d3f22'; rr(ctx, 572, 414, 140, 20, 5); ctx.fill();
  ctx.strokeStyle = '#4d7c43'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(642, 420); ctx.quadraticCurveTo(636, 360, 642, 322); ctx.stroke();
  ctx.fillStyle = '#57a05f';
  for (const [lx, ly, r] of [[610, 392, -0.6], [676, 380, 0.6], [620, 348, -0.4]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(r);
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 11, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  const f = state.flags;
  if (f.bloomed) {
    // THE BLOOM — the game's hero image: three layered halos, a double
    // petal ring and a golden heart, big enough to own the contact sheet.
    const halo = ctx.createRadialGradient(642, 292, 8, 642, 292, 175);
    halo.addColorStop(0, 'rgba(240,244,255,0.55)'); halo.addColorStop(0.55, 'rgba(190,205,255,0.22)'); halo.addColorStop(1, 'rgba(190,205,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(642, 292, 175, 0, 7); ctx.fill();
    const core = ctx.createRadialGradient(642, 292, 4, 642, 292, 82);
    core.addColorStop(0, 'rgba(255,252,240,0.95)'); core.addColorStop(1, 'rgba(255,252,240,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(642, 292, 82, 0, 7); ctx.fill();
    ctx.fillStyle = '#dfe6ff';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.39;
      ctx.save(); ctx.translate(642, 292); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(38, 0, 38, 15, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.save(); ctx.translate(642, 292); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(24, 0, 25, 11, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#f5c95e'; ctx.beginPath(); ctx.arc(642, 292, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(642, 292, 6, 0, 7); ctx.fill();
  } else if (f.planted) {
    if (f.watered) {
      // a watered bud breathes light — the bloom is visibly coming
      const pulse = 0.5 + 0.3 * Math.sin(state.time * 2.6);
      const bud = ctx.createRadialGradient(642, 302, 3, 642, 302, 52);
      bud.addColorStop(0, `rgba(205,216,255,${pulse})`); bud.addColorStop(1, 'rgba(205,216,255,0)');
      ctx.fillStyle = bud; ctx.beginPath(); ctx.arc(642, 302, 52, 0, 7); ctx.fill();
    }
    ctx.fillStyle = f.watered ? '#cdd8ff' : '#9db98a';
    ctx.beginPath(); ctx.ellipse(642, 306, 13, 20, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4d7c43'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(642, 322); ctx.lineTo(642, 308); ctx.stroke();
  } else {
    ctx.fillStyle = '#a8b89a';
    ctx.beginPath(); ctx.ellipse(642, 312, 9, 14, 0, 0, 7); ctx.fill();
  }
  // strangler vine choking the pot — until Luma prunes it away
  if (!state.flags.pruned) {
    ctx.strokeStyle = '#5d8a3c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(560, 470); ctx.quadraticCurveTo(620, 380, 586, 330); ctx.quadraticCurveTo(566, 300, 596, 282); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(724, 466); ctx.quadraticCurveTo(676, 386, 706, 336); ctx.quadraticCurveTo(724, 308, 700, 292); ctx.stroke();
    ctx.fillStyle = '#6fa04c';
    for (const [vx, vy] of [[588, 330], [700, 340], [610, 420], [688, 424]]) {
      ctx.beginPath(); ctx.ellipse(vx, vy, 13, 6, 0.7, 0, 7); ctx.fill();
    }
  }
  // label stake
  ctx.fillStyle = '#e8dfc2'; rr(ctx, 700, 392, 86, 30, 3); ctx.fill();
  ctx.fillStyle = '#4a3b26'; ctx.font = 'bold 11px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('MOON ORCHID', 743, 410);
  // doors: stairs left, shed right
  ctx.fillStyle = '#33523f'; rr(ctx, 18, 216, 88, 268, 6); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.strokeRect(28, 300, 68, 170);
  ctx.fillStyle = '#c9a86a'; ctx.font = 'bold 13px Georgia'; ctx.fillText('ROOF', 62, 262);
  ctx.fillStyle = '#5a4030'; rr(ctx, 1176, 216, 88, 268, 6); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.strokeRect(1186, 300, 68, 170);
  ctx.fillStyle = '#c9a86a'; ctx.fillText('SHED', 1220, 262);
}

function paintShed(ctx, state, W, H) {
  ctx.fillStyle = '#241a12'; ctx.fillRect(0, 0, W, H);
  // plank walls
  for (let y = 0; y < 480; y += 54) {
    ctx.fillStyle = (y / 54) % 2 ? '#33251a' : '#2c1f15';
    ctx.fillRect(0, y, W, 52);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 52; y < 480; y += 54) ctx.fillRect(0, y, W, 3);
  // warm lamp glow
  const glow = ctx.createRadialGradient(640, 130, 20, 640, 130, 420);
  glow.addColorStop(0, 'rgba(255,196,92,0.4)'); glow.addColorStop(1, 'rgba(255,196,92,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 500);
  ctx.fillStyle = '#f5c95e'; ctx.beginPath(); ctx.arc(640, 108, 17, 0, 7); ctx.fill();
  ctx.strokeStyle = '#191008'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 91); ctx.stroke();
  floor(ctx, W, H, '#3a2a1c');
  // tool wall
  ctx.fillStyle = '#453322'; rr(ctx, 330, 150, 220, 150, 6); ctx.fill();
  ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 5;
  for (const tx of [368, 430, 492]) {
    ctx.beginPath(); ctx.moveTo(tx, 176); ctx.lineTo(tx, 250); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - 14, 176); ctx.lineTo(tx + 14, 176); ctx.stroke();
  }
  ctx.fillStyle = '#a33f2e'; rr(ctx, 356, 258, 26, 34, 4); ctx.fill();
  ctx.fillStyle = '#3f6d8e'; rr(ctx, 482, 258, 26, 34, 4); ctx.fill();
  // pruning shears hanging on the tool wall
  if (!state.taken.shears) {
    ctx.strokeStyle = '#d8d8e2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(380, 168); ctx.lineTo(368, 214); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(380, 168); ctx.lineTo(394, 212); ctx.stroke();
    ctx.strokeStyle = '#a33f2e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(364, 224, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(398, 222, 8, 0, 7); ctx.stroke();
  }
  // seed crates
  if (!state.taken.seeds) {
    for (const [cx, cy] of [[140, 380], [196, 380], [168, 322]]) {
      ctx.fillStyle = '#7a5a34'; rr(ctx, cx, cy, 92, 58, 4); ctx.fill();
      ctx.strokeStyle = '#543e22'; ctx.lineWidth = 3; ctx.strokeRect(cx, cy, 92, 58);
      ctx.beginPath(); ctx.moveTo(cx, cy + 29); ctx.lineTo(cx + 92, cy + 29); ctx.stroke();
    }
    ctx.fillStyle = '#dfe8ff'; rr(ctx, 196, 292, 52, 34, 3); ctx.fill();
    ctx.fillStyle = '#33507a'; ctx.font = 'bold 10px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('MOON', 222, 306); ctx.fillText('SEED', 222, 318);
  }
  // fallen crate + glint
  ctx.save(); ctx.translate(1078, 408); ctx.rotate(0.5);
  ctx.fillStyle = '#6d4e2c'; rr(ctx, -80, -34, 160, 68, 4); ctx.fill();
  ctx.strokeStyle = '#4a3419'; ctx.lineWidth = 3; ctx.strokeRect(-80, -34, 160, 68);
  ctx.restore();
  ctx.fillStyle = '#c9a86a';
  for (const [sx, sy] of [[300, 420], [880, 440], [520, 452]]) { ctx.beginPath(); ctx.ellipse(sx, sy, 26, 6, 0.3, 0, 7); ctx.fill(); }
  if (!state.flags.foundTrowel) {
    ctx.strokeStyle = '#d8d8e2'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(1018, 438); ctx.lineTo(1052, 424); ctx.stroke();
    ctx.fillStyle = '#8a5a2a'; rr(ctx, 1048, 416, 30, 11, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(1014, 440, 3, 0, 7); ctx.fill();
  }
  // door back
  ctx.fillStyle = '#4a3826'; rr(ctx, 18, 216, 88, 268, 6); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.strokeRect(28, 300, 68, 170);
  ctx.fillStyle = '#c9a86a'; ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('← GLASS', 62, 262);
  // shelf pots right
  for (const px of [1130, 1180]) {
    ctx.fillStyle = '#8a5130'; rr(ctx, px, 300, 40, 32, 4); ctx.fill();
    ctx.fillStyle = '#57a05f'; ctx.beginPath(); ctx.ellipse(px + 20, 288, 24, 15, 0, 0, 7); ctx.fill();
  }
  // jar shelf: forty years of seeds, pickles and optimism, all labelled
  ctx.fillStyle = '#453322'; rr(ctx, 596, 300, 300, 14, 4); ctx.fill();
  const jarCols = ['#c96f4a', '#8fae5d', '#d9b45b', '#7a9cc4', '#b45a7a', '#6fae9d', '#c98d5a'];
  jarCols.forEach((col, i) => {
    const jx = 612 + i * 40;
    ctx.fillStyle = 'rgba(230,225,205,0.28)'; rr(ctx, jx, 262, 30, 40, 5); ctx.fill();
    ctx.fillStyle = col; rr(ctx, jx + 4, 276, 22, 26, 4); ctx.fill();
    ctx.fillStyle = '#c9a86a'; rr(ctx, jx + 3, 258, 24, 7, 3); ctx.fill();
  });
  // dried herb bundles hanging from a beam
  ctx.fillStyle = '#2c1f15'; ctx.fillRect(120, 96, 420, 12);
  for (const hx of [160, 250, 340, 450]) {
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, 108); ctx.lineTo(hx, 132); ctx.stroke();
    ctx.fillStyle = hx % 3 ? '#5d7a4a' : '#8a7a3a';
    ctx.beginPath(); ctx.ellipse(hx, 152, 13, 24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(hx + 4, 152, 6, 20, 0, 0, 7); ctx.fill();
  }
}

function paintCistern(ctx, state, W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, '#0a1830'); sky.addColorStop(1, '#274b5e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  stars(ctx, W, 777);
  ctx.fillStyle = '#f4ecd2'; ctx.beginPath(); ctx.arc(180, 84, 36, 0, 7); ctx.fill();
  // rooftops silhouette
  ctx.fillStyle = '#12222e';
  ctx.fillRect(0, 420, 330, 80); ctx.fillRect(880, 400, 400, 100); ctx.fillRect(930, 372, 60, 34);
  ctx.fillStyle = 'rgba(245,201,94,0.85)';
  for (const [wx, wy] of [[60, 448], [120, 448], [960, 432], [1030, 432], [1150, 452]]) ctx.fillRect(wx, wy, 13, 16);
  floor(ctx, W, H, '#37424a');
  // the cistern tank
  ctx.fillStyle = '#5d707c'; rr(ctx, 478, 236, 324, 224, 14); ctx.fill();
  ctx.fillStyle = '#718794'; rr(ctx, 462, 208, 356, 42, 12); ctx.fill();
  ctx.fillStyle = '#9fc6d8'; rr(ctx, 492, 262, 296, 40, 10); ctx.fill();
  ctx.fillStyle = 'rgba(220,242,252,0.75)';
  ctx.beginPath(); ctx.ellipse(560, 282, 42, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(700, 282, 52, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#43545f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(802, 300); ctx.quadraticCurveTo(872, 330, 862, 430); ctx.stroke();
  ctx.fillStyle = '#c9a86a'; ctx.beginPath(); ctx.arc(862, 440, 12, 0, 7); ctx.fill();
  // moonlight shimmer crawling on the tank's water line
  ctx.strokeStyle = 'rgba(230,246,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = 268 + i * 6, off = Math.sin(state.time * 1.4 + i * 1.8) * 9;
    ctx.beginPath(); ctx.moveTo(520 + off, wy); ctx.lineTo(600 + off, wy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(660 - off, wy); ctx.lineTo(748 - off, wy); ctx.stroke();
  }
  ctx.fillStyle = '#31424d'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('RAIN — EST. LAST NIGHT', 640, 356);
  // warm bulbs strung along the railing for the festival crew
  ctx.strokeStyle = 'rgba(15,22,28,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(892, 318); ctx.quadraticCurveTo(1080, 344, 1268, 316); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const bx = 916 + i * 42, by = 330 + Math.sin((i / 8) * Math.PI) * 12;
    ctx.fillStyle = 'rgba(245,201,94,0.25)'; ctx.beginPath(); ctx.arc(bx, by, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5c95e'; ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, 7); ctx.fill();
  }
  // railing + moth
  ctx.strokeStyle = '#222e36'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(900, 350); ctx.lineTo(1260, 350); ctx.stroke();
  for (let x = 920; x <= 1250; x += 44) { ctx.beginPath(); ctx.moveTo(x, 350); ctx.lineTo(x, 452); ctx.stroke(); }
  ctx.fillStyle = '#e6e2d2';
  const mothFlap = Math.sin(state.time * 3.1) * 0.14;
  ctx.beginPath(); ctx.ellipse(1052, 356, 17, 10, -0.5 - mothFlap, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1078, 356, 17, 10, 0.5 + mothFlap, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b6250'; ctx.beginPath(); ctx.ellipse(1065, 358, 5, 11, 0, 0, 7); ctx.fill();
  // stairs down
  ctx.fillStyle = '#2c3a44'; rr(ctx, 18, 216, 88, 268, 6); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.strokeRect(28, 300, 68, 170);
  ctx.fillStyle = '#c9a86a'; ctx.font = 'bold 12px Georgia';
  ctx.fillText('DOWN ↓', 62, 262);
  // potted herbs
  for (const px of [300, 356]) {
    ctx.fillStyle = '#8a5130'; rr(ctx, px, 428, 46, 36, 4); ctx.fill();
    ctx.fillStyle = '#57a05f'; ctx.beginPath(); ctx.ellipse(px + 23, 414, 28, 17, 0, 0, 7); ctx.fill();
  }
}
