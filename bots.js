// Testspieler: node bots.js [Adresse] [Anzahl]
// Beispiel:    node bots.js http://localhost:8080/ 30

import { PROGRAMM, NAMEN } from './inhalte.js';

const basis = new URL(process.argv[2] || 'http://localhost:8080/');
const anzahl = Number(process.argv[3] || 20);
const paare = new Map(PROGRAMM.at(-1).bloecke[0].items[0].teile.map((t) => [t.t, t.paar]));
const slop = new Set(PROGRAMM.flatMap((s) => s.bloecke).flatMap((b) => b.items).flatMap((i) => i.teile)
  .filter((t) => t.kat).map((t) => t.t));
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

async function post(pfad, daten) {
  const r = await fetch(new URL(`api/${pfad}`, basis), { method: 'POST', body: JSON.stringify(daten) });
  return r.json();
}

async function bot(nr) {
  const koennen = 0.6 + Math.random() * 0.38;
  const { token } = await post('join', { name: `${NAMEN[nr % NAMEN.length]} ${nr + 1}` });
  const r = await fetch(new URL(`api/events?token=${token}`, basis));
  let z = null;
  let versatz = 0;
  let begonnen = new Set();

  // Liest den Text von oben nach unten, beim zweiten Durchgang fällt der restliche Slop auf
  async function spieleThesis(it) {
    const tempo = (0.6 + Math.random() * 0.7) * (it.dauer / 180000);
    const laeuft = () => z.phase === 'welle' && z.items.some((x) => x.id === it.id);
    let versuch = 1;
    for (let runde = 0; runde < 12 && laeuft(); runde++) {
      const weg = new Set();
      let neu = false;
      for (let gang = 0; gang < 2 && !neu; gang++) {
        for (const [i, t] of it.teile.entries()) {
          await warte((gang ? 700 : 2300) * tempo);
          if (!laeuft()) return;
          if (weg.has(i) || (paare.get(t) && it.teile.some((x, j) => weg.has(j) && paare.get(x) === paare.get(t)))) continue;
          if (slop.has(t) ? !gang && Math.random() > koennen : gang || Math.random() < koennen + 0.02) continue;
          const r = await post('wurf', { token, item: it.id, teil: i, versuch });
          if (r.versuch && r.versuch !== versuch) {
            versuch = r.versuch;
            neu = true;
            break;
          }
          weg.add(i);
        }
      }
      if (!neu) {
        await post('abgabe', { token, item: it.id, versuch });
        return;
      }
    }
  }

  async function spiele(it) {
    if (z.art === 'thesis') return spieleThesis(it);
    const ziele = it.teile.flatMap((t, i) => (slop.has(t) === Math.random() < koennen ? [i] : []));
    const wuerfe = z.art === 'saetze' ? ziele : ziele.slice(0, 1);
    await warte(it.dauer * (0.15 + Math.random() * 0.3));
    for (const teil of wuerfe) {
      await post('wurf', { token, item: it.id, teil });
      await warte(it.dauer * (0.03 + Math.random() * 0.06));
    }
    if (z.art === 'woerter' && !wuerfe.length) await warte(Math.max(0, it.start + it.dauer - Date.now() - versatz));
    if (z.art === 'saetze' || !wuerfe.length) await post('abgabe', { token, item: it.id });
    return undefined;
  }
  setInterval(() => {
    if (z?.phase !== 'welle') return;
    const t = Date.now() + versatz;
    for (const it of z.items) {
      if (begonnen.has(it.id) || t < it.start || t > it.start + it.dauer * 0.5) continue;
      begonnen.add(it.id);
      spiele(it).catch(() => {});
    }
  }, 150);

  const text = new TextDecoder();
  let puffer = '';
  for await (const stueck of r.body) {
    puffer += text.decode(stueck, { stream: true });
    const teile = puffer.split('\n\n');
    puffer = teile.pop();
    for (const t of teile) {
      const [, typ, daten] = t.match(/^event: (\w+)\ndata: (.*)$/s) ?? [];
      if (typ === 'zustand') {
        z = JSON.parse(daten);
        versatz = z.jetzt - Date.now();
        begonnen = new Set();
      } else if (typ === 'plan' && z?.items) {
        for (const [id, start, dauer] of JSON.parse(daten).items) Object.assign(z.items.find((x) => x.id === id) ?? {}, { start, dauer });
      }
    }
  }
}

console.log(`${anzahl} Bots spielen auf ${basis}`);
await Promise.all(Array.from({ length: anzahl }, (_, i) => bot(i).catch((e) => console.error(`Bot ${i + 1}: ${e.message}`))));
