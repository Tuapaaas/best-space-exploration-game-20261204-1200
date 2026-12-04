// Starlight Cartographer — synthesized sound effects.
// One clear job: every blip the game makes, built with WebAudio only.
// No audio files, no network, no samples — just oscillators.

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch (err) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function blip(freqStart, freqEnd, duration, type, volume) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), ctx.currentTime + duration);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playScanSound() {
  blip(1200, 240, 0.5, "sine", 0.12);
}

export function playDiscoverySound() {
  blip(523, 523, 0.12, "triangle", 0.14);
  setTimeout(() => blip(659, 659, 0.12, "triangle", 0.14), 110);
  setTimeout(() => blip(784, 784, 0.22, "triangle", 0.14), 220);
}

export function playLandSound() {
  blip(220, 90, 0.35, "sawtooth", 0.08);
}

export function playFailSound() {
  blip(330, 110, 0.7, "sawtooth", 0.1);
}

export function playThrustSound() {
  blip(90, 70, 0.08, "sawtooth", 0.03);
}
