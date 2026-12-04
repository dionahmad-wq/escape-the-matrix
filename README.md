# 🎤 Stimmtrenner

Trennt Songs mit KI in **Gesang** und **Instrumental** (z. B. für Karaoke, Remixe oder Cover).
Läuft komplett lokal auf deinem Rechner – nichts wird ins Internet hochgeladen.

Benutzt das KI-Modell **UVR MDX-Net Inst HQ 3** (aus dem Projekt Ultimate Vocal Remover).
Das Modell (~65 MB) wird beim ersten Start automatisch heruntergeladen.

## 📱 iPad / iPhone (ohne Installation)

Einfach im Safari öffnen: **https://dionahmad-wq.github.io/escape-the-matrix/**

- Song aus der Dateien-App auswählen → **Trennen** → Ergebnis anhören, speichern oder teilen.
- Die KI läuft direkt im Browser (über den Grafikchip, wenn möglich). Der Song wird nirgendwo hochgeladen.
- Beim ersten Mal werden ca. 95 MB geladen (KI-Modell + Bibliothek), danach kommen sie aus dem Speicher.
- Tipp: **Teilen → Zum Home-Bildschirm** – dann hast du ein App-Symbol.
- Die Seite liegt im Ordner `docs/`.

### ☁️ Cloud-Modus (schnell, beste Qualität, ein paar Cent pro Song)

In der App „Wo soll gerechnet werden? → Cloud“ wählen. Die Trennung läuft dann auf einer
Grafikkarte bei Replicate (Modell BS-RoFormer), über einen kleinen Cloudflare Worker
als Zwischenserver (`cloud/worker.js`).
Einrichtung Schritt für Schritt: **[cloud/ANLEITUNG.md](cloud/ANLEITUNG.md)**

## Installation (Computer)

Voraussetzungen: **Python 3.9+** und **ffmpeg**
(Windows: `winget install ffmpeg` · Mac: `brew install ffmpeg` · Linux: `sudo apt install ffmpeg`)

```bash
pip install -r requirements.txt
```

## Benutzung

### Web-App (mit Oberfläche)

```bash
python app.py
```

Dann im Browser **http://localhost:5000** öffnen, Song reinziehen, auf **Trennen** klicken.
Du kannst beide Spuren direkt anhören und herunterladen.

### Kommandozeile

```bash
python separator.py mein_song.mp3
python separator.py *.mp3 -f mp3 -o fertig      # mehrere Songs, als MP3 in Ordner "fertig"
python separator.py song.mp3 --schnell          # doppelt so schnell, etwas mehr Artefakte
```

Ergebnis: `mein_song (Instrumental).wav` und `mein_song (Gesang).wav`

## Hinweise

- Dauer: ungefähr 1–3 Minuten pro Song auf einem normalen Laptop (mit NVIDIA-Grafikkarte
  und `pip install onnxruntime-gpu` deutlich schneller).
- Unterstützte Formate: MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, AIFF, MP4/WebM (Tonspur).
- Die Trennung ist sehr gut, aber nicht perfekt: Bei Hall-lastigem Gesang oder Chören
  können leise Reste übrig bleiben.
- Nur für Songs nutzen, an denen du die Rechte hast bzw. für den privaten Gebrauch.
