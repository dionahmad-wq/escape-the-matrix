import time, sys, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
t=time.time()
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
print("load", time.time()-t, flush=True)
ref = "Das hier ist eine Geschichte, die kaum jemand kennt. Und am Ende wirst du nicht glauben, wie sie ausgeht."
ins = ["Male German narrator, about 30 years old, deep warm baritone, energetic and dynamic, punchy documentary storytelling for short videos, clear articulation, confident, slightly dramatic, natural German accent.",
       "Young adult German male voice, bright and gripping, fast and lively pacing, YouTube explainer style, crisp and clear, enthusiastic but not shouting."]
for i, s in enumerate(ins):
    t=time.time()
    w, sr = m.generate_voice_design(text=ref, language="German", instruct=s)
    sf.write(f"/tmp/claude-0/s/270193076005/scratchpad/qwen/ref{i}.wav", w[0], sr)
    print("gen", i, time.time()-t, len(w[0])/sr, flush=True)
