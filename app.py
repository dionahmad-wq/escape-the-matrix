"""Web-App: Song hochladen -> Gesang und Instrumental getrennt herunterladen.

Start:  python app.py   und dann http://localhost:5000 im Browser öffnen.
"""
from __future__ import annotations

import os
import threading
import uuid
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, request, send_file
from werkzeug.utils import secure_filename

from separator import Separator, separate_file

BASE_DIR = Path(__file__).resolve().parent
WORK_DIR = BASE_DIR / "ausgabe"
ALLOWED = {".mp3", ".wav", ".flac", ".m4a", ".aac", ".ogg", ".opus", ".wma", ".aiff", ".mp4", ".webm"}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 200 * 1024 * 1024  # 200 MB

separator = Separator()
model_lock = threading.Lock()  # immer nur ein Song gleichzeitig -> RAM/CPU schonen
jobs: dict[str, dict] = {}


def run_job(job_id: str, src: Path, fmt: str, high_quality: bool) -> None:
    job = jobs[job_id]

    def progress(p: float, msg: str) -> None:
        job.update(progress=p, message=msg)

    try:
        job["message"] = "Wartet auf freien Platz ..."
        with model_lock:
            result = separate_file(src, src.parent, fmt, high_quality, separator, progress)
        job["files"] = {k: v.name for k, v in result.items()}
        job["status"] = "fertig"
    except Exception as exc:  # Fehler an die Oberfläche weitergeben
        job.update(status="fehler", message=str(exc))
    finally:
        src.unlink(missing_ok=True)


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/api/trennen")
def start():
    upload = request.files.get("datei")
    if not upload or not upload.filename:
        return jsonify(error="Keine Datei ausgewählt."), 400
    name = secure_filename(upload.filename) or "song.mp3"
    if Path(name).suffix.lower() not in ALLOWED:
        return jsonify(error="Dateiformat wird nicht unterstützt."), 400
    fmt = request.form.get("format", "wav")
    if fmt not in ("wav", "mp3", "flac"):
        fmt = "wav"
    high_quality = request.form.get("qualitaet", "hoch") == "hoch"

    job_id = uuid.uuid4().hex
    job_dir = WORK_DIR / job_id
    job_dir.mkdir(parents=True)
    src = job_dir / name
    upload.save(src)
    jobs[job_id] = {"status": "läuft", "progress": 0.0, "message": "Gestartet ...", "files": {}}
    threading.Thread(target=run_job, args=(job_id, src, fmt, high_quality), daemon=True).start()
    return jsonify(id=job_id)


@app.get("/api/status/<job_id>")
def status(job_id: str):
    job = jobs.get(job_id)
    if not job:
        abort(404)
    return jsonify(job)


@app.get("/api/datei/<job_id>/<stem>")
def download(job_id: str, stem: str):
    job = jobs.get(job_id)
    if not job or stem not in job.get("files", {}):
        abort(404)
    path = WORK_DIR / job_id / job["files"][stem]
    return send_file(path, as_attachment=request.args.get("download") == "1", download_name=path.name)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"\n  Öffne im Browser:  http://localhost:{port}\n")
    app.run(host="0.0.0.0", port=port, debug=False, threaded=True)
