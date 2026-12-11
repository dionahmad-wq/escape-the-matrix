# Aufruf: speak.py <ref.wav> <ref_text> <lines.json> <outdir> [nummern...]
import sys, json, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4); torch.manual_seed(int(__import__("os").environ.get("SEED","42")))
ref, rtext, lines, out = sys.argv[1:5]; only = set(map(int, sys.argv[5:]))
L = json.load(open(lines))
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
p = m.create_voice_clone_prompt(ref_audio=ref, ref_text=rtext)
for i, t in enumerate(L, 1):
    if only and i not in only: continue
    s = time.time()
    w, sr = m.generate_voice_clone(text=t, language="German", voice_clone_prompt=p)
    sf.write(f"{out}/raw{i:02d}_s{__import__("os").environ.get("SEED","42")}.wav", w[0], sr)
    print(i, round(time.time() - s), round(len(w[0]) / sr, 2), flush=True)
