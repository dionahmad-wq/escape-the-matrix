---
name: tiktok-erklaervideo
description: Baut ein virales deutsches TikTok-Erklärvideo (1080×1920) mit HyperFrames und ElevenLabs-Sprecher – vom faktengeprüften Skript über Szenen, Stimme und Sounddesign bis zum fertigen MP4. Immer verwenden, wenn der Nutzer ein TikTok-, Reels- oder Shorts-Video, Erklärvideo oder „Video zum Thema X“ möchte.
---

# TikTok-Erklärvideo (Hochformat, deutsch)

Referenzprojekt, das als Vorlage dient: **`tiktok/tschernobyl-teil2/`** (neuester Stand: Archivfotos, wortsynchrone Untertitel, FX, Geigerzähler-Sound, Ben; Skript `SKRIPT.md`, Generator `projekt/build.mjs`). Ältere Teile: `tiktok/tschernobyl/`, `tiktok/911-teil3/`, `tiktok/911/`, `tiktok/911-teil2/`.
Neues Video immer in `tiktok/<thema-slug>/` anlegen, gleiche Struktur.

## Kanal
- TikTok-Kanal: **@60sekundenwahrheit** (Anzeigename „60 Sekunden Wahrheit“).
- **Endkarte jedes Videos**: unter dem „+ FOLGEN“-Button den Handle `@60sekundenwahrheit` einblenden (Inter Bold, `#F2EEE6`, ca. 52 px im SVG, im Safe-Bereich). Im Generator als `const HANDLE = "@60sekundenwahrheit"` oben anlegen.
- CTA-Texte gesprochen z. B. „Folg 60 Sekunden Wahrheit für Teil zwei!“ – der Kanalname darf, muss aber nicht gesprochen werden.
- Profilbild: `tiktok/kanal/profilbild.png` (Variante A, Stoppuhr-Ring mit „SEKUNDEN · 60 · WAHRHEIT“) – vom Nutzer gewählt. Kanal-Grafiken im selben Stil (Stoppuhr-Ring als Wiedererkennungszeichen, drei Farben, Inter) in `tiktok/kanal/`.

## Feste Regeln des Nutzers

- **Alte, fertige Videos nicht nachträglich ändern oder neu rendern** (Wunsch des Nutzers): Verbesserungen und Fehlerkorrekturen nur ins nächste Video übernehmen.

**Inhalt**
- Länge **1:00–1:15**; ein paar Sekunden darüber sind laut Nutzer okay (nicht viel mehr, ca. bis 1:20). Skript mit ca. 18–24 Sätzen, jeder Fakt geprüft (Websuche), Quellen pro Szene in `SKRIPT.md`.
- **Hook ≤ 5 Wörter** als erster Satz, sofort der spannendste Moment, keine ruhige Einleitung.
- **Zweiter Haken bei Sekunde 5–11** (z. B. „Und die Spur führt nach Hamburg.“ / „Am Ende siehst du …“).
- **Kommentar-CTA** (Wunsch des Nutzers): eigene Szene direkt vor dem Schluss-CTA mit einer Streitfrage ans Publikum, gesprochen z. B. „Wusste Pakistan Bescheid? Schreib's in die Kommentare!“, im Bild kurz „… *Kommentier's!*“ mit Sprechblase (Vorlage: Szene 21 in `tiktok/911-teil3`). Dazu einen passenden Kommentar zum Anpinnen vorschlagen.
- **CTA in der Mitte** (gesprochen, direkt vor einer großen Enthüllung: „Warte mal … folg uns, wenn du …“) **und am Ende** (Folgen-Aufruf, Button-Animation).
- In den ersten ~12 s kein Leerlauf, keine Pausen, keine schwarzen Tafeln.
- **Spannend erzählen** (Wunsch des Nutzers, „mach die Videos interessanter“): wenn möglich echte **Hauptpersonen mit Namen** und eine Mission/Handlung statt Faktenliste; alle ~10 s ein **Mini-Cliffhanger** („Doch unter dem Reaktor lauert etwas noch Schlimmeres.“); gern eine **Wendung** Mythos ↔ Wahrheit am Ende, die den zweiten Haken auflöst.

