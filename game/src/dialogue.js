// Dialogue: a small queue of spoken lines. NPCs and Luma speak through the
// same box; Bram's lines branch on state.flags so he remembers favours.

export function say(state, lines) {
  const list = Array.isArray(lines) ? lines : [lines];
  for (const l of list) {
    state.dialogue.push(typeof l === 'string' ? { speaker: 'Luma', text: l } : l);
  }
  if (!state.line) advance(state);
}

export function advance(state) {
  state.line = state.dialogue.shift() || null;
  return state.line;
}

export function dialogueActive(state) {
  return !!state.line;
}

export function bramGreeting(state) {
  const f = state.flags;
  if (f.bloomed) return { speaker: 'Bram', text: 'You bloomed her, Luma. Sable would have cried happy tears.' };
  if (f.bramHelped) return { speaker: 'Bram', text: 'Trowel back in my belt, thanks to you. That lantern fire serves you well, I hope.' };
  if (f.foundTrowel) return { speaker: 'Bram', text: 'Wait — is that my trowel you have found? My hands have been lost without it.' };
  if (f.bramAsked) return { speaker: 'Bram', text: 'Still no sign of my trowel. Last I had it near the seed crates, I swear.' };
  return { speaker: 'Bram', text: 'Evening, Luma. I would help with the orchid, but I have lost my trowel somewhere in this shed.' };
}
