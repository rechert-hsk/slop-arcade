// „Rettet die Thesis“ allein: drei Level, ohne Spielleitung. Nach dem Laden läuft alles im Browser.
import { Buehne } from './szene.js';
import { neueThesis } from './thesis.js';
import { $, ansage, el, zahl } from './effekte.js';
import { SIEGEL, abgabepunkte, bilanz, neuerStand, restwoerter, serienbonus, sicht, streichen } from './regeln.js';

const buehne = new Buehne($('bild'));
const { level, countdown } = await fetch('api/solo').then((r) => r.json());
let spiel = null; // { nr, l, z, st, punkte, serie, entsorgt, patzer, ende }

const schluessel = (nr) => `terminikolaus-solo-${nr}`;
function bestwert(nr, punkte) {
  try {
    if (punkte !== undefined) localStorage.setItem(schluessel(nr), punkte);
    return Number(localStorage.getItem(schluessel(nr))) || 0;
  } catch { // privater Modus ohne Speicher
    return 0;
  }
}

// ---------- Seiten ----------

function seite(...teile) {
  spiel = null;
  for (const id of ['hud', 'thesis', 'antwort', 'ansage']) $(id).hidden = true;
  $('rufe').replaceChildren();
  buehne.modus('show');
  $('inhalt').className = 'solo';
  $('inhalt').replaceChildren(...teile);
  $('inhalt').hidden = false;
  $('karte').hidden = false;
}

function knopf(text, klick, klasse = 'knopf') {
  const k = el('button', klasse, text);
  k.addEventListener('click', klick);
  return k;
}

function auswahl() {
  const wahl = el('div', 'levelwahl');
  level.forEach((l, nr) => {
    const k = knopf('', () => starten(nr));
    const best = bestwert(nr);
    k.append(el('i', '', nr + 1), el('span', '', l.titel), el('small', '', best ? `Bestwert: ${zahl(best)}` : l.thema));
    wahl.append(k);
  });
  const zurueck = el('a', 'leise', 'Zum Gruppenspiel');
  zurueck.href = './';
  seite(el('h1', 'logo', 'Rettet die Thesis'), wahl, zurueck);
}

function ergebnis() {
  const { nr, l, st, punkte, patzer, zuLang } = spiel;
  const liste = bilanz(l.teile, st);
  const offen = liste.filter((x) => !x.weg).map(({ teil }) => ({ text: teil.t, slop: true, warum: teil.warum }));
  const kacheln = el('div', 'kacheln');
  for (const [wert, name] of [[`${liste.length - offen.length}/${liste.length}`, 'Slop entsorgt'], [`${SIEGEL.length - st.verloren.size}/${SIEGEL.length}`, 'Siegel'], [zahl(punkte), 'Punkte']]) {
    const k = el('div');
    k.append(el('b', '', wert), el('small', '', name));
    kacheln.append(k);
  }
  const alt = bestwert(nr);
  if (!zuLang && punkte > alt) bestwert(nr, punkte);
  const teile = [el('h2', '', zuLang ? 'Zu spät: noch zu lang' : 'Thesis gerettet!'), kacheln];
  if (!zuLang && alt && punkte > alt) teile.push(el('p', 'spruch', `Neuer Bestwert, vorher ${zahl(alt)}`));
  for (const { text, slop, warum } of [...offen, ...patzer].slice(0, 2)) {
    const p = el('p', `patzer ${slop ? 'slop' : 'gut'}`);
    p.append(el('small', '', slop ? 'Durchgerutscht' : 'Zu Unrecht getroffen'), el('b', '', text), warum);
    teile.push(p);
  }
  if (!offen.length && !patzer.length) teile.push(el('p', 'spruch', 'Kein einziger Patzer!'));
  const knoepfe = el('div', 'knoepfe');
  if (!zuLang && level[nr + 1]) knoepfe.append(knopf(`Level ${nr + 2}: ${level[nr + 1].titel}`, () => starten(nr + 1)));
  knoepfe.append(knopf('Nochmal', () => starten(nr), zuLang || !level[nr + 1] ? 'knopf' : 'leise'), knopf('Alle Level', auswahl, 'leise'));
  seite(...teile, knoepfe);
  $('inhalt').scrollTop = 0;
}

// ---------- Spiel ----------

const leer = () => ({ punkte: 0, serie: 0, entsorgt: 0, patzer: [] });

