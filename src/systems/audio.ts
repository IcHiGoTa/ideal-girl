// Звуки и фоновая музыка — всё синтезируется в браузере (Web Audio), без файлов.
// Музыка: спокойный эмбиент — мягкие аккорды и редкие ноты пентатоники с эхом.
import { loadMeta, saveMeta } from '../core/state';

let ctx: AudioContext | null = null;
let master: GainNode, musicBus: GainNode, reverb: ConvolverNode;
let musicTimer: number | null = null, chordI = 0;

const on = (k: 'sound' | 'music') => loadMeta()[k] !== false;

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  // простое «эхо зала»: импульс из затухающего шума
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
  reverb.buffer = buf;
  const wet = ctx.createGain(); wet.gain.value = 0.55; reverb.connect(wet); wet.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master); musicBus.connect(reverb);
  return ctx;
}

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** Одна нота: мягкая атака и долгое затухание */
function note(midi: number, t: number, dur: number, vol: number, type: OscillatorType, dest: AudioNode) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = hz(midi);
  f.type = 'lowpass'; f.frequency.value = 1800;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.6, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}

/** Короткие звуки интерфейса */
export function sfx(kind: 'msg' | 'good' | 'bad' | 'ach') {
  if (!on('sound') || !init() || ctx.state !== 'running') return;
  const t = ctx.currentTime, d = master;
  if (kind === 'msg') { note(84, t, 0.25, 0.18, 'sine', d); note(91, t + 0.11, 0.35, 0.16, 'sine', d); }
  if (kind === 'good') { [72, 76, 79].forEach((m, i) => note(m, t + i * 0.08, 0.5, 0.12, 'triangle', d)); }
  if (kind === 'bad') { note(64, t, 0.35, 0.12, 'triangle', d); note(60, t + 0.15, 0.5, 0.12, 'triangle', d); }
  if (kind === 'ach') { [76, 79, 84, 88].forEach((m, i) => note(m, t + i * 0.09, 0.7, 0.12, 'sine', d)); }
}

// Cmaj7 → Am7 → Fmaj7 → G6: тёплая, спокойная последовательность
const CHORDS = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 64]];
const PENTA = [72, 74, 76, 79, 81, 84, 86];

function bar() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.05, ch = CHORDS[chordI++ % CHORDS.length];
  ch.forEach(m => note(m, t, 7.5, 0.05, 'sine', musicBus));
  ch.slice(1).forEach(m => note(m + 12, t + 0.02, 7, 0.012, 'triangle', musicBus));
  // 2–4 редкие ноты мелодии
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) note(PENTA[Math.floor(Math.random() * PENTA.length)], t + 0.6 + i * (1.2 + Math.random() * 0.8), 2.5, 0.035, 'sine', musicBus);
}

export function startMusic() {
  if (!on('music') || !init() || musicTimer) return;
  if (ctx.state !== 'running') return;
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
  musicBus.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 3);
  bar(); musicTimer = window.setInterval(bar, 6500);
}
export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (ctx) musicBus.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
}

/** Браузеры разрешают звук только после действия игрока — запускаемся на первом клике */
export function unlockAudio() {
  const go = () => { if (!init()) return; ctx.resume().then(() => startMusic()); };
  window.addEventListener('pointerdown', go, { once: false, passive: true });
}

export function toggleSound() { const m = loadMeta(); m.sound = !on('sound'); saveMeta(m); if (m.sound) { init(); ctx?.resume(); sfx('msg'); } refreshAudioBtns(); }
export function toggleMusic() { const m = loadMeta(); m.music = !on('music'); saveMeta(m); if (m.music) { init(); ctx?.resume().then(startMusic); } else stopMusic(); refreshAudioBtns(); }
export const audioBtns = () => `<button class="btn ghost sm" id="bSnd" title="Звуки" onclick="toggleSound()">${on('sound') ? '🔔' : '🔕'}</button><button class="btn ghost sm" id="bMus" title="Музыка" onclick="toggleMusic()">${on('music') ? '🎵' : '🔇'}</button>`;
function refreshAudioBtns() {
  const s = document.getElementById('bSnd'), m = document.getElementById('bMus');
  if (s) s.textContent = on('sound') ? '🔔' : '🔕';
  if (m) m.textContent = on('music') ? '🎵' : '🔇';
}
