import { Buehne } from './szene.js';
import { ton, tonAn, musikAn, musikAus } from './ton.js';
import { $, ansage, el, entsorgt, knall, merke, ruf, zahl } from './effekte.js';
import { rennen, rennenAus, rennuhr, textRueckblick } from './rennen.js';
import qrcode from './vendor/qrcode.mjs';

// Der Schlüssel der Spielleitung kommt aus der Adresse und verschwindet dort sofort,
// damit er auf dem Beamer nicht zu lesen ist.
if (location.hash.length > 1) {
  sessionStorage.setItem('leitung', decodeURIComponent(location.hash.slice(1)));
  history.replaceState(null, '', location.pathname + location.search);
}
const key = sessionStorage.getItem('leitung') ?? '';
const buehne = new Buehne($('bild'), { beamer: true });
let z = null;
let liste = { anzahl: 0, top: [] };
let versatz = 0;
let gezeigt = new Set();
let sprueche = [];
let tonLaeuft = false;

const jetzt = () => Date.now() + versatz;
buehne.jetzt = jetzt;
buehne.beiHapps = () => ton.happs();

// ---------- Adresse und QR-Code ----------

fetch('api/info').then((r) => r.json()).then((info) => {
  sprueche = info.sprueche;
  const ziel = new URL('.', location.href);
  if (['localhost', '127.0.0.1'].includes(ziel.hostname) && info.lan) ziel.hostname = info.lan;
  ziel.hash = '';
  $('adresse').textContent = ziel.href.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const q = qrcode(0, 'M');
  q.addData(ziel.href);
  q.make();
  $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  if (z?.phase === 'lobby') anzeigen();
});

// ---------- Verbindung ----------

const quelle = new EventSource('api/events');
quelle.addEventListener('zustand', (e) => {
  const neu = JSON.parse(e.data);
  const gleich = z && z.phase === neu.phase && z.start === neu.start && neu.phase === 'welle';
  z = neu;
  versatz = neu.jetzt - Date.now();
  if (gleich) return;
  gezeigt = new Set();
  anzeigen();
});
quelle.addEventListener('plan', (e) => {
  const plan = JSON.parse(e.data);
  if (z?.phase !== 'welle' || z.start !== plan.start) return;
  z.ende = plan.ende;
  for (const [id, start, dauer] of plan.items) Object.assign(z.items.find((x) => x.id === id) ?? {}, { start, dauer });
});
quelle.addEventListener('rangliste', (e) => {
  liste = JSON.parse(e.data);
  rangliste();
});
quelle.addEventListener('aufloesung', (e) => aufloesen(JSON.parse(e.data)));

async function leitung(aktion, mehr) {
  const r = await fetch('api/leitung', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, aktion, ...mehr }),
  });
  return r.ok;
}
leitung('pruefen').then((darf) => { $('leitung').hidden = !darf; });

$('weiter').addEventListener('click', () => leitung('weiter'));
$('neu').addEventListener('click', (e) => {
  // zweiter Klick bestätigt
  if (e.target.dataset.sicher) leitung('neu');
  e.target.dataset.sicher = e.target.dataset.sicher ? '' : '1';
  e.target.textContent = e.target.dataset.sicher ? 'Wirklich? Punkte weg' : 'Neues Spiel';
  setTimeout(() => {
    e.target.dataset.sicher = '';
    e.target.textContent = 'Neues Spiel';
  }, 3000);
});
$('ton').addEventListener('click', () => {
  tonLaeuft = tonAn(!tonLaeuft);
  $('ton').textContent = tonLaeuft ? 'Ton aus' : 'Ton an';
  musik();
});
addEventListener('keydown', (e) => {
  if (e.repeat || $('leitung').hidden) return;
  if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'PageDown') {
    e.preventDefault();
    leitung('weiter');
  }
});

function musik() {
  musikAus();
  if (!tonLaeuft || !z) return;
  if (z.phase === 'welle') musikAn(z.boss ? 0.105 : 0.125);
  else if (z.phase === 'lobby' || z.phase === 'finale') musikAn(0.15);
}

// ---------- Bestenliste ----------