**Gestaltung**
1. Jeder Satz = eigene Szene mit eigener Animation.
2. Alle 2–3 Sekunden passiert etwas Neues; **Zoom-Ruck bei jedem Schnitt**.
3. Satz groß oben, das **wichtigste Wort farbig** (`*wort*`), Zahlen zählen hoch (`{n:2977|2.977}`).
4. **Eine Schrift (Inter Black/Bold), drei Farben**: BG `#0B0B0C`, Text `#F2EEE6`, Akzent `#E8341C`.
- **Quelle in jeder Szene** (Wunsch des Nutzers): klein über dem Satz „Quelle: …“ (Feld `src` pro Szene; `.src` = Inter Bold 28 px, 60 % Deckkraft, top 244 px; `.say` beginnt bei top 290 px). Kurz halten, z. B. „CIA, 2017“ oder „9/11-Kommission“. Nur bei reinen CTA-/Haken-Szenen ohne Fakt weglassen. Ausführliche Quellen mit Links in `SKRIPT.md`.
- **Echte Archivfotos** (Wunsch des Nutzers): in 3–5 Szenen ein frei lizenziertes Foto (Wikimedia Commons; ideal Public Domain, CC BY, CC BY-SA – z. B. IAEA Imagebank, US-Regierung, Bundesarchiv). Feld `img: {file, credit, pos, from, to}`; das Foto liegt in `.ph` (links 90, oben 790, 900×470, Graustufen + rötliche Vignette, Ken-Burns-Zoom `from`→`to`), das SVG darüber als `.vis.wide` für Markierungen (Kreis, Ventil, Zeitleiste). **Bildnachweis im Bild** (`.cred`, 26 px, z. B. „Foto: IAEA Imagebank, CC BY-SA 2.0“) und mit Link in `SKRIPT.md`. Keine Fotos ohne klare freie Lizenz, keine Fotos von Opfern/Leichen.
- **Mehr Bewegung** (Wunsch des Nutzers): Wörter erscheinen **synchron zur Stimme** (`s.wt`, Faktor 0,62 × Sprechdauer, nach Zeichen verteilt), Schlag auf dem Schlüsselwort + kleiner Satz-Ruck, langsame Kamerafahrt auf `.vis` (1 → 1,06), FX-Helfer `fx.flash(t,a)`, `fx.glitch(t)`, `fx.shake(t,a)` an Enthüllungen/Einschlägen.
5. Von **jeder Szene ein Standbild**, selbst ansehen, Fehler korrigieren, **erst dann rendern**.
- TikTok-Safe-Zone: Text oben (`.say` left 135, top 266, Breite 810), Grafik darunter (`.vis` 713×449 ab y 800). Nichts unter y≈1260 oder rechts von x≈960.

**Sound**
- **Keine Musikinstrumente** (Wunsch des Nutzers): keine Melodien, Akkorde, Beats. Erlaubt: leiser Drone, Whoosh bei Schnitten, Booms, Klicks, Pieptöne, Plings bei CTAs, thematische Geräusche (Hubschrauber-Rotor, Wasser, Ventil …).
- Atmo statt Uhr-Ticken: beim Strahlungsthema **Geigerzähler-Knistern** (Feld `geiger` pro Szene = Dichte, Standard 3; bei Gefahr höher). Bei anderen Themen eine passende Atmo wählen (z. B. Funkrauschen, Herzschlag), Ticken nur, wenn es um Zeit/Countdown geht.

**Stimme**
- **Standard seit 2026-12-11: gespeicherte Qwen3-TTS-Stimme „60-Sekunden-Erzähler“** in `stimme-qwen/`. Der Nutzer sagt: „Bitte speichere diese Stimme und lösche sie niemals.“ `stimme-qwen/` und `referenz_stimme.wav` **nie löschen, überschreiben oder ersetzen**.
  - Erzeugen mit `bash .claude/skills/tiktok-erklaervideo/scripts/qwen_voice.sh <lines_el.json> <assets/vo> [nummern]`. Das Skript macht auch die Whisper-Gegenprobe.
  - Die Transkripte mit dem Skript vergleichen. Versprecher mit `SEED=7` und der Zeilennummer neu erzeugen.
  - Läuft lokal auf der CPU, ca. 25 s pro Satz, kostenlos.
  - Braucht Netzwerk für huggingface.co und die HF-CDN-Hosts.
  - Etwa 1.260 Zeichen ergeben ~77 s.
