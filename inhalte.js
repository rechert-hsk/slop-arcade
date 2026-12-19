// Alle Texte des Spiels. Reihenfolge der Level: PROGRAMM am Ende der Datei.
//
// Wort:  slop(Text, Kategorie, Begründung)  oder  ok(Text, Begründung)
// Paar:  paar(Slop, Kategorie, Begründung, Gegenstück mit Aussage, Begründung)
// Satz:  satz([[Text, Kategorie, Begründung], [Text, '', Begründung], ...], Rest, Begründung)
//        Ein Satzteil mit Kategorie ist Slop, ein Satzteil ohne Kategorie bleibt stehen.
//        Die Begründung des Satzes erscheint nach der Abgabe, die der Teile im Rückblick.
// Merke: Erklärung nach jedem Level. In vorher steht [Text, wahr], wenn der Teil Slop ist.

import { woerter } from './public/regeln.js';

export const KATEGORIEN = {
  wichtig: 'Wichtigtuer',
  bild: 'Schiefe Bilder',
  floskel: 'Floskeln',
  adjektiv: 'Deko-Adjektive',
  ankuendigung: 'Ankündigungen',
  pathos: 'Pathos',
  dreier: 'Dreierlisten',
  schablone: 'Schablonen',
  wiederholung: 'Wiederholungen',
};

const slop = (t, kat, warum) => ({ teile: [{ t, kat }], warum });
const ok = (t, warum) => ({ teile: [{ t }], warum });
const paar = (t, kat, warumSlop, gut, warum) => ({ teile: [{ t, kat, warum: warumSlop }, { t: gut, warum }], warum });
const satz = (teile, rest, warum) => ({
  teile: teile.map(([t, kat, w]) => ({ t, kat, warum: w })),
  rest,
  warum,
});

// ---------- Level 1: einzelne Wörter ----------

const auftakt = [
  slop('Befund', 'wichtig', 'Gemeint ist: Ergebnis.'),
  ok('Stichprobe', 'Ein Fachbegriff der Statistik.'),
  slop('trägt', 'bild', 'Das Argument „trägt“? Schreib, was es zeigt.'),
];

const einzelwoerter = [
  slop('Herzstück', 'bild', 'Gemeint ist: der wichtigste Teil.'),
  slop('Leitfrage', 'wichtig', '„Frage“ reicht.'),
  slop('ganzheitlich', 'adjektiv', 'Welche Teile gehören dazu?'),
  slop('effizient', 'adjektiv', 'Wie viel Zeit oder Geld spart es?'),
  slop('strukturiert', 'adjektiv', 'In welchen Schritten?'),
  slop('fundamental', 'adjektiv', 'Was ändert sich?'),
  slop('nahtlos', 'adjektiv', 'Was ist womit verbunden?'),
  slop('beleuchtet', 'bild', 'Untersucht, vergleicht oder beschreibt?'),
  slop('Synergien', 'floskel', 'Wer spart was?'),
  slop('facettenreich', 'adjektiv', 'Welche Facetten?'),
  slop('eindrucksvoll', 'pathos', 'Welche Zahl beeindruckt dich?'),
  slop('zukunfts\u00adweisend', 'pathos', 'Woher weißt du das?'),
  ok('Median', 'Der Wert in der Mitte der Reihe.'),
  ok('Hypothese', 'Eine prüfbare Behauptung.'),
  ok('Interview', 'Eine Erhebungsmethode.'),
  ok('Messfehler', 'Eine konkrete Einschränkung.'),
  ok('widerlegt', 'Eine klare Aussage.'),
  ok('37 %', 'Eine Zahl.'),
  ok('§ 35 VwVfG', 'Eine genaue Quelle.'),
];

const schlussspurt = [
  slop('in der heutigen Zeit', 'floskel', 'Eine Jahreszahl sagt mehr.'),
  slop('wichtiger denn je', 'pathos', 'Wann war es weniger wichtig?'),
  slop('spielt eine zentrale Rolle', 'floskel', 'Was bewirkt es?'),
  slop('es gilt zu beachten', 'ankuendigung', 'Schreib hin, was zu beachten ist.'),
  ok('Daten für 2020 fehlen', 'Sagt, welches Jahr fehlt.'),
];

// ---------- Level 3: dasselbe Wort, einmal leer und einmal mit Bedeutung ----------

const doppelgaenger = [
  paar('zentraler Befund', 'wichtig', 'Gibt es auch dezentrale Befunde?',
    'ärztlicher Befund', 'Einen Befund stellt die Arztpraxis aus.'),
  paar('tragende Rolle', 'bild', 'Was passiert ohne sie?',
    'tragende Wand', 'Ohne die Wand stürzt das Haus ein.'),
  paar('strukturierte Arbeitsweise', 'adjektiv', 'Welche Schritte, in welcher Reihenfolge?',
    'strukturiertes Interview', 'Das strukturierte Interview folgt einem festen Fragenkatalog.'),
  paar('signifikante Bedeutung', 'adjektiv', 'Welcher Test wurde gerechnet?',
    'signifikant (p = 0,03)', 'Signifikant ist das Ergebnis eines Tests.'),
  paar('belastbare Erkenntnisse', 'bild', 'Auf wie vielen Daten beruhen sie?',
    'belastbare Brücke', 'Für die Brücke steht die Last auf einem Schild.'),
  paar('effiziente Lösung', 'adjektiv', 'Wie viel schneller oder billiger ist sie?',
    'Effizienzklasse A', 'Der Energieverbrauch bestimmt die Klasse.'),
  paar('digitale Zukunft', 'floskel', 'Was ist dann anders als heute?',
    'digitale Signatur', 'Die digitale Signatur zeigt, ob eine Datei verändert wurde.'),
  paar('dynamisches Umfeld', 'floskel', 'Was ändert sich, und wie oft?',
    'dynamische IP-Adresse', 'Die dynamische IP-Adresse wird nur auf Zeit vergeben.'),
  paar('nachhaltiger Erfolg', 'adjektiv', 'Wie lange hält er an?',
    'nachhaltige Beschaffung', 'Nachhaltige Beschaffung ist ein Begriff des Vergabewesens.'),
];

