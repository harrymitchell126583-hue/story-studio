# python scripts/qa2.py <video>   every-frame checks for the trailer v2 scene; shots and cues from work/scene2.json
import sys,json,subprocess,re,numpy as np
v=sys.argv[1]; J=json.load(open("work/scene2.json")); S=J["shots"]; T=J["total"]; C=J["cue"]; W,H=480,270; R=[]
def ck(n,ok,d): R.append(bool(ok)); print("PASS" if ok else "FAIL",n,"|",d)
pr=json.loads(subprocess.run(["ffprobe","-v","error","-show_streams","-of","json",v],capture_output=True,text=True).stdout)["streams"]; vs=next(s for s in pr if s["codec_type"]=="video")
F=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",v,"-map","0:v:0","-vf",f"scale={W}:{H}:flags=area","-pix_fmt","rgb24","-f","rawvideo","-"],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3).astype(np.float32); n=len(F)
ck("size, fps, frames",(vs["width"],vs["height"],vs["r_frame_rate"],n)==(1920,1080,"30/1",T),f'{vs["width"]}x{vs["height"]} {vs["r_frame_rate"]} {n} of {T}')
mean=F.mean((1,2,3)); ck("no black or blank frame",mean.min()>40 and F.std((1,2,3)).min()>20,f"{mean.min():.0f}-{mean.max():.0f}")
d=np.array([0]+[np.abs(F[i]-F[i-1]).mean() for i in range(1,n)]); d2=np.array([0,0]+[np.abs(F[i]-F[i-2]).mean() for i in range(2,n)]); cut={s["a"] for s in S}; run=m=0
for i in range(1,n): run=run+1 if d[i]<.03 else 0; m=max(m,run)
ck("no frozen picture over 3 frames",m<=2,f"longest still run {m+1}")
ck("no unplanned cut",not[i for i in range(2,n-1) if i not in cut and d[i]>18 and d[i]>2.5*max(d[i-1],d[i+1])],f"{len(S)} shots")
hit=[C["pop1"],C["lift"],C["pop2"]]; free=lambda i:i not in cut and not any(0<=i-h<16 for h in hit)
ck("no brightness jump inside a shot",max(abs(mean[i]-mean[i-1]) for i in range(1,n) if free(i))<5,round(max(abs(mean[i]-mean[i-1]) for i in range(1,n) if free(i)),2))
fl=[i for i in range(2,n) if free(i) and i-1 not in cut and d[i]>1.5 and d[i-1]>1.5 and d2[i]<.4*min(d[i],d[i-1])]; ck("no single-frame flash",not fl,fl or "none")
q=np.sort(d[[i for i in range(1,n) if i not in cut]]); k=len(q)//10; r=q[-k:].mean()/q[:k].mean(); ck("motion contrast 20x or more",r>=20,f"{r:.0f}x")
mx,mn=F.max(3),F.min(3); sat=((mx-mn)/np.maximum(mx,1)).mean(); ck("colour saturation 0.39-0.50",.39<=sat<=.50,round(float(sat),3))
e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",v,"-vn","-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; e=e[e.rfind("Summary"):]; I=float(re.search(r"I:\s+(-?[\d.]+)",e)[1]);P=float(re.search(r"Peak:\s+(-?[\d.]+)",e)[1]); ck("loudness -14, peak below -1",abs(I+14)<=.5 and P<-1,f"{I} LUFS, {P} dBTP")
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",v,"-vn","-ac","1","-ar","48000","-f","f32le","-"],capture_output=True).stdout,np.float32); ck("sound as long as picture",abs(len(a)/48000-n/30)<.06,f"{len(a)/48000:.2f} s / {n/30:.2f} s")
for nm,h in (("pop1",C["pop1"]),("lift",C["lift"]),("pop2",C["pop2"]),("land",C["land"]-4)):
    w=[i for i in range(h,h+10) if i not in cut]; f=w[int(np.argmax(d[w]))]; ck(f"{nm}: picture moves within 6 frames of the sound",f-h<=6,f"sound {h+1}, strongest picture change {f}")
print(sum(R),"of",len(R),"| movement per shot",{s["id"]:round(float(d[s["a"]+1:s["b"]].mean()),2) for s in S})
