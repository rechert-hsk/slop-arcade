import { Buehne } from './szene.js';
import { neueThesis } from './thesis.js';
import { $, ansage, el, entsorgt, knall, merke, ruf, serienruf, zahl } from './effekte.js';

const buehne = new Buehne($('bild'));
let token = speicher('token');
let z = null; // Zustand vom Server
let versatz = 0; // Serverzeit minus eigene Zeit
let quelle = null;
let gezeigt = new Set(); // Items dieses Levels, die schon auf der Bühne waren
let satz = null; // aktueller Satz { it, offen, unterwegs }
let paar = null; // aktuelles Paar { it, offen }

const jetzt = () => Date.now() + versatz;
buehne.jetzt = jetzt;
// Nach dem Drehen des Handys rückt die Mauer wieder über die Erklärung
buehne.beiGroesse = () => {
  if (z?.phase === 'welle' && z.art === 'saetze' && !$('antwort').hidden) buehne.hebeSatz($('antwort').getBoundingClientRect().top);
};

function speicher(k, wert) {
  try {
    if (wert === undefined) return localStorage.getItem(`terminikolaus-${k}`);
    if (wert === null) localStorage.removeItem(`terminikolaus-${k}`);
    else localStorage.setItem(`terminikolaus-${k}`, wert);
  } catch { /* privater Modus ohne Speicher */ }
  return null;
}

