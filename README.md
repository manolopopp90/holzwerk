# Holzwerk – Schreinerspiel (v0.6 – Fehler Aufträge, Kleinmaterial, Lieferzeiten, Auslieferung)

Ein gemütliches isometrisches Schreinerspiel für Kinder (6–12 Jahre), optimiert für Tablet (Touch) und Desktop. Läuft komplett offline ohne externe Bibliotheken oder Build-Tools.

## Starten

Einfach `index.html` per Doppelklick im Browser öffnen (Chrome, Edge, Safari, Firefox – auch auf dem Tablet). Alle Bilder aus `assets/` werden beim Start mit Ladebalken vorgeladen; der Spielstand (inkl. Team, Werkstatt-Stufe, Holzarten, Plattenmaterial, Kleinmaterial, laufenden Bestellungen/Auslieferungen, Anlagen und lackierten Möbeln) wird automatisch im Browser (`localStorage`) gespeichert. Ältere Spielstände aus v0.1–v0.5 werden automatisch migriert und mit den neuen Standardwerten (20 Leim, 40 Schrauben, 30 Dübel) ergänzt.

## Neu in v0.6

- **Aufträge & Tablet-Touch behoben (Punkt 0):**
  - **Eigene Möbel-Bilder überall:** Jedes Möbel hat jetzt sein eigenes Bild in Aufträgen, Lager, Möbelwerkstatt und Lackieranlage: `moebel_schneidebrett.png`, `moebel_vogelhaus.png`, `moebel_hocker.png`, `moebel_bank.png`, `moebel_tisch.png`, `moebel_schrank.png`, `moebel_kueche.png` sowie `moebel_korpus.png`.
  - **Immer antippbarer «Abgeben»-Knopf:** Auch wenn noch etwas fehlt, lässt sich «Abgeben» antippen und zeigt klar an, **was genau fehlt** (inkl. Holzart-Prüfung und Hinweis «lackiert nicht nötig»). Holzarten werden exakt abgeglichen (z. B. zählt ein Fichten-Hocker nicht als Eichen-Hocker).
  - **Zuverlässiges Tablet-Touch:** Pop-up-Overlay über dem Canvas mit eigener `touch-action` (`manipulation` / `pan-y`), keine globalen `preventDefault()` ausserhalb des Canvas und geschützte Live-Timer-Updates, damit laufende Finger-Taps nie abgebrochen werden.
- **Kleinmaterial – Leim, Schrauben, Dübel (`mat_leim.png`, `mat_schrauben.png`, `mat_duebel.png`):**
  - Im **Shop unter «Material»** als Pakete bestellbar: **Leim** (100 Einheiten – 60 CHF), **Schrauben** (100 Stk. – 40 CHF), **Dübel** (100 Stk. – 30 CHF). Startbestand: 20 Leim, 40 Schrauben, 30 Dübel.
  - Die **Lagerleiste oben** zeigt den aktuellen Bestand und **blinkt rot**, sobald ein Material unter 10 fällt.
  - Jedes Massivholz- und Plattenmöbel verbraucht beim Bau Kleinmaterial (z. B. Schneidebrett 1 Leim; Vogelhaus 1 Leim + 4 Schrauben; Hocker 2 Leim + 4 Dübel; Sitzbank 3/8/6; Esstisch 4/8/8; Schrank 6/16/12; Küche 10/40/20; Plattenmöbel/Korpus 4/24/16). Fehlt Material, ist der Bau gesperrt mit direktem Hinweis und Sprung zum Shop.
- **Lieferzeiten für alle Bestellungen («Unterwegs»):**
  - Stämme (`60 s`), Platten (`60 s`) und Kleinmaterial (`30 s`, jeweils `× TIME_SCALE / SPEED`) kommen nicht mehr sofort, sondern landen in der Live-Liste **«Unterwegs»** mit Countdown.
  - Mehrere Bestellungen gleichzeitig möglich; nach Ablauf fährt der Lastwagen durchs Tor und lädt die Ware sichtbar ab.
