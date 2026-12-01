// Sunpetal Acres — sfx: tiny synthesized blips from the Web Audio API.
// No audio files, no network: every sound is an oscillator the game makes.

let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = AC ? new AC() : null;
  } catch {
    ctx = null;
  }
  return ctx;
}

function blip(freq, dur, type, gain) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.06, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish; a blocked AudioContext must never break the game.
  }
}

export function playSfx(kind) {
  if (kind === 'plant') blip(520, 0.12, 'triangle', 0.07);
  else if (kind === 'water') { blip(880, 0.08, 'sine', 0.05); setTimeout(() => blip(660, 0.1, 'sine', 0.05), 70); }
  else if (kind === 'harvest') { blip(660, 0.1, 'triangle', 0.07); setTimeout(() => blip(990, 0.14, 'triangle', 0.07), 80); }
  else if (kind === 'sell') { blip(740, 0.1, 'square', 0.04); setTimeout(() => blip(1108, 0.16, 'square', 0.04), 90); }
  else if (kind === 'day') { blip(392, 0.18, 'sine', 0.06); setTimeout(() => blip(523, 0.2, 'sine', 0.06), 120); }
  else if (kind === 'weed') blip(300, 0.1, 'sawtooth', 0.04);
  else if (kind === 'click') blip(440, 0.05, 'sine', 0.04);
}
