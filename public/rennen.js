// Beamer-Ansicht von „Rettet die Thesis“: das Rennen zur Abgabe und danach der Text mit den Stimmen aller
import { $, el } from './effekte.js';
import { THESIS, VERNICHTER } from './papier.js';

const bahnen = new Map();
let daten = null;

export function rennenAus() {
  $('rennen').hidden = true;
  $('bahnen').replaceChildren();
  bahnen.clear();
  daten = null;
}

// Gibt zurück, was seit dem letzten Stand passiert ist
export function rennen(neu) {
  const alt = daten;
  daten = neu;
  $('rennen').hidden = false;
  for (const [id, b] of bahnen) {
    if (neu.bahnen.some((p) => p.id === id)) continue;
    b.remove();
    bahnen.delete(id);
  }
  neu.bahnen.forEach((p, i) => {
    let b = bahnen.get(p.id);
    if (!b) {
      b = el('div', 'bahn');
      b.innerHTML = `<div class="wer"><strong></strong><span class="siegel"><i></i><i></i><i></i></span></div><div class="strecke"><div class="jaeger">${VERNICHTER}</div><div class="beute">${THESIS}<b></b></div></div>`;
      bahnen.set(p.id, b);
      $('bahnen').append(b);
    }
    b.style.setProperty('--nr', i);
    b.style.setProperty('--weg', p.abgabe ? 1 : Math.min(0.84, 0.84 * Math.max(0, (neu.anfang - p.woerter) / (neu.anfang - neu.grenze))));
    b.classList.toggle('fertig', Boolean(p.abgabe));
    b.querySelector('strong').textContent = p.name;
    b.querySelectorAll('.siegel i').forEach((s, n) => s.classList.toggle('verloren', n >= p.siegel));
    b.querySelector('.beute b').textContent = p.abgabe ? `${p.abgabe}.` : p.woerter;
    b.frist = p.abgabe ? null : p.frist;
  });
  $('rennstand').textContent = `${neu.abgegeben} von ${neu.alle} abgegeben, ${neu.durchgefallen}-mal durchgefallen`;
  return { abgegeben: alt ? neu.abgegeben - alt.abgegeben : 0, durchgefallen: alt ? neu.durchgefallen - alt.durchgefallen : 0 };
}

export function rennuhr(t) {
  for (const b of bahnen.values()) {
    const a = b.frist ? Math.max(0, Math.min(1, (b.frist - t) / daten.max)) : 1;
    b.style.setProperty('--abstand', a);
    b.classList.toggle('knapp', a < 0.25);
  }
}

// Rückblick: Ein Klick auf einen Teil zeigt die Begründung
export function textRueckblick(ziel, teile) {
  const blatt = el('div', 'blatt');
  const grund = el('div', 'grund');
  const zeigen = (t, s) => {
    blatt.querySelector('.gewaehlt')?.classList.remove('gewaehlt');
    s.classList.add('gewaehlt');
    grund.replaceChildren(el('b', '', `${t.quote} % haben das gestrichen.`), el('span', '', t.warum));
  };
  let absatz = null;
  const spans = teile.map((t) => {
    if (t.abschnitt) {
      absatz = el('p');
      absatz.append(el('b', '', `${t.abschnitt} `));
      blatt.append(absatz);
    }
    const s = el('span', `teil ${t.paar ? 'paar' : t.slop ? 'slop' : t.quote >= 15 ? 'strittig' : ''}`, t.t);
    s.addEventListener('click', () => zeigen(t, s));
    absatz.append(s, ' ');
    return s;
  });
  const legende = el('p', 'legende');
  legende.append(el('span', 'slop', 'Slop'), el('span', 'paar', 'steht doppelt da'), el('span', 'strittig', 'Inhalt, oft gestrichen'));
  ziel.append(legende, blatt, grund);
  // Am Anfang steht die Stelle da, bei der sich alle am wenigsten einig waren
  const strittig = teile.map((t, i) => [Math.abs(50 - t.quote), i]).filter(([, i]) => !teile[i].paar).sort((a, b) => a[0] - b[0])[0][1];
  zeigen(teile[strittig], spans[strittig]);
  const passen = () => {
    let px = Math.min(44, innerWidth / 36);
    do blatt.style.fontSize = `${px--}px`; while (px > 15 && blatt.scrollHeight > blatt.clientHeight);
  };
  passen();
  document.fonts.ready.then(passen);
  new ResizeObserver(passen).observe(ziel);
}
