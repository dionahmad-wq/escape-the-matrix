# Qwen3-TTS-Stimme (lokal, kostenlos, CPU)

1. `design.py`: entwirft die Stimme mit `Qwen3-TTS-12Hz-1.7B-VoiceDesign`.
   - Gewählt wurde Kandidat 0 (`referenz_stimme.wav`).
   - Beschreibung: „Male German narrator, about 30 years old, deep warm baritone, energetic and dynamic, punchy documentary storytelling …“
2. `speak.py <ref.wav> <ref_text> <lines.json> <outdir> [nummern]`: klont die Referenzstimme mit `Qwen3-TTS-12Hz-1.7B-Base` und spricht alle Zeilen.
   - Den Seed setzt man mit `SEED=7`.
   - Referenztext: „Das hier ist eine Geschichte, die kaum jemand kennt. Und am Ende wirst du nicht glauben, wie sie ausgeht.“
3. `check.py <wav…>`: Whisper-small-Transkript, um falsch gesprochene Wörter zu finden.
4. Nachbearbeitung (wie bei ElevenLabs):
   - Stille trimmen
   - `atempo=1.1`
   - `loudnorm=I=-20`
   - Ausgabe nach `assets/vo/voNN_44.wav`

Python-Umgebung: `pip install torch torchaudio qwen-tts soundfile faster-whisper`. Im Netzwerk müssen huggingface.co und die HF-CDN-Hosts erlaubt sein.

Laufzeit: etwa 25 s pro Satz auf 4 CPU-Kernen.