// ---------- Level 5: ganze Wendungen ----------

const wendungen = [
  slop('gewinnt an Bedeutung', 'floskel', 'Bei wem und seit wann?'),
  slop('zunehmend komplex', 'adjektiv', 'Was ist dazugekommen?'),
  slop('innovative Ansätze', 'adjektiv', 'Was ist daran neu?'),
  slop('breites Spektrum', 'floskel', 'Von wo bis wo?'),
  slop('leistet einen Beitrag', 'floskel', 'Welchen?'),
  slop('wirft Fragen auf', 'floskel', 'Welche Fragen?'),
  slop('auf Augenhöhe', 'bild', 'Wer darf was entscheiden?'),
  slop('rückt in den Fokus', 'bild', 'Wer beschäftigt sich damit?'),
  slop('gut aufgestellt', 'bild', 'Wie viele Leute, wie viel Geld?'),
  slop('bildet das Fundament', 'bild', 'Was baut worauf auf?'),
  ok('n = 48', 'So groß ist die Stichprobe.'),
  ok('im Mai 2025', 'Ein Datum.'),
  ok('dauert 14 Tage', 'Eine messbare Angabe.'),
  ok('laut § 28 VwVfG', 'Dort steht die Anhörung.'),
  ok('nur in Köln erhoben', 'Sagt, für welche Stadt die Daten gelten.'),
  ok('Rücklauf: 31 %', 'So viele haben geantwortet.'),
  ok('verglichen mit 2019', 'Das Vergleichsjahr.'),
];

// ---------- Level 2, 4 und 6: Sätze ----------

const saetze1 = [
  satz(
    [
      ['Die Analyse liefert einen zentralen Befund:', 'wichtig', 'Welchen? Er steht erst im nächsten Satzteil.'],
      ['37 % der Anträge', '', 'Anteil und Bezugsgröße.'],
      ['sind unvollständig.', '', 'Das ist das Ergebnis.'],
    ],
    '37 % der Anträge sind unvollständig.',
    'Das Ergebnis braucht keine Ansage.',
  ),
  satz(
    [
      ['In der heutigen schnelllebigen Zeit', 'floskel', 'Das stand schon vor hundert Jahren in der Zeitung.'],
      ['gewinnt die Digitalisierung an Bedeutung.', 'floskel', 'Woran ist das zu erkennen?'],
      ['2024 gingen 61 %', '', 'Jahr und Anteil lassen sich nachprüfen.'],
      ['der Bauanträge online ein.', '', 'Sagt, worauf sich die 61 % beziehen.'],
    ],
    '2024 gingen 61 % der Bauanträge online ein.',
    'Die 61 % lassen sich nachprüfen, die Bedeutung nicht.',
  ),
  satz(
    [
      ['Ein Blick auf die Zahlen zeigt:', 'ankuendigung', 'Den Blick werfen die Lesenden selbst.'],
      ['Montags', '', 'Sagt, wann gemessen wurde.'],
      ['warten die Menschen', '', 'Sagt, was gemessen wurde.'],
      ['doppelt so lange', '', 'Der gemessene Unterschied.'],
      ['wie freitags.', '', 'Ohne Vergleichstag sagt „doppelt“ nichts.'],
    ],
    'Montags warten die Menschen doppelt so lange wie freitags.',
    'Montag, Freitag, doppelt so lange: Mehr braucht der Satz nicht.',
  ),
  satz(
    [
      ['Die Befragung wurde', '', 'Hier steht, worum es geht.'],
      ['strukturiert, effizient und zielgerichtet', 'dreier', 'Drei Adjektive und keine Angabe zum Vorgehen.'],
      ['mit 48 Beschäftigten', '', 'Die Zahl der Befragten.'],
      ['im März 2025', '', 'Der Zeitraum der Befragung.'],
      ['durchgeführt.', '', 'Ohne Verb ist der Satz nicht fertig.'],
    ],
    'Die Befragung wurde mit 48 Beschäftigten im März 2025 durchgeführt.',
    'Die Adjektive loben die Befragung. Anzahl und Zeitraum beschreiben sie.',
  ),
  satz(
    [
      ['Hierbei gilt es zu beachten:', 'ankuendigung', 'Wer weiterliest, beachtet es ohnehin.'],
      ['Die Stichprobe stammt', '', 'Hier beginnt die Einschränkung.'],
      ['nur', '', 'Drei Buchstaben, die alles einschränken.'],
      ['aus Großstädten.', '', 'Die Herkunft der Stichprobe.'],
    ],
    'Die Stichprobe stammt nur aus Großstädten.',
    'Das kleine „nur“ ist die Einschränkung. Die Ankündigung davor kann weg.',
  ),
  satz(
    [
      ['Zusammenfassend lässt sich festhalten,', 'ankuendigung', 'Dass es das Fazit ist, steht in der Überschrift.'],
      ['dass vielfältige Faktoren', 'adjektiv', 'Welche Faktoren? Zähl sie auf.'],
      ['eine entscheidende Rolle spielen', 'floskel', 'Was bewirken sie?'],
      ['und weiterer Forschungsbedarf besteht.', 'floskel', 'Welche Frage ist noch offen?'],
    ],
    '',
    'Der Satz passt ans Ende jeder Arbeit. Über diese sagt er nichts.',
  ),
];

