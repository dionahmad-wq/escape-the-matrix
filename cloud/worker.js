// Stimmtrenner – Cloud-Zwischenserver (Cloudflare Worker)
//
// Hält deinen Replicate-Schlüssel geheim und reicht Anfragen der iPad-Seite an
// Replicate weiter. Einrichtung: siehe cloud/ANLEITUNG.md
//
// Geheime Variablen (in Cloudflare unter Settings → Variables and Secrets):
//   REPLICATE_API_TOKEN  – dein Replicate-API-Schlüssel (r8_…)
//   APP_PASSWORD         – ein Passwort, das du dir ausdenkst; die App fragt einmal danach
// Optional:
//   MODEL                – Replicate-Modell, Standard: cottom/bs-roformer

const DEFAULT_MODEL = "cottom/bs-roformer";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-App-Password, X-Filename",
  "Access-Control-Max-Age": "86400",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(request.url);
    const base = env.REPLICATE_BASE || "https://api.replicate.com";

    if (!env.REPLICATE_API_TOKEN || !env.APP_PASSWORD) {
      return json({ error: "Server nicht fertig eingerichtet: REPLICATE_API_TOKEN und APP_PASSWORD fehlen." }, 500);
    }
    if (request.headers.get("X-App-Password") !== env.APP_PASSWORD) {
      return json({ error: "Falsches Passwort." }, 401);
    }
    const auth = { Authorization: `Bearer ${env.REPLICATE_API_TOKEN}` };

    async function replicate(path, init = {}) {
      const res = await fetch(base + path, { ...init, headers: { ...auth, ...(init.headers || {}) } });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch { data = { detail: text }; }
      if (!res.ok) throw new Error(`Replicate (${res.status}): ${data.detail || data.title || text}`.slice(0, 400));
      return data;
    }

    try {
      // Verbindung + Passwort testen
      if (url.pathname === "/ping") return json({ ok: true, model: env.MODEL || DEFAULT_MODEL });

      // Song hochladen und Trennung starten
      if (url.pathname === "/separate" && request.method === "POST") {
        const name = decodeURIComponent(request.headers.get("X-Filename") || "song.mp3");
        const body = await request.arrayBuffer();
        if (!body.byteLength) return json({ error: "Leere Datei." }, 400);

        // 1) Modell und seine Eingabefelder nachschauen
        const model = await replicate(`/v1/models/${env.MODEL || DEFAULT_MODEL}`);
        const version = model.latest_version;
        if (!version) throw new Error("Modell hat keine Version.");
        const schemas = version.openapi_schema?.components?.schemas || {};
        const props = schemas.Input?.properties || {};
        // erlaubte Werte eines Feldes (direkt als enum oder über $ref/allOf)
        const enumOf = (p) => {
          if (!p) return [];
          if (p.enum) return p.enum;
          const refs = [p.$ref, ...(p.allOf || []).map((x) => x.$ref), ...(p.anyOf || []).map((x) => x.$ref)].filter(Boolean);
          return refs.flatMap((r) => schemas[r.split("/").pop()]?.enum || []);
        };
        const audioField =
          Object.keys(props).find((k) => props[k].format === "uri" && /audio|song|music|file|input/i.test(k)) ||
          Object.keys(props).find((k) => props[k].format === "uri");
        if (!audioField) throw new Error("Audio-Eingabefeld des Modells nicht gefunden.");

        // 2) Datei zu Replicate hochladen
        const form = new FormData();
        form.append("content", new Blob([body], { type: request.headers.get("Content-Type") || "application/octet-stream" }), name);
        const file = await replicate("/v1/files", { method: "POST", body: form });

        // 3) Trennung starten (verlustfreies Format, wenn das Modell es anbietet)
        const input = { [audioField]: file.urls.get };
        const allowed = enumOf(props.output_format);
        if (allowed.includes("flac")) input.output_format = "flac";
        else if (allowed.includes("wav")) input.output_format = "wav";

        const pred = await replicate("/v1/predictions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ version: version.id, input }),
        });
        return json({ id: pred.id });
      }

      // Stand einer Trennung abfragen
      const m = url.pathname.match(/^\/status\/([\w-]+)$/);
      if (m) {
        const p = await replicate(`/v1/predictions/${m[1]}`);
        return json({ status: p.status, error: p.error || null, outputs: normalize(p.output), seconds: p.metrics?.predict_time ?? null });
      }

      // Ergebnis-Datei durchreichen (damit die iPad-Seite sie speichern/teilen darf)
      if (url.pathname === "/file") {
        const target = new URL(url.searchParams.get("url") || "");
        const ok = target.protocol === "https:" && (target.hostname === "replicate.delivery" || target.hostname.endsWith(".replicate.delivery"));
        const local = env.REPLICATE_BASE && target.href.startsWith(env.REPLICATE_BASE);
        if (!ok && !local) return json({ error: "Diese Adresse ist nicht erlaubt." }, 400);
        const res = await fetch(target.href);
        const headers = new Headers(CORS);
        headers.set("Content-Type", res.headers.get("Content-Type") || "application/octet-stream");
        if (res.headers.get("Content-Length")) headers.set("Content-Length", res.headers.get("Content-Length"));
        return new Response(res.body, { status: res.status, headers });
      }

      return json({ error: "Unbekannte Adresse." }, 404);
    } catch (err) {
      return json({ error: err.message || String(err) }, 502);
    }
  },
};

// Ausgabe des Modells in eine einheitliche Liste [{ name, url }] bringen
function normalize(out) {
  if (!out) return [];
  if (typeof out === "string") return [{ name: fileName(out), url: out }];
  if (Array.isArray(out)) return out.flatMap(normalize);
  if (typeof out === "object") {
    return Object.entries(out).flatMap(([k, v]) =>
      typeof v === "string" && /^https?:/.test(v) ? [{ name: k, url: v }] : normalize(v));
  }
  return [];
}

function fileName(u) {
  try { return decodeURIComponent(new URL(u).pathname.split("/").pop()); } catch { return u; }
}
