// Spielserver ohne Abhängigkeiten (Node ab Version 18).
// Server -> Browser: Server-Sent Events; Browser -> Server: POST mit JSON.
// Der Spielstand liegt nur im Arbeitsspeicher.

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID, randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { PROGRAMM, SOLO, KATEGORIEN, SPRUECHE, NAMEN } from './inhalte.js';
import {
  SIEGEL, TAKT, abgabepunkte, bilanz, neuerStand, restwoerter, serienbonus, sicht, streichen, woerter,
} from './public/regeln.js';

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const HOST_KEY = process.env.HOST_KEY || randomBytes(4).toString('hex');
const TEMPO = Number(process.env.TEMPO || 1); // > 1 spielt schneller, für Tests
const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const MAX_SPIELER = 500;

const ms = (n) => n / TEMPO;
const COUNTDOWN = ms(9000);
// Wörter kommen gegen Ende schneller: [am Anfang, am Ende]
const WORT = { abstand: [2400, 1900].map(ms), dauer: [6500, 5000].map(ms), nach: ms(2200) };
const PAAR = { dauer: ms(7000), pause: ms(4200) };
const SATZ = { dauer: ms(17000), pause: ms(5500) };
const BOSS = { dauer: ms(21000), pause: ms(5500) };
const inEchtzeit = (takt) => Object.fromEntries(Object.entries(takt).map(([k, v]) => [k, ms(v)]));
const THESIS = { ...inEchtzeit(TAKT), pause: ms(5000) };
const KULANZ = 2500; // so lange nach Ablauf zählt eine Antwort noch
const BOSS_ZIEL = 0.65; // Anteil der Slop-Treffer, bei dem der Endgegner fällt

// ---------- Spielstand ----------

const spieler = new Map(); // token -> Spieler
const beamer = new Set(); // offene Verbindungen der Beamer-Ansicht
let tonne = 0; // so viel Slop haben alle zusammen entsorgt
let runde = neueRunde();

function neueRunde() {
  return { phase: 'lobby', pos: -1 };
}

// patzer: durchgerutschter Slop und zu Unrecht Getroffenes, für den eigenen Rückblick
const neueWelle = () => ({ punkte: 0, treffer: 0, slop: 0, fehlwurf: 0, patzer: [] });

function neuerSpieler(name) {
  return {
    id: randomUUID().slice(0, 8),
    token: randomUUID(),
    name,
    punkte: 0,
    serie: 0,
    besteSerie: 0,
    entsorgt: 0,
    welle: neueWelle(),
    kat: {}, // Kategorie -> [getroffen, gesamt]
    fehlwuerfe: 0,
    verbindungen: new Set(),
  };
}

const zufall = (liste) => liste[Math.floor(Math.random() * liste.length)];
const ersatzname = () => eindeutig(`${zufall(NAMEN)}-${100 + Math.floor(Math.random() * 900)}`);

function eindeutig(name) {
  const belegt = new Set([...spieler.values()].map((s) => s.name.toLowerCase()));
  let neu = name;
  for (let i = 2; belegt.has(neu.toLowerCase()); i++) neu = `${name.slice(0, 13)} ${i}`;
  return neu;
}

function saeubern(name) {
  return String(name ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} ._\-!?]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
}

function rangliste() {
  return [...spieler.values()]
    .filter((s) => s.verbindungen.size || s.punkte > 0)
    .sort((a, b) => b.punkte - a.punkte || a.name.localeCompare(b.name, 'de'));
}

function mischen(liste) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Ablauf ----------