const saetze2 = [
  satz(
    [
      ['Die Argumentation trägt,', 'bild', 'Eine Wand trägt. Ein Argument begründet etwas.'],
      ['was zahlreiche Quellen', 'floskel', 'Wie viele, und welche?'],
      ['eindrucksvoll belegen.', 'pathos', 'Ob das beeindruckt, entscheiden die Lesenden.'],
      ['Drei von vier Gerichten', '', 'Das lässt sich nachzählen.'],
      ['gaben der Klage statt.', '', 'Sagt, wie die Gerichte entschieden haben.'],
    ],
    'Drei von vier Gerichten gaben der Klage statt.',
    'Die Anzahl ist der Beleg. Das Schulterklopfen davor kann weg.',
  ),
  satz(
    [
      ['Das Kapitel vergleicht', '', 'Das Verb sagt, was im Kapitel passiert.'],
      ['auf ganzheitliche Weise', 'adjektiv', 'Wie geht ganzheitliches Vergleichen?'],
      ['drei Verfahren', '', 'Der Gegenstand des Vergleichs.'],
      ['anhand der Bearbeitungszeit', '', 'Das Kriterium des Vergleichs.'],
      ['und schafft so eine fundierte Grundlage.', 'floskel', 'Eine Grundlage wofür?'],
    ],
    'Das Kapitel vergleicht drei Verfahren anhand der Bearbeitungszeit.',
    'Gegenstand und Kriterium stehen da. Das Eigenlob kann weg.',
  ),
  satz(
    [
      ['Die Hypothese', '', 'Sagt, was geprüft wurde.'],
      ['ist widerlegt.', '', 'Eine Aussage in zwei Wörtern.'],
      ['Der Effekt verschwindet,', '', 'Die Beobachtung, aus der das folgt.'],
      ['sobald das Alter', '', 'Die Variable, die den Effekt erklärt.'],
      ['kontrolliert wird.', '', '„Kontrollieren“ ist hier ein Fachbegriff der Statistik.'],
    ],
    'Die Hypothese ist widerlegt. Der Effekt verschwindet, sobald das Alter kontrolliert wird.',
    'Kurze Sätze mit Aussage und Begründung. Hier war nichts zu streichen.',
  ),
  satz(
    [
      ['Zwanzig Bescheide wurden', '', 'Anzahl und Gegenstand.'],
      ['im Rahmen der vorliegenden Arbeit', 'floskel', 'In welcher Arbeit denn sonst?'],
      ['umfassend', 'adjektiv', 'Wie weit reicht „umfassend“?'],
      ['auf Satzlänge und Fremdwörter geprüft.', '', 'Die Kriterien der Prüfung.'],
    ],
    'Zwanzig Bescheide wurden auf Satzlänge und Fremdwörter geprüft.',
    'Anzahl und Kriterien beschreiben die Prüfung. „Umfassend“ behauptet nur etwas.',
  ),
  satz(
    [
      ['KI ist kein Werkzeug.', 'pathos', 'Doch.'],
      ['Sie ist ein Paradigmenwechsel.', 'pathos', 'Was ist seitdem anders?'],
      ['Das Modell', '', 'Sagt, womit zugeordnet wurde.'],
      ['ordnete 14 von 15 Anträgen', '', 'Treffer und Gesamtzahl.'],
      ['richtig zu.', '', 'Ohne „richtig“ sagt die Zahl nichts.'],
    ],
    'Das Modell ordnete 14 von 15 Anträgen richtig zu.',
    'Erst die Pointe, dann das Ergebnis. Das Ergebnis reicht.',
  ),
  satz(
    [
      ['Die Ergebnisse sind', '', 'Der Anfang der Aussage.'],
      ['spannend, vielfältig und zukunftsweisend, aber', 'dreier', 'Drei Komplimente an sich selbst.'],
      ['nicht übertragbar:', '', 'Die wichtigste Einschränkung der Arbeit.'],
      ['Alle Befragten', '', 'Hier beginnt die Begründung.'],
      ['arbeiten im selben Amt.', '', 'Deshalb gelten die Ergebnisse nur dort.'],
    ],
    'Die Ergebnisse sind nicht übertragbar: Alle Befragten arbeiten im selben Amt.',
    'Die Einschränkung ist die Aussage. Das Lob davor verdeckt sie.',
  ),
];

// Satzmuster, die in KI-Texten oft vorkommen
const saetze3 = [
  satz(
    [
      ['Es geht nicht um Technik.', 'schablone', 'Wer hatte das behauptet?'],
      ['Es geht um Menschen.', 'schablone', 'Um welche Menschen geht es?'],
      ['Von 212 Befragten', '', 'Die Gesamtzahl zum Nachrechnen.'],
      ['kannten 150 das Portal nicht.', '', 'Das Ergebnis der Befragung.'],
    ],
    'Von 212 Befragten kannten 150 das Portal nicht.',
    'Der Gegensatz ist erfunden, die Zahlen sind erhoben.',
  ),
  satz(
    [
      ['Die Widerspruchsfrist beträgt', '', 'Sagt, welche Frist gemeint ist.'],
      ['einen Monat', '', 'Die Dauer der Frist.'],
      ['ab Bekanntgabe des Bescheids.', '', 'Der Beginn der Frist.'],
      ['Ein Detail? Keineswegs.', 'schablone', 'Frage und Antwort, beide ohne Auskunft.'],
    ],
    'Die Widerspruchsfrist beträgt einen Monat ab Bekanntgabe des Bescheids.',
    'Dauer und Beginn der Frist stehen da. Das Frage-Antwort-Spiel kann weg.',
  ),
  satz(
    [
      ['Das Verfahren senkt', '', 'Sagt, was das Verfahren bewirkt.'],
      ['nicht nur die Kosten um 12 %,', '', 'Die erste Wirkung, mit Zahl.'],
      ['sondern auch die Fehlerquote:', '', 'Die zweite Wirkung, die Zahlen folgen.'],
      ['Sie fiel', '', 'Die Richtung der Änderung.'],
      ['von 8 auf 3 %.', '', 'Vorher und nachher.'],
    ],
    'Das Verfahren senkt nicht nur die Kosten um 12 %, sondern auch die Fehlerquote: Sie fiel von 8 auf 3 %.',
    'Das Satzmuster ist verdächtig, aber beide Hälften sagen etwas. Alles bleibt.',
  ),
  satz(
    [
      ['Doch was bedeutet das konkret?', 'schablone', 'Der Text befragt sich selbst.'],
      ['Das Amt braucht', '', 'Sagt, wer etwas braucht.'],
      ['zwei Stellen mehr,', '', 'Der Bedarf als Zahl.'],
      ['weil jeder Antrag', '', '„Weil“ leitet den Grund ein.'],
      ['doppelt geprüft wird.', '', 'Der Grund für den Bedarf.'],
    ],
    'Das Amt braucht zwei Stellen mehr, weil jeder Antrag doppelt geprüft wird.',
    'Die Antwort reicht, die Frage hat niemand gestellt.',
  ),
  satz(
    [
      ['Digitale Verwaltung ist mehr als ein PDF.', 'schablone', 'Ein Werbespruch. Was ist sie denn?'],
      ['Das Portal prüft', '', 'Sagt, wer prüft.'],
      ['die Angaben', '', 'Sagt, was geprüft wird.'],
      ['schon beim Ausfüllen', '', 'Der Zeitpunkt der Prüfung.'],
      ['und unterstreicht damit seine Bedeutung.', 'floskel', 'Ein Portal hat keinen Stift.'],
    ],
    'Das Portal prüft die Angaben schon beim Ausfüllen.',
    'Vorne Werbespruch, hinten Lob. Die Aussage steht in der Mitte.',
  ),
];

