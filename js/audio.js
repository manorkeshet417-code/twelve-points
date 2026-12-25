// ===== סאונד: אפקטים ומוזיקה שנוצרת בזמן אמת לכל שיר (בלי קבצים) =====
const SND = { ctx: null, on: localStorage.getItem('songcontest.sound') !== '0', master: null, song: null };

function actx() {
  if (!SND.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    SND.ctx = new AC();
    SND.master = SND.ctx.createGain(); SND.master.gain.value = .7; SND.master.connect(SND.ctx.destination);
  }
  if (SND.ctx.state === 'suspended') SND.ctx.resume();
  return SND.ctx;
}
function setSound(on) { SND.on = on; localStorage.setItem('songcontest.sound', on ? '1' : '0'); if (!on) stopSong(); }

function tone(freq, dur, type = 'sine', vol = .12, when = 0, slideTo = null, dest = null) {
  const c = actx(); if (!c) return;
  const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest || SND.master); o.start(t); o.stop(t + dur + .05);
}
let noiseBuf = null;
function noise(dur, vol = .1, when = 0, freq = 3000, type = 'highpass', dest = null) {
  const c = actx(); if (!c) return;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || SND.master); s.start(t); s.stop(t + dur + .05);
}
const midi = n => 440 * Math.pow(2, (n - 69) / 12);

// ---------- אפקטים ----------
const sfx = {
  play(name, ...a) { if (SND.on && sfx[name] && typeof sfx[name] === 'function' && name !== 'play') try { sfx[name](...a); } catch (e) { } },
  click() { tone(720, .05, 'triangle', .05); },
  tick() { tone(1400, .03, 'square', .03); },
  whoosh() { noise(.35, .08, 0, 1200, 'bandpass'); },
  coin() { tone(988, .08, 'square', .06); tone(1319, .18, 'square', .06, .08); },
  pop() { tone(500, .08, 'sine', .1, 0, 900); },
  good() { [72, 76, 79].forEach((n, i) => tone(midi(n), .18, 'triangle', .08, i * .07)); },
  bad() { tone(330, .25, 'sawtooth', .05, 0, 180); },
  twelve() { [67, 72, 76, 79, 84].forEach((n, i) => tone(midi(n), .35, 'square', .05, i * .06)); noise(.5, .05, .25, 6000); },
  fanfare() { [[60, 0], [64, .15], [67, .3], [72, .45], [67, .75], [72, .9]].forEach(([n, w]) => { tone(midi(n), .5, 'sawtooth', .05, w); tone(midi(n + 12), .5, 'triangle', .04, w); }); noise(1.6, .06, .9, 5000); },
  drumroll(sec = 1.6) { for (let t = 0; t < sec; t += .045) noise(.05, .05 + t * .03, t, 1800, 'bandpass'); tone(110, .4, 'sine', .15, sec); noise(.6, .12, sec, 3000); },
  cheer() { noise(1.4, .07, 0, 900, 'bandpass'); noise(1.2, .04, .1, 2500, 'bandpass'); },
  whistle() { tone(1800, .25, 'sine', .05, 0, 2600); },
};

