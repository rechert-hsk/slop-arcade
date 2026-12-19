// Klänge und Musik aus Oszillatoren, ohne Audiodateien.

let ctx = null;
let an = false;
let musik = null;

export function tonAn(wert) {
  an = wert;
  if (an) {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
  } else musikAus();
  return an;
}

function piep(f1, f2, dauer, { form = 'square', laut = 0.12, ab = 0 } = {}) {
  if (!an || !ctx) return;
  const t = ctx.currentTime + ab;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = form;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dauer);
  g.gain.setValueAtTime(laut, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dauer);
}

function rauschen(dauer, laut = 0.2) {
  if (!an || !ctx) return;
  const n = Math.floor(ctx.sampleRate * dauer);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const q = ctx.createBufferSource();
  const g = ctx.createGain();
  q.buffer = b;
  g.gain.value = laut;
  q.connect(g).connect(ctx.destination);
  q.start();
}

export const ton = {
  wurf: () => piep(260, 1100, 0.22, { form: 'sine', laut: 0.16 }),
  happs: () => { piep(140, 70, 0.1, { laut: 0.2 }); piep(90, 160, 0.12, { form: 'triangle', laut: 0.3, ab: 0.1 }); },
  aetsch: () => [392, 330, 392, 330].forEach((f, i) => piep(f, f, 0.13, { form: 'sawtooth', laut: 0.08, ab: i * 0.14 })),
  boom: () => { rauschen(0.35); piep(180, 40, 0.3, { form: 'triangle', laut: 0.3 }); },
  gut: () => [659, 784, 1047].forEach((f, i) => piep(f, f, 0.12, { ab: i * 0.07 })),
  schlecht: () => piep(220, 70, 0.4, { form: 'sawtooth', laut: 0.14 }),
  tick: () => piep(880, 880, 0.08),
  start: () => piep(880, 1760, 0.35),
  fanfare: () => [523, 523, 523, 698, 880, 1047].forEach((f, i) => piep(f, f, 0.22, { ab: i * 0.13, laut: 0.14 })),
};

// Jingle Bells (J. L. Pierpont, 1857) als Chiptune: [Halbton über c', Achtel]
const MELODIE = [
  [4, 2], [4, 2], [4, 4], [4, 2], [4, 2], [4, 4], [4, 2], [7, 2], [0, 3], [2, 1], [4, 8],
  [5, 2], [5, 2], [5, 3], [5, 1], [5, 2], [4, 2], [4, 2], [4, 1], [4, 1], [4, 2], [2, 2], [2, 2], [4, 2], [2, 4], [7, 4],
  [4, 2], [4, 2], [4, 4], [4, 2], [4, 2], [4, 4], [4, 2], [7, 2], [0, 3], [2, 1], [4, 8],
  [5, 2], [5, 2], [5, 3], [5, 1], [5, 2], [4, 2], [4, 2], [4, 1], [4, 1], [7, 2], [7, 2], [5, 2], [2, 2], [0, 8],
];
const BASS = [0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 0, 0, 2, 2, 7, 7];
const hz = (h) => 523.25 * 2 ** (h / 12);

export function musikAn(achtel = 0.15) {
  if (!an || musik) return;
  const runde = () => {
    let t = 0.05;
    for (const [h, l] of MELODIE) {
      piep(hz(h), hz(h), l * achtel * 0.9, { laut: 0.035, ab: t });
      t += l * achtel;
    }
    const takte = t / (achtel * 8);
    for (let i = 0; i < takte * 2; i++) {
      const b = hz(BASS[i % BASS.length]) / 4;
      piep(b, b, achtel * 2.5, { form: 'triangle', laut: 0.12, ab: 0.05 + i * achtel * 4 });
      piep(6000, 5000, 0.04, { laut: 0.015, ab: 0.05 + (i * 4 + 2) * achtel });
    }
    musik = setTimeout(runde, t * 1000);
  };
  runde();
}

export function musikAus() {
  clearTimeout(musik);
  musik = null;
}