function starteSchritt(pos) {
  const s = PROGRAMM[pos];
  const start = Date.now() + COUNTDOWN;
  for (const p of spieler.values()) {
    p.welle = neueWelle();
    p.serie = 0;
  }
  const quelle = s.bloecke.flatMap((b) => (b.mischen ? mischen(b.items) : b.items));
  let naechster = start;
  const items = quelle.map((it, i) => {
    const teile = s.art === 'paare' ? mischen(it.teile) : it.teile;
    const k = i / Math.max(1, quelle.length - 1);
    const takt = s.art === 'thesis' ? THESIS : s.boss ? BOSS : s.art === 'paare' ? PAAR : SATZ;
    const zwischen = ([a, b]) => a + (b - a) * k;
    const dauer = s.art === 'woerter' ? zwischen(WORT.dauer) : takt.dauer;
    const neu = {
      ...it, teile, id: `${pos}-${i}`, start: naechster, dauer, stand: new Map(), treffer: teile.map(() => 0),
    };
    naechster += s.art === 'woerter' ? zwischen(WORT.abstand) : takt.dauer + takt.pause;
    return neu;
  });
  const letztes = items.at(-1);
  runde = {
    phase: 'welle',
    pos,
    start,
    ende: s.art === 'woerter' ? letztes.start + letztes.dauer + WORT.nach : naechster,
    items,
    bossTreffer: 0,
    bossSoll: Math.max(1, rangliste().length) * BOSS_ZIEL
      * items.reduce((n, it) => n + it.teile.filter((t) => t.kat).length, 0),
  };
  allesSenden();
}

// Uhr des Spiels: löst Items auf und beendet das Level
setInterval(() => {
  if (runde.phase !== 'welle') return;
  const jetzt = Date.now();
  if (PROGRAMM[runde.pos].art === 'thesis') vernichten(runde.items[0], jetzt);
  for (const it of runde.items) {
    if (it.aufgeloest || jetzt < it.start + it.dauer + 700) continue;
    it.aufgeloest = true;
    if (PROGRAMM[runde.pos].art === 'thesis') {
      einsammeln(it);
      continue;
    }
    const n = it.stand.size;
    anBeamer('aufloesung', {
      id: it.id,
      slop: it.teile.map((t) => Boolean(t.kat)),
      quote: it.treffer.map((t) => Math.round((100 * t) / Math.max(1, n))),
      antworten: n,
      rest: it.rest,
      warum: it.warum,
    });
  }
  if (jetzt >= runde.ende) beendeSchritt();
}, 100);

// Haben fast alle abgegeben, läuft die Zeit für den Satz oder das Paar schneller ab
function vielleichtAbkuerzen(it) {
  const aktiv = [...spieler.values()].filter((p) => p.verbindungen.size);
  const fertig = aktiv.filter((p) => it.stand.get(p.token)?.fertig).length;
  const rest = it.start + it.dauer - Date.now();
  const soll = fertig >= aktiv.length ? 300 : fertig >= aktiv.length * 0.8 ? ms(PROGRAMM[runde.pos].art === 'thesis' ? 20000 : 4000) : Infinity;
  if (rest <= soll + 300) return;
  const frueher = rest - soll;
  it.dauer -= frueher;
  for (const x of runde.items) if (x.start > it.start) x.start -= frueher;
  runde.ende -= frueher;
  const plan = { start: runde.start, ende: runde.ende, items: runde.items.map((x) => [x.id, x.start, x.dauer]) };
  anBeamer('plan', plan);
  for (const p of spieler.values()) for (const res of p.verbindungen) schreiben(res, 'plan', plan);
}

// Je Satz oder Paar höchstens ein Teil, damit die Liste abwechslungsreich bleibt
const auswahl = (liste, n) => liste.filter((t, i) => liste.findIndex((x) => x.item === t.item) === i).slice(0, n);

function beendeSchritt() {
  const s = PROGRAMM[runde.pos];
  if (s.art === 'thesis') return beendeThesis(runde.items[0]);
  const teile = runde.items
    .filter((it) => it.stand.size)
    .flatMap((it) => it.teile.map((t, i) => ({
      item: it.id,
      text: t.t,
      slop: Boolean(t.kat),
      quote: Math.round((100 * it.treffer[i]) / it.stand.size),
      warum: t.warum ?? it.warum,
    })));
  runde = {
    phase: 'rueckblick',
    pos: runde.pos,
    bossBesiegt: s.boss ? runde.bossTreffer >= runde.bossSoll : undefined,
    uebersehen: auswahl(teile.filter((t) => t.slop && t.quote < 100).sort((x, y) => x.quote - y.quote), 3),
    unschuldig: auswahl(teile.filter((t) => !t.slop && t.quote > 0).sort((x, y) => y.quote - x.quote), 3),
  };
  allesSenden();
}

