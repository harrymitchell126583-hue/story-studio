# python scripts/qa.py <video> [audio]   measured checks on every frame; prints PASS/FAIL per check and writes work/qa.json
import sys, json, subprocess, re, numpy as np
v=sys.argv[1]; a=sys.argv[2] if len(sys.argv)>2 else v; J=json.load(open("work/shots.json")); S=J["shots"]; T=J["total"]; R=[]
def ck(n,ok,d): R.append(dict(check=n,ok=bool(ok),detail=str(d))); print(("PASS" if ok else "FAIL"),n,"|",d)
pr=json.loads(subprocess.run(["ffprobe","-v","error","-count_frames","-show_streams","-of","json",v],capture_output=True,text=True).stdout)["streams"]; vs=next(s for s in pr if s["codec_type"]=="video"); W,H=480,270
raw=subprocess.run(["ffmpeg","-v","error","-i",v,"-map","0:v:0","-vf",f"scale={W}:{H}:flags=area","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True).stdout; F=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3); n=len(F)
ck("size/fps/codec",vs["r_frame_rate"]=="30/1" and vs["codec_name"]=="h264" and (vs["width"]==1920 or "low" in v),f'{vs["width"]}x{vs["height"]} {vs["r_frame_rate"]} {vs["codec_name"]} {vs["pix_fmt"]}')
ck("frame count",n==T,f"{n} of {T}"); ck("length 29-31 s",29<=n/30<=31,f"{n/30:.2f} s")
L=F.astype(np.float32); mean=L.mean((1,2,3)); std=L.std((1,2,3)); ck("no black/blank frames",mean.min()>40 and mean.max()<240 and std.min()>20,f"brightness {mean.min():.0f}-{mean.max():.0f}, min contrast {std.min():.0f}")
d=np.array([0]+[np.abs(L[i]-L[i-1]).mean() for i in range(1,n)]); d2=np.array([0,0]+[np.abs(L[i]-L[i-2]).mean() for i in range(2,n)]); cut={s["a"] for s in S}
dup=[i for i in range(1,n) if d[i]<.03]; run=m=0
for i in range(1,n): run=run+1 if d[i]<.03 else 0; m=max(m,run)
ck("no frozen picture over 3 frames",m<=2,f"longest still run {m+1 if m else 1} frame(s); near-identical pairs {len(dup)}; weakest motion {d[[i for i in range(1,n) if i not in cut]].min():.3f}")
found=sorted(i for i in range(2,n-1) if d[i]>18 and d[i]>2.5*max(d[i-1],d[i+1])); extra=[i for i in found if i not in cut]; ck("no unplanned cuts",not extra,f"cuts seen {len(found)}, unplanned {extra}")
bj=[(i,round(float(mean[i]-mean[i-1]),1)) for i in range(1,n) if i not in cut and abs(mean[i]-mean[i-1])>5]; ck("no brightness/colour jump inside a shot",not bj,bj or "largest "+str(round(float(max(abs(mean[i]-mean[i-1]) for i in range(1,n) if i not in cut)),2)))
sp=[i for i in range(2,n) if i not in cut and i-1 not in cut and d[i]>1.5 and d[i-1]>1.5 and d2[i]<.4*min(d[i],d[i-1])]; ck("no single-frame flash",not sp,sp or "none")
ln=[s["b"]-s["a"] for s in S]; ck("17-21 shots, none over 3 s",17<=len(S)<=21 and max(ln)<=90,f"{len(S)} shots, {min(ln)/30:.2f}-{max(ln)/30:.2f} s")
au=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",a,"-vn","-ac","1","-ar","48000","-f","f32le","-"],capture_output=True).stdout,np.float32); ck("audio same length as picture",abs(len(au)/48000-n/30)<.04,f"{len(au)/48000:.3f} s vs {n/30:.3f} s")
e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",a,"-vn","-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; e=e[e.rfind("Summary"):]; I=float(re.search(r"I:\s+(-?[\d.]+)",e)[1]); P=float(re.search(r"Peak:\s+(-?[\d.]+)",e)[1]); ck("loudness -14 +-0.5 LUFS",abs(I+14)<=.5,I); ck("true peak below -1 dBTP",P<-1,P)
A={s["id"]:s for s in S}; c=A["s15"]["a"]; w=au[int((c-15)/30*48000)+1600:int(c/30*48000)-100]; ck("half second of silence before the crash",20*np.log10(np.abs(w).max()+1e-9)<-55,f"peak {20*np.log10(np.abs(w).max()+1e-9):.0f} dBFS over {len(w)/48000:.2f} s")
V=json.load(open("src/trailer/voice.json"))["words"]; C=json.load(open("work/cues.json")); word=lambda i,x:next(q for q in V if q["id"]==i and re.sub(r"[^a-z']","",q["w"].lower())==x)
def burst(a0,b0): # frame with the strongest change relative to its neighbours' trend
    q=d[a0+1:b0]; return a0+1+int(np.argmax(q))
for nme,i,cue in (("pop 1","4","POP 1 cm"),("pop 2","9","POP 2")):
    q=word(i,"pop"); a0,b0=q["a"]*30,q["b"]*30; f=burst(int(a0)-2,int(b0)+8); s=next(x[0] for x in C if x[1]==cue); gap=max(0,a0-f,f-b0); ck(f"{nme}: picture within 3 frames of the word and the sound",gap<=3 and abs(f-s)<=3,f"word {a0:.0f}-{b0:.0f}, picture {f}, sound {s}")
s=next(x[0] for x in C if x[1]=="CRASH"); ck("crash: sound on the cut",abs(s-c)<=1,f"cut {c}, sound {s}"); s=next(x[0] for x in C if x[1]=="POP dad"); f=burst(T-20,T-6); ck("last pop: picture and sound",abs(f-s)<=3,f"picture {f}, sound {s}")
json.dump(R,open("work/qa.json","w"),indent=1); print(sum(r["ok"] for r in R),"of",len(R),"passed; quietest-motion shots:",sorted(((round(float(d[s["a"]+1:s["b"]].mean()),2),s["id"]) for s in S))[:4])
