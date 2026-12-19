// Gezeichnete Figuren für die 2D-Leinwand.
// Ursprung: bei stehenden Figuren der Boden zwischen den Füßen, beim Baum die Mitte.
// Nur Figuren haben eine Kontur: außen 6, innen 3,5. Die Kulisse ist flächig und blass.

export const TINTE = '#1b2340';
export const F = {
  rot: '#e5252f', gruen: '#1f9d5b', blau: '#2f7de1', gelb: '#ffc51f', orange: '#ff8126', rosa: '#ff86ad',
  weiss: '#ffffff', schnee: '#dcedf5', stahl: '#b4c2cf', jacke: '#434c6e', haut: '#e9eef3', holz: '#b87a45',
};
export const FARBEN = [F.rot, F.gelb, F.gruen, F.blau, F.rosa, F.orange];
export const SCHRIFT = '"Lilita One", "Arial Rounded MT Bold", system-ui, sans-serif';
export const LESESCHRIFT = '"Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif';
const font = (px, lesen) => (lesen ? `700 ${px}px ${LESESCHRIFT}` : `${px}px ${SCHRIFT}`);
export const STIL = {
  normal: ['#ffffff', TINTE, '#cddfe9'],
  slop: ['#e5252f', '#ffffff', '#a81420'],
  gut: ['#8be08a', '#0d3a1c', '#55b25f'],
};
const DUNKEL = {
  [F.rot]: '#b4141f', [F.gruen]: '#14744a', [F.blau]: '#1d5bb4', [F.gelb]: '#e39a0b', [F.orange]: '#d85f10', [F.rosa]: '#e05c88',
  [F.weiss]: '#c9dde8', [F.stahl]: '#8c9dad', [F.jacke]: '#2f3653', [F.haut]: '#c4d0da', [F.holz]: '#8f5a2e', '#dfe7ee': '#a9b8c6', '#9fb0be': '#74869a', '#39415f': '#2a3049',
};
const dunkel = (f) => DUNKEL[f] ?? f;

const P = (d) => new Path2D(d);
const kasten = (x, y, b, h, r) => {
  const p = new Path2D();
  p.roundRect(x, y, b, h, r);
  return p;
};
const rund = (x, y, r, ry = r) => {
  const p = new Path2D();
  p.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
  return p;
};

// Fläche mit Schattenkante rechts unten und Kontur
function teil(c, p, farbe, { lw = 6, kante = 8 } = {}) {
  if (kante) {
    c.fillStyle = dunkel(farbe);
    c.fill(p);
    c.save();
    c.clip(p);
    c.translate(-kante, -kante * 0.6);
    c.fillStyle = farbe;
    c.fill(p);
    c.restore();
  } else {
    c.fillStyle = farbe;
    c.fill(p);
  }
  if (lw) {
    c.lineWidth = lw;
    c.strokeStyle = TINTE;
    c.stroke(p);
  }
}
const linie = (c, p, lw = 4, farbe = TINTE) => {
  c.lineWidth = lw;
  c.strokeStyle = farbe;
  c.stroke(p);
};
const schlauch = (c, p, farbe, breite) => {
  linie(c, p, breite + 11);
  linie(c, p, breite, farbe);
};

export function standschatten(c, breite, farbe = '#b9d6e4') {
  c.fillStyle = farbe;
  c.beginPath();
  c.ellipse(6, 1, breite, breite * 0.17, 0, 0, 7);
  c.fill();
}

// ---------- Roboter ----------

const BART = {
  voll: P('M-46-10Q-58 8-44 20Q-46 38-25 40Q-14 56 2 47Q21 56 28 40Q46 37 43 19Q57 8 46-10Q30 6 14-3Q0 5-14-3Q-30 6-46-10Z'),
  spitz: P('M-33-8Q-40 14-26 30Q-22 52-4 66Q2 74 8 64Q24 50 27 30Q40 14 33-8Q21 5 10-3Q0 4-10-3Q-21 5-33-8Z'),
  schnauz: P('M0-3Q-13-13-29-6Q-43 1-54-9Q-53 17-29 17Q-10 17 0 6Q10 17 29 17Q53 17 54-9Q43 1 29-6Q13-13 0-3Z'),
};
const rumpf = (o, u, h) => P(`M${-o / 2 + 10} ${-h}H${o / 2 - 10}Q${o / 2} ${-h} ${o / 2 + 2} ${-h + 12}Q${u / 2 + 5} ${-h * 0.45} ${u / 2} 0H${-u / 2}Q${-u / 2 - 5} ${-h * 0.45} ${-o / 2 - 2} ${-h + 12}Q${-o / 2} ${-h} ${-o / 2 + 10} ${-h}Z`);
const zipfel = (w, h) => P(`M${-w} 0C${-w * 0.96} ${-h},${-w * 0.2} ${-h * 1.35},${w * 0.62} ${-h * 0.98}C${w * 1.2} ${-h * 0.72},${w * 1.5} ${-h * 0.1},${w * 1.44} ${h * 0.5}C${w * 1.2} ${h * 0.34},${w * 1.12} ${-h * 0.02},${w * 0.9} ${-h * 0.12}L${w} 0Z`);