function weiter() {
  if (runde.phase === 'welle') return beendeSchritt();
  if (runde.phase === 'finale') return;
  if (runde.phase === 'rueckblick') {
    runde = { phase: 'erklaerung', pos: runde.pos, bossBesiegt: runde.bossBesiegt };
    return allesSenden();
  }
  if (runde.pos + 1 < PROGRAMM.length) return starteSchritt(runde.pos + 1);
  runde = { phase: 'finale', pos: runde.pos, bossBesiegt: runde.bossBesiegt };
  allesSenden();
}

// ---------- Rettet die Thesis ----------

const ersterStand = (versuch) => neuerStand(Math.max(Date.now(), runde.start) + THESIS.start, versuch);

function thesisStand(p, it) {
  if (!it.stand.has(p.token)) it.stand.set(p.token, ersterStand(1));
  return it.stand.get(p.token);
}

function thesisSenden(p, it, mehr) {
  for (const res of p.verbindungen) {
    schreiben(res, 'thesis', { ...sicht(it.teile, thesisStand(p, it)), ...mehr, ...ergebnis(p) });
  }
  ranglisteGeaendert = true;
}

// Neue Thesis, die Punkte dieser Runde sind weg
function durchfallen(p, it, st) {
  for (const i of st.wuerfe) it.treffer[i]--;
  p.punkte -= p.welle.punkte;
  p.welle = neueWelle();
  p.serie = 0;
  runde.durchgefallen = (runde.durchgefallen ?? 0) + 1;
  it.stand.set(p.token, ersterStand(st.versuch + 1));
  ranglisteGeaendert = true;
}

function vernichten(it, jetzt) {
  if (jetzt < it.start || jetzt > it.start + it.dauer) return;
  for (const p of spieler.values()) {
    if (!p.verbindungen.size) continue;
    const st = it.stand.get(p.token);
    if (!st) thesisSenden(p, it);
    else if (!st.fertig && jetzt > st.frist) {
      durchfallen(p, it, st);
      thesisSenden(p, it, { durchgefallen: 'Der Aktenvernichter war schneller.' });
    }
  }
}

function thesisAbschliessen(p, it, st) {
  st.fertig = true;
  for (const { i, teil, weg } of bilanz(it.teile, st)) {
    const k = (p.kat[teil.kat] ??= [0, 0]);
    k[1]++;
    p.welle.slop++;
    if (weg) {
      k[0]++;
      p.welle.treffer++;
    } else p.welle.patzer.push({ item: `${it.id}-${i}`, text: teil.t, slop: true, warum: teil.warum });
  }
}

// Zeit um: Wer noch nicht abgegeben hat, behält die Punkte für die Treffer
function einsammeln(it) {
  for (const [token, st] of it.stand) {
    const p = spieler.get(token);
    if (!p || st.fertig) continue;
    thesisAbschliessen(p, it, st);
    thesisSenden(p, it);
  }
}

function thesisWurf(p, body, it, st, s) {
  const i = body.teil;
  if (body.versuch !== st.versuch) return { fehler: 'alte Thesis', versuch: st.versuch };
  const { patzer, aus, ...r } = streichen(it.teile, st, i, THESIS, Date.now());
  it.treffer[i]++;
  let punkte;
  if (r.slop) {
    p.entsorgt++;
    tonne++;
    punkte = gutschreiben(p, s, 100 + serieWeiter(p));
  } else {
    p.serie = 0;
    p.fehlwuerfe++;
    p.welle.fehlwurf++;
    p.welle.patzer.push({ item: `${it.id}-${i}`, text: it.teile[i].t, slop: false, warum: patzer });
    punkte = gutschreiben(p, s, -75);
  }
  if (aus) durchfallen(p, it, st);
  return {
    ...r, punkte, durchgefallen: aus ? 'Alle drei Siegel sind weg.' : undefined, ...sicht(it.teile, thesisStand(p, it)), ...ergebnis(p),
  };
}