- **Auslieferung an Kunden (`lieferwagen.png`):**
  - Beim «Abgeben» wird der Auftrag nicht sofort bezahlt: Ein freier **Jungschreiner (⭐)** oder **Erfahrener Schreiner (👑)** läuft zum Lieferwagen am Tor, fährt raus (`40 s × TIME_SCALE / SPEED`, Erfahrener `×0.75`) und bringt bei Rückkehr Geld, XP und Münz-Animation mit.
  - **Lehrlinge (🎓) dürfen nicht ausliefern.** Während der Fahrt fehlt der Mitarbeiter in der Werkstatt. Ist kein berechtigter Mitarbeiter frei, wartet der Auftrag sichtbar unter **«Zur Lieferung bereit»** in der Auftragstafel.

## Bewährte Features aus v0.1–v0.5

- **Plattenmaterial & Lackieranlage (ab Werkstatt-Stufe 2):** Plattenlager, Plattenfräse, CNC-Bearbeitung (Möbelwerkstatt Stufe 4) für Sideboard, Küchenkorpus & Einbauschrank sowie optionale Lackieranlage (`+40 % CHF` & `+20 % XP` für Massivholzmöbel).
- **Mitarbeiter-Typen & Weiterbildung:** Lehrling (🎓 400 CHF, ×2.0), Jungschreiner (⭐ 1200 CHF, ×1.0) und Erfahrener Schreiner (👑 4000 CHF, ×0.5) mit eigenen Sprites für Frau und Mann, Schweizer Vornamen-Vorschlägen und Weiterbildung im Shop.
- **Holzarten (Fichte, Eiche, Nussbaum):** 3 Massivholzarten mit eigenen Stamm- & Bretter-Icons, gestaffelten Preisen, Arbeitszeiten und Auftrags-Erträgen (×1.0 / ×2.5 / ×5.0).
- **Touch- & Maus-Kamera:** 1 Finger (oder Maus) zum Verschieben mit Trägheit, 2 Finger Pinch-Zoom (oder Mausrad, Grenzen `0.6–2.5`), klare Unterscheidung Tippen vs. Ziehen (`< 10 px`), kein schwarzer Rand.
- **Werkstatt in 3 Stufen ausbauen (im Shop ganz oben):** Alte Holzwerkstatt (St. 1, max. 1 Mitarbeiter) → Erweiterte Werkstatt (St. 2, 2500 CHF, max. 3 Mitarbeitende, +10 % Tempo) → Moderne Produktionshalle (St. 3, 9000 CHF, max. 5 Mitarbeitende, +20 % Tempo).

## Bedienung & Spielablauf

1. **Vorausplanen & Bestellen:** Stämme, Platten und Kleinmaterial (Leim, Schrauben, Dübel) rechtzeitig bestellen – laufende Bestellungen erscheinen mit Countdown unter **«Unterwegs»**.
2. **Massivholz- & Platten-Kette:** Stämme sägen → trocknen → hobeln → Möbel bauen (mit Kleinmaterial) → optional lackieren (`✨`). Ab Stufe 2 zusätzlich Platten zuschneiden → CNC → Plattenmöbel zusammenbauen.
3. **Aufträge ausliefern:** Unten auf **«Aufträge»** (oder direkt auf den Lieferwagen am Tor) tippen und fertige Aufträge von einem freien Jungschreiner oder Erfahrenen ausliefern lassen.
4. **Shop – Werkstatt, Material, Anlagen, Team & Maschinen:** Unten auf **«Shop»** tippen, um Werkstatt, Kleinmaterial, Anlagen, Mitarbeitende und Maschinen zu verwalten.

## Hinweise für Entwickler

- **Spieltempo & Zeitfaktor anpassen:** Ganz oben in `game.js` steuern `const SPEED = 2.5;` (Prototyp-Tempo) und `const TIME_SCALE = 1.5;` alle Arbeits-, Trocknungs-, Lackier-, Bestell- und Auslieferungszeiten.
- **Spielstand zurücksetzen:** Über das **«?»**-Symbol oben rechts lässt sich die Spielhilfe öffnen und der Spielstand neu starten.
- **Dateien:** `index.html`, `style.css`, `game.js` sowie die Grafikdateien in `assets/` – vollständig offline, ohne CDNs oder Build-Tools.
