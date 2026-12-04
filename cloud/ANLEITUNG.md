# ☁️ Cloud-Modus einrichten (einmalig, ca. 15 Minuten)

Im Cloud-Modus schickt die App deinen Song an einen Rechner mit Grafikkarte bei
**Replicate**. Dort trennt ihn **BS-RoFormer**, eines der besten aktuellen
Trennungsmodelle. Das ist schneller und klingt besser als die Rechnung auf dem iPad.
Bezahlt wird pro Song an Replicate, typischerweise ein paar Cent.

Dazwischen sitzt ein kleiner, kostenloser **Cloudflare Worker**. Er bewahrt deinen
Replicate-Schlüssel geheim auf, damit niemand anderes auf deine Kosten rechnen kann.

Alles geht auch am iPad in Safari.

---

## Schritt 1: Replicate-Konto und Schlüssel

1. Öffne **https://replicate.com** und melde dich an (z. B. mit deinem GitHub-Konto).
2. Hinterlege eine Zahlungsmethode: **https://replicate.com/account/billing**
3. Erstelle einen Schlüssel: **https://replicate.com/account/api-tokens** → **Create token**.
   Er beginnt mit `r8_…`. Kopier ihn und behalte ihn für dich.
4. Schau dir einmal die Modellseite an: **https://replicate.com/cottom/bs-roformer**.
   Dort steht, was ein Durchlauf ungefähr kostet.

## Schritt 2: Cloudflare Worker anlegen (kostenlos)

1. Öffne **https://dash.cloudflare.com/sign-up** und erstelle ein kostenloses Konto.
2. Links im Menü: **Workers & Pages** (bzw. **Compute → Workers**) → **Create** →
   **Create Worker** (die Vorlage „Hello World“ ist richtig).
3. Gib ihm einen Namen, z. B. `stimmtrenner`, und tippe auf **Deploy**.
4. Tippe auf **Edit code**. Lösche den ganzen Beispielcode im Editor.
5. Öffne in einem neuen Tab den Code des Zwischenservers:
   **https://raw.githubusercontent.com/dionahmad-wq/escape-the-matrix/claude/elegant-edison-au6lif/cloud/worker.js**
   Alles markieren, kopieren, im Cloudflare-Editor einfügen und auf **Deploy** tippen.
6. Zurück zur Übersicht des Workers: **Settings → Variables and Secrets → Add**.
   Leg zwei Einträge an, jeweils mit Typ **Secret**:

   | Name | Wert |
   |---|---|
   | `REPLICATE_API_TOKEN` | dein Schlüssel `r8_…` aus Schritt 1 |
   | `APP_PASSWORD` | ein Passwort, das du dir ausdenkst |

   Speichern bzw. **Deploy** tippen.
7. Oben auf der Seite des Workers steht seine Adresse, z. B.
   `https://stimmtrenner.dein-name.workers.dev`. Die brauchst du gleich.

## Schritt 3: In der App eintragen

1. Öffne die App: **https://dionahmad-wq.github.io/escape-the-matrix/**
2. Wähle bei **„Wo soll gerechnet werden?“** → **Cloud**.
3. Trag die **Server-Adresse** (aus Schritt 2.7) und dein **Passwort** (`APP_PASSWORD`) ein.
4. Tippe auf **Verbindung testen**. Erscheint „✓ Verbindung klappt“, bist du fertig.

Die App merkt sich alles auf deinem iPad.

---

## Gut zu wissen

- **Beim ersten Song** (oder nach längerer Pause) muss Replicate den Rechner erst
  starten. Das kann 1–3 Minuten dauern. Danach geht es schneller.
- Bis zu **3 Songs gleichzeitig** werden in der Cloud getrennt.
- Die Ergebnisse kommen als **FLAC** zurück: verlustfrei und kleiner als WAV.
  Das iPad spielt FLAC ab und kann es in der Dateien-App speichern.
- **Kosten im Blick behalten:** https://replicate.com/account/billing
- **Passwort vergessen oder Schlüssel ändern?** Einfach in Cloudflare unter
  Settings → Variables and Secrets neu setzen.
- Der Song wird für die Trennung an Replicate übertragen. Wenn du das nicht möchtest,
  nimm den Modus „Auf dem iPad“, dort verlässt nichts dein Gerät.

## Wenn etwas nicht klappt

| Meldung | Lösung |
|---|---|
| „Server nicht erreichbar“ | Adresse prüfen: Sie muss mit `https://` beginnen und auf `.workers.dev` enden. |
| „Falsches Passwort“ | Das Passwort in der App muss genau `APP_PASSWORD` entsprechen. |
| „Server nicht fertig eingerichtet“ | Einer der beiden Einträge aus Schritt 2.6 fehlt. |
| „Replicate (401)“ | Der Replicate-Schlüssel ist falsch oder wurde gelöscht. |
| „Replicate (402)“ | Bei Replicate ist kein Guthaben bzw. keine Zahlungsmethode hinterlegt. |
| andere „Replicate (…)“-Fehler | Den kompletten Text kopieren und mir schicken. |
