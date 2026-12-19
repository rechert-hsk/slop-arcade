// Handy-Ansicht von „Rettet die Thesis“: der Text, der Aktenvernichter und die drei Siegel
import { $, el, knall, ruf, serienruf } from './effekte.js';
import { baum } from './figuren.js';
import { THESIS, VERNICHTER } from './papier.js';

const zaehle = (texte) => texte.join(' ').split(/\s+/).filter(Boolean).length;

let baumbild = null;
function wurfbaum() {
  if (!baumbild) {
    const c = document.createElement('canvas');
    c.width = c.height = 300;
    const g = c.getContext('2d');
    g.translate(150, 160);
    baum(g, { schrei: true });
    baumbild = c.toDataURL();
  }
  const b = el('img', 'wurfbaum');
  b.src = baumbild;
  b.alt = '';
  return b;
}

// werten(pfad, daten) schickt Würfe an den Server, werte(r) und hinweis(...) gehören zur Spielerseite
// weiter: nur im Solo-Spiel, nach der Abgabe führt derselbe Knopf zum Ergebnis
export function neueThesis({ senden, werte, hinweis, weiter }) {
  let z = null;
  let it = null;
  let st = null;
  let spans = [];
  let weiterAb = 0; // schützt vor einem doppelten Tipp auf den Knopf
  const unterwegs = new Set();

  function beginnen(zustand) {
    z = zustand;
    it = z.items[0];
    st = null;
    unterwegs.clear();
    $('lauf').innerHTML = `<div class="jaeger">${VERNICHTER}</div><div class="beute">${THESIS}</div>`;
    const blatt = $('papier');
    blatt.replaceChildren();
    let absatz = null;
    spans = it.teile.map((t, i) => {
      if (z.abschnitte[i]) {
        absatz = el('p');
        blatt.append(el('h3', '', z.abschnitte[i]), absatz);
      }
      const s = el('span', 'teil', t);
      s.addEventListener('click', () => tippen(i));
      absatz.append(s, ' ');
      return s;
    });
    blatt.scrollTop = 0;
    anzeigen();
  }

  const rest = () => zaehle(it.teile.filter((_, i) => !st?.weg.includes(i)));

  function anzeigen() {
    spans.forEach((s, i) => {
      s.classList.toggle('weg', Boolean(st?.weg.includes(i)));
      s.classList.toggle('uebersehen', Boolean(st?.loesung?.[i]));
    });
    $('siegel').replaceChildren(...z.siegel.map((name) => el('b', st?.verloren.includes(name) ? 'verloren' : '', name)));
    const n = rest();
    $('rundentitel').textContent = `${n} / ${z.grenze} Wörter`;
    const k = $('thesisabgabe');
    k.disabled = !st || (st.fertig ? !weiter : n > z.grenze);
    k.textContent = st?.fertig ? (weiter ? 'Weiter' : 'Abgegeben') : n > z.grenze ? `Noch ${n - z.grenze} Wörter zu viel` : 'Abgeben!';
    k.classList.toggle('bereit', !k.disabled);
    $('thesis').classList.toggle('fertig', Boolean(st?.fertig));
  }

  // Antworten können sich überholen: ein älterer Stand überschreibt keinen neueren
  function stand(neu) {
    if (!it || !neu || (st && (neu.versuch < st.versuch || (neu.versuch === st.versuch && neu.weg.length < st.weg.length)))) return;
    const neuerVersuch = st && neu.versuch > st.versuch;
    if (neu.fertig && !st?.fertig) weiterAb = Date.now() + 800;
    st = neu;
    if (neuerVersuch) {
      unterwegs.clear();
      spans.forEach((s) => { s.className = 'teil'; });
      $('papier').scrollTop = 0;
    }
    anzeigen();
    if (neu.durchgefallen) {
      $('antwort').hidden = true;
      navigator.vibrate?.([80, 60, 160]);
      knall('Durchgefallen!', { art: 'serie durch', mehr: 'Alles auf null' });
      hinweis(neu.durchgefallen, 'Du fängst mit einer neuen Thesis an.', 'schlecht', 3500);
    }
  }

  async function tippen(i) {
    if (!st) return;
    if (st.fertig) {
      if (st.loesung?.[i]) hinweis('Das war noch Slop.', st.loesung[i], 'schlecht', 3500);
      return;
    }
    if (unterwegs.has(i) || st.weg.includes(i)) return;
    unterwegs.add(i);
    const { versuch } = st;
    const s = spans[i];
    s.classList.add('ziel');
    const q = s.getClientRects()[0];
    const ort = { x: q.x + q.width / 2, y: q.y + q.height / 2 };
    const b = wurfbaum();
    $('rufe').append(b);
    const flug = b.animate([
      { transform: `translate(-20px, ${innerHeight}px) scale(1) rotate(0)` },
      { transform: `translate(${ort.x - 45}px, ${ort.y - 45}px) scale(0.6) rotate(540deg)` },
    ], { duration: 300, easing: 'ease-out' }).finished.catch(() => {}).finally(() => b.remove());
    const [r] = await Promise.all([senden('wurf', { item: it.id, teil: i, versuch }), flug]);
    if (z.items[0] !== it) return;
    unterwegs.delete(i);
    s.classList.remove('ziel');
    if (!r) return;
    werte(r);
    stand(r);
    if (r.durchgefallen) return;
    if (r.slop) {
      navigator.vibrate?.(40);
      ruf(`+${r.punkte}`, 'gut', ort);
      const serie = serienruf(r.serie);
      if (serie) knall(serie, { art: 'serie', mehr: `${r.serie} in Serie` });
    } else {
      navigator.vibrate?.([30, 40, 30]);
      ruf(String(r.punkte || 'Aua!'), 'schlecht', ort);
      hinweis(r.siegel ? `Siegel „${r.siegel}“ verloren!` : 'Das fehlt jetzt.', r.warum, 'schlecht', 3500);
    }
  }

  $('thesisabgabe').addEventListener('click', async () => {
    if (st?.fertig && Date.now() > weiterAb) weiter?.();
    if (!st || st.fertig) return;
    $('thesisabgabe').disabled = true;
    const r = await senden('abgabe', { item: it.id, versuch: st.versuch });
    if (!r) {
      anzeigen();
      return;
    }
    werte(r);
    stand(r);
    navigator.vibrate?.(120);
    knall('Abgegeben!', { art: 'gut riesig', mehr: `+${r.punkte}` });
    const offen = r.loesung.filter(Boolean).length;
    if (offen) spans[r.loesung.findIndex(Boolean)].scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (offen) hinweis('Etwas Slop ist noch drin.', 'Tippe auf die roten Stellen.', 'schlecht', 5000);
    else hinweis('Kein Slop mehr drin.', weiter ? '' : 'Schau nach vorn, das Rennen läuft noch.', 'gut', 5000);
  });

  function uhr(t) {
    if (!st) return;
    const a = st.fertig ? 1 : Math.max(0, Math.min(1, (st.frist - t) / z.vernichter));
    $('lauf').style.setProperty('--abstand', a);
    $('lauf').classList.toggle('knapp', !st.fertig && a < 0.25);
  }

  return { beginnen, stand, uhr };
}
