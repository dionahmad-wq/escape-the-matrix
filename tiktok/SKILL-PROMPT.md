# Prompt: Virales TikTok-Erklärvideo (deutsch, Hochformat)

> So benutzt du den Prompt: Kopiere alles unterhalb der Linie in Claude Code (oder einen anderen KI-Agenten mit Terminal, Node.js, ffmpeg und Chromium). Ersetze vorher die Platzhalter in eckigen Klammern. Den ElevenLabs-API-Key nie in den Chat schreiben, sondern als Secret/Umgebungsvariable hinterlegen (Header `xi-api-key`, Host `api.elevenlabs.io`).

---

Erstelle mir ein virales TikTok-Erklärvideo zum Thema: **[THEMA]**.
Kanal: **[@DEIN_HANDLE]**. Sprache: Deutsch. Format: 1080×1920, 30 fps.
Arbeite die Schritte unten der Reihe nach ab und frag mich nur, wenn du wirklich blockiert bist.

## 1. Skript (zuerst, mit Faktencheck)

- Länge: **1:00–1:15**, ein paar Sekunden mehr sind okay (max. ca. 1:20). Etwa **18–22 Sätze**, jeder Satz kurz und gesprochen gut verständlich.
- **Hook = erster Satz, höchstens 5 Wörter**, sofort der spannendste Moment, keine ruhige Einleitung.
- **Zweiter Haken bei Sekunde 5–11**, z. B. „Und am Ende siehst du, wie knapp es war.“ – und diesen Haken später im Video auch wirklich auflösen.
- In den ersten ~12 Sekunden **kein Leerlauf**: keine Pausen, keine schwarzen Tafeln.
- **CTA in der Mitte**, direkt vor der größten Enthüllung: „Warte! Folg kurz – jetzt wird's verrückt.“
- **Kommentar-CTA** als eigene Szene direkt vor dem Schluss: eine Streitfrage ans Publikum, gesprochen „… Schreib's in die Kommentare!“, im Bild kurz „… *Kommentier's!*“.
- **Spannend erzählen:** wenn möglich echte Hauptpersonen mit Namen und eine Handlung statt Faktenliste, alle ~10 s ein Mini-Cliffhanger, gern eine Wendung (Mythos ↔ Wahrheit) am Ende.
- **Schluss-CTA** mit Cliffhanger: „Folg für Teil X: [nächstes Thema].“
- **Jeden Fakt mit einer Websuche prüfen.** Nur übernehmen, was in seriösen Quellen steht (Behörden, Untersuchungsberichte, große Medien, Museen). Unsicheres oder Umstrittenes weglassen oder als umstritten kennzeichnen.
- Lege `SKRIPT.md` an: Tabelle mit Nr. | Satz | Fakt/Anmerkung | Kurzquelle, darunter eine Liste der Quellen mit Links und „bewusst weggelassen“. Zeig mir das Skript kurz, bevor du baust.

## 2. Gestaltung (feste Regeln)

1. **Jeder Satz = eine eigene Szene mit eigener Animation** und eigener Grafik (einfache flache SVG-Piktogramme: Personen, Dokumente, Karten, Uhren, Fahrzeuge …).
2. **Alle 2–3 Sekunden passiert etwas Neues**; bei **jedem Schnitt ein Zoom-Ruck** (Szene skaliert von 1,035 auf 1 in 0,35 s). Nie länger als 3 s Stillstand.
3. **Der Satz steht groß oben**, das **wichtigste Wort farbig** (Akzentfarbe). Zahlen zählen hoch (z. B. 0 → 470.000, deutsch formatiert).
4. **Eine Schrift, drei Farben:** Inter (Black 900 für Sätze, Bold 700 für Beschriftungen). Hintergrund `#0B0B0C`, Text `#F2EEE6`, Akzent `#E8341C`.
5. **Quelle in jeder Szene:** klein über dem Satz „Quelle: …“ (z. B. „Quelle: CIA, 2017“), Inter Bold 28 px, 60 % Deckkraft. Nur bei reinen CTA-Szenen ohne Fakt weglassen.
6. **Kanal-Handle** auf der Endkarte und beim Mitte-CTA unter einem animierten „+ FOLGEN“-Button, der angetippt wird und zu „✓ GEFOLGT“ wechselt.
- **Layout im TikTok-Sicherheitsbereich** (nichts wird von der TikTok-Oberfläche verdeckt):
  - Quelle: links 135 px, oben 244 px.
  - Satz: links 135 px, oben 290 px, Breite 810 px, Startgröße ~112 px, automatisch verkleinern, bis jedes Wort ≤ 780 px breit und der Block ≤ 496 px hoch ist. `text-wrap: balance`, Zeilenhöhe 1,04, Laufweite −0,035 em.
  - Grafik: SVG mit viewBox 0 0 1080 680, dargestellt als 713×449 px bei links 90 px, oben 800 px. Beschriftungen in der Grafik mindestens 46 px (im viewBox), wichtige Inhalte nicht rechts von x≈960 und nicht unter y≈1260 (Bildschirm).
