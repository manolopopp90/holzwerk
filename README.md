# Holzwerk – Schreinerspiel (v0.7 – Namen, Fahrzeuge, Verkauf ohne Auftrag)

Ein gemütliches isometrisches Schreinerspiel für Kinder (6–12 Jahre), optimiert für Tablet (Touch) und Desktop. Läuft komplett offline ohne externe Bibliotheken oder Build-Tools.

## Starten

Einfach `index.html` per Doppelklick im Browser öffnen (Chrome, Edge, Safari, Firefox – auch auf dem Tablet). Alle Bilder aus `assets/` werden beim Start mit Ladebalken vorgeladen; der Spielstand (inkl. Team & selbst gewählten Namen, Werkstatt-Stufe, Holzarten, Plattenmaterial, Kleinmaterial, laufenden Bestellungen/Auslieferungen, Anlagen und lackierten Möbeln) wird automatisch im Browser (`localStorage`) gespeichert. Ältere Spielstände aus v0.1–v0.6 werden automatisch migriert.

## Neu in v0.7

- **Mitarbeiter-Namen selbst wählen & umbenennen:**
  - Beim Einstellen neuer Mitarbeitender ist das Namensfeld jetzt ein **Pflichtfeld** (mit zufälligem Schweizer Vornamen vorausgefüllt, **max. 14 Zeichen** inkl. Zeichenzähler und Würfel-Knopf `🎲`).
  - In der **Team-Übersicht im Shop** steht neben jedem Namen (auch beim Start-Bankschreiner) ein **✏️ «Umbenennen»**-Knopf mit direktem Inline-Eingabefeld.
  - Die Namen erscheinen **über dem Kopf** jeder Figur in der Werkstatt sowie überall im **Lieferstatus** (Lieferwagen-Schild, Live-Leiste und Auftragstafel).
- **Zwei getrennte Fahrzeug-Fahrspuren beim Tor (Werkstatt-Stufen 1–3):**
  - Der **Lieferwagen (`lieferwagen.png`)** parkt weiter oben auf der **hinteren Spur** (näher an der Rückwand neben dem Tor) mit der **Motorhaube nach aussen Richtung Tor** und den **offenen Hecktüren zur Werkstatt**. Er fährt vorwärts hinaus und rangiert rückwärts korrekt wieder auf seinen Stellplatz ein.
  - Der **Lieferanten-Lastwagen (`lastwagen.png`)** nutzt die **untere (vordere) Fahrspur** zum entsprechend weiter unten platzierten Holzlager.
  - Beide Fahrspuren sind pro Werkstattstufe (1/2/3) exakt an das jeweilige Tor im Hintergrundbild angepasst und überlappen nicht – beide Fahrzeuge können gleichzeitig aneinander vorbeifahren und werden sauber nach `y` tiefensortiert.
- **Verkauf ohne Auftrag & smarter Auftragsgenerator:**
  - In der **Lager-Ansicht («Lager & Direktverkauf»)** hat jede vorrätige Ware (Massivholzmöbel roh & lackiert, Plattenmöbel sowie Stämme, Bretter & Plattenmaterial) einen **«Verkaufen»**-Knopf für den Direktverkauf an Laufkundschaft (**60 % des Auftragspreises**, sofort ohne Lieferfahrt, mit kleiner Münz-Animation).
  - In der **Auftragstafel** erscheint eine Hinweis-Zeile für unbestellte Lager-Möbel (z. B. *«Auf Lager ohne Auftrag: 1× Fichten-Vogelhaus → im Lager verkaufen»*) mit Direkt-Knopf ins Lager.
  - Der **Auftragsgenerator** berücksichtigt mit **50 % Chance** bereits auf Lager liegende Möbel (bevorzugt solche ohne laufenden Auftrag) und sorgt durch ausgewogene Rotation dafür, dass alle freigeschalteten Möbel regelmässig vorkommen (Schneidebrett, Vogelhaus, Hocker usw.).

## Bewährte Features aus v0.1–v0.6