async function senden(pfad, daten) {
  const r = await fetch(`api/${pfad}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, ...daten }),
  });
  return r.json();
}

// Wurf oder Abgabe; null, wenn der Server sie nicht wertet oder nicht antwortet
async function werten(pfad, daten) {
  try {
    const r = await senden(pfad, daten);
    return r.fehler ? null : r;
  } catch {
    return null;
  }
}

const thesis = neueThesis({ senden: werten, werte, hinweis });

// ---------- Beitritt und Verbindung ----------

$('name').value = speicher('name') ?? '';
$('formular').addEventListener('submit', async (e) => {
  e.preventDefault();
  const knopf = e.target.querySelector('button');
  knopf.disabled = true;
  try {
    const r = await senden('join', { name: $('name').value });
    if (!r.token) throw new Error(r.fehler);
    token = r.token;
    speicher('token', token);
    speicher('name', r.name);
    $('name').blur();
    verbinden();
  } catch {
    knopf.textContent = 'Nochmal versuchen';
  }
  knopf.disabled = false;
});

function verbinden() {
  quelle?.close();
  quelle = new EventSource(`api/events?token=${encodeURIComponent(token)}`);
  quelle.addEventListener('zustand', (e) => neuerZustand(JSON.parse(e.data)));
  quelle.addEventListener('plan', (e) => neuerPlan(JSON.parse(e.data)));
  quelle.addEventListener('thesis', (e) => {
    if (z?.phase !== 'welle' || z.art !== 'thesis') return;
    const neu = JSON.parse(e.data);
    werte(neu);
    thesis.stand(neu);
  });
  quelle.addEventListener('name', (e) => {
    const { name } = JSON.parse(e.data);
    if (z) z.ich.name = name;
    speicher('name', name);
    if (z?.phase === 'lobby') anzeigen();
  });
  quelle.addEventListener('unbekannt', () => {
    quelle.close();
    token = null;
    speicher('token', null);
    $('beitritt').hidden = false;
    $('inhalt').hidden = true;
    $('karte').hidden = false;
    $('hud').hidden = true;
    $('thesis').hidden = true;
  });
}
if (token) verbinden();

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && token && quelle?.readyState === EventSource.CLOSED) verbinden();
});

// ---------- Anzeige ----------

function neuerZustand(neu) {
  const gleichesLevel = z && z.phase === neu.phase && z.start === neu.start;
  z = neu;
  versatz = neu.jetzt - Date.now();
  werte(neu.ich);
  if (gleichesLevel && neu.phase === 'welle') { // nur neu verbunden
    for (const s of [satz, paar]) if (s) s.it = z.items.find((x) => x.id === s.it.id) ?? s.it;
    if (z.art === 'thesis') thesis.stand(neu.ich.thesis);
    return;
  }
  gezeigt = new Set();
  satz = paar = null;
  anzeigen();
}

// Haben fast alle abgegeben, verkürzt der Server die Restzeit
function neuerPlan(plan) {
  if (z?.phase !== 'welle' || z.start !== plan.start) return;
  z.ende = plan.ende;
  for (const [id, start, dauer] of plan.items) Object.assign(z.items.find((x) => x.id === id) ?? {}, { start, dauer });
}

function werte({ gesamt, rang, entsorgt: n }) {
  $('punkte').textContent = zahl(gesamt);
  $('rang').textContent = rang || '–';
  if ($('entsorgt').textContent !== String(n)) {
    $('entsorgt').textContent = n;
    $('entsorgt').animate([{ transform: 'scale(1.7)' }, { transform: 'scale(1)' }], 300);
  }
}

function anzeigen() {
  const inhalt = $('inhalt');
  $('beitritt').hidden = true;
  inhalt.replaceChildren();
  inhalt.className = z.phase;
  inhalt.hidden = false;
  const spielt = z.phase === 'welle';
  $('karte').hidden = spielt;
  $('hud').hidden = !spielt;
  $('abgeben').hidden = true;
  $('antwort').hidden = true;
  $('ansage').hidden = true;
  $('rufe').replaceChildren();
  $('rundentitel').textContent = z.titel ?? '';
  buehne.modus(spielt ? z.art : 'show');
  $('thesis').hidden = !(spielt && z.art === 'thesis');
  if (spielt && z.art === 'thesis') {
    thesis.beginnen(z);
    thesis.stand(z.ich.thesis);
  }

  if (z.phase === 'lobby') {
    inhalt.append(
      el('h2', '', `„${z.ich.name} Connor?“`),
      el('p', 'spruch', '„Egal. Nimm einen Baum.“'),
      el('p', '', 'Gleich geht es los. Schau nach vorn.'),
    );
  }
  if (z.phase === 'rueckblick') {
    const w = z.ich.welle;
    const reihe = el('div', 'kacheln');
    for (const [wert, name] of [[`${w.treffer}/${w.slop}`, 'Slop entsorgt'], [w.fehlwurf, 'Gutes getroffen'], [zahl(w.punkte), 'Punkte']]) {
      const k = el('div');
      k.append(el('b', '', wert), el('small', '', name));
      reihe.append(k);
    }
    inhalt.append(el('h2', '', `Platz ${z.ich.rang} von ${z.ich.von}`), reihe);
    for (const { text, slop, warum } of w.patzer) {
      const p = el('p', `patzer ${slop ? 'slop' : 'gut'}`);
      p.append(el('small', '', slop ? 'Durchgerutscht' : 'Zu Unrecht getroffen'), el('b', '', text), warum);
      inhalt.append(p);
    }
    if (!w.patzer.length) inhalt.append(el('p', 'spruch', w.slop ? 'Kein einziger Patzer!' : 'Schau nach vorn.'));
  }
  if (z.phase === 'erklaerung') inhalt.append(...merke(z.merke));
  if (z.phase === 'finale') finale(inhalt);
}

async function finale(inhalt) {
  const r = await fetch(`api/profil?token=${encodeURIComponent(token)}`);
  if (!r.ok || z.phase !== 'finale') return;
  const p = await r.json();
  inhalt.replaceChildren(
    el('small', '', 'Dein Geschmacksprofil'),
    el('h2', '', `${p.name}: Platz ${p.rang} von ${p.von}`),
    el('p', '', `${p.entsorgt}-mal Slop entsorgt, längste Serie: ${p.besteSerie}`),
  );
  const balken = el('div', 'balkenliste');
  inhalt.append(balken);
  for (const w of p.werte) {
    const zeile = el('div', 'balken');
    const b = el('i');
    b.style.width = `${w.quote}%`;
    zeile.append(el('span', '', w.name), b, el('b', '', `${w.quote} %`));
    balken.append(zeile);
  }
  const saetze = [];
  const [beste] = p.werte;
  const letzte = p.werte.at(-1);
  if (beste && beste.quote > 0) saetze.push(`Allergie: ${beste.name}.`);
  if (letzte && letzte !== beste && letzte.quote < 100) saetze.push(`Schwäche: ${letzte.name}.`);
  if (p.fehlwuerfe > 8) saetze.push('Wirft schneller, als das Wort dran ist.');
  if (p.fehlwuerfe === 0 && p.entsorgt) saetze.push('Kein gutes Wort getroffen.');
  inhalt.append(el('p', 'spruch', saetze.join(' ')));
}

function hinweis(titel, text, art, dauer) {
  const a = $('antwort');
  a.className = `${art} unten ${z.art}`;
  a.replaceChildren(el('b', '', titel), el('span', '', text));
  a.hidden = false;
  clearTimeout(hinweis.t);
  if (z.art === 'saetze') buehne.hebeSatz(a.getBoundingClientRect().top);
  // Lesezeit nach Textlänge
  if (dauer) hinweis.t = setTimeout(() => { a.hidden = true; }, Math.max(dauer, 1800 + 70 * (titel + text).length));
}

const zeitbalken = (a) => {
  const i = $('zeit').firstElementChild;
  i.style.transform = `scaleX(${Math.max(0, Math.min(1, a))})`;
  i.classList.toggle('knapp', a < 0.3);
};

// ---------- Spieluhr ----------

setInterval(() => {
  if (z?.phase !== 'welle') return;
  const t = jetzt();
  const bis = z.start - t;
  if (bis > 0) {
    ansage(z, Math.ceil(bis / 1000));
    return;
  }
  $('ansage').hidden = true;
  ({ woerter, paare, saetze, thesis: thesisUhr })[z.art](t);
}, 60);

function thesisUhr(t) {
  thesis.uhr(t);
  zeitbalken((z.items[0].start + z.items[0].dauer - t) / z.items[0].dauer);
}

function woerter(t) {
  z.items.forEach((it, i) => {
    if (gezeigt.has(it.id) || t < it.start || t > it.start + it.dauer * 0.6) return;
    gezeigt.add(it.id);
    buehne.neuesWort(it.id, it.teile[0], i, it.start, it.dauer);
  });
  zeitbalken((z.ende - t) / (z.ende - z.start));
}

function paare(t) {
  const it = z.items.find((x) => t >= x.start && t < x.start + x.dauer);
  if (it && !gezeigt.has(it.id) && t < it.start + it.dauer * 0.7) {
    gezeigt.add(it.id);
    paar = { it, offen: true };
    buehne.neuesPaar(it.id, it.teile, z.items.indexOf(it), it.start);
  }
  if (!paar) return;
  const rest = paar.it.start + paar.it.dauer - t;
  zeitbalken(rest / paar.it.dauer);
  if (paar.offen && rest <= 0) paarVerpasst(paar);
}

function saetze(t) {
  const it = z.items.find((x) => t >= x.start && t < x.start + x.dauer);
  if (it && !gezeigt.has(it.id)) {
    gezeigt.add(it.id);
    satz = { it, offen: true, unterwegs: [], weg: new Set() };
    buehne.zeigeSatz(it.teile, z.boss);
    $('antwort').hidden = true;
    $('abgeben').hidden = false;
    wortzahl();
  }
  if (!satz) return;
  const rest = satz.it.start + satz.it.dauer - t;
  zeitbalken(rest / satz.it.dauer);
  if (satz.offen && rest <= 0) abgeben();
}

function wortzahl() {
  const zaehle = (filter) => satz.it.teile.filter(filter).join(' ').split(/\s+/).filter(Boolean).length;
  const vorher = zaehle(() => true);
  const nachher = zaehle((_, i) => !satz.weg.has(i));
  $('rundentitel').textContent = nachher === vorher ? `${vorher} Wörter` : `${vorher} → ${nachher} Wörter`;
}

// ---------- Werfen ----------

// Die Bühne meldet jeden Wurf; die Antwort des Servers kommt an, während der Baum fliegt
buehne.beiWurf = (art, id) => {
  if (z?.phase !== 'welle') return false;
  if (art === 'brett') {
    if (!satz?.offen) return false;
    const p = werten('wurf', { item: satz.it.id, teil: id });
    satz.unterwegs.push(p);
    return p;
  }
  if (z.art === 'paare') {
    const [item, teil] = id.split('#');
    if (!paar?.offen || paar.it.id !== item) return false;
    paar.offen = false;
    return werten('wurf', { item, teil: Number(teil) });
  }
  return werten('wurf', { item: id, teil: 0 });
};

buehne.beiTreffer = (art, id, r, ort) => {
  werte(r);
  if (r.slop) {
    navigator.vibrate?.(40);
    const serie = serienruf(r.serie);
    if (serie) knall(serie, { art: 'serie', mehr: `${r.serie} in Serie` });
    else knall(entsorgt(), { ...ort, mehr: `+${r.punkte}` });
    if (art === 'brett' && satz) {
      satz.weg.add(id);
      wortzahl();
    }
  } else {
    navigator.vibrate?.([30, 40, 30]);
    ruf(String(r.punkte || 'Aua!'), 'schlecht', ort);
  }
  if (art !== 'wort') return;
  const [item, teil] = id.split('#');
  const it = z.items?.find((x) => x.id === item);
  if (!it) return;
  if (z.art === 'paare') {
    const anderer = `${item}#${1 - teil}`;
    buehne.loeseWort(anderer, r.slop ? 'durch' : 'aetsch');
    hinweis(r.slop ? 'Blender erwischt!' : 'Das war der Echte.', r.warum, r.slop ? 'gut' : 'schlecht', 3000);
  } else if (!r.slop) hinweis(`„${it.teile[0]}“ sagt etwas.`, r.warum, 'schlecht', 3000);
};