- **Echte Archivfotos** in 3–5 Szenen: nur frei lizenziert (Wikimedia Commons: Public Domain, CC BY, CC BY-SA), grau mit rötlicher Vignette und langsamem Zoom, eine SVG-Markierung darüber. **Bildnachweis klein im Bild** („Foto: IAEA Imagebank, CC BY-SA 2.0“) und mit Link in `SKRIPT.md`. Für verkleinerte Bilder die `thumburl` aus der Commons-API nehmen; die API drosselt, also langsam abfragen.
- **Wörter erscheinen synchron zur Stimme**, dazu langsame Kamerafahrt (Skalierung 1 → 1,06) und kurze Effekte (Lichtblitz, Glitch, Wackeln) an Enthüllungen.
- Wechselnde Einblendstile für die Sätze: `slam` (Wörter knallen rein), `pop` (federn hoch), `mask` (fahren aus einer Maske), `blur` (aus Unschärfe), `type` (Schreibmaschine). Kurzer Schlag (Skalierung 1,07) auf dem Schlüsselwort.

## 3. Technik

- **HyperFrames** (HTML → Video, `npx --yes hyperframes@0.10.15`) mit **GSAP**, lokal eingebunden. Ein pausierter Timeline unter `window.__timelines["main"]`; jede Szene ist eine `<section class="scene clip" data-start data-duration data-track-index="0">`, Audio als `<audio data-start="0" data-duration=… data-track-index="1">`.
- Schreibe einen **Generator `build.mjs`** (Node), der aus einem Array von Szenen `{text, src, style, svg, anim}` die `index.html`, eine `scenes.json` (Start/Dauer je Szene) und die Tonspur `assets/sound.wav` erzeugt. `*wort*` markiert das Schlüsselwort, `{n:470000|470.000}` eine Hochzähl-Zahl.
- **Szenendauer richtet sich nach der Stimme:** Dauer = max(Mindestdauer, 0,05 s + Länge der Sprachdatei + 0,18–0,3 s).

## 4. Stimme (ElevenLabs)

- Stimme: **[STIMMEN-NAME + voice_id]**, z. B. eine klare, junge, deutsche Erklärstimme (keine tiefe Doku-/Trailerstimme, nicht dramatisch). Bibliotheksstimmen brauchen über die API einen bezahlten Plan.
- Pro Satz ein Request an `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128` mit `model_id: "eleven_multilingual_v2"`, `seed: 42`, `previous_text` (die zwei Sätze davor) und `next_text` (die zwei danach) für natürliche Betonung, `voice_settings: {stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true}`.
- Im Sprechtext **Zahlen ausschreiben** („zweitausendeins“), sonst normale Schreibweise.
- Nachbearbeitung mit ffmpeg: Stille am Anfang/Ende entfernen, **Pausen über 0,3 s auf 0,25 s kürzen**, **Tempo 1,06×**, mono, 44,1 kHz, 16 bit:
  `silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.03:stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.25,areverse,silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.06,areverse,atempo=1.06`
- Einzelne Sätze müssen später einzeln neu eingesprochen werden können, ohne den Rest neu zu erzeugen.

## 5. Sounddesign (deterministisch im Generator)

- **Keine Musikinstrumente** (keine Melodien, Akkorde, Beats). Leiser Drone (55 Hz + 82,4 Hz), eine zum Thema passende Atmo (z. B. Geigerzähler-Knistern bei Strahlung, Ticken nur bei Countdown-Themen), thematische Geräusche (Rotor, Wasser, Ventil …), Whoosh bei jedem Schnitt, tiefe „Booms“ bei Stempeln/Einschlägen/Enthüllungen, Klicks, Pieptöne bei Telefon/Funk, „Pling“ bei den CTAs.
- Effekte unter der Stimme ducken (auf ~35 %), Stimme obendrauf, Gesamtmix auf Spitze 0,89 normalisieren.

## 6. Prüfen, bevor gerendert wird

1. `node build.mjs`, dann `npx --yes hyperframes@0.10.15 lint` und `npx --yes hyperframes@0.10.15 check --safe-zone tiktok`. Echte Fehler beheben (Text außerhalb des Sicherheitsbereichs, Stillstand > 3 s, Text zu kurz lesbar). Kurze Warnungen während des Einflug-Effekts sind okay.
2. **Von jeder Szene ein Standbild** (bei 70 % ihrer Dauer): `npx --yes hyperframes@0.10.15 snapshot --at <zeiten> --no-end -o ../snaps`. Jedes Contact-Sheet selbst ansehen: Ist alles lesbar? Überlappt Text die Grafik? Läuft ein Wort aus dem Bild? Sind Beschriftungen verdeckt? Fehler beheben und neu prüfen, bis alles sauber ist.

## 7. Rendern und abgeben

- `npx --yes hyperframes@0.10.15 render -o roh.mp4 --quality delivery`
- Lautheit auf TikTok-Niveau: `ffmpeg -i roh.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.0:LRA=11 -c:a aac -b:a 192k [thema]_tiktok.mp4` und mit `ebur128` prüfen (Ziel ≈ −14 LUFS).
- Gib mir: das fertige MP4, die Contact-Sheets, `SKRIPT.md` mit Quellen, eine **Caption** (kurze neugierige erste Zeile, Teaser auf den nächsten Teil, „Stimme: ElevenLabs“, 5–8 Hashtags) und einen **Kommentar zum Anpinnen** (dieselbe Streitfrage wie im Kommentar-CTA).
- Biete danach an, einzelne Sätze neu einzusprechen oder einzelne Szenen anzupassen.