function thesisAbgabe(p, body, it, st, s) {
  if (body.versuch !== st.versuch) return { fehler: 'alte Thesis', versuch: st.versuch };
  if (restwoerter(it.teile, st) > s.grenze) return { fehler: 'zu lang' };
  thesisAbschliessen(p, it, st);
  st.abgabe = runde.abgaben = (runde.abgaben ?? 0) + 1;
  const sauber = p.welle.treffer === p.welle.slop;
  const punkte = gutschreiben(p, s, abgabepunkte(st, 1 - (Date.now() - it.start) / THESIS.dauer, sauber));
  vielleichtAbkuerzen(it);
  return { punkte, sauber, ...sicht(it.teile, st), ...ergebnis(p) };
}

// Das Rennen auf dem Beamer: zuerst wer abgegeben hat, dann nach Wörtern
function rennen() {
  const it = runde.items[0];
  const { grenze } = PROGRAMM[runde.pos];
  const alle = rangliste().map((p) => {
    const st = it.stand.get(p.token);
    return {
      id: p.id, name: p.name, woerter: st ? restwoerter(it.teile, st) : woerter(it.teile), frist: st?.frist, abgabe: st?.abgabe, siegel: SIEGEL.length - (st?.verloren.size ?? 0), versuch: st?.versuch ?? 1,
    };
  }).sort((a, b) => (a.abgabe ?? 1e9) - (b.abgabe ?? 1e9) || a.woerter - b.woerter || a.name.localeCompare(b.name, 'de'));
  return {
    bahnen: alle.slice(0, 7), anfang: woerter(it.teile), grenze, max: THESIS.max, abgegeben: runde.abgaben ?? 0, durchgefallen: runde.durchgefallen ?? 0, alle: alle.length,
  };
}

function beendeThesis(it) {
  einsammeln(it);
  const n = Math.max(1, it.stand.size);
  const anteil = (i) => Math.round((100 * it.treffer[i]) / n);
  runde = {
    phase: 'rueckblick',
    pos: runde.pos,
    uebersehen: [],
    unschuldig: [],
    text: it.teile.map((t, i) => ({
      t: t.t, slop: Boolean(t.kat), paar: Boolean(t.paar), abschnitt: t.abschnitt, warum: t.warum, siegel: t.siegel, quote: anteil(i),
    })),
  };
  allesSenden();
}

function zuruecksetzen() {
  runde = neueRunde();
  tonne = 0;
  for (const [token, p] of spieler) {
    if (!p.verbindungen.size) spieler.delete(token);
    else {
      const frisch = neuerSpieler(p.name);
      spieler.set(token, { ...frisch, id: p.id, token, verbindungen: p.verbindungen });
    }
  }
  allesSenden();
}

// ---------- Würfe und Abgaben ----------

// Sucht das Item und prüft, ob es für diesen Spieler noch offen ist
function offenesItem(p, body) {
  if (runde.phase !== 'welle') return { fehler: 'keine Welle' };
  const it = runde.items.find((x) => x.id === body.item);
  const jetzt = Date.now();
  if (!it || jetzt < it.start - 300 || jetzt > it.start + it.dauer + KULANZ) return { fehler: 'nicht dran' };
  const st = PROGRAMM[runde.pos].art === 'thesis' ? thesisStand(p, it) : it.stand.get(p.token) ?? { wuerfe: new Set(), fertig: false };
  if (st.fertig) return { fehler: 'schon fertig' };
  return { it, st, s: PROGRAMM[runde.pos], rest: 1 - Math.min(1, Math.max(0, (jetzt - it.start) / it.dauer)) };
}

function gutschreiben(p, s, punkte) {
  const vorher = p.punkte;
  p.punkte = Math.max(0, p.punkte + punkte * (s.boss ? 2 : 1));
  p.welle.punkte += p.punkte - vorher;
  ranglisteGeaendert = true;
  return p.punkte - vorher;
}

function serieWeiter(p) {
  p.serie++;
  p.besteSerie = Math.max(p.besteSerie, p.serie);
  return serienbonus(p.serie);
}

const ergebnis = (p) => ({ gesamt: p.punkte, serie: p.serie, entsorgt: p.entsorgt, ...platz(p) });

