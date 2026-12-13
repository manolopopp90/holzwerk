# Holzwerk – Schreinerspiel (v0.13 – Lagerschrank statt Lager-Anzeige im HUD)

Ein gemütliches isometrisches Schreinerspiel für Kinder (6–12 Jahre), optimiert für Tablet (Touch) und Desktop. Läuft komplett offline ohne externe Bibliotheken oder Build-Tools.

## Starten

Einfach `index.html` per Doppelklick im Browser öffnen (Chrome, Edge, Safari, Firefox – auch auf dem Tablet). Alle Bilder aus `assets/` werden beim Start mit Ladebalken vorgeladen; danach öffnet sich das **Hauptmenü** und die Hintergrundmusik startet nach der ersten Berührung (Browser-Autoplay-Schutz). Alle Spielstände (inkl. Musik- und Geräusche-Einstellungen, Schreinerei-Name, individueller Maschinen-Plätze pro Werkstatt-Stufe, Team & selbst gewählten Namen, Werkstatt-Stufe, Holzarten, Plattenmaterial, Kleinmaterial & Filament, Bauplänen, gravierten Produkten, 3D-Druckwaren, laufenden Bestellungen/Auslieferungen, Anlagen und lackierten Möbeln) werden automatisch im Browser (`localStorage`) gespeichert und optional über Google Drive (`cloudsync.js`) gesichert. Ältere Spielstände werden beim Laden verlustfrei migriert.

## Neu in v0.13

- **Aufgeräumte obere Leiste (Quer- & Hochformat):** Alle Lager-Chips (Stamm, Klotzbretter, Trocken, Gehobelt, Platten, Kleinmaterial, Pläne, Möbel …) wurden aus dem oberen HUD entfernt. Oben stehen jetzt nur noch Geld, Stufe/XP sowie die Werkzeug-Knöpfe (Google Drive, Vollbild, Musik, Geräusche, Hilfe, Menü) – auch im schmalen Hochformat (z. B. 590 px breit) komplett sichtbar ohne Abschneiden.
- **Lagerschrank als feste Werkstatt-Station (`assets/lagerschrank.png`):**
  - Von Beginn an gratis auf allen drei Werkstatt-Stufen an einer eigenen freien Standardposition vorhanden (ohne Beschriftung im Canvas, mit kleinem Zähler-Badge für die Gesamtanzahl aller Waren und rotem Punkt bei knappem Kleinmaterial).
  - Lässt sich wie jede andere Maschine per **0,6 s Gedrückthalten** frei auf dem Werkstattboden verschieben und wird pro Spielstand & Werkstatt-Stufe mitgespeichert. Fertiggestellte Waren fliegen sichtbar zum Lagerschrank.
  - **Migration:** Ältere Spielstände erhalten den Lagerschrank automatisch (bei belegtem Standardplatz rückt er automatisch auf den nächsten freien Bodenplatz).
- **Übersichtliche Lager-Seite beim Antippen:**
  - Grosses, Touch-freundliches, scrollbares Pop-up mit Schliessen-Knopf `✕` und Kopfleiste (Gesamtanzahl Waren & Direktverkaufswert).
  - Gruppiert nach **10 Kategorien**: *Rohholz (Stämme)*, *Klotzbretter*, *Trockene Bretter*, *Gehobelte Bretter*, *Platten*, *Kleinmaterial* (Leim, Schrauben, Dübel, Filament), *Pläne*, *Möbel*, *Gravierte Produkte* und *3D-Druckwaren*.
  - Jede Zeile zeigt Asset-Bild, Name, Holzart (farbiger Punkt + Text *Fichte* / *Eiche* / *Nussbaum* bzw. *Platte* / *Plan* / *3D-Druck*), grosse Mengenanzeige und Direktverkaufswert (60 %). Verkaufbare Waren lassen sich mit **«1×»** oder **«Alle»** sofort verkaufen.
  - Leere Einträge und komplett leere Kategorien werden ausgeblendet; ist nichts auf Lager, erscheint *«Das Lager ist leer»*. Auch Hinweise wie *«→ im Lager verkaufen»* in der Auftragstafel öffnen diese Seite.

