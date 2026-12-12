# Holzwerk – Schreinerspiel (v0.8 – Musik und Geräusche)

Ein gemütliches isometrisches Schreinerspiel für Kinder (6–12 Jahre), optimiert für Tablet (Touch) und Desktop. Läuft komplett offline ohne externe Bibliotheken oder Build-Tools.

## Starten

Einfach `index.html` per Doppelklick im Browser öffnen (Chrome, Edge, Safari, Firefox – auch auf dem Tablet). Alle Bilder aus `assets/` werden beim Start mit Ladebalken vorgeladen; die Hintergrundmusik startet automatisch nach der ersten Berührung (Browser-Autoplay-Schutz). Der Spielstand (inkl. Musik- und Geräusche-Einstellungen, Team & selbst gewählten Namen, Werkstatt-Stufe, Holzarten, Plattenmaterial, Kleinmaterial, laufenden Bestellungen/Auslieferungen, Anlagen und lackierten Möbeln) wird automatisch im Browser (`localStorage`) gespeichert. Ältere Spielstände aus v0.1–v0.7 werden automatisch migriert.

## Neu in v0.8

- **Gemütliche Hintergrundmusik (`assets/musik.mp3`):**
  - Läuft in Endlosschleife (`loop`) bei angenehmer Lautstärke (`0.35`) mit **sanftem Ein- und Ausblenden**.
  - Startet nach der **ersten Berührung / dem ersten Klick** (kompatibel mit Browser-Autoplay-Regeln) und pausiert automatisch beim Tab-Wechsel.
  - Eigener Schalter **«🎵»** oben rechts (durchgestrichen, wenn ausgeschaltet), **getrennt** vom bestehenden Geräusche-Schalter **«🔊»**; der Zustand wird in `localStorage` gespeichert.
- **Fahrzeug- & Liefer-Geräusche aus `assets/` (nur wenn Geräusche «🔊» eingeschaltet sind):**
  - `sfx_lieferwagen.mp3` – Lieferwagen startet und fährt zur Auslieferung los (und leiser beim Zurückkommen vom Kunden).
  - `sfx_hupe.mp3` – kurzes Hupen, wenn der Lieferwagen vom Kunden zurückkehrt bzw. wenn der Lieferanten-Lastwagen durchs Tor einfährt.
  - `sfx_lastwagen.mp3` – Lastwagen fährt rein und wieder raus (inkl. Rückfahrpiepser).
  - `sfx_lieferung.mp3` – freundliches Glockenspiel, wenn eine Bestellung abgeladen wird und wenn das Geld einer Kunden-Auslieferung ankommt.
- **Automatisches Musik-Ducking:** Bei Geräuschen und Fanfaren wird die Hintergrundmusik für `1 s` sanft auf Lautstärke `0.2` abgesenkt und danach weich wieder hochgefahren.

## Bewährte Features aus v0.1–v0.7

- **Mitarbeiter-Namen selbst wählen & umbenennen:** Namensfeld (Pflicht, max. 14 Zeichen, Vorschlag + `🎲`) beim Einstellen, **✏️ «Umbenennen»** neben jedem Namen im Shop, Namensschilder über den Köpfen und im Lieferstatus.
- **Zwei getrennte Fahrzeug-Fahrspuren beim Tor (Werkstatt-Stufen 1–3):** Lieferwagen auf der hinteren Spur mit Front Richtung Tor (vorwärts raus, rückwärts rein), Lieferanten-Lastwagen auf der vorderen Spur zum Holzlager – ohne Überlappung, sauber nach `y` tiefensortiert.
- **Verkauf ohne Auftrag & smarter Auftragsgenerator:** Direktverkauf im Lager für 60 % des Auftragspreises, Hinweis-Zeile in der Auftragstafel für unbestellte Lager-Möbel, 50-%-Chance auf passende Aufträge für Lagerware.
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
- **Dateien:** `index.html`, `style.css`, `game.js` sowie die Grafik- und Audiodateien in `assets/` – vollständig offline, ohne CDNs oder Build-Tools.
