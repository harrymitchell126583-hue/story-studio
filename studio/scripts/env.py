# per-frame mouth opening (0..1) for speaking characters, from the recorded voice itself
import json, numpy as np, soundfile as sf
x,sr=sf.read("work/voice.wav"); n=int(np.ceil(len(x)/sr*30)); h=sr//30
e=np.array([np.sqrt((x[i*h:(i+1)*h]**2).mean()) if len(x[i*h:(i+1)*h]) else 0 for i in range(n)]); e=np.clip(e/.17,0,1)**.7
json.dump([round(float(v),2) for v in e],open("src/trailer/env.json","w"))
