// All sound is synthesised with WebAudio — no audio files. A tiny synth
// plays footsteps, pickups, water, chimes and the bloom arpeggio.

export function createAudio() {
  let ctx = null;
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slide = 0) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  return {
    unlock() { ac(); },
    step() { tone(140 + Math.random() * 40, 0.05, 'triangle', 0.02); },
    pickup() { tone(660, 0.09, 'sine', 0.07); tone(990, 0.12, 'sine', 0.06, 0.07); },
    error() { tone(180, 0.14, 'square', 0.04, 0, -60); },
    talk() { tone(420, 0.06, 'sine', 0.04); tone(520, 0.06, 'sine', 0.035, 0.06); },
    water() { for (let i = 0; i < 7; i++) tone(300 + Math.random() * 500, 0.08, 'sine', 0.03, i * 0.07, -120); },
    plant() { tone(240, 0.1, 'triangle', 0.06, 0, -80); tone(360, 0.12, 'triangle', 0.05, 0.09); },
    page() { tone(900, 0.05, 'sine', 0.03, 0, -300); tone(700, 0.05, 'sine', 0.025, 0.05, -200); },
    bloom() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, i * 0.13)); },
    door() { tone(320, 0.12, 'triangle', 0.05, 0, -140); },
  };
}
