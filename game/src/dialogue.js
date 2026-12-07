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
  if (f.bloomed) return { speaker: 'Bram', text: 'You bloomed her, Luma. Sable would have cried happy tears into her apron, same as me.' };
  if (f.watered) return { speaker: 'Bram', text: 'Planted and watered, I hear. All she wants now is the fireflies, girl. My lantern, your hands.' };
  if (f.planted) return { speaker: 'Bram', text: 'Seed is in, then. Rain next — the cistern on the roof, and mind the stairs with a full can.' };
  if (f.bramHelped) return { speaker: 'Bram', text: 'Trowel back in my belt, thanks to you. That lantern fire serves you well, I hope.' };
  if (f.pruned) return { speaker: 'Bram', text: 'I see my shears have been at that vine. Good. And if my trowel turns up under a crate, well — Bram pays his debts.' };
  if (f.foundTrowel) return { speaker: 'Bram', text: 'Wait — is that my trowel you have found? My hands have been lost without it.' };
  if (f.bramAsked) return { speaker: 'Bram', text: 'Still no sign of my trowel. Last I had it near the seed crates, I swear.' };
  return { speaker: 'Bram', text: 'Evening, Luma. I would help with the orchid, but I have lost my trowel somewhere in this shed.' };
}

// Bram's second line, once he owes Luma a favour: he tracks her progress
// through the night and hints at exactly the step she is missing — a
// gardener who remembers is a gardener who guides.
export function bramHint(state) {
  const f = state.flags;
  if (f.bloomed || !f.bramHelped) return null;
  if (!f.pruned) return { speaker: 'Bram', text: 'Mind that strangler vine on her pot before you plant. My shears hang on the tool wall there — help yourself.' };
  if (!f.planted) return { speaker: 'Bram', text: 'Moonseed goes in point-up, like Sable taught you. The packet is in my seed crates.' };
  if (!f.watered) return { speaker: 'Bram', text: 'Rain by can, the journal says. The cistern is brim-full of last night\'s rain.' };
  return { speaker: 'Bram', text: 'Only the fireflies left, Luma. Raise my lantern to her and stand back.' };
}