// ---------- מוזיקה לשיר ----------
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const GENRE_SOUND = {
  pop: { bpm: 118, kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', lead: 'square', pad: 'sawtooth' },
  ballad: { bpm: 72, kick: 'x.........x.....', snare: '....x.......x...', hat: '..x...x...x...x.', lead: 'triangle', pad: 'sine', soft: true },
  rock: { bpm: 140, kick: 'x...x.x.x...x...', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', lead: 'sawtooth', pad: 'square' },
  edm: { bpm: 126, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', lead: 'sawtooth', pad: 'sawtooth', arp: true },
  ethno: { bpm: 112, kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.xxx.xxx.xxx.xx', lead: 'triangle', pad: 'sawtooth', minor: true },
  rap: { bpm: 92, kick: 'x......x..x.....', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', lead: 'square', pad: 'sine', minor: true },
  metal: { bpm: 168, kick: 'xxxxxxxxxxxxxxxx', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', lead: 'sawtooth', pad: 'square', minor: true },
  schlager: { bpm: 130, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', lead: 'square', pad: 'triangle' },
  rnb: { bpm: 94, kick: 'x......x.x......', snare: '....x.......x...', hat: 'x.xxx.x.x.xxx.x.', lead: 'triangle', pad: 'sine' },
  indie: { bpm: 110, kick: 'x.....x.x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', lead: 'triangle', pad: 'triangle' },
  opera: { bpm: 80, kick: 'x...............', snare: '........x.......', hat: '................', lead: 'sine', pad: 'sawtooth', soft: true, minor: true },
  disco: { bpm: 120, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', lead: 'square', pad: 'sawtooth', arp: true },
};
const PROGS = [[0, 7, 9, 5], [0, 5, 7, 5], [9, 5, 0, 7], [0, 9, 5, 7], [0, 4, 5, 7], [9, 7, 5, 7]];

// "תווי" השיר: כל מה שצריך כדי לנגן אותו – וגם כדי לשחק אותו על הבמה. מנגינה שהשחקן הלחין (e.hook) מחליפה את המנגינה האקראית
function songSpec(e) {
  const key = e.c + '|' + e.song;
  const G = GENRE_SOUND[e.genre] || GENRE_SOUND.pop, r = seeded(hashStr(key));
  const root = 48 + Math.floor(r() * 10), minor = G.minor || r() < .3;
  const scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const prog = PROGS[Math.floor(r() * PROGS.length)].map(x => minor && x === 9 ? 8 : minor && x === 4 ? 3 : x);
  let melody = Array.from({ length: 32 }, () => r() < .7 ? scale[Math.floor(r() * 7)] + (r() < .3 ? 12 : 0) : null);
  if (e.hook) melody = Array.from({ length: 32 }, (_, i) => { const d = i % 2 ? null : e.hook[i / 2]; return d == null ? null : scale[d % 7] + (d >= 7 ? 12 : 0); });
  return { G, root, minor, scale, prog, melody, step: 60 / G.bpm / 4 };
}
function playSong(e, o = {}) {
  if (!SND.on || !e) return;
  const key = e.c + '|' + e.song + (e.hook ? '|' + e.hook.join() : '');
  if (!o.force && SND.song && SND.song.key === key) return;
  stopSong();
  const c = actx(); if (!c) return;
  const { G, root, minor, prog, melody, step } = songSpec(e), lead = e.hook ? .075 : .045;
  const bus = c.createGain(); bus.gain.value = 0; bus.connect(SND.master);
  bus.gain.linearRampToValueAtTime(G.soft ? .5 : .42, c.currentTime + 1.2);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(bus);
  let i = o.from || 0, next = c.currentTime + .1;
  const st = { key, bus, lp, timer: null, t0: next };
  st.timer = setInterval(() => {
    while (next < c.currentTime + .15) {
      const s = i % 16, bar = Math.floor(i / 16) % 4, w = next - c.currentTime, chord = root + prog[bar];
      if (G.kick[s] === 'x') tone(110, .18, 'sine', .35, w, 40, bus);
      if (G.snare[s] === 'x') noise(.14, .18, w, 1500, 'highpass', bus);
      if (G.hat[s] === 'x') noise(.04, .05, w, 7000, 'highpass', bus);
      if (s % 4 === 0) tone(midi(chord - 12), step * 3.5, 'triangle', .14, w, null, bus);
      if (s === 0) [0, minor ? 3 : 4, 7].forEach(iv => tone(midi(chord + iv + 12), step * 15, G.pad, .025, w, null, lp));
      if (G.arp && s % 2 === 0) tone(midi(chord + [0, 4, 7, 12][(s / 2) % 4] + 12), step * 1.5, 'square', .025, w, null, lp);
      const m = melody[(i % 32)];
      if (m != null && s % 2 === 0) tone(midi(root + 12 + m), step * 1.8, G.lead, lead, w, null, lp);
      i++; next += step;
    }
  }, 30);
  SND.song = st;
}
function stopSong() {
  const st = SND.song; if (!st) return;
  clearInterval(st.timer);
  try { const c = SND.ctx; st.bus.gain.cancelScheduledValues(c.currentTime); st.bus.gain.setValueAtTime(st.bus.gain.value, c.currentTime); st.bus.gain.linearRampToValueAtTime(0, c.currentTime + .4); setTimeout(() => st.bus.disconnect(), 600); } catch (e) { }
  SND.song = null;
}
// צליל קטן לכל לחיצה על כפתור
document.addEventListener('click', ev => { if (ev.target.closest('button, a.btn')) sfx.play('click'); }, true);
