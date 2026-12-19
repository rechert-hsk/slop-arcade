# Der Terminikolaus

Ein Browserspiel für die Weihnachtsvorlesung. Roboter im Nikolauskostüm tragen Wörter und Sätze aus wissenschaftlichen Texten vorbei. Die Studierenden werfen Tannenbäume auf alles, was nichts aussagt, zum Beispiel „ganzheitlich“ oder „Es gilt zu beachten“. Nach jedem Level erklärt das Spiel, woran solche Stellen zu erkennen sind.

Alle spielen im Browser auf Handy, Tablet oder Laptop. Der Beamer zeigt das Spiel und die Bestenliste. Die Texte sind deutsch.

![Beamer: Roboter mit Wortschildern, daneben die Bestenliste](bilder/beamer.jpg)

<img src="bilder/handy.jpg" width="280" alt="Handy: ein Satz aus vier Teilen und der Knopf „Abgeben“">

## Starten

Das Spiel braucht Node ab Version 18 und keine weiteren Pakete.

    HOST_KEY=geheim PORT=8080 node server.js

| Seite | Adresse |
|---|---|
| Spiel | `http://<server>:8080/` |
| Beamer mit Spielleitung | `http://<server>:8080/beamer.html#geheim` |
| Solo-Modus | `http://<server>:8080/solo.html` |

Wer den `HOST_KEY` kennt, kann das Spiel steuern. Ohne `HOST_KEY` erzeugt der Server bei jedem Start einen Schlüssel und gibt die Beamer-Adresse im Terminal aus.

Der QR-Code auf dem Beamer enthält die Adresse, unter der die Beamer-Seite geöffnet ist. Bei `localhost` setzt das Spiel die Adresse des Rechners im lokalen Netz ein.

## Ablauf

| Level | Aufgabe |
|---|---|
| Slop-Alarm | einzelne Wörter abwerfen |
| Satzbaustelle I bis III | überflüssige Satzteile abwerfen |
| Doppelgänger | „tragende Rolle“ von „tragende Wand“ unterscheiden |
| Phrasendrusch | ganze Wendungen abwerfen |
| Endgegner | vier lange Sätze kürzen, für doppelte Punkte |
| Rettet die Thesis | eine kurze Arbeit in drei Minuten unter die Wortgrenze kürzen |

Nach jedem Level folgen die häufigsten Fehler und eine Probe für eigene Texte, zum Beispiel: Tausch das Thema aus. Stimmt der Satz immer noch, sagt er nichts über dein Thema.

Die Level dauern zusammen etwa 16 Minuten. Dazu kommt die Zeit für die Erklärungen, die stehen bleiben, bis die Spielleitung weiterschaltet.

Im Solo-Modus kürzt eine Person drei andere Texte, ohne Beamer und Spielleitung. Die Bestwerte bleiben auf dem Gerät.

## Spielleitung

- Leertaste, Pfeil rechts oder Presenter schaltet weiter. Während einer Runde beendet die Taste die Runde.
- Ein Klick auf einen Namen in der Bestenliste ersetzt ihn durch einen zufälligen.
- Zwei Klicks auf „Neues Spiel“ setzen alle Punkte auf null.
- Ton gibt nur der Beamer aus.

## Texte ändern

Alle Wörter, Sätze und Erklärungen stehen in `inhalte.js`; der Kopf der Datei beschreibt das Format. Die Wortgrenzen der Thesis-Level berechnet das Spiel aus dem Text. Änderungen gelten nach einem Neustart des Servers.

## Auf einem Server betreiben

    HOST=127.0.0.1 PORT=8080 NODE_ENV=production HOST_KEY=<langer Zufallswert> node server.js

- `HOST` legt fest, an welcher Netzwerkadresse der Server lauscht. Vorgabe ist `0.0.0.0`.
- Mit `NODE_ENV=production` schreibt der Server die geheime Beamer-Adresse nicht ins Protokoll.
- Ein Reverse Proxy darf `api/events` nicht puffern, weil der Server darüber laufend Ereignisse sendet (Server-Sent Events). Für nginx setzt der Server den Header `X-Accel-Buffering: no`.
- Ein Unterverzeichnis funktioniert, da alle Pfade relativ sind.
- Es darf nur eine Instanz laufen. Spielstand und Namen liegen im Arbeitsspeicher und sind nach einem Neustart weg.
- Der Server nimmt höchstens 500 Personen auf. Die Zahl der Anfragen begrenzt er nicht; das muss der Reverse Proxy übernehmen.

## Testen

    node bots.js http://localhost:8080/ 30

Der Befehl lässt 30 Testspieler mitspielen. Startet der Server mit `TEMPO=2`, laufen alle Zeiten doppelt so schnell.

## Dateien

| Datei | Inhalt |
|---|---|
| `server.js` | Spielablauf, Punkte, Verbindungen |
| `inhalte.js` | alle Texte |
| `bots.js` | Testspieler |
| `public/regeln.js` | Regeln für „Rettet die Thesis“, in Gruppe und Solo |
| `public/szene.js`, `public/figuren.js` | Ablauf und Zeichnung auf der 2D-Leinwand |
| `public/spieler.js`, `public/beamer.js`, `public/solo.js` | die drei Ansichten |

## Lizenz

Code und Texte stehen unter der MIT-Lizenz, siehe `LICENSE`. Für den Ordner `public/vendor` gelten eigene Lizenzen:

- qrcode-generator 2.0.4: MIT
- Schriften Lilita One und Atkinson Hyperlegible: SIL Open Font License, Lizenztexte im selben Ordner