function abschliessen(p, it, st) {
  st.fertig = true;
  it.teile.forEach((t, i) => {
    if (!t.kat) return;
    const k = (p.kat[t.kat] ??= [0, 0]);
    k[1]++;
    p.welle.slop++;
    if (st.wuerfe.has(i)) {
      k[0]++;
      p.welle.treffer++;
    } else p.welle.patzer.push({ item: it.id, text: t.t, slop: true, warum: t.warum ?? it.warum });
  });
}

function wurf(p, body) {
  const { fehler, it, st, s, rest } = offenesItem(p, body);
  if (fehler) return { fehler };
  const teil = it.teile[body.teil];
  if (!Number.isInteger(body.teil) || !teil || st.wuerfe.has(body.teil)) return { fehler: 'ungültiger Wurf' };
  if (s.art === 'thesis') return thesisWurf(p, body, it, st, s);
  it.stand.set(p.token, st);
  st.wuerfe.add(body.teil);
  it.treffer[body.teil]++;
  let punkte;
  if (teil.kat) {
    p.entsorgt++;
    tonne++;
    if (s.boss) runde.bossTreffer++;
    punkte = gutschreiben(p, s, 100 + Math.round(50 * rest) + serieWeiter(p));
  } else {
    p.serie = 0;
    p.fehlwuerfe++;
    p.welle.fehlwurf++;
    p.welle.patzer.push({ item: it.id, text: teil.t, slop: false, warum: teil.warum ?? it.warum });
    punkte = gutschreiben(p, s, -75);
  }
  if (s.art !== 'saetze') abschliessen(p, it, st);
  if (s.art === 'paare') vielleichtAbkuerzen(it);
  return { slop: Boolean(teil.kat), punkte, ...ergebnis(p), warum: s.art === 'saetze' ? undefined : it.warum };
}

// Abgabe: Wort oder Paar ohne Wurf, Satz mit dem, was noch dasteht
function abgabe(p, body) {
  const { fehler, it, st, s, rest } = offenesItem(p, body);
  if (fehler) return { fehler };
  if (s.art === 'thesis') return thesisAbgabe(p, body, it, st, s);
  it.stand.set(p.token, st);
  const slop = it.teile.map((t) => Boolean(t.kat));
  const verpasst = slop.some((x, i) => x && !st.wuerfe.has(i));
  const falsch = [...st.wuerfe].some((i) => !slop[i]);
  let punkte = 0;
  if (verpasst) p.serie = 0;
  else if (!falsch) {
    const bonus = serieWeiter(p);
    punkte = gutschreiben(p, s, (s.art === 'saetze' ? 150 + Math.round(100 * rest) : 50) + bonus);
  }
  abschliessen(p, it, st);
  if (s.art !== 'woerter') vielleichtAbkuerzen(it);
  return { punkte, verpasst, sauber: !verpasst && !falsch, slop, ...ergebnis(p), rest: it.rest, warum: it.warum };
}

function platz(p) {
  const liste = rangliste();
  return { rang: liste.indexOf(p) + 1, von: liste.length };
}

function profil(p) {
  const werte = Object.entries(p.kat)
    .filter(([, [, gesamt]]) => gesamt >= 2)
    .map(([k, [treffer, gesamt]]) => ({ name: KATEGORIEN[k], quote: Math.round((100 * treffer) / gesamt) }))
    .sort((a, b) => b.quote - a.quote);
  return { name: p.name, ...ergebnis(p), besteSerie: p.besteSerie, fehlwuerfe: p.fehlwuerfe, werte };
}

// ---------- Senden ----------

function zustand() {
  const s = PROGRAMM[runde.pos];
  const z = {
    phase: runde.phase,
    pos: runde.pos,
    schritte: PROGRAMM.length,
    jetzt: Date.now(),
    start: runde.start,
    ende: runde.ende,
  };
  if (s) {
    Object.assign(z, { art: s.art, titel: s.titel, hinweis: s.hinweis, beispiel: s.beispiel, boss: Boolean(s.boss) });
    const n = PROGRAMM[runde.pos + 1];
    z.naechste = n ? n.titel : 'Siegerehrung';
  }
  if (runde.phase === 'welle') {
    z.items = runde.items.map(({ id, start, dauer, teile }) => ({ id, start, dauer, teile: teile.map((t) => t.t) }));
  }
  if (runde.phase === 'welle' && s.art === 'thesis') {
    Object.assign(z, { grenze: s.grenze, vernichter: THESIS.max, siegel: SIEGEL, abschnitte: runde.items[0].teile.map((t) => t.abschnitt) });
  }
  if (runde.phase === 'rueckblick') {
    Object.assign(z, { uebersehen: runde.uebersehen, unschuldig: runde.unschuldig });
  }
  if (runde.phase === 'erklaerung') z.merke = s.merke;
  if (runde.phase === 'rueckblick' || runde.phase === 'finale') z.bossBesiegt = runde.bossBesiegt;
  return z;
}

