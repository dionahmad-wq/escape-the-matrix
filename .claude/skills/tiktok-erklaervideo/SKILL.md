---
name: tiktok-erklaervideo
description: Baut ein virales deutsches TikTok-Erklärvideo (1080×1920) mit HyperFrames und ElevenLabs-Sprecher – vom faktengeprüften Skript über Szenen, Stimme und Sounddesign bis zum fertigen MP4. Immer verwenden, wenn der Nutzer ein TikTok-, Reels- oder Shorts-Video, Erklärvideo oder „Video zum Thema X“ möchte.
---

# TikTok-Erklärvideo (Hochformat, deutsch)

Referenzprojekt, das als Vorlage dient: **`tiktok/911-teil3/`** (neuester Stand: Quellenzeile, Matt, Handle; Skript `SKRIPT.md`, Generator `projekt/build.mjs`). Ältere Teile: `tiktok/911/`, `tiktok/911-teil2/`.
Neues Video immer in `tiktok/<thema-slug>/` anlegen, gleiche Struktur.

## Kanal
- TikTok-Kanal: **@60sekundenwahrheit** (Anzeigename „60 Sekunden Wahrheit“).
- **Endkarte jedes Videos**: unter dem „+ FOLGEN“-Button den Handle `@60sekundenwahrheit` einblenden (Inter Bold, `#F2EEE6`, ca. 52 px im SVG, im Safe-Bereich). Im Generator als `const HANDLE = "@60sekundenwahrheit"` oben anlegen.
- CTA-Texte gesprochen z. B. „Folg 60 Sekunden Wahrheit für Teil zwei!“ – der Kanalname darf, muss aber nicht gesprochen werden.
- Profilbild: `tiktok/kanal/profilbild.png` (Variante A, Stoppuhr-Ring mit „SEKUNDEN · 60 · WAHRHEIT“) – vom Nutzer gewählt. Kanal-Grafiken im selben Stil (Stoppuhr-Ring als Wiedererkennungszeichen, drei Farben, Inter) in `tiktok/kanal/`.

## Feste Regeln des Nutzers

**Inhalt**
- Länge **1:00–1:15**; ein paar Sekunden darüber sind laut Nutzer okay (nicht viel mehr, ca. bis 1:20). Skript mit ca. 18–24 Sätzen, jeder Fakt geprüft (Websuche), Quellen pro Szene in `SKRIPT.md`.
- **Hook ≤ 5 Wörter** als erster Satz, sofort der spannendste Moment, keine ruhige Einleitung.
- **Zweiter Haken bei Sekunde 5–11** (z. B. „Und die Spur führt nach Hamburg.“ / „Am Ende siehst du …“).
- **Kommentar-CTA** (Wunsch des Nutzers): eigene Szene direkt vor dem Schluss-CTA mit einer Streitfrage ans Publikum, gesprochen z. B. „Wusste Pakistan Bescheid? Schreib's in die Kommentare!“, im Bild kurz „… *Kommentier's!*“ mit Sprechblase (Vorlage: Szene 21 in `tiktok/911-teil3`). Dazu einen passenden Kommentar zum Anpinnen vorschlagen.
- **CTA in der Mitte** (gesprochen, direkt vor einer großen Enthüllung: „Warte mal … folg uns, wenn du …“) **und am Ende** (Folgen-Aufruf, Button-Animation).
- In den ersten ~12 s kein Leerlauf, keine Pausen, keine schwarzen Tafeln.

**Gestaltung**
1. Jeder Satz = eigene Szene mit eigener Animation.
2. Alle 2–3 Sekunden passiert etwas Neues; **Zoom-Ruck bei jedem Schnitt**.
3. Satz groß oben, das **wichtigste Wort farbig** (`*wort*`), Zahlen zählen hoch (`{n:2977|2.977}`).
4. **Eine Schrift (Inter Black/Bold), drei Farben**: BG `#0B0B0C`, Text `#F2EEE6`, Akzent `#E8341C`.
- **Quelle in jeder Szene** (Wunsch des Nutzers): klein über dem Satz „Quelle: …“ (Feld `src` pro Szene; `.src` = Inter Bold 28 px, 60 % Deckkraft, top 244 px; `.say` beginnt bei top 290 px). Kurz halten, z. B. „CIA, 2017“ oder „9/11-Kommission“. Nur bei reinen CTA-/Haken-Szenen ohne Fakt weglassen. Ausführliche Quellen mit Links in `SKRIPT.md`.
5. Von **jeder Szene ein Standbild**, selbst ansehen, Fehler korrigieren, **erst dann rendern**.
- TikTok-Safe-Zone: Text oben (`.say` left 135, top 266, Breite 810), Grafik darunter (`.vis` 713×449 ab y 800). Nichts unter y≈1260 oder rechts von x≈960.

