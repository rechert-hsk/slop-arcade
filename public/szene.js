// Bühne: gezeichnetes 2D-Bild auf einer Leinwand, ohne WebGL. Tiefe entsteht durch Größe
// und Höhe im Bild: s = 0 an der Fabrik am Horizont, s = 1 vorn am Abgabeschlitz.

import {
  F, FARBEN, KOERPERBAUTEN, LESESCHRIFT, SCHRIFT, TINTE, WURFHAND, baum, blase, hintergrund, roboter, schild, schildhoehe, schneekante,
  standschatten, terminikolaus, tonne, umbrechen, werfer,
} from './figuren.js';

const zufall = (liste) => liste[Math.floor(Math.random() * liste.length)];
const mische = (a, b, k) => a + (b - a) * k;
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
const BLECH = [F.stahl, '#dfe7ee', F.gelb];
const MANTEL = [F.rot, F.gruen, F.rot, F.blau, F.rot, F.orange, F.rosa];

// Letzte Worte
const LETZTE = [
  'Aber … meine Synergien!', 'Ich war so ganzheitlich!', 'Das ist nicht zielführend!', 'Mein Mehrwert!',
  'Da bin ich ganz bei dir!', 'Ich eskaliere das!', 'Auf Augenhöhe, bitte!', 'Ich habe Potenzial!', 'Wie disruptiv!',
  'Das nehme ich mit!', 'Ich bin doch agil!',
];
const EMPOERT = ['Ich bin Inhalt!', 'Ich habe Quellen!', 'Ich bin ein Fachbegriff!', 'Frechheit!', 'Mich braucht man noch!'];
const AETSCH = ['Ätsch!', 'Ich komme in die Thesis!', 'Eine Seite mehr!', 'Merkt keiner!'];
const NERVOES = ['Nicht das schöne Wort!', 'Das war mein Lieblingsteil!', 'Das bringt Seiten!', 'Und die Mindestlänge?', 'Das klang so klug!'];
const ECHT = ['Ich bin der Echte!', 'Nein, ich!'];

// So lange nach Ablauf läuft ein Wort noch weiter und ist treffbar; der Server nimmt Würfe bis 2,5 s danach an
const NACHLAUF = 500;
const OHNE_FABRIK = ['show', 'thesis'];