const zeilen = new Map();
function rangliste() {
  $('anzahl').textContent = liste.anzahl;
  const schritt = parseFloat(getComputedStyle(document.querySelector('.beamer')).getPropertyValue('font-size')) * 1.65;
  const platz = Math.max(3, Math.floor($('liste').clientHeight / schritt));
  const oben = liste.top.slice(0, platz);
  for (const [id, li] of zeilen) {
    if (!oben.some((p) => p.id === id)) {
      li.remove();
      zeilen.delete(id);
    }
  }
  oben.forEach((p, i) => {
    let li = zeilen.get(p.id);
    if (!li) {
      li = el('li');
      li.append(el('i'), el('span'), el('em'), el('b'));
      li.title = 'Anklicken ersetzt den Namen';
      li.addEventListener('click', () => leitung('umbenennen', { id: p.id }));
      zeilen.set(p.id, li);
      $('liste').append(li);
    }
    li.style.transform = `translateY(${i * schritt}px)`;
    li.className = i < 3 ? `p${i + 1}` : '';
    const [rang, name, serie, punkte] = li.children;
    rang.textContent = i + 1;
    name.textContent = p.name;
    serie.textContent = p.serie >= 3 ? `${p.serie}er` : '';
    if (punkte.textContent !== zahl(p.punkte)) {
      punkte.textContent = zahl(p.punkte);
      punkte.classList.remove('neu');
      void punkte.offsetWidth;
      punkte.classList.add('neu');
    }
  });
  tonnenzaehler(liste.tonne ?? 0);
  if (liste.rennen && z?.phase === 'welle') {
    const neu = rennen(liste.rennen);
    if (neu.abgegeben > 0) ton.gut();
    if (neu.durchgefallen > 0) ton.aetsch();
  }
  if (liste.boss !== undefined) {
    $('bossbalken').querySelector('i').style.width = `${liste.boss * 100}%`;
    if (liste.boss === 0 && !bossGefallen) {
      bossGefallen = true;
      knall('T-1000-Wörter gefällt!', { art: 'riesig', mehr: 'Auf null gekürzt' });
      ton.fanfare();
    }
  }
}

// Gemeinsamer Zähler; bei runden Zahlen feiert der ganze Saal
const MARKEN = [25, 50, 100, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000];
let tonne = null;
let bossGefallen = false;
function tonnenzaehler(n) {
  if (tonne !== null && n > tonne) {
    const marke = MARKEN.findLast((m) => m > tonne && m <= n);
    if (marke && z?.phase === 'welle') {
      knall(`${zahl(marke)}-mal Slop entsorgt!`, { art: 'riesig', mehr: 'Die Tonne dankt', y: z.art === 'paare' ? buehne.h * 0.72 : undefined });
      ton.fanfare();
    }
    $('tonne').animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 260);
  }
  tonne = n;
  $('tonne').textContent = zahl(n);
}
new ResizeObserver(rangliste).observe($('liste'));

// ---------- Anzeige ----------

function anzeigen() {
  const tafel = $('tafel');
  const welle = z.phase === 'welle';
  tafel.replaceChildren();
  tafel.className = z.phase;
  rennenAus();
  document.body.classList.toggle('text', z.phase === 'rueckblick' && Boolean(z.text));
  tafel.hidden = welle;
  $('kopf').hidden = !welle;
  bossGefallen = false;
  $('rundentitel').textContent = z.boss ? 'T-1000-Wörter' : z.titel ?? '';
  $('bossbalken').hidden = !(welle && z.boss);
  $('antwort').hidden = true;
  $('ansage').hidden = true;
  $('rufe').replaceChildren();
  $('einladung').classList.toggle('gross', z.phase === 'lobby');
  document.body.classList.toggle('boss', Boolean(z.boss) && welle);
  buehne.modus(welle ? z.art : 'show');
  buehne.vortrag = z.phase === 'erklaerung';
  $('weiter').textContent = {
    lobby: 'Start', welle: 'Überspringen', rueckblick: 'Weiter: Erklärung', finale: 'Ende',
  }[z.phase] ?? `Weiter: ${z.naechste}`;
  $('weiter').disabled = z.phase === 'finale';

  if (z.phase === 'lobby') {
    const h = el('h1', 'logo');
    h.append(el('span', '', 'Der'), 'Terminikolaus');
    tafel.append(h, el('p', 'spruch', `„${sprueche[0] ?? 'Hasta la vista, Floskel.'}“`));
  }
  if (z.phase === 'rueckblick' && z.text) textRueckblick(tafel, z.text);
  else if (z.phase === 'rueckblick') {
    if (z.bossBesiegt !== undefined) {
      tafel.append(el('h2', '', z.bossBesiegt
        ? 'Gekürzt! Übrig bleibt: Frohe Weihnachten.'
        : 'Der T-1000-Wörter entkommt ins nächste Semester.'));
    }
    block(tafel, 'Am häufigsten durchgerutscht', z.uebersehen, (t) => `${100 - t.quote} %`, 'slop');
    block(tafel, 'Zu Unrecht getroffen', z.unschuldig, (t) => `${t.quote} %`, 'gut');
    if (!z.uebersehen.length && !z.unschuldig.length) tafel.append(el('h2', '', 'Kein einziger Fehler.'));
  }
  if (z.phase === 'erklaerung') tafel.append(...merke(z.merke));
  if (z.phase === 'finale') {
    tafel.append(el('h1', 'logo', 'Bescherung'));
    const podest = el('div', 'podest');
    for (const i of [1, 0, 2]) {
      const p = liste.top[i];
      if (!p) continue;
      const s = el('div', `p${i + 1}`);
      s.append(el('span', '', p.name), el('b', '', zahl(p.punkte)), el('i', '', i + 1));
      podest.append(s);
    }
    tafel.append(podest, el('p', 'spruch', '„Ich komme wieder. Mit Quellenangabe.“'));
    ton.fanfare();
  }
  musik();
}