// ---------- Endgegner ----------

const boss = [
  satz(
    [
      ['Abschließend lässt sich zusammenfassend festhalten:', 'ankuendigung', 'Sagt zweimal, dass gleich Schluss ist.'],
      ['Die Wartezeit sank', '', 'Sagt, was sich geändert hat.'],
      ['von neun auf drei Tage.', '', 'Zwei Messwerte.'],
      ['Dies verdeutlicht eindrucksvoll', 'pathos', 'Applaus für den eigenen Messwert.'],
      ['die transformative Kraft', 'pathos', 'Gemeint sind sechs Tage weniger.'],
      ['strukturierter Prozesse.', 'adjektiv', 'Welcher Schritt läuft jetzt anders?'],
    ],
    'Die Wartezeit sank von neun auf drei Tage.',
    'Ein Messwert braucht keinen Applaus.',
  ),
  satz(
    [
      ['Es ist wichtig zu betonen, dass', 'ankuendigung', 'Betont wird hier nur das Betonen.'],
      ['innovative Lösungen Potenziale heben.', 'floskel', 'Was wurde eingeführt, und was kam dabei heraus?'],
      ['Im Juni', '', 'Der Monat der Messung.'],
      ['erhielt die Hotline', '', 'Sagt, wo gezählt wurde.'],
      ['40 % weniger Anrufe', '', 'Die gemessene Änderung.'],
      ['als im Juni des Vorjahres.', '', 'Der Vergleichsmonat.'],
    ],
    'Im Juni erhielt die Hotline 40 % weniger Anrufe als im Juni des Vorjahres.',
    'Monat, Zahl und Vergleich stehen da.',
  ),
  satz(
    [
      ['Somit leistet die Arbeit', 'floskel', 'Geleistet hast du etwas. Schreib, was.'],
      ['einen wertvollen Beitrag', 'adjektiv', 'Den Wert beurteilt, wer sie liest.'],
      ['zu einem hochaktuellen Diskurs.', 'floskel', 'Wer diskutiert hier worüber?'],
      ['Offen bleibt,', '', 'Leitet die offene Frage ein.'],
      ['ob der Effekt', '', 'Der Gegenstand der Frage.'],
      ['nach einem Jahr', '', 'Der Zeitpunkt für die nächste Messung.'],
      ['noch messbar ist.', '', 'Sagt, wie sich die Frage klären lässt.'],
    ],
    'Offen bleibt, ob der Effekt nach einem Jahr noch messbar ist.',
    'Die offene Frage sagt, was als Nächstes zu messen ist.',
  ),
  satz(
    [
      ['Nicht zuletzt gilt es,', 'ankuendigung', 'Was kam denn zuerst?'],
      ['ganzheitlich, nachhaltig und auf Augenhöhe', 'dreier', 'Drei Grüße aus dem Strategiepapier.'],
      ['frohe Weihnachten', '', 'Das war die Botschaft!'],
      ['in die Breite zu tragen', 'floskel', 'Getragen werden hier nur Tannenbäume.'],
      ['und Synergien zu heben.', 'floskel', 'Dafür reicht kein Kran.'],
    ],
    'Frohe Weihnachten.',
    'Mehr war nicht zu sagen.',
  ),
];

// beispiel: [Text, bleibt?] erscheint in der Ansage vor dem Level
// merke:    Erklärung nach dem Level
// ---------- Rettet die Thesis ----------
//
// Teil: [Text, Kategorie, Begründung, Zusatz]
// Zusatz: siegel     Wer diesen Teil streicht, verliert das Siegel.
//         paar       Zwei Teile sagen dasselbe. Der erste Wurf ist richtig, der zweite löscht Inhalt.
//         abschnitt  Überschrift vor dem Teil

const thesis = (teile) => teile.map(([t, kat, warum, mehr]) => ({ t, kat, warum, ...mehr }));