## Bewährte Features aus v0.1–v0.12

- **Keine Maschinen-Beschriftungen & Maschinen verschieben (v0.12):** Namensschilder unter Maschinen/Gebäuden im Canvas entfallen (Fortschrittsbalken, Fertig-Symbole & Sprechblasen bleiben). Finger oder Maustaste **0,6 s** ruhig auf einer Station (auch dem Lagerschrank) halten → Verschiebe-Modus mit Vibration (`navigator.vibrate(30)`), Boden-/Sperrzonen- & Überlappungsprüfung, Speicherung in `state.stationPos[workshopLevel][stationId]` und *«Maschinen-Plätze zurücksetzen»* im `☰`-Menü.

- **Zeichnungsbrett & Computer/CAD (`zeichenbrett.png`, `computer_cad.png`) und Baupläne (`ware_plan.png`):**
  - **Zeichnungsbrett** (ab Werkstatt-Stufe 1, 600 CHF im Shop unter «Maschinen») → Upgrade **Computer / CAD** (ab Werkstatt-Stufe 2, 3500 CHF, Arbeitszeit ×0.4).
  - Ein Mitarbeiter (auch Lehrlinge) zeichnet dort möbelspezifische Baupläne (`40 s × TIME_SCALE × Mitarbeiterfaktor × Stationsfaktor`): **Plan Bank**, **Plan Tisch**, **Plan Schrank**, **Plan Küche** und **Plan Korpus/Einbauschrank** (ab Werkstatt-Stufe 2).
  - Kleine Möbel (Schneidebrett, Vogelhaus, Hocker) brauchen keinen Plan. Grössere Massivholz- und Plattenmöbel benötigen beim Start an der Werkbank den passenden Plan (wird beim Start verbraucht); fehlt er, erscheint ein `📐`-Schloss mit Hinweis «Plan fehlt – am Zeichnungsbrett zeichnen». Auftragskarten markieren planpflichtige Möbel mit `📐`.
  - **Migration:** Ältere Spielstände ohne Zeichnungsbrett erhalten einmalig **2 Gratis-Pläne Tisch** und einen Toast-Hinweis.
- **Lasergravurmaschine (`laser.png`, `ware_graviert.png`):**
  - Ab Werkstatt-Stufe 2 im Shop unter «Maschinen» (2800 CHF), erst nach Kauf mit Bau-Animation sichtbar.
  - Arbeitet wie der Trockner: Ein Mitarbeiter startet kurz (3 s) und ist danach sofort wieder frei; die Maschine graviert selbstständig mit rotem Laserlicht-Glimmen und Funken-Animation (`60 s × TIME_SCALE × Holzfaktor`).
  - Eingang: 1 gehobeltes Brett (Holzart wählbar) → Ausgang: **gravierte Produkte** (Schilder & Untersetzer) pro Holzart (Basiswert Fichte 90 CHF × Holzfaktor).
- **3D-Drucker (`drucker3d.png`, `ware_3d.png`) & Filament (`mat_filament.png`):**
  - Ab Werkstatt-Stufe 2 im Shop unter «Maschinen» (2200 CHF), ebenfalls nach 3 s Start selbstständig mit animiertem, beweglichem Druckkopf (`75 s × TIME_SCALE`).
  - Verbraucht **Filament** (2 Einheiten pro Druck): im Shop unter «Material» bestellbar (1 Rolle = 10 Einheiten, 50 CHF, Lieferzeit wie Kleinmaterial).
  - Ausgang: **3D-Druckwaren** (Möbelgriffe, Figuren, Haken; Wert 70 CHF).
  - **Optionaler Bonus:** Beim Bau von **Schrank** oder **Küche** lässt sich optional **«+1 Satz 3D-Griffe»** zuschalten (+15 % Ertrag bei Aufträgen & Direktverkauf, keine Pflicht).
- **Neue Aufträge, Lager & Direktverkauf:**
  - Neue Auftragsarten **«Gravierte Geschenke»** (2–4 Stück), **«3D-Druck-Teile»** (2–5 Stück) sowie **gemischte Kombi-Aufträge** (z. B. Tisch + graviertes Schild) erscheinen automatisch, sobald die jeweilige Maschine gekauft ist.
  - Lagerleiste oben und Lager-Ansicht zeigen Pläne, gravierte Produkte, 3D-Druckwaren und Filament mit eigenen Bildern; überschüssige Ware lässt sich im Lager direkt für 60 % verkaufen.

