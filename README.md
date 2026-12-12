# Holzwerk – Schreinerspiel (v0.9 – Hauptmenü, mehrere Spielstände)

Ein gemütliches isometrisches Schreinerspiel für Kinder (6–12 Jahre), optimiert für Tablet (Touch) und Desktop. Läuft komplett offline ohne externe Bibliotheken oder Build-Tools.

## Starten

Einfach `index.html` per Doppelklick im Browser öffnen (Chrome, Edge, Safari, Firefox – auch auf dem Tablet). Alle Bilder aus `assets/` werden beim Start mit Ladebalken vorgeladen; danach öffnet sich das **Hauptmenü** und die Hintergrundmusik startet nach der ersten Berührung (Browser-Autoplay-Schutz). Alle Spielstände (inkl. Musik- und Geräusche-Einstellungen, Schreinerei-Name, Team & selbst gewählten Namen, Werkstatt-Stufe, Holzarten, Plattenmaterial, Kleinmaterial, laufenden Bestellungen/Auslieferungen, Anlagen und lackierten Möbeln) werden automatisch im Browser (`localStorage`) gespeichert. Ein vorhandener älterer Spielstand (`holzwerk_spielstand_v1`) aus v0.1–v0.8 wird beim ersten Start automatisch als **«Meine Schreinerei»** übernommen – nichts geht verloren.

## Neu in v0.9

- **Hauptmenü beim Öffnen:**
  - Unscharfer, warm abgedunkelter Werkstatt-Hintergrund (`assets/bg_werkstatt.jpg`), grosser Titel **«Holzwerk»** in Holzschild-Optik und drei wippende Schreiner-Figuren (`schreiner.png`, `ma_lehrling_w.png`, `ma_meister_m.png`).
  - **Neues Spiel:** Eingabe «Name deiner Schreinerei» (Pflicht, max. 24 Zeichen, Vorschlag z. B. «Schreinerei Holzwurm» + `🎲`-Button) → startet eine frische Schreinerei.
  - **Weiterspielen:** Übersichtliche Spielstand-Karten (neuester Spielstand oben) mit Schreinerei-Name, Spieler-Stufe, Geld, Werkstatt-Vorschaubild je Stufe und «Zuletzt gespielt am …». Antippen lädt direkt; pro Karte **✏️ Umbenennen** und **🗑️ Löschen** (mit Sicherheitsfrage).
  - **Musik- & Geräusche-Schalter** (`🎵` / `🔊`) direkt oben rechts im Hauptmenü.
- **Mehrere Spielstände & Spielmenü (`☰`):**
  - Jeder Spielstand wird unter einem eigenen `localStorage`-Schlüssel (`holzwerk_save_<id>`) plus Index-Liste (`holzwerk_saves`) gespeichert – automatisch alle paar Sekunden, bei Aktionen sowie beim Verlassen/Tab-Wechsel.
  - **Holzschild im Spiel:** Der Name der eigenen Schreinerei hängt oben im Spiel gut sichtbar als Holzschild (Antippen öffnet das Menü).
  - **Menü-Knopf «☰»** oben rechts im Spiel mit **«💾 Speichern»** (Bestätigung **«Gespeichert ✓»**), **«🏠 Zum Hauptmenü»** (speichert automatisch vorher), **Musik/Geräusche-Schaltern** und **Spielhilfe**.
- **Automatische Migration:** Ein bestehender Einzel-Spielstand (`holzwerk_spielstand_v1`) wird beim ersten Start verlustfrei als **«Meine Schreinerei»** in das neue Mehr-Spielstand-System übernommen.

## Bewährte Features aus v0.1–v0.8