// Letztes Level des Gruppenspiels
const amt = thesis([
  ['In der heutigen schnelllebigen Zeit ist die Digitalisierung in aller Munde.', 'floskel', 'Das steht in jeder Arbeit über Digitalisierung.', { abschnitt: 'Einleitung' }],
  ['Auch die öffentliche Verwaltung steht vor vielfältigen Herausforderungen.', 'floskel', 'Vor welchen?'],
  ['Viele Bürgerämter vergeben Termine online.', '', 'Der Gegenstand der Arbeit.'],
  ['Ob die Menschen dadurch kürzer warten, ist für kleine Ämter kaum untersucht.', '', 'Die Forschungslücke.'],
  ['Dies wirft spannende Fragen auf.', 'floskel', 'Die Frage steht im nächsten Satz.'],
  ['Diese Arbeit untersucht, ob Online-Termine die Wartezeit im Bürgeramt verkürzen.', '', 'Das ist die Forschungsfrage.', { siegel: 'Frage' }],
  ['Dabei handelt es sich um ein hochaktuelles und gesellschaftlich relevantes Thema.', 'wichtig', 'Für wen ist es relevant?'],

  ['Die Wartezeit wurde', '', 'Sagt, was gemessen wurde.', { abschnitt: 'Methode', siegel: 'Methode' }],
  ['im Rahmen einer umfassenden Erhebung', 'adjektiv', 'Wie umfassend, steht weiter hinten: 1.240 Besuche.'],
  ['in zwei kleinen Bürgerämtern gemessen,', '', 'Sagt, wo gemessen wurde.', { siegel: 'Methode' }],
  ['jeweils vier Wochen vor und nach der Einführung.', '', 'Ohne Vorher und Nachher gibt es keinen Vergleich.', { siegel: 'Methode' }],
  ['Gezählt wurden 1.240 Besuche.', '', 'Die Größe der Stichprobe.'],
  ['Das Vorgehen war dabei strukturiert, transparent und nachvollziehbar.', 'dreier', 'Drei Adjektive loben das eigene Vorgehen.'],
  ['Als Wartezeit gilt die Zeit vom Ziehen der Nummer bis zum Aufruf.', '', 'Die Definition der Messgröße.'],
  ['Diese Definition bildet das Fundament der weiteren Analyse.', 'bild', 'Wozu eine Definition da ist, muss niemand erklären.'],
  ['Gemessen wurde an allen Öffnungstagen.', 'wiederholung', 'Die Messtage stehen zweimal da. Einmal reicht.', { paar: 'tage' }],
  ['An jedem Tag, an dem die Ämter geöffnet hatten, fand eine Messung statt.', 'wiederholung', 'Die Messtage stehen zweimal da. Die kurze Fassung genügt.', { paar: 'tage' }],

  ['Die Auswertung liefert einen zentralen Befund:', 'wichtig', 'Das Ergebnis kommt gleich danach.', { abschnitt: 'Ergebnis' }],
  ['Die mittlere Wartezeit sank von 34 auf 19 Minuten.', '', 'Das Ergebnis der Arbeit.', { siegel: 'Ergebnis' }],
  ['Dieses Ergebnis ist ebenso eindrucksvoll wie bemerkenswert.', 'pathos', 'Das Urteil fällen die Lesenden.'],
  ['Montags änderte sich nichts: An diesem Tag kamen die meisten Menschen weiterhin ohne Termin.', '', 'Eine Ausnahme mit Erklärung.'],
  ['Damit wird deutlich, dass digitale Angebote nicht nur Chancen, sondern auch Herausforderungen mit sich bringen.', 'schablone', 'Welche Chancen, welche Herausforderungen?'],
  ['Ältere Menschen buchten seltener online als jüngere.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'alter' }],
  ['Jüngere Menschen buchten häufiger online als ältere.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'alter' }],

  ['Zusammenfassend lässt sich festhalten, dass die Digitalisierung eine zentrale Rolle spielt.', 'ankuendigung', 'Was genau bewirkt sie? Der nächste Satz sagt es.', { abschnitt: 'Fazit' }],
  ['Online-Termine verkürzten die Wartezeit, außer montags.', '', 'Die Antwort auf die Forschungsfrage.', { siegel: 'Ergebnis' }],
  ['Die Messung gilt nur für zwei Ämter.', '', 'Die Einschränkung der Arbeit.'],
  ['Ein Anspruch auf Vollständigkeit wird selbstverständlich nicht erhoben.', 'floskel', 'Was fehlt, sagt der Satz davor genauer.'],
  ['Offen ist, ob der Effekt nach einem Jahr anhält.', '', 'Eine offene Frage, die sich prüfen lässt.'],
  ['Hier besteht weiterer Forschungsbedarf.', 'floskel', 'Welcher, steht im Satz davor.'],
  ['Die Arbeit leistet somit einen wertvollen Beitrag zu einem dynamischen Forschungsfeld.', 'adjektiv', 'Den Wert beurteilt, wer die Arbeit liest.'],
  ['Es bleibt spannend, wie sich das Thema in Zukunft entwickeln wird.', 'pathos', 'So endet auch der Wetterbericht.'],
]);

// Drei Level für das Solo-Spiel
const bescheid = thesis([
  ['Bescheide spielen in unserer heutigen Gesellschaft eine zentrale Rolle.', 'floskel', 'Welche Rolle, bleibt offen.', { abschnitt: 'Einleitung' }],
  ['Viele Menschen verstehen ihren Gebührenbescheid nicht.', '', 'Das Problem, um das es geht.'],
  ['Das Thema ist daher von großer Bedeutung.', 'wichtig', 'Warum es zählt, steht schon im Satz davor.'],
  ['Diese Arbeit prüft, ob kürzere Sätze die Zahl der Rückfragen senken.', '', 'Das ist die Forschungsfrage.', { siegel: 'Frage' }],
  ['Dabei wird ein ganzheitlicher Ansatz verfolgt.', 'adjektiv', 'Wie sähe ein halber Ansatz aus?'],

  ['Eine Gemeinde verschickte 400 Bescheide mit langen und 400 mit kurzen Sätzen.', '', 'Sagt, was verglichen wurde.', { abschnitt: 'Methode', siegel: 'Methode' }],
  ['Die Untersuchung wurde sorgfältig und gewissenhaft durchgeführt.', 'adjektiv', 'Ob das stimmt, beurteilen die Lesenden anhand des Vorgehens.'],
  ['Gezählt wurden alle Anrufe innerhalb von vier Wochen.', '', 'Sagt, was gemessen wurde.', { siegel: 'Methode' }],

  ['Die Ergebnisse sind äußerst aufschlussreich.', 'wichtig', 'Dann her damit.', { abschnitt: 'Ergebnis' }],
  ['Zu den langen Sätzen gingen 62 Anrufe ein, zu den kurzen 35.', '', 'Das Ergebnis der Arbeit.', { siegel: 'Ergebnis' }],
  ['Diese Zahlen sprechen eine deutliche Sprache.', 'bild', 'Was sie sagen, steht schon da: 62 und 35.'],
  ['Die meisten Fragen betrafen die Zahlungsfrist.', '', 'Sagt, welche Stelle im Bescheid noch unklar ist.'],

  ['Abschließend lässt sich sagen, dass Verständlichkeit ein wichtiges Thema bleibt.', 'ankuendigung', 'Das stand schon vor der Untersuchung fest.', { abschnitt: 'Fazit' }],
  ['Kürzere Sätze senkten in dieser Gemeinde die Zahl der Rückfragen.', '', 'Die Antwort auf die Forschungsfrage.', { siegel: 'Ergebnis' }],
  ['Ob auch die Zahlungen pünktlicher kamen, wurde nicht erfasst.', '', 'Eine Grenze der Arbeit.'],
  ['Die Zukunft wird zeigen, wohin die Reise geht.', 'pathos', 'Das tut die Zukunft bei jedem Thema.'],
]);

const bauamt = thesis([
  ['Homeoffice ist aus der modernen Arbeitswelt nicht mehr wegzudenken.', 'floskel', 'Der Satz passt in jede Arbeit über Homeoffice.', { abschnitt: 'Einleitung' }],
  ['Im untersuchten Bauamt arbeiten die Beschäftigten seit 2023 an zwei Tagen pro Woche zu Hause.', '', 'Der Gegenstand der Arbeit.'],
  ['Dies birgt sowohl Chancen als auch Risiken.', 'schablone', 'Welche Chancen, welche Risiken?'],
  ['Die Arbeit fragt, ob Bauanträge dadurch länger liegen bleiben.', '', 'Das ist die Forschungsfrage.', { siegel: 'Frage' }],
  ['Diese Frage ist aktueller denn je.', 'wichtig', 'Aktuell war sie auch im letzten Jahrgang.'],
  ['Um sie zu beantworten, ist es zunächst wichtig, das methodische Vorgehen zu erläutern.', 'ankuendigung', 'Das Vorgehen kommt im nächsten Abschnitt.'],

  ['Verglichen wurden', '', 'Ohne das Verb fehlt dem Satz die Aussage.', { abschnitt: 'Methode', siegel: 'Methode' }],
  ['im Rahmen einer fundierten Analyse', 'adjektiv', 'Was sie fundiert macht, sagen die 180 Anträge.'],
  ['180 Bauanträge: 90 aus dem Jahr vor und 90 aus dem Jahr nach der Umstellung.', '', 'Sagt, was verglichen wurde.', { siegel: 'Methode' }],
  ['Gemessen wurde die Zeit vom Eingang bis zum Bescheid.', '', 'Die Definition der Messgröße.'],
  ['Unvollständige Anträge blieben außen vor.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'unvollstaendig' }],
  ['Anträge, bei denen Unterlagen fehlten, wurden nicht berücksichtigt.', 'wiederholung', 'Das steht zweimal da. Die kurze Fassung genügt.', { paar: 'unvollstaendig' }],
  ['Dadurch wurde eine hohe Qualität der Daten sichergestellt.', 'adjektiv', 'Wie hoch, und woran gemessen?'],

  ['Die Analyse fördert Spannendes zutage.', 'bild', 'Das Spannende steht im nächsten Satz.', { abschnitt: 'Ergebnis' }],
  ['Vor der Umstellung dauerte ein Antrag im Mittel 41 Tage, danach 43.', '', 'Das Ergebnis der Arbeit.', { siegel: 'Ergebnis' }],
  ['Somit zeigt sich ein vielschichtiges Bild.', 'bild', 'Welche Schichten?'],
  ['Zwischen den einzelnen Monaten schwankte die Dauer um bis zu fünf Tage.', '', 'Erst damit lassen sich die zwei Tage Unterschied einordnen.'],
  ['Deutlich länger dauerten nur Anträge, für die eine Papierakte gebraucht wurde.', '', 'Eine Ausnahme mit Grund.'],
  ['Dies unterstreicht einmal mehr die Relevanz der Digitalisierung.', 'wichtig', 'Die Papierakte ist konkreter und steht schon da.'],

  ['Insgesamt ist Homeoffice ein zweischneidiges Schwert.', 'bild', 'Welche zwei Schneiden?', { abschnitt: 'Fazit' }],
  ['Die Umstellung hat die Bauanträge kaum verzögert.', '', 'Die Antwort auf die Forschungsfrage.', { siegel: 'Ergebnis' }],
  ['Für Ämter mit mehr Papierakten gilt das nicht unbedingt.', '', 'Eine Grenze der Arbeit.'],
  ['Es gilt nun, die Weichen für die Zukunft zu stellen.', 'bild', 'Wer soll was tun?'],
  ['Nur gemeinsam kann dieser Wandel gelingen.', 'pathos', 'Das passt auch auf eine Weihnachtskarte.'],
]);

const protokoll = thesis([
  ['Künstliche Intelligenz revolutioniert die Arbeit in der Verwaltung.', 'pathos', 'Eine Revolution ohne Beleg.', { abschnitt: 'Einleitung' }],
  ['Viele Gemeinden fassen die Beschlüsse jeder Ratssitzung für ihre Website zusammen.', '', 'Der Anlass der Arbeit.'],
  ['Sprachmodelle eröffnen hier völlig neue Möglichkeiten.', 'floskel', 'Welche Möglichkeiten?'],
  ['Untersucht wird, ob ein Sprachmodell Beschlüsse aus Protokollen richtig zusammenfasst.', '', 'Das ist die Forschungsfrage.', { siegel: 'Frage' }],
  ['Andere Inhalte der Protokolle sind nicht Gegenstand der Arbeit.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'umfang' }],
  ['Betrachtet werden nur Beschlüsse.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'umfang' }],
  ['Der Aufbau der Arbeit folgt dabei einem klaren roten Faden.', 'ankuendigung', 'Den roten Faden bemerken die Lesenden selbst.'],

  ['Das Modell erhielt', '', 'Ohne das Verb fehlt dem Satz die Aussage.', { abschnitt: 'Methode', siegel: 'Methode' }],
  ['in einem durchdachten, mehrstufigen Prozess', 'adjektiv', 'Welche Stufen?'],
  ['60 öffentliche Protokolle mit zusammen 312 Beschlüssen.', '', 'Die Größe der Stichprobe.', { siegel: 'Methode' }],
  ['Zwei Personen verglichen jede Zusammenfassung mit dem Protokoll.', '', 'Sagt, wer geprüft hat.', { siegel: 'Methode' }],
  ['Sie arbeiteten unabhängig voneinander.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'unabhaengig' }],
  ['Keine der beiden kannte das Urteil der anderen.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'unabhaengig' }],
  ['So konnte eine größtmögliche Objektivität gewährleistet werden.', 'adjektiv', 'Die zwei getrennten Urteile sagen das genauer.'],
  ['Als Fehler zählte jede falsche Zahl, jeder falsche Name und jeder fehlende Beschluss.', '', 'Die Definition der Messgröße.'],

  ['Die Ergebnisse zeichnen ein differenziertes Bild.', 'bild', 'Das Bild kommt gleich, in Zahlen.', { abschnitt: 'Ergebnis' }],
  ['287 Beschlüsse gab das Modell richtig wieder, 25 falsch oder gar nicht.', '', 'Das Ergebnis der Arbeit.', { siegel: 'Ergebnis' }],
  ['Damit war die überwiegende Mehrheit der Beschlüsse korrekt.', 'wiederholung', '287 von 312 steht schon da.'],
  ['In elf Fällen stimmte der Geldbetrag nicht.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'betrag' }],
  ['Elfmal nannte das Modell eine falsche Summe.', 'wiederholung', 'Das steht zweimal da. Einmal reicht.', { paar: 'betrag' }],
  ['Auch die fehlerhaften Zusammenfassungen waren flüssig formuliert.', '', 'Am Stil lässt sich der Fehler also nicht erkennen.'],
  ['Das ist nicht nur ein technisches, sondern auch ein gesellschaftliches Problem.', 'schablone', 'Was folgt daraus für die Gesellschaft?'],
  ['Vertrauen ist dabei der Schlüssel zum Erfolg.', 'bild', 'Wer soll wem vertrauen?'],

  ['Sprachmodelle sind somit Fluch und Segen zugleich.', 'schablone', '25 Fehler bei 312 Beschlüssen sind genauer.', { abschnitt: 'Fazit' }],
  ['Das Modell fasst die meisten Beschlüsse richtig zusammen, eine Person muss sie trotzdem mit dem Protokoll vergleichen.', '', 'Die Antwort auf die Forschungsfrage.', { siegel: 'Ergebnis' }],
  ['Geprüft wurde nur ein Modell.', '', 'Eine Grenze der Arbeit.'],
  ['Weitere Modelle wären sicherlich ebenfalls interessant.', 'floskel', 'Folgt aus dem Satz davor.'],
  ['Offen ist, ob das Vergleichen weniger Zeit kostet als das Schreiben.', '', 'Eine offene Frage, die sich prüfen lässt.'],
  ['Der Mensch bleibt dabei unverzichtbar.', 'pathos', 'Wofür, steht weiter vorn: zum Vergleichen.'],
  ['Diese Arbeit versteht sich als erster Schritt auf einem langen Weg.', 'bild', 'Wohin führt der Weg?'],
]);

// Erlaubt ist der ganze Inhalt, von jedem Paar die längere Fassung und etwa ein überflüssiger Satz
function wortgrenze(teile) {
  const inhalt = teile.filter((t) => !t.kat || (t.paar && !teile.some((x) => x !== t && x.paar === t.paar
    && (woerter([x]) > woerter([t]) || (woerter([x]) === woerter([t]) && teile.indexOf(x) < teile.indexOf(t))))));
  return Math.ceil((woerter(inhalt) + 8) / 5) * 5;
}

const thesisLevel = (titel, teile, mehr) => ({
  art: 'thesis',
  titel,
  hinweis: `Deine Thesis hat ${woerter(teile)} Wörter, erlaubt sind ${wortgrenze(teile)}. Kürze sie, bevor der Aktenvernichter sie holt.`,
  beispiel: [['Es bleibt spannend.', false], ['1.240 Besuche', true]],
  grenze: wortgrenze(teile),
  bloecke: [{ items: [{ teile, warum: '' }] }],
  ...mehr,
});

// Solo: takt überschreibt die Zeiten aus public/regeln.js
export const SOLO = [
  thesisLevel('Der Bescheid', bescheid, { thema: 'Kurzer Text, klarer Slop', takt: { dauer: 120000 } }),
  thesisLevel('Das Bauamt', bauamt, { thema: 'Slop mitten im Satz', takt: { dauer: 150000, start: 50000, minus: 10000 } }),
  thesisLevel('Das Protokoll', protokoll, { thema: 'Vieles steht doppelt da', takt: { start: 45000, max: 60000, minus: 12000 } }),
];

export const PROGRAMM = [
  {
    art: 'woerter',
    titel: 'Slop-Alarm',
    hinweis: 'Wirf Tannenbäume auf Wörter, die nichts sagen. Die anderen lässt du durch.',
    beispiel: [['bahnbrechend', false], ['Fragebogen', true]],
    bloecke: [{ items: auftakt }, { items: einzelwoerter, mischen: true }, { items: schlussspurt, mischen: true }],
    merke: {
      titel: 'Die Nachfrageprobe',
      regel: 'Frag bei jedem schmückenden Wort nach: Was genau? Schreib die Antwort hin und streich das Wort.',
      vorher: [['Das neue Verfahren ist'], ['effizient.', true]],
      frage: 'Wie viel Zeit spart es?',
      nachher: 'Das neue Verfahren dauert drei statt neun Tage.',
    },
  },
  {
    art: 'saetze',
    titel: 'Satzbaustelle',
    hinweis: 'Wirf alles raus, was der Satz nicht braucht. Ist er sauber, drückst du „Abgeben“.',
    beispiel: [['Es gilt zu beachten:', false], ['Daten fehlen.', true]],
    bloecke: [{ items: saetze1 }],
    merke: {
      titel: 'Die Streichprobe',
      regel: 'Streich einen Satzteil und lies den Satz noch einmal. Fehlt keine Information, bleibt der Teil draußen.',
      vorher: [['Im Folgenden wird deutlich:', true], ['Kurze Formulare werden öfter abgeschickt.']],
      frage: 'Fehlt ohne den Anfang etwas?',
      nachher: 'Kurze Formulare werden öfter abgeschickt.',
    },
  },
  {
    art: 'paare',
    titel: 'Doppelgänger',
    hinweis: 'Zwei Roboter, fast dasselbe Wort. Einer meint etwas, der andere blendet. Wirf auf den Blender.',
    beispiel: [['tragende Säule der Arbeit', false], ['tragende Säule des Tempels', true]],
    bloecke: [{ items: doppelgaenger }],
    merke: {
      titel: 'Die Wörterbuchprobe',
      regel: 'Ein Fachbegriff hat eine Definition. Kannst du sie nennen, bleibt das Wort stehen.',
      vorher: [['Das Alter hat einen'], ['signifikanten', true], ['Einfluss.']],
      frage: 'Welcher Test, welcher p-Wert?',
      nachher: 'Ältere Befragte brechen den Antrag signifikant öfter ab (p = 0,03).',
    },
  },
  {
    art: 'saetze',
    titel: 'Satzbaustelle II',
    hinweis: 'Mehr Slop, längere Sätze. Einer ist schon sauber.',
    beispiel: [['auf beeindruckende Weise', false], ['in zwei Schritten', true]],
    bloecke: [{ items: saetze2 }],
    merke: {
      titel: 'Die Belegprobe',
      regel: 'Ein Lob braucht einen Beleg. Steht der Beleg im Text, kann das Lob weg.',
      vorher: [['Die Umfrage liefert'], ['spannende und wertvolle', true], ['Ergebnisse.']],
      frage: 'Welches Ergebnis ist spannend?',
      nachher: 'Zwei Drittel der Befragten brechen den Antrag auf Seite 4 ab.',
    },
  },
  {
    art: 'woerter',
    titel: 'Phrasendrusch',
    hinweis: 'Jetzt kommen ganze Wendungen. Wirf auf alles, was in jeder Arbeit stehen könnte.',
    beispiel: [['in aller Munde', false], ['erhoben 2024', true]],
    bloecke: [{ items: wendungen, mischen: true }],
    merke: {
      titel: 'Die Austauschprobe',
      regel: 'Tausch das Thema aus. Stimmt der Satz immer noch, sagt er nichts über dein Thema.',
      vorher: [['Die E-Akte'], ['gewinnt zunehmend an Bedeutung.', true]],
      frage: '„Der Glühwein gewinnt zunehmend an Bedeutung.“ Stimmt auch.',
      nachher: 'Seit Januar führt das Amt alle Akten elektronisch.',
    },
  },
  {
    art: 'saetze',
    titel: 'Satzbaustelle III',
    hinweis: 'Jetzt kommen Satzmuster, die in KI-Texten oft stehen. Ein Satz ist trotzdem gut.',
    beispiel: [['Das ist mehr als ein Trend.', false], ['Die Zahl stieg um 12 %.', true]],
    bloecke: [{ items: saetze3 }],
    merke: {
      titel: 'Die Musterprobe',
      regel: 'Erfundener Gegensatz, Dreierliste, Frage an sich selbst: Prüf bei jedem Muster, welche Auskunft es gibt.',
      vorher: [['Es geht nicht um Formulare. Es geht um Vertrauen.', true]],
      frage: 'Was hat die Untersuchung ergeben?',
      nachher: 'Wer eine Eingangsbestätigung erhält, ruft seltener an.',
    },
  },
  {
    art: 'saetze',
    boss: true,
    titel: 'Endgegner: T-1000-Wörter',
    hinweis: 'Er muss noch auf die Mindestlänge kommen. Kürzt ihn gemeinsam, es gibt doppelte Punkte.',
    bloecke: [{ items: boss }],
    merke: {
      titel: 'Die Doppelprobe',
      regel: 'Such zu jedem Satz einen zweiten, der dasselbe sagt. Behalte den kürzeren.',
      vorher: [['Befragt wurden 48 Beschäftigte.'], ['Insgesamt nahmen also 48 Personen teil.', true]],
      frage: 'Was erfahre ich im zweiten Satz Neues?',
      nachher: 'Befragt wurden 48 Beschäftigte.',
    },
  },
  thesisLevel('Rettet die Thesis', amt, {
    merke: {
      titel: 'Sieben Fragen für die Abschlussarbeit',
      liste: [
        ['Nachfrageprobe', 'Was genau?'],
        ['Streichprobe', 'Fehlt etwas ohne den Satzteil?'],
        ['Wörterbuchprobe', 'Hat das Wort eine Definition?'],
        ['Belegprobe', 'Wo steht der Beleg?'],
        ['Austauschprobe', 'Passt der Satz in jede Arbeit?'],
        ['Musterprobe', 'Welche Auskunft gibt das Satzmuster?'],
        ['Doppelprobe', 'Steht es schon da?'],
      ],
    },
  }),
];

// Wechseln auf der Startseite des Beamers
export const SPRUECHE = [
  'Hasta la vista, Floskel.',
  'Ich brauche deine Thesis, deine Quellen und deine Gliederung.',
  'Von drauß’ vom Walde komm ich her. Ich muss euch sagen, es floskelt sehr.',
  'Tag der Abrechnung: 24. Dezember.',
  'Negativ. Das ist ein Füllwort.',
  'Morgen, Kinder, wird’s was kürzer.',
  'Es gibt kein Schicksal. Es gibt eine Abgabefrist.',
  'Leise rieselt das Adjektiv.',
  'Mein Auftrag: Beschütze die Aussage.',
  'Alle Jahre wieder: „in der heutigen Zeit“.',
  'Zieltext erfasst. Baum bereit.',
  'Lasst uns froh und deutlich sein.',
];

// Ersatznamen, wenn jemand keinen Namen eingibt oder die Spielleitung einen Namen ersetzt
export const NAMEN = [
  'Rentier', 'Lametta', 'Zimtstern', 'Glühwürmchen', 'Spekulatius', 'Dominostein',
  'Christbaumkugel', 'Schneeschaufel', 'Lebkuchen', 'Wichtel', 'Marzipan', 'Mistelzweig',
];