// Der ganze Text mit Lösung geht nur an den Beamer
const zustandBeamer = () => ({ ...zustand(), text: runde.text });

const schreiben = (res, typ, daten) => res.write(`event: ${typ}\ndata: ${JSON.stringify(daten)}\n\n`);

function anBeamer(typ, daten) {
  for (const res of beamer) schreiben(res, typ, daten);
}

// Auf das Handy passen zwei Patzer; zuerst kommt, was durchgerutscht ist
const eigenes = (p) => {
  const patzer = auswahl([...p.welle.patzer].sort((a, b) => b.slop - a.slop), 2);
  const it = runde.phase === 'welle' && PROGRAMM[runde.pos].art === 'thesis' ? runde.items[0] : null;
  const st = it?.stand.get(p.token);
  return {
    name: p.name, welle: { ...p.welle, patzer: runde.phase === 'rueckblick' ? patzer : [] }, thesis: st && sicht(it.teile, st), ...ergebnis(p),
  };
};

function allesSenden() {
  const z = zustand();
  anBeamer('zustand', zustandBeamer());
  for (const p of spieler.values()) {
    for (const res of p.verbindungen) schreiben(res, 'zustand', { ...z, ich: eigenes(p) });
  }
  ranglisteGeaendert = true;
}

let ranglisteGeaendert = false;
const ranglisteDaten = () => {
  const liste = rangliste();
  return {
    anzahl: liste.length,
    top: liste.slice(0, 60).map((p) => ({ id: p.id, name: p.name, punkte: p.punkte, serie: p.serie })),
    tonne,
    rennen: runde.phase === 'welle' && PROGRAMM[runde.pos].art === 'thesis' ? rennen() : undefined,
    boss: runde.phase === 'welle' && PROGRAMM[runde.pos].boss
      ? Math.max(0, 1 - runde.bossTreffer / runde.bossSoll)
      : undefined,
  };
};

setInterval(() => {
  if (!ranglisteGeaendert) return;
  ranglisteGeaendert = false;
  anBeamer('rangliste', ranglisteDaten());
}, 400);

setInterval(() => {
  for (const res of beamer) res.write(': ping\n\n');
  for (const p of spieler.values()) for (const res of p.verbindungen) res.write(': ping\n\n');
}, 15000);

// ---------- HTTP ----------

const TYPEN = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function json(res, status, daten) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(daten));
}

async function lesen(req) {
  let text = '';
  for await (const stueck of req) {
    text += stueck;
    if (text.length > 4096) throw new Error('zu groß');
  }
  const daten = JSON.parse(text || '{}');
  if (!daten || typeof daten !== 'object') throw new Error('kein Objekt');
  return daten;
}

function ereignisse(req, res, url) {
  const token = url.searchParams.get('token');
  const p = token ? spieler.get(token) : null;
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  if (token && !p) {
    schreiben(res, 'unbekannt', {});
    res.end();
    return;
  }
  if (p) {
    p.verbindungen.add(res);
    schreiben(res, 'zustand', { ...zustand(), ich: eigenes(p) });
    req.on('close', () => {
      p.verbindungen.delete(res);
      ranglisteGeaendert = true;
    });
  } else {
    beamer.add(res);
    schreiben(res, 'zustand', zustandBeamer());
    schreiben(res, 'rangliste', ranglisteDaten());
    req.on('close', () => beamer.delete(res));
  }
  ranglisteGeaendert = true;
}

