# 9/11 in 60 Sekunden – TikTok-Skript (Faktencheck)

Format: 1080×1920, 70 s, 30 fps, mit Sprecherstimme; alle Texte im TikTok-Sicherheitsbereich · Schrift: Inter · Farben: Schwarz #0B0B0C, Weiß #F2EEE6, Rot #E8341C
Jeder Satz = eine Szene (rot = Schlüsselwort). Alle 2–3 s ein neuer Effekt (Einschlag, Zähler, Pins, Stempel …).

| # | Zeit | Satz (rot = **fett**) | Fakt / Quelle |
|---|---|---|---|
| 1 | 0,0 | Vier Flugzeuge. **102 Minuten.** | 8:46 Einschlag Nordturm → 10:28 Einsturz Nordturm = 102 Min. |
| 2 | 2,6 | Und die Spur führt nach **Hamburg.** | Hamburger Zelle (9/11-Kommission) |
| 3 | 5,4 | 11. September 2001, **8:46 Uhr.** | AA 11 trifft WTC 1 um 8:46 (Ortszeit), Dienstag |
| 4 | 8,2 | Ein Passagierjet rast in den **Nordturm.** | AA 11, Etagen 93–99 |
| 5 | 11,0 | 17 Minuten später: der **Südturm.** | UA 175 um 9:03 |
| 6 | 13,8 | Jetzt weiß die Welt: Das ist **kein Unfall.** | 2. Einschlag lief live im TV |
| 7 | 16,6 | 9:37 Uhr: Flugzeug drei trifft das **Pentagon.** | AA 77 um 9:37 |
| 8 | 19,4 | In Flug 93 **wehren sich** die Passagiere. | UA 93: 33 Passagiere + 7 Crew (ohne die 4 Entführer) |
| 9 | 22,2 | Die Maschine stürzt in Pennsylvania auf ein **Feld.** | 10:03, Shanksville; Ziel laut Kommission Kapitol oder Weißes Haus |
| 10 | 25,0 | Um 10:28 Uhr steht **keiner** der Türme mehr. | Südturm 9:59, Nordturm 10:28 |
| 11 | 27,8 | **2.977** Menschen sterben. | Offizielle Opferzahl ohne die 19 Entführer |
| 12 | 30,6 | Darunter **343** Feuerwehrleute. | FDNY |
| 13 | 33,2 | Warte! **Folg kurz** – jetzt kommt der Teil, den kaum einer kennt. | Call to Action (Mitte) |
| 14 | 36,4 | Drei der vier Todespiloten lebten in **Hamburg.** | Atta (AA 11), al-Shehhi (UA 175), Jarrah (UA 93) |
| 15 | 39,2 | Dort radikalisierten sie sich – als **Studenten.** | WG Marienstraße 54, Hamburg-Harburg, ab Nov. 1998 |
| 16 | 42,0 | Dahinter: Osama **bin Laden** und al-Qaida. | Chefplaner: Khalid Scheich Mohammed |
| 17 | 44,6 | 15 der 19 Entführer kamen aus **Saudi-Arabien.** | Rest: 2 VAE, 1 Ägypten, 1 Libanon |
| 18 | 47,4 | Der ganze Plan kostete höchstens **500.000 Dollar.** | 9/11-Kommission: 400.000–500.000 $ |
| 19 | 50,2 | Die Antwort: fast **20 Jahre** Krieg in Afghanistan. | Okt. 2001 – Aug. 2021 |
| 20 | 52,8 | Bin Laden wird erst **2011** in Pakistan getötet. | 2. Mai 2011, Abbottabad |
| 21 | 55,4 | Seitdem fliegst du hinter verriegelten **Cockpittüren.** | Verstärkte Cockpittüren in US-Jets Pflicht seit April 2003 |
| 22 | 58,2 | Folg für **Teil 2:** Was wusste die CIA vorher? | Call to Action + Cliffhanger (CIA kannte al-Mihdhar/al-Hazmi seit Jan. 2000, Kommissionsbericht Kap. 8) |

Stimme: Vorlage 4 – „Thorsten Emotional“, Stil dramatisch (Piper, Sprecher-ID 1, lokal erzeugt, Tempo 1,25×). Gesprochene Fassung mit Aussprache-Hilfen in `projekt/stimme/lines.json`; neu erzeugen mit `python3 projekt/stimme/vo.py <ordner> 1.25 projekt/stimme/lines.json` (Modell: sherpa-onnx tts-models, vits-piper-de_DE-thorsten_emotional-medium). Jede Szene ist mindestens so lang wie ihr gesprochener Satz; die Zeiten in der Tabelle sind die der stummen Fassung.

Effekte: selbst erzeugt (Uhr-Ticken, Drone, Einschläge, Einsturz-Grollen, Plings), keine Fremdrechte.
Während der Opfer-Szenen (11–12) setzt das Ticken bewusst aus.

Neu bauen: `cd projekt && node build.mjs && npx hyperframes@0.10.15 render -o ../911_tiktok.mp4 --quality delivery`