function starten(nr) {
  const l = level[nr];
  const start = Date.now() + countdown;
  const it = { id: `solo-${nr}-${start}`, start, dauer: l.takt.dauer, teile: l.teile.map((t) => t.t) };
  spiel = {
    nr,
    l,
    start,
    st: neuerStand(start + l.takt.start),
    z: { ...l, start, items: [it], siegel: SIEGEL, abschnitte: l.teile.map((t) => t.abschnitt), vernichter: l.takt.max },
    ...leer(),
  };
  $('karte').hidden = true;
  $('antwort').hidden = true;
  $('hud').hidden = false;
  $('thesis').hidden = false;
  $('rang').textContent = `${nr + 1}/${level.length}`;
  buehne.modus('thesis');
  thesis.beginnen(spiel.z);
  werte();
}

function werte() {
  $('punkte').textContent = zahl(spiel.punkte);
  $('entsorgt').textContent = spiel.entsorgt;
}

function gutschreiben(n) {
  const vorher = spiel.punkte;
  spiel.punkte = Math.max(0, vorher + n);
  return spiel.punkte - vorher;
}

// Neue Thesis, null Punkte, volle Zeit
function durchfallen(grund) {
  const jetzt = Date.now();
  Object.assign(spiel, leer(), { st: neuerStand(jetzt + spiel.l.takt.start, spiel.st.versuch + 1) });
  spiel.z.items[0].start = jetzt;
  return { ...sicht(spiel.l.teile, spiel.st), durchgefallen: grund };
}

// Antwortet wie der Server im Gruppenspiel
function senden(pfad, { teil, versuch }) {
  const { st, l } = spiel ?? {};
  if (!st || st.fertig || versuch !== st.versuch) return null;
  const jetzt = Date.now();
  if (pfad === 'abgabe') {
    if (restwoerter(l.teile, st) > l.grenze) return null;
    st.fertig = true;
    const sauber = bilanz(l.teile, st).every((x) => x.weg);
    const punkte = gutschreiben(abgabepunkte(st, 1 - (jetzt - spiel.z.items[0].start) / l.takt.dauer, sauber));
    return { punkte, sauber, ...sicht(l.teile, st) };
  }
  if (st.wuerfe.has(teil)) return null;
  const { patzer, aus, ...r } = streichen(l.teile, st, teil, l.takt, jetzt);
  let punkte;
  if (r.slop) {
    spiel.serie++;
    spiel.entsorgt++;
    punkte = gutschreiben(100 + serienbonus(spiel.serie));
  } else {
    spiel.serie = 0;
    spiel.patzer.push({ text: l.teile[teil].t, slop: false, warum: patzer });
    punkte = gutschreiben(-75);
  }
  return { ...r, punkte, serie: spiel.serie, ...(aus ? durchfallen('Alle drei Siegel sind weg.') : sicht(l.teile, st)) };
}

function hinweis(titel, text, art, dauer) {
  const a = $('antwort');
  a.className = `${art} unten thesis`;
  a.replaceChildren(el('b', '', titel), el('span', '', text));
  a.hidden = false;
  clearTimeout(hinweis.t);
  hinweis.t = setTimeout(() => { a.hidden = true; }, Math.max(dauer, 1800 + 70 * (titel + text).length));
}

const thesis = neueThesis({ senden, werte: () => spiel && werte(), hinweis, weiter: ergebnis });

setInterval(() => {
  if (!spiel) return;
  const t = Date.now();
  const { z, st, l } = spiel;
  if (t < spiel.start) {
    ansage(z, Math.ceil((spiel.start - t) / 1000));
    return;
  }
  if (!$('ansage').hidden) {
    $('ansage').hidden = true;
    thesis.stand(sicht(l.teile, st));
  }
  const [it] = z.items;
  if (!st.fertig) {
    const rest = Math.max(0, (it.start + it.dauer - t) / it.dauer);
    const balken = $('zeit').firstElementChild;
    balken.style.transform = `scaleX(${rest})`;
    balken.classList.toggle('knapp', rest < 0.3);
    if (rest === 0) {
      st.fertig = true;
      spiel.zuLang = restwoerter(l.teile, st) > l.grenze;
      thesis.stand(sicht(l.teile, st));
      hinweis('Die Zeit ist um.', 'Tippe auf die roten Stellen.', 'schlecht', 4000);
    } else if (t > st.frist) {
      thesis.stand(durchfallen('Der Aktenvernichter war schneller.'));
      werte();
    }
  }
  thesis.uhr(t);
}, 60);

auswahl();