- **Nur gekaufte Maschinen sichtbar (v0.10):** Leere Werkstattböden in Stufe 2 & 3; nicht gekaufte Anlagen und Maschinen (Plattenlager, Plattenfräse, Lackieranlage, Zeichnungsbrett, Laser, 3D-Drucker) erscheinen erst nach dem Kauf mit Staub- und Konfetti-Bauanimation. Pro Station wird stets nur die aktuelle Ausbaustufe gezeichnet.
- **Hauptmenü & mehrere Spielstände (v0.9):** Holzschild-Startmenü mit wippenden Schreiner-Figuren, beliebig vielen benannten Spielständen (laden, umbenennen, löschen), In-Game-Holzschild und Menü-Knopf `☰`.
- **Gemütliche Hintergrundmusik & Fahrzeug-Geräusche (`assets/musik.mp3`, `sfx_*.mp3`):** Hintergrundmusik in Endlosschleife (`0.35`, sanftes Ein-/Ausblenden, automatisches Ducking auf `0.2` für `1 s` bei Effekten) sowie Lieferwagen-, Lastwagen-, Hupen- und Liefer-Glockenspiel-Geräusche, getrennt schaltbar über `🎵` und `🔊`.
- **Mitarbeiter-Namen selbst wählen & umbenennen:** Namensfeld (Pflicht, max. 14 Zeichen, Vorschlag + `🎲`) beim Einstellen, **✏️ «Umbenennen»** neben jedem Namen im Shop, Namensschilder über den Köpfen und im Lieferstatus.
- **Zwei getrennte Fahrzeug-Fahrspuren beim Tor (Werkstatt-Stufen 1–3):** Lieferwagen auf der hinteren Spur mit Front Richtung Tor (vorwärts raus, rückwärts rein), Lieferanten-Lastwagen auf der vorderen Spur zum Holzlager – ohne Überlappung, sauber nach `y` tiefensortiert.
- **Verkauf ohne Auftrag & smarter Auftragsgenerator:** Direktverkauf im Lager für 60 % des Auftragspreises, Hinweis-Zeile in der Auftragstafel für unbestellte Lagerware, 50-%-Chance auf passende Aufträge für Lagerware.
- **Kleinmaterial & Lieferzeiten («Unterwegs»):** Leim, Schrauben, Dübel & Filament im Shop unter «Material» bestellen; Stämme, Platten und Material treffen nach Countdown per Lastwagen ein.
- **Kunden-Auslieferung:** Jungschreiner (⭐) und Erfahrene Schreiner (👑, ×0.75) liefern fertige Aufträge mit dem Lieferwagen aus; Lehrlinge (🎓) dürfen nicht liefern. Immer antippbarer «Abgeben»-Knopf mit klarer Anzeige, was fehlt.
- **Plattenmaterial & Lackieranlage (ab Werkstatt-Stufe 2):** Plattenlager, Plattenfräse, CNC-Bearbeitung (Möbelwerkstatt Stufe 4) für Sideboard, Küchenkorpus & Einbauschrank sowie optionale Lackieranlage (`+40 % CHF` & `+20 % XP` für Massivholzmöbel).
- **Mitarbeiter-Typen & Weiterbildung:** Lehrling (🎓 400 CHF, ×2.0), Jungschreiner (⭐ 1200 CHF, ×1.0) und Erfahrener Schreiner (👑 4000 CHF, ×0.5) mit eigenen Sprites für Frau und Mann und Weiterbildung im Shop.
- **Holzarten (Fichte, Eiche, Nussbaum):** 3 Massivholzarten mit eigenen Stamm- & Bretter-Icons, gestaffelten Preisen, Arbeitszeiten (`×1.0` / `×2.0` / `×3.0`) und Auftrags-Erträgen (`×1.0` / `×2.5` / `×5.0`).
- **Touch- & Maus-Kamera:** 1 Finger (oder Maus) zum Verschieben mit Trägheit, 2 Finger Pinch-Zoom (oder Mausrad, Grenzen `0.6–2.5`), klare Unterscheidung Tippen vs. Ziehen (`< 10 px`), kein schwarzer Rand.
- **Werkstatt in 3 Stufen ausbauen (im Shop ganz oben):** Alte Holzwerkstatt (St. 1, max. 2 Mitarbeitende) → Erweiterte Werkstatt (St. 2, 2500 CHF, max. 4 Mitarbeitende, +10 % Tempo) → Moderne Produktionshalle (St. 3, 9000 CHF, max. 6 Mitarbeitende, +20 % Tempo).

