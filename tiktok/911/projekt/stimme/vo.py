import sys, json, wave, io, numpy as np
from piper import PiperVoice, SynthesisConfig
M="/tmp/claude-0/s/270193076005/scratchpad/tts/m/vits-piper-de_DE-thorsten_emotional-medium/de_DE-thorsten_emotional-medium.onnx"
SPK=1  # "angry" = dramatisch
out=sys.argv[1]; speed=float(sys.argv[2]); lines=json.load(open(sys.argv[3]))
v=PiperVoice.load(M)
sr=v.config.sample_rate; res=[]
for i,t in enumerate(lines):
    x=np.concatenate([c.audio_float_array for c in v.synthesize(t, SynthesisConfig(length_scale=1/speed, noise_scale=0.6, noise_w_scale=0.7, speaker_id=SPK))])
    nz=np.where(np.abs(x)>0.01)[0]; x=x[max(0,nz[0]-200):nz[-1]+800]
    with wave.open(f"{out}/vo{i+1:02d}.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
    res.append(round(len(x)/sr,2))
print(sr, json.dumps(res))