// bein: Länge, o/u/h: Rumpf oben, unten, Höhe, kb/kh/kr: Kopf, augen: Radien links und rechts
const TYPEN = [
  { bein: 34, o: 86, u: 134, h: 88, kb: 92, kh: 84, kr: 20, bart: 'voll', augen: [17, 17], guertel: true },
  { bein: 62, o: 54, u: 78, h: 92, kb: 68, kh: 90, kr: 15, bart: 'spitz', augen: [12, 16] },
  { bein: 30, o: 146, u: 118, h: 94, kb: 80, kh: 72, kr: 9, bart: 'schnauz', augen: [15, 15], guertel: true },
  { bein: 22, o: 74, u: 92, h: 46, kb: 112, kh: 86, kr: 30, bart: 'voll', augen: [24, 17] },
].map((t) => ({
  ...t,
  hoch: t.bein + t.h + t.kh - 8,
  pRumpf: rumpf(t.o, t.u, t.h),
  pSaum: kasten(-t.u / 2 - 7, -11, t.u + 14, 20, 10),
  pKopf: kasten(-t.kb / 2, -t.kh, t.kb, t.kh, t.kr),
  pHut: zipfel(t.kb / 2 + 2, 46),
  pKrempe: kasten(-t.kb / 2 - 10, -11, t.kb + 20, 22, 11),
  pKnopf: rund((t.kb / 2 + 2) * 1.42, 28, 12),
}));
export const KOERPERBAUTEN = TYPEN.length;
// Abstand vom Boden bis zur Unterkante des hochgehaltenen Schilds
export const schildhoehe = (typ) => TYPEN[typ].hoch + 50;

const STIEFEL = P('M-11-24H9V-13Q27-13 27 0H-11Z');
const LIDER = { normal: 0.42, froh: 0, angst: 0, sauer: 0.45, aetsch: 0.2, ko: 0 };

function auge(c, x, y, r, miene, blick, blech, seite, iris) {
  if (miene === 'ko') {
    const k = r * 0.62;
    linie(c, P(`M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}`), 6);
    return;
  }
  if (miene === 'froh') {
    linie(c, P(`M${x - r * 0.8} ${y + 3}Q${x} ${y - r * 1.2} ${x + r * 0.8} ${y + 3}`), 6);
    return;
  }
  const p = rund(x, y, r);
  c.fillStyle = '#ffffff';
  c.fill(p);
  c.save();
  c.clip(p);
  const pr = r * (miene === 'angst' ? 0.26 : 0.46);
  c.fillStyle = iris;
  c.beginPath();
  c.arc(x + blick[0] * r * 0.42, y + r * 0.16 + blick[1] * r * 0.3, pr, 0, 7);
  c.fill();
  const lid = LIDER[miene];
  if (lid) {
    c.translate(x, y - r + 2 * r * lid);
    c.rotate(miene === 'sauer' ? seite * -0.42 : miene === 'aetsch' ? seite * 0.2 : 0);
    c.fillStyle = dunkel(blech);
    c.fillRect(-r * 2, -r * 3, r * 4, r * 3);
    c.fillStyle = TINTE;
    c.fillRect(-r * 2, -2, r * 4, 4);
  }
  c.restore();
  linie(c, p, 4.5);
}

