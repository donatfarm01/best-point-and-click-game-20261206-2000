// Sound: tiny synthesized blips from the Web Audio API. No audio files are
// shipped; every sound is built from oscillators at play time.
let audioCtx = null;
let muted = false;

export function ensureAudio() {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") void audioCtx.resume();
  } catch {
    audioCtx = null;
  }
}

function tone(freq, dur, type = "sine", gain = 0.06, when = 0) {
  if (muted || !audioCtx) return;
  try {
    const start = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  } catch {
    // Sound is garnish: a failure here never breaks the game.
  }
}

export function clickSound() {
  tone(620, 0.07, "triangle", 0.05);
}

export function pickupSound() {
  tone(520, 0.09, "sine", 0.06);
  tone(780, 0.12, "sine", 0.06, 0.08);
}

export function successSound() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.22, "sine", 0.06, i * 0.11));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