// Ein Wort erreicht die Abgabe
buehne.beiAnkunft = async (id) => {
  const it = z.items?.find((x) => x.id === id);
  const r = await werten('abgabe', { item: id });
  const ort = buehne.ortWort(id);
  if (!r) return buehne.loeseWort(id, 'durch');
  werte(r);
  buehne.loeseWort(id, r.verpasst ? 'aetsch' : 'durch');
  if (r.verpasst) {
    hinweis(`„${it?.teile[0]}“ ist durchgerutscht.`, r.warum, 'schlecht', 2800);
  } else {
    ruf(`+${r.punkte}`, 'gut', ort);
    if (serienruf(r.serie)) knall(serienruf(r.serie), { art: 'serie', mehr: `${r.serie} in Serie` });
  }
  return undefined;
};

async function paarVerpasst(p) {
  p.offen = false;
  const r = await werten('abgabe', { item: p.it.id });
  if (!r) return p.it.teile.forEach((_, i) => buehne.loeseWort(`${p.it.id}#${i}`, 'durch'));
  werte(r);
  r.slop.forEach((s, i) => buehne.loeseWort(`${p.it.id}#${i}`, s ? 'aetsch' : 'durch'));
  hinweis(`Der Blender war „${p.it.teile[r.slop.indexOf(true)]}“.`, r.warum, 'schlecht', 3000);
  return undefined;
}

$('abgeben').addEventListener('click', abgeben);

async function abgeben() {
  if (!satz?.offen) return;
  const s = satz;
  s.offen = false;
  $('abgeben').hidden = true;
  await Promise.all(s.unterwegs);
  const r = await werten('abgabe', { item: s.it.id });
  if (satz !== s || z.phase !== 'welle') return;
  if (!r) {
    hinweis('Nicht gewertet', 'Der Server hat nicht geantwortet.', 'schlecht', 3000);
    return;
  }
  werte(r);
  setTimeout(() => {
    if (satz !== s) return;
    buehne.zeigeLoesung(r.slop);
    if (r.sauber) knall('Sauber!', { art: 'gut', mehr: `+${r.punkte}`, y: innerHeight * 0.3 });
    const titel = r.verpasst ? 'Da war noch Slop.' : r.rest ? 'Slop ist raus.' : 'Es bleibt nichts übrig.';
    hinweis(titel, r.warum, r.verpasst ? 'schlecht' : 'gut');
  }, 450);
}