// a: { typ, mantel, blech, takt, boss, helm }
// pose: { t, gang, miene, arme, blick, schild: halbe Schildbreite }
export function roboter(c, a, pose = {}) {
  const { typ = 0, mantel = F.rot, blech = F.stahl, takt = 0, boss = false, helm = false } = a;
  const { t = 0, gang = 1, miene = 'normal', arme = 'haengen', blick = [0, 0], schild: sb = 100 } = pose;
  const T = TYPEN[typ];
  const w = Math.sin(t * 9 + takt) * gang;
  c.lineJoin = c.lineCap = 'round';

  // Beine: Metallrohr und Stiefel
  const bx = T.u * 0.24;
  for (const s of [-1, 1]) {
    const hub = Math.max(0, s * w) * 15;
    schlauch(c, P(`M${s * bx} ${-T.bein - 4}V${-20 - hub}`), '#8c9dad', 9);
    c.save();
    c.translate(s * bx, -hub);
    c.scale(s, 1);
    teil(c, STIEFEL, '#39415f', { lw: 5, kante: 0 });
    c.restore();
  }
  c.save();
  c.translate(0, -Math.abs(w) * 5);
  c.rotate(w * 0.035);

  const sy = -T.bein - T.h + 18; // Schulter
  const hy = -schildhoehe(typ) + 4; // Hand am Schild
  const sx = T.o / 2 - 6;
  const sw = Math.sin(t * 6.5 + takt);
  const weit = Math.max(T.kb / 2 + 18, Math.min(sb - 16, sx + 56));
  const haende = {
    schild: [[-weit, hy], [weit, hy]],
    hoch: [[-sx - 42, sy - 88 + sw * 6], [sx + 42, sy - 88 - sw * 6]],
    tanz: [[-sx - 46, sy - 18 + sw * 46], [sx + 46, sy - 18 - sw * 46]],
    haengen: [[-sx - 24, sy + 62 + w * 8], [sx + 24, sy + 62 - w * 8]],
    huefte: [[-sx - 8, sy + 58], [sx + 8, sy + 58]],
    kelle: [[-sx - 10, sy + 56], [sx + 48, sy - 42 + sw * 8]],
  }[arme];
  const arm = ([x, y], s) => {
    const ell = arme === 'huefte' || (arme === 'kelle' && s < 0) ? 46 : 22;
    const mx = s * (Math.max(Math.abs(x), sx) + ell);
    const my = arme === 'schild' || arme === 'hoch' ? sy + 14 : (sy + y) / 2 + 12;
    const weg = P(`M${s * sx} ${sy}Q${mx} ${my} ${x} ${y}`);
    schlauch(c, weg, '#9fb0be', 13);
    c.save();
    c.lineCap = 'butt';
    c.setLineDash([3.5, 7]);
    linie(c, weg, 13, '#70829a');
    c.restore();
    teil(c, rund(s * sx, sy + 2, 18), mantel, { lw: 5, kante: 5 });
    // Manschette und Greifhand
    const dx = x - mx;
    const dy = y - my;
    const l = Math.hypot(dx, dy) || 1;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    teil(c, kasten(-15, 4, 30, 14, 7), F.weiss, { lw: 4.5, kante: 0 });
    teil(c, rund(0, -4, 11), blech, { lw: 4.5, kante: 4 });
    c.restore();
    return l;
  };
  const vorn = arme === 'huefte' || arme === 'haengen';
  if (!vorn) haende.forEach((h, i) => arm(h, i ? 1 : -1));

  // Rumpf im Nikolausmantel
  c.save();
  c.translate(0, -T.bein);
  teil(c, T.pRumpf, mantel, { kante: 10 });
  linie(c, P(`M0 ${-T.h + 24}V-12`), 3.5);
  if (T.guertel) {
    c.save();
    c.clip(T.pRumpf);
    c.fillStyle = TINTE;
    c.fillRect(-120, -T.h * 0.46, 240, 17);
    c.restore();
    teil(c, kasten(-14, -T.h * 0.46 - 4, 28, 25, 4), F.gelb, { lw: 4, kante: 0 });
  } else {
    for (const y of [-T.h * 0.5, -T.h * 0.5 + 20]) teil(c, rund(0, y, 5), F.gelb, { lw: 3.5, kante: 0 });
  }
  teil(c, T.pSaum, F.weiss, { lw: 5, kante: 4 });
  c.restore();
  if (vorn) haende.forEach((h, i) => arm(h, i ? 1 : -1));

  // Kopf
  c.save();
  c.translate(0, -T.bein - T.h + 8);
  c.rotate(w * 0.05 + (miene === 'aetsch' ? Math.sin(t * 14) * 0.1 : 0));
  for (const s of [-1, 1]) teil(c, kasten(s * (T.kb / 2 + 3) - 8, -T.kh * 0.56, 16, 24, 5), '#8c9dad', { lw: 4.5, kante: 0 });
  teil(c, T.pKopf, blech, { kante: 9 });
  c.fillStyle = TINTE;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(s * (T.kb / 2 - 10), -14, 2.6, 0, 7);
    c.fill();
  }
  const ny = -T.kh * 0.36; // Nase
  const [r1, r2] = T.augen;
  const ay = ny - Math.max(r1, r2) * 0.72 - 5;
  const iris = boss ? F.rot : TINTE;
  auge(c, -r1 * 0.94, ay, r1, miene, blick, blech, -1, iris);
  auge(c, r2 * 0.94, ay, r2, miene, blick, blech, 1, iris);

  c.save();
  c.translate(0, ny + 6);
  if (T.bart === 'schnauz') {
    if (miene === 'angst' || miene === 'ko') teil(c, rund(0, 21, 10, 8), '#7c1128', { lw: 4, kante: 0 });
    else linie(c, P(miene === 'sauer' ? 'M-14 26Q0 16 14 26' : 'M-14 20Q0 30 14 20'), 4);
  }
  teil(c, BART[T.bart], boss ? '#39415f' : F.weiss, { lw: 5, kante: 6 });
  if (T.bart !== 'schnauz') {
    if (miene === 'angst' || miene === 'ko') teil(c, rund(0, 17, 8, 10), '#7c1128', { lw: 4, kante: 0 });
    else if (miene !== 'aetsch') linie(c, P(miene === 'sauer' ? 'M-11 20Q0 10 11 20' : 'M-12 13Q0 24 12 13'), 4, boss ? '#ffffff' : TINTE);
  }
  if (miene === 'aetsch') {
    const z = 22 + Math.sin(t * 20) * 4;
    const y0 = T.bart === 'schnauz' ? 14 : 10;
    teil(c, kasten(-8, y0, 16, z, [2, 2, 8, 8]), F.rosa, { lw: 4, kante: 0 });
    linie(c, P(`M-15 ${y0}H15`), 4);
  }
  c.restore();
  teil(c, rund(0, ny, 9), F.rot, { lw: 4.5, kante: 3 });

  if (miene === 'angst') {
    for (const [s, d] of [[-1, 0], [1, 0.5]]) {
      const f = (t * 1.5 + d) % 1;
      const x = s * (T.kb / 2 + 22);
      teil(c, P(`M${x} ${-T.kh + f * 46}q8 12 0 17q-8-5 0-17Z`), '#6ecbf2', { lw: 3, kante: 0 });
    }
  }

  // Mütze oder Bauhelm
  c.translate(0, -T.kh + 4);
  if (helm) {
    const b = T.kb / 2 + 4;
    teil(c, P(`M${-b} 0C${-b} -50 ${b} -50 ${b} 0Z`), F.gelb, { kante: 9 });
    teil(c, kasten(-9, -45, 18, 40, 7), F.gelb, { lw: 4, kante: 5 });
    teil(c, kasten(-b - 12, -8, 2 * b + 24, 16, 8), F.gelb, { lw: 5, kante: 4 });
    teil(c, rund(0, -50, 12), F.weiss, { lw: 5, kante: 4 });
  } else {
    c.save();
    c.rotate(w * 0.05);
    teil(c, T.pHut, mantel, { kante: 9 });
    c.save();
    c.translate(0, Math.sin(t * 5 + takt) * 2);
    teil(c, T.pKnopf, F.weiss, { lw: 5, kante: 4 });
    c.restore();
    teil(c, T.pKrempe, F.weiss, { lw: 5, kante: 4 });
    c.restore();
  }
  c.restore();

  if (arme === 'kelle') {
    c.save();
    c.translate(haende[1][0] + 2, haende[1][1] - 8);
    c.rotate(0.5 + sw * 0.2);
    schlauch(c, P('M0 4V-18'), F.holz, 5);
    teil(c, P('M-17-22H17L4-58Q0-64-4-58Z'), '#dfe7ee', { lw: 4.5, kante: 6 });
    c.restore();
  }
  c.restore();
}