export class Buehne {
  constructor(canvas, { beamer = false } = {}) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d', { alpha: false });
    this.beamer = beamer;
    this.name = 'show';
    this.zeit = 0;
    this.letztes = performance.now();
    this.woerter = new Map();
    this.bretter = [];
    this.satz = null;
    this.baeume = []; // fliegende Bäume
    this.muell = []; // Schilder auf dem Weg in die Tonne
    this.raketen = []; // Roboter auf dem Weg in den Himmel
    this.teilchen = [];
    this.sterne = [];
    this.stecken = []; // Bäume, die daneben im Schnee gelandet sind
    this.tonnenZustand = { auf: 0, gefressen: 0, dick: 1, ruelps: -9 };
    this.wurf = 0;
    this.wackeln = 0;
    this.schaerfe = 1; // sinkt auf langsamen Geräten
    this.traege = 0;
    this.jetzt = () => Date.now();
    this.beiWurf = null; // (art, id) => false | Promise<Antwort>
    this.beiTreffer = null; // (art, id, Antwort, Ort)
    this.beiAnkunft = null; // (id)
    this.beiHapps = null; // ()
    this.beiGroesse = null; // ()
    this.flocken = Array.from({ length: 40 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 1.5 + (i % 4), v: 0.05 + (i % 5) * 0.02 }));

    this.groesse();
    new ResizeObserver(() => this.groesse()).observe(canvas.parentElement);
    // Die Leinwand kennt die Schrift erst, wenn sie geladen ist
    Promise.all([`40px ${SCHRIFT}`, `700 40px ${LESESCHRIFT}`].map((f) => document.fonts?.load(f))).then(() => this.groesse()).catch(() => {});
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const k = canvas.getBoundingClientRect();
      this.#tippen(e.clientX - k.left, e.clientY - k.top);
    });
    const schleife = () => {
      this.#bild();
      requestAnimationFrame(schleife);
    };
    requestAnimationFrame(schleife);
  }

  groesse() {
    const { clientWidth: b, clientHeight: h } = this.canvas.parentElement;
    if (!b || !h) return;
    this.b = b;
    this.h = h;
    // Höchstens 2,2 Millionen Bildpunkte, auch auf großen Bildschirmen
    this.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (b * h))) * this.schaerfe;
    this.canvas.width = Math.round(b * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    const a = b / h;
    const hoch = a < 0.8;
    this.hoch = hoch;
    const flach = !this.beamer && !hoch && h < 500; // Handy quer
    this.flach = flach;
    // Kamera-Aussparung: die breitere Seite gilt für beide, damit die Mitte stimmt
    const innen = getComputedStyle(this.canvas.parentElement);
    this.rand = Math.max(parseFloat(innen.paddingLeft) || 0, parseFloat(innen.paddingRight) || 0);
    const nutz = b - 2 * this.rand;
    this.kopfzeile = this.beamer ? h * 0.125 : flach ? 54 : 98;
    this.bahnen = hoch ? 2 : !flach && a < 1.5 ? 3 : 4;

    // Vordergrund: links der Werfer, rechts die Tonne
    const heldH = flach ? klemme(h * 0.24, 62, 100) : klemme(h * (hoch ? 0.215 : 0.26), 100, 280);
    this.heldK = heldH / 255;
    this.heldX = hoch || flach ? this.rand + 102 * this.heldK : Math.max(120 * this.heldK, b * 0.1);
    this.heldY = h + 48 * this.heldK;
    this.tonneK = (heldH * 0.82) / 190;
    this.tonneX = b - 84 * this.tonneK - (hoch || flach ? this.rand + 2 : b * 0.035);
    this.tonneY = h - 14 * this.tonneK;

    this.horizont = Math.round(h * (hoch ? 0.25 : 0.32));
    this.vorn = h - heldH * 0.84;
    // Im flachen Bild sind die Schilder im Verhältnis zum Roboter größer, damit die Schrift lesbar bleibt
    this.bahn = flach ? nutz / 4 : Math.min(b / this.bahnen, h * 0.52);
    this.k = Math.min(this.bahn / (flach ? 440 : 274), (this.vorn - this.kopfzeile) / (flach ? 390 : 345)); // Größe eines Roboters ganz vorn
    this.kPaar = flach ? Math.min(nutz / 940, (this.vorn - this.kopfzeile) / 390) : this.k;
    for (const w of this.woerter.values()) this.#einrichten(w);

    this.fabrikB = Math.min(b * 0.34, 330, this.horizont * 1.12);
    this.#kulisse();
    if (this.satz) {
      this.satz.grenze = undefined;
      this.#satzLayout(true);
    }
    this.beiGroesse?.();
  }

  // Auf Start- und Ergebnisseiten steht dort das Logo, deshalb ohne Fabrik
  #kulisse() {
    const { b, h } = this;
    this.bg ??= document.createElement('canvas');
    this.bg.width = this.canvas.width;
    this.bg.height = this.canvas.height;
    const c = this.bg.getContext('2d');
    c.scale(this.dpr, this.dpr);
    const halb = this.bahn * this.bahnen * 0.5;
    this.mitFabrik = !OHNE_FABRIK.includes(this.name);
    hintergrund(c, {
      b, h, horizont: this.horizont, vorn: this.vorn, fabrikB: this.fabrikB, mitFabrik: this.mitFabrik, wegX: (s) => 14 + halb * this.#faecher(s),
    });
  }

  // Der Weg öffnet sich gleich hinter der Fabrik, damit die Schilder sich nicht verdecken
  #heldY() {
    return this.heldY + (this.name === 'saetze' ? 62 * this.heldK : 0);
  }

  #faecher(s) {
    return 1 - (1 - Math.min(1, s)) ** (this.flach ? 5 : 2.4);
  }

  #punkt(x, s) {
    return { x: this.b / 2 + x * this.#faecher(s), y: this.horizont + (this.vorn - this.horizont) * s };
  }

  modus(name) {
    this.name = name;
    if (name !== 'saetze') this.raeumeSatz();
    if (name !== 'woerter' && name !== 'paare') this.woerter.clear();
    this.stecken = [];
    if (this.mitFabrik === OHNE_FABRIK.includes(name)) this.#kulisse();
  }

  // ----- Wörter und Paare -----

  #neu(id, text, nr, mehr) {
    const typ = nr % KOERPERBAUTEN;
    const w = {
      id,
      text,
      nr,
      aussehen: { typ, blech: BLECH[nr % 3], mantel: MANTEL[(nr * 3) % 7], takt: nr * 1.7 },
      fuss: schildhoehe(typ),
      status: 'kommt',
      stil: 'normal',
      miene: 'normal',
      s: 0.1,
      ...mehr,
    };
    this.#einrichten(w);
    this.woerter.set(id, w);
  }

  // Schild und Bahn hängen vom Format ab und gelten nach dem Drehen des Handys neu
  #einrichten(w) {
    const { flach } = this;
    const platz = flach ? (w.steht ? 420 : 390) : w.steht ? 330 : 234;
    const hoechstens = flach ? 150 : 112;
    let px = flach ? 88 : w.steht ? 58 : 62;
    let u = umbrechen(w.text, px, platz);
    while (px > 22 && (u.breite > platz || u.zeilen.length > 3 || u.zeilen.length * px > hoechstens)) u = umbrechen(w.text, --px, platz);
    w.tafel = { zeilen: u.zeilen, px, b: klemme(u.breite + 34, 178, platz + 34), h: Math.max(74, u.zeilen.length * px * 1.04 + 28) };
    if (w.steht) w.gross = this.hoch && w.seite < 0 ? 1.95 : 1;
    else w.bahn = { 2: [0, 1], 3: [1, 0, 2], 4: [1, 3, 0, 2] }[this.bahnen][w.nr % this.bahnen];
  }

  neuesWort(id, text, nr, start, dauer) {
    this.#neu(id, text, nr, { start, dauer });
  }

  // Doppelgänger: gleicher Körperbau, gleicher Mantel
  neuesPaar(id, texte, nr, start) {
    texte.forEach((t, i) => this.#neu(`${id}#${i}`, t, nr, {
      start, dauer: 1300, steht: true, seite: i ? 1 : -1, rede: { text: ECHT[i], von: this.zeit + 1.2 + i * 0.9, bis: this.zeit + 2.6 + i * 0.9 },
    }));
  }

  #kWort(w) {
    // Der hintere Doppelgänger ist vergrößert; auf dem Weg nach vorn verliert sich das
    const gross = mische(w.gross ?? 1, 1, klemme((w.s - 0.45) / 0.55, 0, 1));
    const k = (w.steht ? this.kPaar : this.k) * w.s * gross;
    // Das Schild bleibt unter der Kopfzeile
    return w.y ? Math.min(k, Math.max(0.05, (w.y - this.kopfzeile - 8) / (w.fuss + w.tafel.h))) : k;
  }

  #bahnX(w) {
    if (w.steht) {
      // Im Hochformat stehen die Doppelgänger versetzt, damit die Schilder breiter sein können
      const rand = this.b / 2 - (w.tafel.b / 2) * this.#kWort(w) - 8;
      return w.seite * (this.hoch ? Math.min(rand / this.#faecher(w.s), this.b * 0.25) : this.flach ? this.bahn : Math.min(this.b * 0.25, this.k * 194));
    }
    return (w.bahn - (this.bahnen - 1) / 2) * this.bahn;
  }

  // Wie weit ein Wort vorrücken darf: Sein Schild bleibt über dem Schild des Vordermanns in derselben Bahn
  #abstand(w, s) {
    let grenze = Infinity;
    for (const v of this.woerter.values()) {
      if (v === w || v.steht || v.bahn !== w.bahn || v.start >= w.start || !v.y || v.springt) continue;
      grenze = Math.min(grenze, v.y - (v.fuss + v.tafel.h) * this.#kWort(v) - (this.hoch ? 26 : 6));
    }
    const unterkante = (q) => {
      const { y } = this.#punkt(0, q);
      return y - w.fuss * this.#kWort({ ...w, s: q, y });
    };
    while (s > 0.2 && unterkante(s) > grenze) s -= 0.01;
    return s;
  }

  // Körpermitte: Platz für Knall und Punkte, ohne das Schild zu verdecken
  ortWort(id) {
    const w = this.woerter.get(id);
    return w ? { x: w.x, y: w.y - w.fuss * 0.42 * this.#kWort(w) } : null;
  }

  #schildmitte(id) {
    const w = this.woerter.get(id);
    return w ? { x: w.x, y: w.y - (w.fuss + w.tafel.h / 2) * this.#kWort(w) } : null;
  }

  // boom: Slop fliegt weg; aua: gutes Wort getroffen; durch: zur Abgabe; aetsch: Slop kommt durch
  loeseWort(id, was) {
    const w = this.woerter.get(id);
    if (!w || w.status === 'durch' || w.status === 'aua') return;
    if (was === 'boom') {
      const k = this.#kWort(w);
      const o = this.#schildmitte(id);
      this.konfetti(o.x, o.y, 34);
      this.wackeln = 0.3;
      this.#insTonne(w.tafel, o.x, o.y, k);
      this.raketen.push({
        w, x: w.x, y: w.y, k, t: 0, zx: this.b * (0.12 + Math.random() * 0.6), zy: this.horizont * (0.25 + Math.random() * 0.3), text: zufall(LETZTE),
      });
      this.woerter.delete(id);
      return;
    }
    w.status = was === 'aua' ? 'aua' : 'durch';
    w.seit = this.zeit;
    w.s0 = w.s;
    if (was === 'aua') {
      Object.assign(w, { miene: 'sauer', stil: 'gut', rede: { text: zufall(EMPOERT), von: this.zeit, bis: this.zeit + 1.3 } });
      this.konfetti(w.x, w.y - w.fuss * this.#kWort(w), 14, [F.gruen, '#14744a']);
      this.wackeln = 0.15;
    } else if (was === 'aetsch') {
      Object.assign(w, { miene: 'aetsch', stil: 'slop', rede: { text: zufall(AETSCH), von: this.zeit, bis: this.zeit + 1.2 } });
    } else Object.assign(w, { miene: 'froh', stil: 'gut' });
  }

  // ----- Sätze: eine Mauer aus Satzteilen, obendrauf der Bauarbeiter -----

  zeigeSatz(teile, boss = false) {
    this.raeumeSatz();
    const n = teile.length;
    this.satz = {
      teile, boss, seit: this.zeit, schrumpf: 1, miene: 'normal', rede: null, landet: 0.35 + n * 0.09,
      aussehen: boss
        ? { typ: 2, blech: '#dfe7ee', mantel: '#9fb0be', boss: true }
        : { typ: zufall([0, 1, 2]), blech: zufall(BLECH), mantel: zufall([F.orange, F.rot, F.blau]), helm: true },
    };
    // Die unterste Reihe liegt zuerst
    this.bretter = teile.map((text, i) => ({ i, text, stil: 'normal', zittern: 0, ab: this.zeit + 0.1 + (n - 1 - i) * 0.09 }));
    this.#satzLayout(true);
    for (const q of this.bretter) q.y -= this.h;
  }

  // Ordnet die übrigen Teile zu einer bündigen Mauer; die Schriftgröße gilt für den ganzen Satz
  // Die Mauer rückt über die Erklärung, deren Oberkante bei y liegt
  hebeSatz(y) {
    if (!this.satz) return;
    this.satz.grenze = y - 8;
    this.#satzLayout();
  }

  #satzLayout(neu = false) {
    const breite = this.flach ? this.b - 2 * this.rand - 20 : Math.min(this.b - (this.hoch ? 18 : 60), Math.max(660, this.h * 1.15));
    // Im flachen Bild steht die Mauer direkt über dem Knopf „Abgeben“
    const unten = Math.min(this.flach ? this.h - 66 : this.#heldY() + (WURFHAND[1] - 166) * this.heldK, this.satz.grenze ?? Infinity);
    const boss = this.satz.boss;
    const oben = this.kopfzeile + (boss && this.beamer ? this.h * 0.04 : 0);
    const platz = unten - oben;
    const fuge = 5;
    const reihen = (liste) => {
      const r = [];
      let x = Infinity;
      for (const q of liste) {
        if (x + q.nb > breite) {
          r.push([]);
          x = 0;
        }
        r.at(-1).push(q);
        x += q.nb + fuge;
      }
      return r;
    };
    const hoehe = (r) => r.reduce((s, z) => s + Math.max(...z.map((q) => q.h)) + q0 + fuge, 0);
    let q0 = 0;
    if (neu) {
      for (let px = Math.round(klemme(this.b * 0.042 + 12, 24, 50)); ; px--) {
        q0 = Math.max(5, px * 0.2);
        for (const q of this.bretter) {
          const u = umbrechen(q.text, px, breite - px * 1.1, true);
          Object.assign(q, { px, lesen: true, zeilen: u.zeilen, nb: u.breite + px * 1.1, h: u.zeilen.length * px * 1.16 + px * 0.55 });
        }
        // Lesbarkeit geht vor: Für kleine Schrift darf die Mauer höher werden
        const anteil = this.flach ? 0.8 : px > (this.beamer ? 36 : 23) ? (boss ? 0.52 : 0.6) : 0.78;
        // Im Breitformat lieber einzeilige Teile in etwas kleinerer Schrift
        if (!this.hoch && px > (this.beamer ? 40 : 28) && this.bretter.some((q) => q.zeilen.length > 1)) continue;
        if (px <= 16 || hoehe(reihen(this.bretter)) <= platz * anteil) break;
      }
    }
    const da = reihen(this.bretter.filter((q) => !q.weg));
    q0 = Math.max(5, (this.bretter[0]?.px ?? 20) * 0.2);
    const natuerlich = da.map((z) => z.reduce((s, q) => s + q.nb + fuge, -fuge));
    const voll = Math.max(0, ...natuerlich);
    let y = unten - hoehe(da);
    this.satz.oben = y;
    const k = klemme((y - oben - 8) / (schildhoehe(this.satz.aussehen.typ) + 18), 0.28, this.k * (boss ? 1.35 : 1.1));
    this.satz.k = neu ? k : Math.min(k, this.satz.k);
    if (neu) this.satz.y = y - this.h;
    da.forEach((zeile, r) => {
      const h = Math.max(...zeile.map((q) => q.h));
      const soll = Math.min(voll, natuerlich[r] * 1.7);
      const mehr = (soll - natuerlich[r]) / zeile.length;
      let x = (this.b - soll) / 2;
      for (const q of zeile) {
        q.zb = q.nb + mehr;
        q.zh = h;
        q.zx = x + q.zb / 2;
        q.zy = y + h / 2;
        if (neu) Object.assign(q, { x: q.zx, y: q.zy, b: q.zb });
        x += q.zb + fuge;
      }
      y += h + q0 + fuge;
    });
  }

  raeumeSatz() {
    this.bretter = [];
    this.satz = null;
  }

  ortBrett(i) {
    const q = this.bretter[i];
    return q ? { x: q.x, y: q.y } : null;
  }

  // Slop fliegt in die Tonne, die Mauer rückt zusammen, der Bauarbeiter sackt ab
  entferneBrett(i) {
    const q = this.bretter[i];
    if (!q || q.weg) return;
    q.weg = true;
    this.konfetti(q.x, q.y, 26);
    this.wackeln = 0.22;
    this.#insTonne({ ...q }, q.x, q.y, 1);
    this.#satzLayout();
    const s = this.satz;
    s.miene = 'angst';
    if (s.boss) s.schrumpf *= 0.88;
    s.rede = { text: zufall(NERVOES), von: this.zeit, bis: this.zeit + 1.6 };
    s.ruhig = this.zeit + 1.8;
  }

  // Getroffener Inhalt bleibt stehen
  sperreBrett(i) {
    const q = this.bretter[i];
    if (!q) return;
    q.stil = 'gut';
    q.fest = true;
    q.zittern = 1;
    this.satz.miene = 'sauer';
    this.satz.rede = { text: 'Das war Inhalt!', von: this.zeit, bis: this.zeit + 1.6 };
    this.satz.ruhig = this.zeit + 1.8;
  }

  // Nach der Abgabe: übersehener Slop wird rot und fliegt raus, der Rest wird grün
  zeigeLoesung(slop) {
    const s = this.satz;
    if (!s) return;
    const uebrig = this.bretter.filter((q) => slop[q.i] && !q.weg);
    for (const q of this.bretter) {
      if (slop[q.i]) {
        q.stil = 'slop';
        q.zittern = 1;
      } else q.stil = 'gut';
    }
    if (uebrig.length) Object.assign(s, { miene: 'aetsch', rede: { text: 'Da war noch Slop!', von: this.zeit, bis: this.zeit + 1.5 }, ruhig: this.zeit + 1.6 });
    uebrig.forEach((q, n) => setTimeout(() => this.satz === s && this.entferneBrett(q.i), 1500 + n * 260));
    setTimeout(() => {
      if (this.satz !== s) return;
      if (slop.every(Boolean)) this.#traegerWeg();
      else Object.assign(s, { miene: 'froh', rede: null, ruhig: Infinity });
    }, uebrig.length ? 1900 + uebrig.length * 260 : 500);
  }

  #traegerWeg() {
    const s = this.satz;
    s.leer = true;
    const k = s.k * s.schrumpf;
    this.konfetti(this.b / 2, s.y - 120 * k, 40);
    this.raketen.push({ w: { aussehen: s.aussehen }, x: this.b / 2, y: s.y, k, t: 0, zx: this.b * 0.2, zy: this.horizont * 0.3, text: 'Ich war nur Luft!' });
  }

  // ----- Werfen -----

  #tippen(x, y) {
    if (this.beamer || !this.beiWurf || this.name === 'show' || this.wurf > 0.55) return;
    const brett = this.bretter.find((q) => !q.weg && !q.fest && !q.ziel && Math.abs(x - q.x) < q.b / 2 + 3 && Math.abs(y - q.y) < q.zh / 2 + 5);
    if (brett) return this.#werfen('brett', brett.i);
    // Von vorn nach hinten, mit Schild und Körper. Wer gerade abgesprungen ist, fängt den Wurf
    // noch kurz ab: Er galt ihm und darf nicht beim Wort dahinter landen.
    const da = [...this.woerter.values()].filter((w) => w.status !== 'durch' || this.zeit - w.seit < 0.7).sort((a, b) => b.s - a.s);
    const abstand = (w) => {
      const k = this.#kWort(w);
      return Math.hypot(Math.max(0, Math.abs(x - w.x) - (w.tafel.b / 2) * k), Math.max(0, y - w.y, w.y - (w.fuss + w.tafel.h) * k - y));
    };
    // Knapp daneben zählt für das nächste Wort
    const wort = da.find((w) => abstand(w) < 12) ?? da.filter((w) => abstand(w) < 32).sort((a, b) => abstand(a) - abstand(b))[0];
    if (wort?.status === 'kommt') return this.#werfen('wort', wort.id);
    if (wort) {
      this.#flug(() => ({ x, y, k: 0.4 }));
      return undefined;
    }
    // Daneben: Der Baum bleibt im Schnee stecken
    if (y > this.horizont) {
      this.#flug(() => ({ x, y, k: 0.4 })).then(() => {
        this.stecken.push({ x, y, t: 0 });
        this.konfetti(x, y, 8, ['#ffffff', '#bdd7e4']);
      });
    } else this.#flug(() => ({ x, y, k: 0.1 }));
    return undefined;
  }

  async #werfen(art, id) {
    const antwort = this.beiWurf(art, id);
    if (!antwort) return;
    const ziel = art === 'wort' ? this.woerter.get(id) : this.bretter[id];
    if (art === 'wort') Object.assign(ziel, { status: 'ziel', miene: 'angst' });
    else ziel.ziel = true;
    const [r] = await Promise.all([antwort, this.wirfAuf(art, id)]);
    const ort = art === 'wort' ? this.ortWort(id) : { x: ziel.x, y: ziel.y };
    if (art === 'wort') {
      if (!r) Object.assign(ziel, { status: 'kommt', miene: 'normal' });
      else this.loeseWort(id, r.slop ? 'boom' : 'aua');
    } else {
      ziel.ziel = false;
      if (r && this.bretter[id] === ziel) {
        if (r.slop) this.entferneBrett(id);
        else this.sperreBrett(id);
      }
    }
    if (r) this.beiTreffer?.(art, id, r, ort);
  }

  // Wirft einen Baum auf ein Schild und wartet, bis er ankommt
  wirfAuf(art, id) {
    return this.#flug(() => {
      const o = art === 'wort' ? this.#schildmitte(id) : this.ortBrett(id);
      const k = art === 'wort' ? (this.woerter.has(id) ? this.#kWort(this.woerter.get(id)) : this.k * 0.5) : this.heldK * 0.8;
      return o && { ...o, k: Math.max(0.3, k * 0.95) };
    });
  }

  #flug(ziel) {
    this.wurf = 1;
    return new Promise((fertig) => {
      this.baeume.push({
        ziel, fertig, t: 0, letzt: { x: this.b / 2, y: this.horizont, k: 0.3 }, dreh: Math.random() < 0.7 ? 1 : -1,
      });
    });
  }

  #insTonne(tafel, x, y, k) {
    this.muell.push({ tafel, x, y, k, t: 0, dreh: 4 + Math.random() * 5 });
  }

  konfetti(x, y, n, farben = FARBEN) {
    for (let i = 0; i < n && this.teilchen.length < 150; i++) {
      const w = Math.random() * Math.PI * 2;
      const v = (0.3 + Math.random()) * Math.min(this.b, this.h) * 0.7;
      this.teilchen.push({
        x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - this.h * 0.3, r: 4 + Math.random() * 6, d: Math.random() * 6, f: farben[i % farben.length], l: 0.9,
      });
    }
  }

  // ----- Bild -----

  #bild() {
    const nun = performance.now();
    const dauer = nun - this.letztes;
    const dt = Math.min(0.05, dauer / 1000);
    // Bleibt das Bild etwa zwei Sekunden lang unter 35 Bildern je Sekunde, sinkt die Auflösung
    if (dauer < 400) this.traege = Math.max(0, this.traege + (dauer > 28 ? 1 : -1));
    if (this.traege > 60 && this.schaerfe > 0.5) {
      this.schaerfe *= 0.75;
      this.traege = 0;
      this.groesse();
    }
    this.letztes = nun;
    if (!this.b) return;
    this.zeit += dt;
    const { c, zeit: t } = this;
    const figur = (x, y, k, malen, dreh = 0, kx = k, ky = k) => {
      c.save();
      c.translate(x, y);
      c.rotate(dreh);
      c.scale(kx, ky);
      malen();
      c.restore();
    };

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.bg, 0, 0);
    this.wackeln = Math.max(0, this.wackeln - dt);
    const wk = this.wackeln * 36 * this.dpr;
    c.setTransform(this.dpr, 0, 0, this.dpr, (Math.random() - 0.5) * wk, (Math.random() - 0.5) * wk);

    // Rauch aus dem größeren Schornstein
    const fk = this.fabrikB / 300;
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 4 && this.mitFabrik; i++) {
      const q = (t * 0.16 + i / 4) % 1;
      c.globalAlpha = 0.9 * (1 - q);
      c.beginPath();
      c.arc(this.b / 2 - 118 * fk - q * 46 * fk, this.horizont - (184 + q * 86) * fk, (9 + q * 20) * fk, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    // Schnee hinter den Figuren, damit er keine Schrift verdeckt
    c.beginPath();
    for (const f of this.flocken) {
      f.y = (f.y + f.v * dt) % 1;
      const x = ((f.x + Math.sin(t * 0.6 + f.r * 9) * 0.02 + 1) % 1) * this.b;
      c.moveTo(x + f.r, f.y * this.h);
      c.arc(x, f.y * this.h, f.r, 0, 7);
    }
    c.fill();

    if (this.name === 'show') this.#malShow(figur);
    else if (this.name !== 'thesis') this.#malSpiel(figur, dt);
  }

  #malShow(figur) {
    const { c, zeit: t } = this;
    if (this.vortrag) {
      // Erklärung auf dem Beamer: Er steht links neben der Tafel
      figur(this.b * 0.135, this.h * 0.93, Math.min(this.b / 900, this.h / 560), () => {
        standschatten(c, 110);
        terminikolaus(c, { t });
      });
      return;
    }
    const y = this.h * (this.beamer ? 0.84 : this.hoch ? 0.52 : 0.6);
    const k = Math.min(this.b / 640, (y - this.h * (this.beamer ? 0.27 : 0.07)) / 395);
    for (const [x, dy, g, typ, mantel, takt] of [[-212, -20, 0.86, 0, F.rot, 1], [226, -20, 0.86, 1, F.gruen, 2]]) {
      figur(this.b / 2 + x * k, y + dy * k, k * g, () => {
        standschatten(c, 86);
        roboter(c, { typ, mantel, takt }, { t, gang: 0.8, arme: 'tanz', miene: 'froh' });
      });
    }
    figur(this.b / 2, y, k, () => {
      standschatten(c, 110);
      terminikolaus(c, { t });
    });
  }

  #malSpiel(figur, dt) {
    const { c, zeit: t } = this;
    const jetzt = this.jetzt();
    const reden = [];
    const schlitz = this.name !== 'saetze';
    const halb = Math.min(this.b / 2 - 8, this.bahn * this.bahnen * 0.5);
    const tief = klemme(this.h * 0.034, 18, 34);
    if (schlitz) {
      c.fillStyle = TINTE;
      c.beginPath();
      c.roundRect(this.b / 2 - halb, this.vorn - tief * 0.4, halb * 2, tief * 1.8, tief * 0.6);
      c.fill();
    }

    for (const st of this.stecken) {
      st.t += dt;
      figur(st.x, st.y - 14, 0.45, () => baum(c, { schrei: true }), Math.PI + Math.sin(st.t * 18) * 0.15 * Math.max(0, 1 - st.t * 1.6));
    }
    this.stecken = this.stecken.filter((s) => s.t < 2.2);

    for (const w of [...this.woerter.values()].sort((a, b) => a.s - b.s)) {
      const p = (jetzt - w.start) / (w.dauer + (w.steht ? 0 : NACHLAUF));
      let dreh = 0;
      let stauchen = 0;
      let dy = 0;
      if (w.status === 'kommt' || w.status === 'ziel' || w.status === 'wartet') {
        const soll = mische(this.flach ? 0.3 : 0.16, w.steht ? (w.gross > 1 ? 0.45 : 0.95) : 0.97, 1 - (1 - klemme(p, 0, 1)) ** (this.hoch && !w.steht ? 1.35 : 2.4));
        if (w.steht) w.s = soll;
        else {
          // Nach einem Stau holt das Wort auf, statt zu springen
          const frei = this.#abstand(w, soll);
          w.s = w.y ? Math.min(frei, w.s + dt * 0.7) : frei;
        }
        if (p >= 1 && w.status === 'kommt' && !w.steht) {
          w.status = 'wartet';
          this.beiAnkunft?.(w.id);
        }
      } else if (w.status === 'aua') {
        const q = t - w.seit;
        stauchen = q < 0.5 ? Math.sin((q / 0.5) * Math.PI) * 0.5 : 0;
        dreh = Math.sin(q * 26) * 0.1 * Math.max(0, 1 - q);
        if (q > 0.6) Object.assign(w, { status: 'durch', seit: t, s0: w.s });
      } else {
        // Anlauf, Sprung in den Schlitz
        const q = t - w.seit;
        w.s = mische(w.s0, 1, Math.min(1, q / 0.2));
        const r = Math.max(0, q - 0.2);
        w.springt = r > 0;
        dy = -Math.sin(Math.min(1, r / 0.4) * Math.PI) * 54 * this.k + Math.max(0, r - 0.4) ** 2 * this.h * 4.5;
        if (r > 1) this.woerter.delete(w.id);
      }
      const o = this.#punkt(this.#bahnX(w), w.s);
      w.x = o.x;
      w.y = o.y;
      const k = this.#kWort(w);
      const steht = w.steht && p > 1;
      if (dy <= 0) figur(o.x, o.y, k, () => standschatten(c, 78 * (1 + dy / (160 * this.k)), '#b5d0de'));
      figur(o.x, o.y + dy, k, () => {
        roboter(c, w.aussehen, {
          t, gang: steht && w.status === 'kommt' ? 0.25 : 1, miene: w.miene, arme: 'schild', schild: w.tafel.b / 2, blick: [Math.sin(t * 1.3 + w.aussehen.takt), 0.2],
        });
        c.translate(0, -w.fuss - w.tafel.h / 2);
        schild(c, w.tafel, w.stil);
      }, dreh, k * (1 + stauchen * 0.4), k * (1 - stauchen));
      if (w.rede && t > w.rede.von && t < w.rede.bis && dy < 10) {
        // Im Hochformat steht die Blase vor dem Bauch, damit sie das Schild dahinter nicht verdeckt
        const oben = this.hoch && !w.steht ? 0 : o.y + dy - (w.fuss + w.tafel.h + 6) * k * (1 - stauchen);
        reden.push([w.rede.text, o.x, oben, o.y + dy - w.fuss * 0.5 * k]);
      }
    }

    schneekante(c, this.b, this.h, this.vorn + (schlitz ? tief * 0.75 : 0));
    if (schlitz && this.name !== 'paare') {
      const x = this.hoch ? (this.heldX + 150 * this.heldK + this.tonneX - 70 * this.tonneK) / 2 : this.b / 2;
      c.fillStyle = TINTE;
      c.font = `${this.hoch ? 25 : klemme(this.h * 0.042, 22, 44)}px ${SCHRIFT}`;
      c.textAlign = 'center';
      c.textBaseline = 'top';
      c.fillText('Abgabe', x, this.vorn + tief * 1.5);
    }
    if (this.satz) this.#malSatz(figur, dt, reden);

    // Tonne
    const to = this.tonnenZustand;
    const kommt = this.muell.some((m) => m.t > 0.2);
    to.auf = mische(to.auf, kommt ? 1 : 0, Math.min(1, dt * 16));
    to.dick = mische(to.dick, 1 + Math.min(0.26, to.gefressen * 0.008), Math.min(1, dt * 6));
    const stauch = Math.max(0, 1 - (t - (to.happs ?? -9)) * 4);
    const tx = this.tonneX - (to.dick - 1) * 60 * this.tonneK;
    figur(tx, this.tonneY, 1, () => {
      standschatten(c, 74, '#d3e7f0');
      tonne(c, { auf: to.auf, dick: to.dick, t });
    }, 0, this.tonneK * (1 + stauch * 0.14), this.tonneK * (1 - stauch * 0.18));

    // Schilder auf dem Weg in die Tonne
    for (const m of this.muell) {
      m.t += dt / 0.7;
      const q = Math.min(1, m.t);
      const ziel = { x: tx, y: this.tonneY - 150 * this.tonneK };
      const x = mische(m.x, ziel.x, q);
      const y = mische(m.y, ziel.y, q * q) - Math.sin(q * Math.PI) * this.h * 0.14;
      figur(x, y, mische(m.k, Math.min(m.k, (84 * this.tonneK) / m.tafel.b), Math.sqrt(q)), () => schild(c, m.tafel, 'slop'), q * m.dreh);
      if (q >= 1) {
        to.happs = t;
        to.gefressen++;
        if (to.gefressen % 7 === 0) to.ruelps = t;
        this.beiHapps?.();
      }
    }
    this.muell = this.muell.filter((m) => m.t < 1);
    if (t - to.ruelps < 1.3) reden.push(['Börps!', tx, this.tonneY - 215 * this.tonneK]);

    // Roboter verschwinden am Himmel und werden ein Stern
    for (const r of this.raketen) {
      r.t += dt / 1.15;
      const q = Math.min(1, r.t);
      const x = mische(r.x, r.zx, q ** 0.8);
      const y = mische(r.y, r.zy, Math.sin((q * Math.PI) / 2));
      figur(x, y, r.k * (1 - q) ** 1.1 + 0.02, () => {
        c.translate(0, -110);
        c.rotate(q * 12);
        c.translate(0, 110);
        roboter(c, r.w.aussehen, { t, miene: 'ko', arme: 'hoch', gang: 2 });
      });
      if (q < 0.7) reden.push([r.text, x, y - 260 * r.k * (1 - q)]);
      if (q >= 1) this.sterne.push({ x, y: y - 4, t: 0 });
    }
    this.raketen = this.raketen.filter((r) => r.t < 1);
    c.fillStyle = '#ffffff';
    for (const s of this.sterne) {
      s.t += dt / 0.6;
      const r = Math.sin(Math.min(1, s.t) * Math.PI) * 34;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const w = (i / 8) * Math.PI * 2 + s.t;
        const l = i % 2 ? r * 0.18 : r;
        c[i ? 'lineTo' : 'moveTo'](s.x + Math.cos(w) * l, s.y + Math.sin(w) * l);
      }
      c.fill();
    }
    this.sterne = this.sterne.filter((s) => s.t < 1);

    // Werfer und fliegende Bäume
    this.wurf = Math.max(0, this.wurf - dt / 0.42);
    figur(this.heldX, this.#heldY(), this.heldK, () => werfer(c, { t, wurf: this.wurf }));
    const hx = this.heldX + WURFHAND[0] * this.heldK;
    const hy = this.#heldY() + (WURFHAND[1] - 70) * this.heldK;
    for (const f of this.baeume) {
      f.t += dt / 0.4;
      const q = Math.min(1, f.t);
      const z = f.ziel() ?? f.letzt;
      f.letzt = z;
      figur(mische(hx, z.x, q), mische(hy, z.y, q) - Math.sin(q * Math.PI) * this.h * 0.12, mische(this.heldK, z.k, q),
        () => baum(c, { schrei: true }), q * Math.PI * 4 * f.dreh);
      if (q >= 1) f.fertig();
    }
    this.baeume = this.baeume.filter((f) => f.t < 1);

    for (const p of this.teilchen) {
      p.l -= dt;
      p.vy += this.h * 1.7 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.d + p.l * 9);
      c.fillStyle = p.f;
      c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      c.restore();
    }
    this.teilchen = this.teilchen.filter((p) => p.l > 0);
    const px = klemme(Math.min(this.b, this.h * 1.3) * 0.02 + 11, 18, 36);
    for (const [text, x, y, unter] of reden) blase(c, text, x, y, px, this.b, this.kopfzeile, unter);
  }

  #malSatz(figur, dt, reden) {
    const { c, zeit: t, satz: s } = this;
    const seit = t - s.seit;
    for (const q of [...this.bretter].reverse()) {
      if (q.weg || t < q.ab) continue;
      const z = 1 - Math.exp(-dt * 12);
      q.x = mische(q.x, q.zx, z);
      q.y = mische(q.y, q.zy, z);
      q.b = mische(q.b, q.zb, z);
      q.zittern = Math.max(0, q.zittern - dt * 1.4);
      figur(q.x, q.y, 1, () => schild(c, { ...q, h: q.zh }, q.stil), Math.sin(t * 48) * 0.03 * q.zittern);
    }
    if (s.leer || seit < s.landet - 0.25) return;
    s.y = mische(s.y, s.oben, 1 - Math.exp(-dt * 9));
    if (s.ruhig && t > s.ruhig) s.miene = 'normal';
    const k = s.k * s.schrumpf;
    const faellt = klemme((s.oben - s.y) / 60, 0, 1);
    figur(this.b / 2, s.y, k, () => roboter(c, s.aussehen, {
      t, gang: s.miene === 'angst' ? 1.3 : 0.12, miene: s.miene, blick: [Math.sin(t), 0.9],
      arme: s.miene === 'froh' || faellt > 0.5 || s.miene === 'angst' ? 'hoch' : s.boss ? 'huefte' : 'kelle',
    }));
    // Im flachen Bild nur, wenn die Blase über der Mauer Platz hat
    const platz = !this.flach || s.y - schildhoehe(s.aussehen.typ) * k > this.kopfzeile + 30;
    if (platz && s.rede && t > s.rede.von && t < s.rede.bis) reden.push([s.rede.text, this.b / 2 - 60 * k, s.y - (schildhoehe(s.aussehen.typ) + 22) * k]);
  }
}