**Stimme**
- Standard (Wunsch des Nutzers, 2026-12-06): **ElevenLabs „KonradKlar – Conversational and Charismatic“** (`nRizl2WHqTxtSuBesijh`, deutsch, Voice Library), Modell `eleven_multilingual_v2`, seed 42, mit `previous_text`/`next_text`. Konrad spricht langsamer (ca. 12–13 Zeichen/s nach 1,06×): für ≤ 75 s etwa 900–950 Zeichen bzw. 18–20 Sätze. Frühere Stimmen: Matt (`J2VlJLKGmn2IQamC7yIR`, Teil 3), Liam (`TX3LPaxmHKxFdv7VOQHJ`, Teil 1+2). Bibliotheksstimmen brauchen einen bezahlten Plan (Nutzer hat Starter); bei HTTP 402 den Nutzer fragen. Tiefe Doku-/Trailer- und dramatische Stimmen hat der Nutzer abgelehnt.
- Nachbearbeitung: Pausen > 0,3 s auf 0,25 s, Tempo 1,06×, fertiges Video auf −14 LUFS.
- **API-Key nie im Chat annehmen.** Er liegt in den Environment-Einstellungen (Network secret, Host `api.elevenlabs.io`, Header `xi-api-key`, Präfix leer). Wenn HTTP 401: Nutzer bitten, den Key dort zu ersetzen. Bei Free-Plan auf Namensnennung („Stimme: ElevenLabs“) und keine kommerzielle Nutzung hinweisen.
- Ohne ElevenLabs-Zugang: Piper (`piper-tts`, Modelle aus sherpa-onnx GitHub-Release `tts-models`) als Notlösung – vorher Nutzer fragen.

## Ablauf

1. **Skript**: Sätze schreiben, Fakten prüfen, `SKRIPT.md` mit Tabelle (Nr., Satz, Fakt, Quelle) anlegen. Dem Nutzer kurz zeigen.
2. **Projekt kopieren**: `cp -r tiktok/911-teil3/projekt tiktok/<slug>/projekt` (ohne `assets/vo/*`, `node_modules`), dann in `build.mjs` das `scenes`-Array (Text, `src`, Stil `slam|pop|mask|blur|type`, SVG, Animation), SVG-Bausteine und die Sound-Cues (Booms, Plings bei CTA-Szenen) ans Thema anpassen. Die Szenen-Länge passt sich automatisch an die Sprecherdauer an.
3. **Stimme**: `stimme/lines_el.json` (ein String pro Szene, Zahlen ausgeschrieben, sonst normale Schreibweise). Mit Konrad für ~75–80 s etwa 950–1.000 Zeichen. Dann
   `bash .claude/skills/tiktok-erklaervideo/scripts/el_voice.sh tiktok/<slug>/projekt/stimme/lines_el.json tiktok/<slug>/projekt/assets/vo`
   Andere Stimme nur, wenn der Nutzer es will: dann erst Proben (eine Zeile, mehrere Stimmen) nach `tiktok/<slug>/stimm-vorlagen/` schicken und wählen lassen.
4. **Bauen & prüfen** (im Projektordner): `node build.mjs` → `npx --yes hyperframes@0.10.15 lint` → `npx --yes hyperframes@0.10.15 check --safe-zone tiktok`. Gesamtlänge 60–75 s, ein paar Sekunden mehr sind okay (bis ca. 80 s).
5. **Standbilder**: `bash .claude/skills/tiktok-erklaervideo/scripts/snapshots.sh ../snaps`, jedes Contact-Sheet mit Read ansehen: Lesbarkeit, Überlappungen, abgeschnittene Wörter, Safe-Zone. Fehler beheben, wiederholen. Contact-Sheets nach `tiktok/<slug>/standbilder/`.
6. **Rendern**: `bash .claude/skills/tiktok-erklaervideo/scripts/finish.sh ../<slug>_tiktok.mp4` (prüft −14 LUFS und Dauer).
7. **Abgeben**: Video mit SendUserFile schicken, committen und pushen. `.gitignore` im Projekt: `assets/sound.wav`, `node_modules/`, `.hyperframes/`, `renders/`.
8. Danach anbieten, einzelne Sätze neu einzusprechen: `ONLY="6 13" el_voice.sh …` erzeugt nur diese Zeilen neu, dann Schritte 4–7 wiederholen.

## Werkzeuge
- HyperFrames 0.10.15 per `npx`; GSAP liegt lokal in `assets/gsap.min.js`, ein pausierter Timeline unter `window.__timelines["main"]`.
- Chromium/Playwright sind vorinstalliert, ffmpeg wird für Ton gebraucht.
