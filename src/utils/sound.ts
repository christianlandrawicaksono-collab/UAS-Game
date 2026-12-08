import confetti from 'canvas-confetti';

const MUTE_KEY = 'uas_serious_games_muted_v1';

let audioCtx: AudioContext | null = null;
let listeners: Array<() => void> = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  try {
    localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => fn());
  if (!next) {
    playClick();
  }
  return next;
}

export function subscribeSoundMute(cb: () => void): () => void {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((fn) => fn !== cb);
  };
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delaySec = 0
) {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playClick() {
  playTone(520, 0.055, 'triangle', 0.06);
}

export function playPop() {
  playTone(640, 0.07, 'sine', 0.07);
  playTone(860, 0.06, 'sine', 0.05, 0.035);
}

export function playStep() {
  playTone(410, 0.05, 'triangle', 0.05);
}

export function playCorrect() {
  playTone(523.25, 0.09, 'triangle', 0.08, 0);
  playTone(659.25, 0.11, 'triangle', 0.08, 0.07);
  playTone(783.99, 0.16, 'triangle', 0.08, 0.14);
}

export function playWrong() {
  playTone(220, 0.14, 'sawtooth', 0.06, 0);
  playTone(175, 0.18, 'sawtooth', 0.06, 0.1);
}

export function playWin() {
  playTone(523.25, 0.1, 'triangle', 0.09, 0);
  playTone(659.25, 0.1, 'triangle', 0.09, 0.09);
  playTone(783.99, 0.12, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.28, 'triangle', 0.1, 0.27);
}

export function celebrateWin() {
  playWin();
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  confetti({
    particleCount: 70,
    spread: 68,
    origin: { y: 0.65 },
    colors: ['#2563eb', '#16a34a', '#eab308', '#e11d48', '#7c3aed']
  });
}
