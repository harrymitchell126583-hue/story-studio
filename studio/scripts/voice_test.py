# Compares free Kokoro voices on duration and pitch movement (liveliness) for a few script lines.
import os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
c=os.path.expanduser("~/.cache/kokoro/"); k=Kokoro(c+"kokoro-v1.0.onnx",c+"voices-v1.0.bin")
L=["What if you grew every time you told a lie?","By Friday, the coach asks if you play basketball.","Across town, another head is poking through a roof."]
def f0(x,sr):
    o=[]
    for i in range(0,len(x)-1200,480):
        w=x[i:i+1200]*np.hanning(1200)
        if np.sqrt((w**2).mean())<.02: continue
        a=np.correlate(w,w,"full")[1199:]; lo,hi=sr//400,sr//70; j=lo+a[lo:hi].argmax()
        if a[j]>.45*a[0]: o.append(12*np.log2(sr/j/100))
    return np.array(o)
def trim(x): 
    n=np.where(np.abs(x)>.012)[0]; return x[n[0]:n[-1]]
for v in ["af_heart","af_bella","am_michael","am_puck","am_fenrir","bm_george","bm_fable"]:
    d=[];p=[]
    for t in L:
        x,sr=k.create(t,voice=v,speed=1.15,lang="en-gb" if v[0]=="b" else "en-us"); x=trim(x); d.append(len(x)/sr); p.append(f0(x,sr))
    q=np.concatenate(p); print(f"{v:12s} {sum(d):.2f}s  wpm {28/sum(d)*60:.0f}  median pitch {100*2**(np.median(q)/12):.0f} Hz  movement {np.std(q):.1f} st")
