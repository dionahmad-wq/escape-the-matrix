# Gespeicherte Stimme: „60-Sekunden-Erzähler“ (Qwen3-TTS)

**Vom Nutzer am 2026-12-11 festgelegt: „Bitte speichere diese Stimme und lösche sie niemals.“**
Diese Dateien dürfen nie gelöscht oder überschrieben werden.

- `referenz_stimme.wav`: die Stimme selbst, mit VoiceDesign erzeugt. Sie ist die Vorlage für jeden Klon.
- Referenztext (gehört fest zur WAV): „Das hier ist eine Geschichte, die kaum jemand kennt. Und am Ende wirst du nicht glauben, wie sie ausgeht.“
- Entwurfsbeschreibung (VoiceDesign, Kandidat 0): „Male German narrator, about 30 years old, deep warm baritone, energetic and dynamic, punchy documentary storytelling for short videos, clear articulation, confident, slightly dramatic, natural German accent.“
- Klonmodell: `Qwen/Qwen3-TTS-12Hz-1.7B-Base`, `language="German"`, Seed 42 (bei Versprechern neu mit `SEED=7` o. ä.).
- Nachbearbeitung: Stille trimmen, `atempo=1.1`, `loudnorm=I=-20`.
- Tempo: etwa 1.260 Zeichen ergeben ~77 s Video.
- Erstes Video damit: `tiktok/sealand/`.

Erzeugen: `bash .claude/skills/tiktok-erklaervideo/scripts/qwen_voice.sh <lines_el.json> <projekt/assets/vo> [nummern]`