function block(ziel, titel, teile, quote, art) {
  if (!teile.length) return;
  const spalte = el('div', `spalte ${art}`);
  spalte.append(el('h3', '', titel));
  ziel.append(spalte);
  for (const t of teile) {
    const r = el('div', `fund ${art}`);
    const text = el('div');
    text.append(el('strong', '', t.text), el('small', '', t.warum));
    r.append(el('b', '', quote(t)), text);
    spalte.append(r);
  }
}

setInterval(() => {
  if (z?.phase === 'lobby' && sprueche.length) {
    const s = $('tafel').querySelector('.spruch');
    if (s) s.textContent = `„${sprueche[Math.floor(Date.now() / 5000) % sprueche.length]}“`;
  }
}, 1000);

setInterval(() => {
  if (z?.phase !== 'welle') return undefined;
  const t = jetzt();
  const bis = z.start - t;
  if (bis > 0) {
    const n = Math.ceil(bis / 1000);
    if (ansage(z, n) && n <= 3) ton.tick();
    return undefined;
  }
  $('ansage').hidden = true;
  if (z.art === 'woerter') {
    z.items.forEach((it, i) => {
      if (gezeigt.has(it.id) || t < it.start || t > it.start + it.dauer * 0.6) return;
      gezeigt.add(it.id);
      buehne.neuesWort(it.id, it.teile[0], i, it.start, it.dauer);
    });
    return zeitbalken((z.ende - t) / (z.ende - z.start));
  }
  if (z.art === 'thesis') {
    rennuhr(t);
    return zeitbalken((z.items[0].start + z.items[0].dauer - t) / z.items[0].dauer);
  }
  const it = z.items.find((x) => t >= x.start && t < x.start + x.dauer);
  if (!it) return zeitbalken(0);
  if (!gezeigt.has(it.id)) {
    gezeigt.add(it.id);
    $('antwort').hidden = true;
    if (z.art === 'paare') buehne.neuesPaar(it.id, it.teile, z.items.indexOf(it), it.start);
    else buehne.zeigeSatz(it.teile, z.boss);
  }
  return zeitbalken((it.start + it.dauer - t) / it.dauer);
}, 60);

function zeitbalken(a) {
  const i = $('zeit').firstElementChild;
  i.style.transform = `scaleX(${Math.max(0, Math.min(1, a))})`;
  i.classList.toggle('knapp', a < 0.3);
}

// Der Terminikolaus auf dem Beamer wirft erst, wenn die Zeit für das Item um ist
async function aufloesen({ id, slop, quote, antworten, rest, warum }) {
  if (z?.phase !== 'welle') return;
  const level = z.start;
  const noch = () => z.phase === 'welle' && z.start === level;
  const treffen = async (art, ziel, q) => {
    ton.wurf();
    await buehne.wirfAuf(art, ziel);
    if (!noch()) return;
    const ort = art === 'wort' ? buehne.ortWort(ziel) : buehne.ortBrett(ziel);
    if (art === 'wort') buehne.loeseWort(ziel, 'boom');
    else buehne.entferneBrett(ziel);
    ton.boom();
    knall(entsorgt(), { ...ort, mehr: antworten ? `${q} % getroffen` : '' });
  };

  if (z.art === 'saetze') {
    for (const [i, s] of slop.entries()) {
      if (s && noch()) await treffen('brett', i, quote[i]);
    }
    if (!noch()) return;
    buehne.zeigeLoesung(slop);
    antwortzeile(rest ? warum : `Es bleibt nichts übrig. ${warum}`, '');
    return;
  }
  slop.forEach((s, i) => {
    const ziel = z.art === 'paare' ? `${id}#${i}` : id;
    if (s) return treffen('wort', ziel, quote[i]);
    const ort = buehne.ortWort(ziel);
    buehne.loeseWort(ziel, 'durch');
    if (quote[i] > 0) ruf(`${quote[i]} % daneben`, 'schlecht', { x: Math.min(Math.max(ort.x, buehne.b * 0.38), buehne.b * 0.7), y: buehne.vorn - 10 });
    return undefined;
  });
  if (z.art === 'paare') antwortzeile(warum, '');
}

function antwortzeile(gross, klein) {
  const a = $('antwort');
  a.className = 'gut';
  a.replaceChildren(el('b', '', gross), el('span', '', klein));
  a.hidden = false;
  if (z.art === 'saetze') buehne.hebeSatz(a.getBoundingClientRect().top);
}
