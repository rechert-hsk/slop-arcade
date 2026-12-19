// Regeln von „Rettet die Thesis“, gemeinsam für den Server (Gruppenspiel) und den Browser (Solo)

export const SIEGEL = ['Frage', 'Methode', 'Ergebnis'];
// Abstand zum Aktenvernichter in ms: am Anfang, höchstens, Gewinn je Treffer, Verlust je Fehler
export const TAKT = { dauer: 180000, start: 55000, max: 75000, plus: 5000, minus: 8000 };

export const woerter = (teile) => teile.reduce((n, t) => n + t.t.split(/\s+/).length, 0);
export const serienbonus = (serie) => Math.min(100, (serie - 1) * 10);

export const neuerStand = (frist, versuch = 1) => ({ wuerfe: new Set(), fertig: false, verloren: new Set(), versuch, frist });
export const restwoerter = (teile, st) => woerter(teile.filter((_, i) => !st.wuerfe.has(i)));

const zwilling = (teile, i) => teile.findIndex((t, j) => j !== i && t.paar && t.paar === teile[i].paar);
// Von zwei gleichen Aussagen ist nur die erste, die fliegt, überflüssig
const istSlop = (teile, st, i) => Boolean(teile[i].kat) && !st.wuerfe.has(zwilling(teile, i));

// Was der Spieler über seine Thesis wissen darf; die Lösung erst nach der Abgabe
export const sicht = (teile, st) => ({
  weg: [...st.wuerfe], frist: st.frist, versuch: st.versuch, fertig: st.fertig, verloren: [...st.verloren],
  loesung: st.fertig ? teile.map((t, i) => (istSlop(teile, st, i) && !st.wuerfe.has(i) ? t.warum : null)) : undefined,
});

// Streicht Teil i; takt enthält max, plus und minus in echter Zeit
export function streichen(teile, st, i, takt, jetzt) {
  const teil = teile[i];
  const slop = istSlop(teile, st, i);
  st.wuerfe.add(i);
  if (slop) {
    st.frist = Math.min(jetzt + takt.max, st.frist + takt.plus);
    return { slop };
  }
  st.frist -= takt.minus;
  const siegel = teil.siegel && !st.verloren.has(teil.siegel) ? teil.siegel : undefined;
  if (siegel) st.verloren.add(siegel);
  return {
    slop,
    siegel,
    warum: teil.paar ? 'Die andere Fassung hast du schon gestrichen. Jetzt fehlt die Aussage ganz.' : teil.warum,
    patzer: teil.paar ? 'Danach stand die Aussage gar nicht mehr da.' : teil.warum,
    aus: st.verloren.size === SIEGEL.length,
  };
}

// Aller Slop im Text und ob er gestrichen ist; ein Paar zählt einmal
export const bilanz = (teile, st) => teile.flatMap((t, i) => {
  const z = zwilling(teile, i);
  return !t.kat || (t.paar && z < i) ? [] : [{ i, teil: t, weg: st.wuerfe.has(i) || st.wuerfe.has(z) }];
});

// Punkte für die Abgabe; rest ist der Anteil der Zeit, der übrig ist
export const abgabepunkte = (st, rest, sauber) => 200 + 100 * (SIEGEL.length - st.verloren.size) + Math.round(300 * Math.max(0, rest)) + (sauber ? 200 : 0);