function lanAdresse() {
  for (const netz of Object.values(networkInterfaces())) {
    for (const a of netz ?? []) if (a.family === 'IPv4' && !a.internal) return a.address;
  }
  return null;
}

// Das Solo-Spiel läuft ganz im Browser und bekommt seine Texte mit Lösung
const soloDaten = {
  countdown: ms(5000),
  level: SOLO.map(({ bloecke, takt, ...l }) => ({ ...l, teile: bloecke[0].items[0].teile, takt: inEchtzeit({ ...TAKT, ...takt }) })),
};

async function api(req, res, url, name) {
  if (req.method === 'GET') {
    if (name === 'events') return ereignisse(req, res, url);
    if (name === 'info') return json(res, 200, { lan: lanAdresse(), port: PORT, sprueche: SPRUECHE });
    if (name === 'solo') return json(res, 200, soloDaten);
    if (name === 'profil') {
      const p = spieler.get(url.searchParams.get('token'));
      return p ? json(res, 200, profil(p)) : json(res, 404, {});
    }
    return json(res, 404, {});
  }
  if (req.method !== 'POST') return json(res, 405, {});
  const body = await lesen(req);

  if (name === 'join') {
    if (spieler.size >= MAX_SPIELER) return json(res, 503, { fehler: 'voll' });
    const wunsch = saeubern(body.name);
    const p = neuerSpieler(wunsch ? eindeutig(wunsch) : ersatzname());
    spieler.set(p.token, p);
    return json(res, 200, { token: p.token, name: p.name });
  }
  if (name === 'leitung') {
    if (body.key !== HOST_KEY) return json(res, 403, { fehler: 'falscher Schlüssel' });
    if (body.aktion === 'weiter') weiter();
    if (body.aktion === 'neu') zuruecksetzen();
    if (body.aktion === 'umbenennen') {
      const p = [...spieler.values()].find((x) => x.id === body.id);
      if (p) {
        p.name = ersatzname();
        for (const r of p.verbindungen) schreiben(r, 'name', { name: p.name });
        ranglisteGeaendert = true;
      }
    }
    return json(res, 200, { ok: true });
  }
  const p = spieler.get(body.token);
  if (!p) return json(res, 401, { fehler: 'unbekannt' });
  if (name === 'wurf') return json(res, 200, wurf(p, body));
  if (name === 'abgabe') return json(res, 200, abgabe(p, body));
  return json(res, 404, {});
}

const gepackt = new Map(); // Vendor-Dateien, einmal komprimiert

async function datei(req, res, pfad) {
  const ziel = path.join(PUBLIC, path.normalize(pfad === '/' ? '/index.html' : pfad));
  const typ = TYPEN[path.extname(ziel)];
  if (!ziel.startsWith(PUBLIC + path.sep) || !typ) return json(res, 404, {});
  try {
    const lange = ziel.includes(`${path.sep}vendor${path.sep}`);
    const kopf = { 'Content-Type': typ, 'Cache-Control': lange ? 'max-age=86400' : 'no-cache' };
    let inhalt = gepackt.get(ziel) ?? await readFile(ziel);
    if (/\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
      if (!gepackt.has(ziel)) {
        inhalt = gzipSync(inhalt);
        if (lange) gepackt.set(ziel, inhalt);
      }
      kopf['Content-Encoding'] = 'gzip';
    } else if (gepackt.has(ziel)) inhalt = await readFile(ziel);
    res.writeHead(200, kopf);
    res.end(req.method === 'HEAD' ? undefined : inhalt);
  } catch {
    json(res, 404, {});
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const pfad = decodeURIComponent(url.pathname);
    if (pfad.startsWith('/api/')) await api(req, res, url, pfad.slice(5));
    else if (req.method === 'GET' || req.method === 'HEAD') await datei(req, res, pfad);
    else json(res, 405, {});
  } catch {
    if (!res.headersSent) json(res, 400, { fehler: 'ungültige Anfrage' });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  const lan = lanAdresse();
  console.log(`Spiel:  http://localhost:${PORT}/${lan ? `   im Netz: http://${lan}:${PORT}/` : ''}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`Beamer: http://localhost:${PORT}/beamer.html#${HOST_KEY}`);
  }
});