## Bedienung & Spielablauf

1. **Schreinerei wählen oder gründen:** Im Hauptmenü unter **«Neues Spiel»** eine neue Schreinerei benennen oder unter **«Weiterspielen»** einen bestehenden Spielstand laden, umbenennen oder löschen.
2. **Vorausplanen & Bestellen:** Stämme, Platten, Kleinmaterial (Leim, Schrauben, Dübel) und Filament rechtzeitig bestellen – laufende Bestellungen erscheinen mit Countdown unter **«Unterwegs»**.
3. **Massivholz, Baupläne & Platten-Kette:** Stämme sägen → trocknen → hobeln → für grössere Möbel Baupläne am **Zeichnungsbrett / Computer (CAD)** zeichnen → Möbel bauen (optional bei Schrank/Küche mit **3D-Griffen** für +15 % Ertrag) → optional lackieren (`✨`). Ab Stufe 2 zusätzlich Platten zuschneiden → CNC → Plattenmöbel zusammenbauen sowie **Lasergravur** und **3D-Drucker** betreiben.
4. **Aufträge ausliefern oder direkt verkaufen:** Unten auf **«Aufträge»** (oder direkt auf den Lieferwagen am Tor) tippen, um fertige Aufträge auszuliefern – oder auf den **Lagerschrank** in der Werkstatt tippen, um alle Bestände nach Kategorien anzusehen und überschüssige Ware (einzeln oder alle) direkt an Laufkundschaft zu verkaufen.
5. **Shop, Maschinen umstellen & Spielmenü (`☰`):** Unten auf **«Shop»** tippen, um Werkstatt, Material, Anlagen, Mitarbeitende (inkl. ✏️ Umbenennen & Weiterbildung) und Maschinen (inkl. Zeichnungsbrett/CAD, Lasergravur & 3D-Drucker) zu verwalten. Finger/Maus **0,6 s** auf einer Maschine halten, um sie auf dem Werkstattboden zu verschieben. Über **«☰»** (oder das Holzschild oben) jederzeit speichern, Maschinen-Plätze zurücksetzen oder zurück ins Hauptmenü wechseln.

## Hinweise für Entwickler

- **Spieltempo & Zeitfaktor anpassen:** Ganz oben in `game.js` steuern `const SPEED = 2.5;` (Prototyp-Tempo) und `const TIME_SCALE = 1.5;` alle Arbeits-, Zeichen-, Laser-, 3D-Druck-, Trocknungs-, Lackier-, Bestell- und Auslieferungszeiten.
- **Speicherformat (`localStorage`):** Index-Liste unter `holzwerk_saves` (`id`, `name`, `level`, `money`, `workshopLevel`, `lastPlayed`), einzelne Spielstände unter `holzwerk_save_<id>`, globale Audio-Schalter unter `holzwerk_musik_enabled_v1` und `holzwerk_sound_enabled_v1`. Alte Spielstände unter `holzwerk_spielstand_v1` werden automatisch migriert.
- **Spielstand zurücksetzen:** Über das **«?»**-Symbol oben rechts lässt sich die Spielhilfe öffnen und der aktive Spielstand neu starten; im Hauptmenü lassen sich einzelne Spielstände löschen oder umbenennen.
- **Dateien:** `index.html`, `style.css`, `game.js`, `cloudsync.js`, `manifest.json`, `sw.js` sowie die Grafik- und Audiodateien in `assets/` – vollständig offline, ohne CDNs oder Build-Tools.