- ElevenLabs Christian (siehe unten) ist frühere Standardstimme und Ausweichlösung.
- Frühere ElevenLabs-Standardstimme (Wunsch des Nutzers, seit 2026-12-07 „energischer, leichter zuzuhören“): **ElevenLabs „Christian Plasa – Dynamic and Vibrant“** (`nsFsExJHz4xV1sOX6Kdn`, Voice Library, Standard in `el_voice.sh`), Modell `eleven_multilingual_v2`, seed 42, mit `previous_text`/`next_text`. Christian spricht langsamer als Ben (ca. 15 Zeichen/s nach 1,06×): für 72–78 s etwa 1.050–1.150 Zeichen bzw. ~22 Sätze. Erstes Video mit Christian: `tiktok/saladin/`. Frühere Stimmen: Ben (`aTTiK3YzK3dXETpuDE2h`, Tschernobyl 2 bis Fasaneninsel, schnell: 1.100–1.270 Zeichen für 63–72 s), KonradKlar (`nRizl2WHqTxtSuBesijh`), Matt (`J2VlJLKGmn2IQamC7yIR`), Liam (`TX3LPaxmHKxFdv7VOQHJ`). Bibliotheksstimmen brauchen einen bezahlten Plan (Nutzer hat Starter); bei HTTP 402 den Nutzer fragen. Tiefe Doku-/Trailer- und dramatische Stimmen hat der Nutzer abgelehnt. Neue Stimme gewünscht → Hörproben aus `GET /v1/shared-voices?language=de` mit demselben Satz erzeugen und den Nutzer wählen lassen.
- Nachbearbeitung: Pausen > 0,3 s auf 0,25 s, Tempo 1,06×, fertiges Video auf −14 LUFS.
- **API-Key nie im Chat annehmen.** Er liegt in den Environment-Einstellungen (Network secret, Host `api.elevenlabs.io`, Header `xi-api-key`, Präfix leer). Wenn HTTP 401: Nutzer bitten, den Key dort zu ersetzen. Bei Free-Plan auf Namensnennung („Stimme: ElevenLabs“) und keine kommerzielle Nutzung hinweisen.
- Ohne ElevenLabs-Zugang: Piper (`piper-tts`, Modelle aus sherpa-onnx GitHub-Release `tts-models`) als Notlösung – vorher Nutzer fragen.

## Format „Länder auf der Karte“ (Wunsch des Nutzers)
- Videos über Länder/Grenzen/Kuriositäten zeigen die Länder **auf echten Karten**. Vorlage: **`tiktok/lesotho/`** (neuestes, allgemeines Kartenmodul `karte.mjs` mit `mapDefs(ids)`, `outline()` für Größenvergleiche, Mini-Karten im Kreis); davor `tiktok/diomedes/`.
- **Ohne Fotos** (Nutzer: „ohne fotos“) – nur Karten und Piktogramme.
- Kartenmodul `projekt/karte.mjs`: Natural Earth (Public Domain) über npm `world-atlas@2`, `topojson-client`, `d3-geo` (im Projekt `npm i`, `node_modules` ist in `.gitignore`). Länder über ISO-Nummern (`ID.RU = "643"` …), gemeinsame `<defs>` per `<use href>`, Inseln/Kleinteile aus 10m und weich gezeichnet.
- Bausteine: `mapG(view, inner, {over})` (Karte im breiten Kasten 900×567, Meer, Gradnetz, Länder eingefärbt: Hauptland rot, Gegenspieler hell, Rest grau), `cam(...)` (logarithmischer Zoom zwischen zwei Ansichten, `camA(a,b,t,d)`), `globe(...)` (drehender Globus zur Laufzeit mit d3-geo, Daten in `assets/globe.js`), `staticMap({rotate, scale, fills})` für andere Weltregionen, `tag()` für Kartenbeschriftungen mit Kasten.
- Projektion anpassen: in `karte.mjs` `MID` (Mittelpunkt) und `scale` aufs Thema setzen; Ansichten mit `view(lon, lat, k)`.
- Atmo passend zum Ort (bei Diomedes: arktischer Wind, Feld `wind`).

## Ablauf

