// Original looping background tune, synthesized with Web Audio (no audio files)
import { soundFX } from './soundEffects';

const STEP = 60 / 112 / 2; // eighth notes at 112 bpm
const MELODY = [
  72, 76, 79, 76, 81, 79, 76, 0,  76, 0, 72, 76, 74, 72, 69, 0,
  69, 72, 77, 72, 76, 74, 72, 0,  74, 0, 79, 74, 71, 74, 79, 0,
  79, 76, 72, 76, 79, 0, 84, 0,   81, 0, 76, 81, 79, 76, 72, 0,
  77, 81, 77, 72, 74, 0, 76, 77,  79, 0, 74, 0, 72, 0, 0, 0,
];
const C = [48, 55, [60, 64, 67]];
const Am = [45, 52, [57, 60, 64]];
const F = [41, 48, [57, 60, 65]];
const G = [43, 50, [59, 62, 67]];
const BARS = [C, Am, F, G, C, Am, F, G];

let enabled = false;
let timer = null;
let output = null;
let step = 0;
let nextTime = 0;

function note(ctx, midi, time, length, volume, type) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(volume, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
  osc.connect(gain);
  gain.connect(output);
  osc.start(time);
  osc.stop(time + length + 0.02);
}

function schedule() {
  const ctx = soundFX.ctx;
  if (document.hidden || ctx.state !== 'running') return;
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  while (nextTime < ctx.currentTime + 0.35) {
    const beat = step % 8;
    const [root, fifth, chord] = BARS[Math.floor(step / 8)];
    if (MELODY[step]) note(ctx, MELODY[step], nextTime, STEP * 1.4, 0.04, 'triangle');
    if (beat === 0 || beat === 4) note(ctx, beat ? fifth : root, nextTime, STEP * 1.8, 0.06, 'sine');
    if (beat === 2 || beat === 6) chord.forEach((m) => note(ctx, m, nextTime, STEP * 0.8, 0.012, 'triangle'));
    step = (step + 1) % MELODY.length;
    nextTime += STEP;
  }
}

function start() {
  const ctx = soundFX.getContext();
  if (!enabled || timer || !ctx) return;
  output = ctx.createGain();
  output.connect(ctx.destination);
  nextTime = ctx.currentTime + 0.1;
  timer = setInterval(schedule, 100);
}

function stop() {
  clearInterval(timer);
  timer = null;
  output?.disconnect();
}

// Browsers only allow audio after the first tap / key press
if (typeof window !== 'undefined') {
  ['pointerup', 'touchend', 'keydown'].forEach((type) =>
    window.addEventListener(type, () => enabled && (timer ? soundFX.getContext() : start()), true)
  );
}

export function setMusicEnabled(value) {
  enabled = value;
  if (!value) stop();
  else if (soundFX.ctx) start();
}