// ---------- Tannenbaum, 110 breit und 190 hoch ----------

const ZWEIGE = [[62, 55, 64], [24, 44, 58], [-12, 32, 50]].map(([y, b, h]) => P(
  `M0 ${y - h}Q${b * 0.3} ${y - h * 0.45} ${b} ${y - 4}Q${b * 0.8} ${y + 10} ${b * 0.56} ${y + 3}Q${b * 0.4} ${y + 14} ${b * 0.14} ${y + 6}Q0 ${y + 13} ${-b * 0.14} ${y + 6}Q${-b * 0.4} ${y + 14} ${-b * 0.56} ${y + 3}Q${-b * 0.8} ${y + 10} ${-b} ${y - 4}Q${-b * 0.3} ${y - h * 0.45} 0 ${y - h}Z`,
));
const STERN = P(`M${Array.from({ length: 10 }, (_, i) => {
  const w = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 8 : 18;
  return `${(Math.cos(w) * r).toFixed(1)} ${(-66 + Math.sin(w) * r).toFixed(1)}`;
}).join('L')}Z`);
const STAMM = kasten(-9, 58, 18, 44, 4);
const KUGELN = [[-30, 52, 0], [8, 48, 1], [32, 57, 4], [-16, 14, 4], [20, 20, 0], [-4, -22, 1]].map(([x, y, i]) => [rund(x, y, 7), FARBEN[i], y]);

export function baum(c, { schrei = false, farbe = F.gruen } = {}) {
  c.lineJoin = c.lineCap = 'round';
  teil(c, STAMM, F.holz, { lw: 5, kante: 5 });
  for (const z of ZWEIGE) teil(c, z, farbe, { lw: 5, kante: 9 });
  for (const [p, f, y] of KUGELN) if (!schrei || y > 40) teil(c, p, f, { lw: 3, kante: 0 });
  teil(c, STERN, F.gelb, { lw: 4, kante: 4 });
  if (schrei) {
    for (const x of [-12, 12]) {
      teil(c, rund(x, 0, 9), '#ffffff', { lw: 3.5, kante: 0 });
      c.fillStyle = TINTE;
      c.fill(rund(x, 0, 3));
    }
    teil(c, rund(0, 27, 10, 13), '#7c1128', { lw: 4, kante: 0 });
  }
}

// ---------- Slop-Tonne, 130 breit und 190 hoch ----------

const TONNE = P('M-56-140H56L44-8Q43 0 35 0H-35Q-43 0-44-8Z');
const TONNENRAND = kasten(-63, -150, 126, 18, 6);
const DECKEL = P('M-66 0Q-64-26-40-28H40Q64-26 66 0Z');

