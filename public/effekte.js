// Knalleffekte und kleine Helfer für beide Ansichten.

export const $ = (id) => document.getElementById(id);
export const el = (tag, klasse, text) => {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
};
export const zahl = (n) => n.toLocaleString('de-DE');

const ENTSORGT = [
  'Ab in die Tonne!', 'Floskel gefällt!', 'Worthülse geknackt!', 'Phrase zerlegt!', 'Heiße Luft raus!',
  'Ausgenadelt!', 'Weg damit!', 'Umgetannt!', 'Volltanne!',
];
let nr = 0;
// Jeder zweite Treffer ruft „Slop entsorgt!“
export const entsorgt = () => (nr++ % 2 ? ENTSORGT[Math.floor(Math.random() * ENTSORGT.length)] : 'Slop entsorgt!');

const SERIEN = {
  5: 'O Tannenbaum!', 10: 'Phrasenfrei!', 15: 'Nadelstreich!', 20: 'Terminikolaus-Modus!', 30: 'Hasta la vista, Floskel!',
};
export const serienruf = (n) => SERIEN[n];

// Zackenstern für die Knallblase
const LAENGE = [50, 43, 48, 40, 50, 45, 41, 49, 44, 50, 42, 47, 50, 40];
const zacken = Array.from({ length: 28 }, (_, i) => {
  const w = ((i + (i % 4) * 0.12) / 28) * Math.PI * 2;
  const r = i % 2 ? 35 : LAENGE[i / 2];
  return `${(50 + Math.cos(w) * r).toFixed(1)}% ${(50 + Math.sin(w) * r).toFixed(1)}%`;
}).join(',');
document.documentElement.style.setProperty('--zacken', `polygon(${zacken})`);

export function knall(text, { x, y, art = '', mehr = '' } = {}) {
  const ziel = $('rufe');
  while (ziel.querySelectorAll('.knall').length > 1) ziel.querySelector('.knall').remove();
  const k = el('div', `knall ${art}`);
  k.append(el('span', '', text));
  if (mehr) k.append(el('b', '', mehr));
  k.style.setProperty('--dreh', `${Math.random() * 16 - 8}deg`);
  ziel.append(k);
  const { width: b, height: h } = k.getBoundingClientRect();
  const { clientWidth: B, clientHeight: H } = ziel;
  const rand = (v, g, G) => Math.max(g / 2 + 4, Math.min(G - g / 2 - 4, v));
  k.style.left = `${rand(x ?? B / 2, k.offsetWidth || b, B)}px`;
  k.style.top = `${rand(y ?? H * 0.35, k.offsetHeight || h, H)}px`;
  setTimeout(() => k.remove(), /riesig|durch/.test(art) ? 1900 : 1050);
}

export function ruf(text, art, ort) {
  const ziel = $('rufe');
  const r = el('div', `ruf ${art}`, text);
  r.style.left = `${Math.min(ziel.clientWidth - 70, Math.max(70, ort?.x ?? ziel.clientWidth / 2))}px`;
  r.style.top = `${ort?.y ?? ziel.clientHeight * 0.4}px`;
  ziel.append(r);
  setTimeout(() => r.remove(), 1500);
}

// Ansage mit Countdown und Beispielschildern
const AUFTRAG = { woerter: 'durchlassen', paare: 'stehen lassen', saetze: 'stehen lassen', thesis: 'stehen lassen' };
export function ansage(z, sekunden) {
  const a = $('ansage');
  if (!a.hidden && a.dataset.n === String(sekunden)) return false;
  const neu = a.hidden || a.dataset.titel !== z.titel;
  a.dataset.n = sekunden;
  a.dataset.titel = z.titel;
  if (neu) {
    const bsp = el('div', 'beispiel');
    for (const [text, bleibt] of z.beispiel ?? []) {
      const s = el('div', bleibt ? 'gut' : 'slop');
      s.append(el('span', '', text), el('b', '', bleibt ? `Inhalt: ${AUFTRAG[z.art]}` : 'Slop: bewerfen'));
      bsp.append(s);
    }
    bsp.hidden = !z.beispiel;
    const brett = el('div', 'brett');
    brett.append(el('h2', '', z.titel), el('p', '', z.hinweis), bsp, el('b', 'zaehler', sekunden));
    a.replaceChildren(brett);
    a.hidden = false;
  } else a.querySelector('.zaehler').textContent = sekunden;
  return true;
}

// Erklärung nach einem Level: Regel und Beispiel, am Schluss die Liste aller Proben
export function merke(m) {
  const regel = el('div', 'regel');
  regel.append(el('h2', '', m.titel));
  if (m.regel) regel.append(el('p', '', m.regel));
  const probe = el('div', m.liste ? 'proben' : 'probe');
  if (m.liste) {
    for (const [name, frage] of m.liste) {
      const z = el('p');
      z.append(el('b', '', name), ` ${frage}`);
      probe.append(z);
    }
  } else {
    const vorher = el('p', 'vorher');
    m.vorher.forEach(([t, slop], i) => vorher.append(i ? ' ' : '', slop ? el('s', '', t) : t));
    probe.append(vorher, el('p', 'frage', m.frage), el('p', 'nachher', m.nachher));
  }
  return [regel, probe];
}