1. **Skript**: Sätze schreiben, Fakten prüfen, `SKRIPT.md` mit Tabelle (Nr., Satz, Fakt, Quelle) anlegen. Dem Nutzer kurz zeigen.
2. **Projekt kopieren**: `cp -r tiktok/tschernobyl-teil2/projekt tiktok/<slug>/projekt` (ohne `assets/vo/*`, `assets/img/*`, `node_modules`), dann in `build.mjs` das `scenes`-Array (Text, `src`, Stil `slam|pop|mask|blur|type`, SVG, Animation), SVG-Bausteine und die Sound-Cues (Booms, Plings bei CTA-Szenen) ans Thema anpassen. Die Szenen-Länge passt sich automatisch an die Sprecherdauer an.
3. **Sound**
- **Keine Musikinstrumente** (Wunsch des Nutzers): keine Melodien, Akkorde, Beats. Erlaubt: leiser Drone, Whoosh bei Schnitten, Booms, Klicks, Pieptöne, Plings bei CTAs, thematische Geräusche (Hubschrauber-Rotor, Wasser, Ventil …).
- Atmo statt Uhr-Ticken: beim Strahlungsthema **Geigerzähler-Knistern** (Feld `geiger` pro Szene = Dichte, Standard 3; bei Gefahr höher). Bei anderen Themen eine passende Atmo wählen (z. B. Funkrauschen, Herzschlag), Ticken nur, wenn es um Zeit/Countdown geht.

**Stimme**: `stimme/lines_el.json` (ein String pro Szene, Zahlen ausgeschrieben, sonst normale Schreibweise). Mit Christian für ~72–78 s etwa 1.050–1.150 Zeichen (mit Ben waren es 1.100–1.270 für 65–72 s). Dann
   `bash .claude/skills/tiktok-erklaervideo/scripts/el_voice.sh tiktok/<slug>/projekt/stimme/lines_el.json tiktok/<slug>/projekt/assets/vo`
   Andere Stimme nur, wenn der Nutzer es will: dann erst Proben (eine Zeile, mehrere Stimmen) nach `tiktok/<slug>/stimm-vorlagen/` schicken und wählen lassen.
4. **Bauen & prüfen** (im Projektordner): `node build.mjs` → `npx --yes hyperframes@0.10.15 lint` → `npx --yes hyperframes@0.10.15 check --safe-zone tiktok`. Gesamtlänge 60–75 s, ein paar Sekunden mehr sind okay (bis ca. 80 s).
5. **Standbilder**: `bash .claude/skills/tiktok-erklaervideo/scripts/snapshots.sh ../snaps`, jedes Contact-Sheet mit Read ansehen: Lesbarkeit, Überlappungen, abgeschnittene Wörter, Safe-Zone. Fehler beheben, wiederholen. Contact-Sheets nach `tiktok/<slug>/standbilder/`.
6. **Rendern**: `bash .claude/skills/tiktok-erklaervideo/scripts/finish.sh ../<slug>_tiktok.mp4` (prüft −14 LUFS und Dauer).
7. **Abgeben**: Video mit SendUserFile schicken, committen und pushen. `.gitignore` im Projekt: `assets/sound.wav`, `node_modules/`, `.hyperframes/`, `renders/`.
8. Danach anbieten, einzelne Sätze neu einzusprechen: `ONLY="6 13" el_voice.sh …` erzeugt nur diese Zeilen neu, dann Schritte 4–7 wiederholen.

## Werkzeuge
- **Archivfotos von Wikimedia Commons**: Hosts `commons.wikimedia.org`, `upload.wikimedia.org`, `thumb.wikimedia.org` müssen im Environment erlaubt sein. Suche per API (`action=query&generator=search&gsrnamespace=6&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1920`) mit eigenem User-Agent (z. B. `EduVideoBot/1.0 (educational explainer videos)`); Lizenz aus `extmetadata.LicenseShortName` übernehmen. Verkleinerte Bilder nur über die zurückgegebene `thumburl` (thumb.wikimedia.org) laden – selbst gebaute Thumb-Pfade auf upload.wikimedia.org geben 400. Die API drosselt (HTTP 429): langsam und im Hintergrund abfragen, mit Wartezeit zwischen den Anfragen.
- FX- und Einschlag-Tweens (`fromTo` für Blitz/Glitch/Wackeln und `impact()`) brauchen `immediateRender: false`, sonst liegt der Startzustand (weißer/roter Schleier, Versatz) schon ab Szenenbeginn über dem Bild. In Vorlagen ab Diomedes/Teil-2-Neurender behoben.
- In GSAP für Drehpunkte in SVG `svgOrigin: "x y"` (viewBox-Koordinaten) verwenden, nicht `transformOrigin` in px.
- HyperFrames 0.10.15 per `npx`; GSAP liegt lokal in `assets/gsap.min.js`, ein pausierter Timeline unter `window.__timelines["main"]`.
- Chromium/Playwright sind vorinstalliert, ffmpeg wird für Ton gebraucht.