// auf: 0 bis 1, dick: 1 bis 1,35
export function tonne(c, { auf = 0, dick = 1, t = 0 } = {}) {
  c.lineJoin = c.lineCap = 'round';
  c.save();
  c.scale(dick, 1);
  for (const s of [-1, 1]) teil(c, rund(s * 34, -7, 14), '#39415f', { lw: 5, kante: 0 });
  teil(c, TONNE, F.gruen, { kante: 12 });
  for (const x of [-27, 27]) linie(c, P(`M${x * 1.05}-44L${x * 0.9}-14`), 4, dunkel(F.gruen));
  if (auf > 0.04) {
    teil(c, rund(0, -148, 58, 7 + auf * 15), '#5f0c22', { lw: 5, kante: 0 });
    c.fillStyle = F.rosa;
    c.fill(rund(0, -143, 30, 3 + auf * 8));
  }
  teil(c, TONNENRAND, F.gruen, { lw: 5, kante: 5 });
  if (auf > 0.04) {
    for (let i = -2; i <= 2; i++) teil(c, P(`M${i * 22 - 9}-149L${i * 22}-${149 + 13 * auf}L${i * 22 + 9}-149Z`), '#ffffff', { lw: 3, kante: 0 });
  }
  for (const s of [-1, 1]) auge(c, s * 18, -106, 18, auf > 0.4 ? 'angst' : 'normal', [-0.5, auf > 0.2 ? -0.8 : 0], F.gruen, s, TINTE);
  teil(c, kasten(-35, -78, 70, 29, 5), '#ffffff', { lw: 4, kante: 0 });
  c.fillStyle = F.rot;
  c.font = `25px ${SCHRIFT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('SLOP', 0, -62);
  c.restore();
  // Deckel am Scharnier rechts
  c.save();
  c.translate(60 * dick, -149);
  c.rotate(auf * 1.15);
  c.translate(-60 * dick, 0);
  c.scale(dick, 1);
  teil(c, DECKEL, F.gruen, { kante: 8 });
  c.translate(-16, -25);
  c.rotate(-0.12);
  c.scale(0.62, 0.62);
  teil(c, TYPEN[0].pHut, F.rot, { kante: 9 });
  teil(c, TYPEN[0].pKnopf, F.weiss, { lw: 6, kante: 4 });
  teil(c, TYPEN[0].pKrempe, F.weiss, { lw: 6, kante: 4 });
  c.restore();
}

// ---------- Der Terminikolaus ----------

const HELD = {
  hose: P('M-50-118H50L54-18H8L0-84L-8-18H-54Z'),
  jacke: P('M-64-238Q-92-232-94-196L-82-108Q0-92 82-108L94-196Q92-232 64-238Z'),
  hemd: P('M-26-238L0-168L26-238Z'),
  revers: P('M-30-240L-2-166L-40-176L-50-230ZM30-240L2-166L40-176L50-230Z'),
  kopf: kasten(-43, -322, 86, 88, 20),
  blech: P('M6-322H24Q43-322 43-302V-254Q43-234 24-234H14L22-262L6-282Z'),
  bart: P('M-48-284Q-56-244-42-216Q-36-196-20-200Q-12-184 2-192Q18-184 24-200Q40-198 44-216Q56-244 48-284Q36-264 14-272Q0-264-14-272Q-36-264-48-284Z'),
  brille: P('M-50-310H50V-300Q47-280 27-280Q9-280 5-298H-5Q-9-280-27-280Q-47-280-50-300Z'),
};
const HELDHUT = zipfel(46, 62);
const HELDKREMPE = kasten(-56, -13, 112, 26, 13);

// Von vorn, 330 hoch, mit geschultertem Baum
export function terminikolaus(c, { t = 0 } = {}) {
  c.lineJoin = c.lineCap = 'round';
  const atem = Math.sin(t * 2.4) * 2.5;
  for (const s of [-1, 1]) {
    c.save();
    c.translate(s * 32, 0);
    c.scale(s * 1.45, 1.45);
    teil(c, STIEFEL, '#39415f', { lw: 4.2, kante: 0 });
    c.restore();
  }
  teil(c, HELD.hose, '#39415f', { kante: 10 });
  c.save();
  c.translate(0, atem);
  // Baum auf der Schulter
  c.save();
  c.translate(112, -300);
  c.rotate(0.5 + Math.sin(t * 2.4) * 0.03);
  c.scale(1.25, 1.25);
  baum(c);
  c.restore();
  teil(c, HELD.jacke, F.jacke, { kante: 14 });
  teil(c, HELD.hemd, F.rot, { lw: 4.5, kante: 0 });
  teil(c, HELD.revers, F.jacke, { lw: 4.5, kante: 5 });
  linie(c, P('M0-166V-102M-62-150L-34-142M62-150L34-142'), 4);
  c.save();
  c.clip(HELD.jacke);
  c.fillStyle = TINTE;
  c.fillRect(-120, -126, 240, 60);
  c.restore();
  teil(c, kasten(-19, -127, 38, 27, 4), F.gelb, { lw: 4.5, kante: 4 });
  // Linker Arm in die Hüfte, rechter Arm hält den Stamm
  const faust = (x, y) => teil(c, rund(x, y, 15), F.haut, { lw: 5, kante: 5 });
  schlauch(c, P('M-80-206Q-146-160-84-118'), F.jacke, 27);
  faust(-76, -116);
  schlauch(c, P('M80-206Q124-150 78-176'), F.jacke, 27);
  faust(66, -184);

  c.save();
  c.translate(0, -240);
  c.rotate(Math.sin(t * 1.3) * 0.03);
  c.translate(0, 240);
  teil(c, HELD.kopf, F.haut, { kante: 8 });
  teil(c, HELD.blech, F.stahl, { lw: 4, kante: 6 });
  teil(c, HELD.bart, F.weiss, { lw: 5.5, kante: 8 });
  linie(c, P('M-14-240H14'), 4.5);
  teil(c, rund(0, -272, 11), F.rot, { lw: 4.5, kante: 3 });
  teil(c, HELD.brille, TINTE, { lw: 4, kante: 0 });
  linie(c, P('M-40-302L-30-292'), 4, '#ffffff');
  const an = Math.sin(t * 4) > -0.5;
  c.fillStyle = an ? '#ff2433' : '#7c1128';
  c.fill(rund(27, -296, 7));
  c.translate(0, -320);
  teil(c, HELDHUT, F.rot, { kante: 10 });
  teil(c, rund(65, 36, 15), F.weiss, { lw: 5, kante: 5 });
  teil(c, HELDKREMPE, F.weiss, { lw: 5.5, kante: 5 });
  c.restore();
  c.restore();
}

const PROFIL = {
  rumpf: P('M-58 40L-74-64C-78-104-52-126-20-128H30C62-122 76-84 74-52L60 40Z'),
  bart: P('M-28-192C-34-156-14-128 12-118C36-112 66-122 74-150Q60-150 52-168Q36-160 22-170Q2-160-28-192Z'),
  brille: P('M-34-212L56-216L54-196Q40-184 22-192L14-204L-34-203Z'),
  hut: P('M46-232C44-284-2-308-44-296C-84-284-100-246-98-206C-84-232-66-238-46-232Z'),
};

// Werfer im Profil, schaut nach rechts, unten angeschnitten; wurf: 1 direkt nach dem Abwurf, fällt auf 0
export const WURFHAND = [104, -176];
export function werfer(c, { t = 0, wurf = 0 } = {}) {
  c.lineJoin = c.lineCap = 'round';
  const s = Math.sin(Math.min(1, wurf * 1.25) * Math.PI); // Schwung nach vorn und zurück
  c.translate(s * 12, Math.sin(t * 2.4) * 2);
  c.rotate(s * 0.14);
  const hx = WURFHAND[0] + s * 46;
  const hy = WURFHAND[1] - s * 6;
  if (wurf < 0.42) {
    const g = 1 - wurf / 0.42;
    c.save();
    c.translate(hx, hy - 66 * g - 8);
    c.rotate(0.14 + Math.sin(t * 2.4) * 0.03);
    c.scale(1.02 * g, 1.02 * g);
    baum(c);
    c.restore();
  }
  teil(c, PROFIL.rumpf, F.jacke, { kante: 14 });
  linie(c, P('M50-96C64-60 58-10 46 40M-52-30L-22-24'), 4);
  teil(c, kasten(-50, -144, 96, 28, 14), F.weiss, { lw: 5.5, kante: 5 });
  // Kopf
  teil(c, kasten(-32, -236, 80, 92, 20), F.haut, { kante: 8 });
  teil(c, kasten(-40, -204, 18, 26, 6), '#8c9dad', { lw: 4.5, kante: 0 });
  teil(c, PROFIL.bart, F.weiss, { lw: 5.5, kante: 8 });
  linie(c, P('M36-146L58-150'), 4.5);
  teil(c, rund(54, -182, 11), F.rot, { lw: 4.5, kante: 3 });
  teil(c, PROFIL.brille, TINTE, { lw: 4, kante: 0 });
  c.fillStyle = Math.sin(t * 4) > -0.5 ? '#ff2433' : '#7c1128';
  c.fill(rund(38, -203, 6));
  teil(c, PROFIL.hut, F.rot, { kante: 10 });
  teil(c, rund(-98, -198, 15), F.weiss, { lw: 5, kante: 5 });
  c.save();
  c.translate(4, -232);
  c.rotate(-0.04);
  teil(c, HELDKREMPE, F.weiss, { lw: 5.5, kante: 5 });
  c.restore();
  // Wurfarm
  schlauch(c, P(`M-22-92Q${44 + s * 14} ${-40 - s * 70} ${hx - 6} ${hy + 10}`), F.jacke, 31);
  teil(c, rund(hx, hy, 17), F.haut, { lw: 5, kante: 5 });
}

// ---------- Schilder und Sprechblasen ----------

const messer = document.createElement('canvas').getContext('2d');

// Weiche Trennzeichen (\u00ad) greifen nur, wenn das Wort sonst nicht in die Zeile passt
export function umbrechen(text, px, breite, lesen = false) {
  messer.font = font(px, lesen);
  const zeilen = [];
  let zeile = '';
  let maximal = 0;
  // Zahl und Prozentzeichen, Paragraf und Nummer sowie „n = 48“ bleiben zusammen
  const fest = text.replace(/(\d) %/g, '$1\u00a0%').replace(/§ /g, '§\u00a0').replace(/ = /g, '\u00a0=\u00a0');
  const woerter = fest.split(' ').flatMap((w) => {
    const ganz = w.replaceAll('\u00ad', '');
    if (ganz === w || messer.measureText(ganz).width <= breite) return [ganz];
    const stuecke = w.split('\u00ad');
    return stuecke.map((s, i) => (i < stuecke.length - 1 ? `${s}-` : s));
  });
  for (const wort of woerter) {
    const probe = zeile ? `${zeile} ${wort}` : wort;
    if (zeile && messer.measureText(probe).width > breite) {
      zeilen.push(zeile);
      zeile = wort;
    } else zeile = probe;
  }
  zeilen.push(zeile);
  for (const z of zeilen) maximal = Math.max(maximal, messer.measureText(z).width);
  return { zeilen, breite: maximal };
}

// Brett mit sichtbarer Unterkante und zwei Nägeln
export function schild(c, { zeilen, px, b, h, lesen }, stil = 'normal') {
  const [grund, schrift, kante] = STIL[stil];
  const lw = Math.max(3, Math.min(6, px * 0.12));
  const tief = Math.max(5, px * 0.2);
  const r = Math.min(9, h * 0.14);
  c.lineJoin = 'round';
  teil(c, kasten(-b / 2, -h / 2, b, h + tief, r), kante, { lw, kante: 0 });
  teil(c, kasten(-b / 2, -h / 2, b, h, r), grund, { lw, kante: 0 });
  c.fillStyle = kante;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(s * (b / 2 - 10), -h / 2 + 10, 3, 0, 7);
    c.fill();
  }
  c.fillStyle = schrift;
  c.font = font(px, lesen);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const abstand = px * (lesen ? 1.16 : 1.04);
  zeilen.forEach((z, i) => c.fillText(z, 0, (i - (zeilen.length - 1) / 2) * abstand + px * 0.05));
}

// Blase über dem Punkt (x, y), bleibt im Bild
// Ist über der Figur kein Platz, steht die Blase bei yUnter mit der Spitze nach oben
export function blase(c, text, x, y, px, breiteBild, oben = 6, yUnter = null) {
  const { zeilen, breite } = umbrechen(text, px, Math.min(breiteBild * 0.6, px * 11), true);
  const b = breite + px * 1.5;
  const h = zeilen.length * px * 1.1 + px * 0.9;
  const mx = Math.max(b / 2 + 6, Math.min(breiteBild - b / 2 - 6, x));
  const unter = yUnter !== null && y - h - px * 0.8 < oben;
  const my = unter ? yUnter + px * 0.8 + h / 2 : Math.max(h / 2 + oben, y - h / 2 - px * 0.8);
  const zx = Math.max(mx - b / 2 + px, Math.min(mx + b / 2 - px, x));
  const u = my + h / 2;
  const o = my - h / 2;
  const spitzeOben = unter ? `H${zx - px * 0.5}L${zx} ${o - px * 0.85}L${zx + px * 0.4} ${o}` : '';
  const spitzeUnten = unter ? '' : `H${zx + px * 0.5}L${zx - px * 0.1} ${u + px * 0.85}L${zx - px * 0.3} ${u}`;
  const p = P(`M${mx - b / 2 + px * 0.6} ${o}${spitzeOben}H${mx + b / 2 - px * 0.6}Q${mx + b / 2} ${my - h / 2} ${mx + b / 2} ${my}T${mx + b / 2 - px * 0.6} ${u}${spitzeUnten}H${mx - b / 2 + px * 0.6}Q${mx - b / 2} ${u} ${mx - b / 2} ${my}T${mx - b / 2 + px * 0.6} ${my - h / 2}Z`);
  c.lineJoin = 'round';
  teil(c, p, '#ffffff', { lw: 4, kante: 0 });
  c.fillStyle = TINTE;
  c.font = font(px, true);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  zeilen.forEach((z, i) => c.fillText(z, mx, my + (i - (zeilen.length - 1) / 2) * px * 1.1 + px * 0.04));
}

// ---------- Kulisse: flächig, blass, ohne Kontur; einmal je Bildgröße gezeichnet ----------

const K = { himmel: '#86cbe0', fern: '#a9dbe8', mitte: '#c8e8f0', feld: '#e8f4f8', weg: '#d3e7f0', baum: '#6fb09b', baumDunkel: '#5a9c88' };

function tanneFern(c, x, y, k) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = '#c3dde8';
  c.fill(rund(5, 0, 34, 6));
  c.fillStyle = '#9c8a78';
  c.fillRect(-5, -14, 10, 14);
  for (const [oben, unten, b] of [[-62, -10, 34], [-88, -42, 27], [-108, -72, 19]]) {
    c.fillStyle = K.baum;
    c.fill(P(`M0 ${oben}L${b} ${unten}H${-b}Z`));
    c.fillStyle = K.baumDunkel;
    c.fill(P(`M0 ${oben}L${b} ${unten}H${b * 0.25}Z`));
  }
  c.fillStyle = '#ffffff';
  c.fill(P('M0-108L10-90Q5-94 0-88Q-5-94-10-90Z'));
  c.restore();
}

// Hier kommen die Roboter her; b: Breite des Gebäudes, Tor in der Mitte
function fabrik(c, x, y, b) {
  const k = b / 300;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  for (const [sx, h] of [[-118, 168], [-78, 140]]) {
    c.fillStyle = '#c98d80';
    c.fill(P(`M${sx - 13} 0L${sx - 9} ${-h}H${sx + 9}L${sx + 13} 0Z`));
    c.fillStyle = '#ffffff';
    c.fillRect(sx - 12, -h - 7, 24, 12);
  }
  c.fillStyle = '#d99a8b';
  c.fillRect(-150, -92, 300, 94);
  c.fillStyle = '#c98d80';
  c.fillRect(-150, -14, 300, 16);
  for (let i = 0; i < 4; i++) {
    const l = -150 + i * 75;
    c.fillStyle = '#d99a8b';
    c.fill(P(`M${l} -91V-126L${l + 75} -91Z`));
    c.fillStyle = '#ffffff';
    c.fill(P(`M${l - 3} -130L${l + 80} -90H${l + 60}L${l - 3} -118Z`));
  }
  c.fillStyle = '#fbe3a0';
  for (const f of [-130, -92, 64, 102]) c.fillRect(f, -52, 28, 24);
  c.fillStyle = TINTE;
  c.beginPath();
  c.roundRect(-40, -50, 80, 52, [12, 12, 0, 0]);
  c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.roundRect(-92, -88, 184, 30, 5);
  c.fill();
  c.fillStyle = '#b4141f';
  c.font = `25px ${SCHRIFT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('Phrasenfabrik', 0, -72);
  c.restore();
}

// wegX(s): halbe Wegbreite in der Tiefe s zwischen Horizont (0) und Vordergrund (1)
export function hintergrund(c, { b, h, horizont, vorn, wegX, fabrikB, mitFabrik }) {
  c.fillStyle = K.himmel;
  c.fillRect(0, 0, b, h);
  const huegel = (farbe, y, hoch, n, versatz) => {
    const p = new Path2D();
    const w = Math.max(b, 700) / n;
    p.moveTo(-w, h);
    p.lineTo(-w, y);
    for (let i = -1; i <= n; i++) {
      const x = i * w + versatz * w;
      p.quadraticCurveTo(x + w / 2, y - hoch * (i % 2 ? 2 : 1.2), x + w, y);
    }
    p.lineTo(b + w, h);
    p.closePath();
    c.fillStyle = farbe;
    c.fill(p);
  };
  huegel(K.fern, horizont, horizont * 0.5, 3, 0.2);
  huegel(K.mitte, horizont, horizont * 0.2, 5, -0.35);
  c.fillStyle = K.feld;
  c.fillRect(0, horizont - 1, b, h - horizont + 1);

  const tiefe = vorn - horizont;
  const weg = new Path2D();
  for (const r of [-1, 1]) {
    for (let i = 0; i <= 20; i++) {
      const q = r < 0 ? i / 20 : 1 - i / 20;
      weg.lineTo(b / 2 + r * wegX(q), horizont + tiefe * q);
    }
  }
  weg.closePath();
  c.fillStyle = K.weg;
  c.fill(weg);
  // Fußspuren
  c.fillStyle = '#bdd7e4';
  for (let i = 0; i < 34; i++) {
    const s = 0.14 + ((i * 0.618) % 1) * 0.82;
    const x = b / 2 + wegX(s) * (((i * 0.377) % 1) * 1.6 - 0.8);
    c.beginPath();
    c.ellipse(x, horizont + tiefe * s, 9 * s + 1, 3.4 * s + 0.6, 0, 0, 7);
    c.fill();
  }

  if (mitFabrik) fabrik(c, b / 2, horizont + 3, fabrikB);
  // Wald an beiden Seiten: hinten dicht und klein, vorn einzeln und groß
  const baeume = [];
  for (let i = 0; i < 44; i++) {
    const s = ((i * 0.618) % 1) ** 2.4 * 0.8;
    const seite = i % 2 ? 1 : -1;
    const x = b / 2 + seite * (Math.max(wegX(s) * 1.06, fabrikB * 0.56) + (28 + ((i * 0.377) % 1) * b * 0.4) * (0.35 + s));
    baeume.push([x, horizont + 3 + tiefe * s, (0.3 + s * 1.15) * Math.min(1.15, h / 700)]);
  }
  for (const [x, y, k] of baeume.sort((p, q) => p[1] - q[1])) tanneFern(c, x, y, k);
}

// Schneekante vorn: verdeckt, was in den Abgabeschlitz fällt
export function schneekante(c, b, h, y) {
  c.fillStyle = '#ffffff';
  c.fill(P(`M-20 ${y + 4}Q${b * 0.25} ${y - 3} ${b * 0.5} ${y + 2}T${b + 20} ${y}V${h + 20}H-20Z`));
}