- **Gemütliche Hintergrundmusik & Fahrzeug-Geräusche (`assets/musik.mp3`, `sfx_*.mp3`):** Hintergrundmusik in Endlosschleife (`0.35`, sanftes Ein-/Ausblenden, automatisches Ducking auf `0.2` für `1 s` bei Effekten) sowie Lieferwagen-, Lastwagen-, Hupen- und Liefer-Glockenspiel-Geräusche, getrennt schaltbar über `🎵` und `🔊`.
- **Mitarbeiter-Namen selbst wählen & umbenennen:** Namensfeld (Pflicht, max. 14 Zeichen, Vorschlag + `🎲`) beim Einstellen, **✏️ «Umbenennen»** neben jedem Namen im Shop, Namensschilder über den Köpfen und im Lieferstatus.
- **Zwei getrennte Fahrzeug-Fahrspuren beim Tor (Werkstatt-Stufen 1–3):** Lieferwagen auf der hinteren Spur mit Front Richtung Tor (vorwärts raus, rückwärts rein), Lieferanten-Lastwagen auf der vorderen Spur zum Holzlager – ohne Überlappung, sauber nach `y` tiefensortiert.
- **Verkauf ohne Auftrag & smarter Auftragsgenerator:** Direktverkauf im Lager für 60 % des Auftragspreises, Hinweis-Zeile in der Auftragstafel für unbestellte Lager-Möbel, 50-%-Chance auf passende Aufträge für Lagerware.
- **Kleinmaterial & Lieferzeiten («Unterwegs»):** Leim, Schrauben & Dübel im Shop unter «Material» bestellen (Lagerleiste blinkt rot bei Bestand < 10); Stämme, Platten und Kleinmaterial treffen nach Countdown per Lastwagen ein.
- **Kunden-Auslieferung:** Jungschreiner (⭐) und Erfahrene Schreiner (👑, ×0.75) liefern fertige Aufträge mit dem Lieferwagen aus; Lehrlinge (🎓) dürfen nicht liefern. Immer antippbarer «Abgeben»-Knopf mit klarer Anzeige, was fehlt.
- **Plattenmaterial & Lackieranlage (ab Werkstatt-Stufe 2):** Plattenlager, Plattenfräse, CNC-Bearbeitung (Möbelwerkstatt Stufe 4) für Sideboard, Küchenkorpus & Einbauschrank sowie optionale Lackieranlage (`+40 % CHF` & `+20 % XP` für Massivholzmöbel).
- **Mitarbeiter-Typen & Weiterbildung:** Lehrling (🎓 400 CHF, ×2.0), Jungschreiner (⭐ 1200 CHF, ×1.0) und Erfahrener Schreiner (👑 4000 CHF, ×0.5) mit eigenen Sprites für Frau und Mann und Weiterbildung im Shop.
- **Holzarten (Fichte, Eiche, Nussbaum):** 3 Massivholzarten mit eigenen Stamm- & Bretter-Icons, gestaffelten Preisen, Arbeitszeiten und Auftrags-Erträgen (×1.0 / ×2.5 / ×5.0).
- **Touch- & Maus-Kamera:** 1 Finger (oder Maus) zum Verschieben mit Trägheit, 2 Finger Pinch-Zoom (oder Mausrad, Grenzen `0.6–2.5`), klare Unterscheidung Tippen vs. Ziehen (`< 10 px`), kein schwarzer Rand.
- **Werkstatt in 3 Stufen ausbauen (im Shop ganz oben):** Alte Holzwerkstatt (St. 1, max. 2 Mitarbeitende) → Erweiterte Werkstatt (St. 2, 2500 CHF, max. 4 Mitarbeitende, +10 % Tempo) → Moderne Produktionshalle (St. 3, 9000 CHF, max. 6 Mitarbeitende, +20 % Tempo).

## Bedienung & Spielablauf

1. **Schreinerei wählen oder gründen:** Im Hauptmenü unter **«Neues Spiel»** eine neue Schreinerei benennen oder unter **«Weiterspielen»** einen bestehenden Spielstand laden, umbenennen oder löschen.
2. **Vorausplanen & Bestellen:** Stämme, Platten und Kleinmaterial (Leim, Schrauben, Dübel) rechtzeitig bestellen – laufende Bestellungen erscheinen mit Countdown unter **«Unterwegs»**.
3. **Massivholz- & Platten-Kette:** Stämme sägen → trocknen → hobeln → Möbel bauen (mit Kleinmaterial) → optional lackieren (`✨`). Ab Stufe 2 zusätzlich Platten zuschneiden → CNC → Plattenmöbel zusammenbauen.
4. **Aufträge ausliefern oder direkt verkaufen:** Unten auf **«Aufträge»** (oder direkt auf den Lieferwagen am Tor) tippen, um fertige Aufträge auszuliefern – oder oben rechts auf **«Möbel»** tippen, um überschüssige Ware direkt an Laufkundschaft zu verkaufen.
5. **Shop & Spielmenü (`☰`):** Unten auf **«Shop»** tippen, um Werkstatt, Kleinmaterial, Anlagen, Mitarbeitende (inkl. ✏️ Umbenennen & Weiterbildung) und Maschinen zu verwalten. Über **«☰»** (oder das Holzschild oben) jederzeit speichern oder zurück ins Hauptmenü wechseln.

## Hinweise für Entwickler

- **Spieltempo & Zeitfaktor anpassen:** Ganz oben in `game.js` steuern `const SPEED = 2.5;` (Prototyp-Tempo) und `const TIME_SCALE = 1.5;` alle Arbeits-, Trocknungs-, Lackier-, Bestell- und Auslieferungszeiten.
- **Speicherformat (`localStorage`):** Index-Liste unter `holzwerk_saves` (`id`, `name`, `level`, `money`, `workshopLevel`, `lastPlayed`), einzelne Spielstände unter `holzwerk_save_<id>`, globale Audio-Schalter unter `holzwerk_musik_enabled_v1` und `holzwerk_sound_enabled_v1`. Alte Spielstände unter `holzwerk_spielstand_v1` werden automatisch migriert.
- **Spielstand zurücksetzen:** Über das **«?»**-Symbol oben rechts lässt sich die Spielhilfe öffnen und der aktive Spielstand neu starten; im Hauptmenü lassen sich einzelne Spielstände löschen oder umbenennen.
- **Dateien:** `index.html`, `style.css`, `game.js` sowie die Grafik- und Audiodateien in `assets/` – vollständig offline, ohne CDNs oder Build-Tools.