- **Kleinmaterial & Lieferzeiten («Unterwegs»):** Leim, Schrauben & Dübel im Shop unter «Material» bestellen (Lagerleiste blinkt rot bei Bestand < 10); Stämme, Platten und Kleinmaterial treffen nach Countdown per Lastwagen ein.
- **Kunden-Auslieferung:** Jungschreiner (⭐) und Erfahrene Schreiner (👑, ×0.75) liefern fertige Aufträge mit dem Lieferwagen aus; Lehrlinge (🎓) dürfen nicht liefern. Immer antippbarer «Abgeben»-Knopf mit klarer Anzeige, was fehlt.
- **Plattenmaterial & Lackieranlage (ab Werkstatt-Stufe 2):** Plattenlager, Plattenfräse, CNC-Bearbeitung (Möbelwerkstatt Stufe 4) für Sideboard, Küchenkorpus & Einbauschrank sowie optionale Lackieranlage (`+40 % CHF` & `+20 % XP` für Massivholzmöbel).
- **Mitarbeiter-Typen & Weiterbildung:** Lehrling (🎓 400 CHF, ×2.0), Jungschreiner (⭐ 1200 CHF, ×1.0) und Erfahrener Schreiner (👑 4000 CHF, ×0.5) mit eigenen Sprites für Frau und Mann und Weiterbildung im Shop.
- **Holzarten (Fichte, Eiche, Nussbaum):** 3 Massivholzarten mit eigenen Stamm- & Bretter-Icons, gestaffelten Preisen, Arbeitszeiten und Auftrags-Erträgen (×1.0 / ×2.5 / ×5.0).
- **Touch- & Maus-Kamera:** 1 Finger (oder Maus) zum Verschieben mit Trägheit, 2 Finger Pinch-Zoom (oder Mausrad, Grenzen `0.6–2.5`), klare Unterscheidung Tippen vs. Ziehen (`< 10 px`), kein schwarzer Rand.
- **Werkstatt in 3 Stufen ausbauen (im Shop ganz oben):** Alte Holzwerkstatt (St. 1, max. 1 Mitarbeiter) → Erweiterte Werkstatt (St. 2, 2500 CHF, max. 3 Mitarbeitende, +10 % Tempo) → Moderne Produktionshalle (St. 3, 9000 CHF, max. 5 Mitarbeitende, +20 % Tempo).

## Bedienung & Spielablauf

1. **Vorausplanen & Bestellen:** Stämme, Platten und Kleinmaterial (Leim, Schrauben, Dübel) rechtzeitig bestellen – laufende Bestellungen erscheinen mit Countdown unter **«Unterwegs»**.
2. **Massivholz- & Platten-Kette:** Stämme sägen → trocknen → hobeln → Möbel bauen (mit Kleinmaterial) → optional lackieren (`✨`). Ab Stufe 2 zusätzlich Platten zuschneiden → CNC → Plattenmöbel zusammenbauen.
3. **Aufträge ausliefern oder direkt verkaufen:** Unten auf **«Aufträge»** (oder direkt auf den Lieferwagen am Tor) tippen, um fertige Aufträge auszuliefern – oder oben rechts auf **«Möbel»** tippen, um überschüssige Ware direkt an Laufkundschaft zu verkaufen.
4. **Shop – Werkstatt, Material, Anlagen, Team & Maschinen:** Unten auf **«Shop»** tippen, um Werkstatt, Kleinmaterial, Anlagen, Mitarbeitende (inkl. ✏️ Umbenennen & Weiterbildung) und Maschinen zu verwalten.

## Hinweise für Entwickler

- **Spieltempo & Zeitfaktor anpassen:** Ganz oben in `game.js` steuern `const SPEED = 2.5;` (Prototyp-Tempo) und `const TIME_SCALE = 1.5;` alle Arbeits-, Trocknungs-, Lackier-, Bestell- und Auslieferungszeiten.
- **Spielstand zurücksetzen:** Über das **«?»**-Symbol oben rechts lässt sich die Spielhilfe öffnen und der Spielstand neu starten.
- **Dateien:** `index.html`, `style.css`, `game.js` sowie die Grafikdateien in `assets/` – vollständig offline, ohne CDNs oder Build-Tools.
