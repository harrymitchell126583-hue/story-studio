# Lays effects and an original score under the voice, masters to -14 LUFS. Cue times come from work/shots.json and voice.json.
import json, sys, subprocess, re, numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0,"library/audio"); import fx as X
SR=48000; J=json.load(open("work/shots.json")); T=J["total"]; N=int(T/30*SR); S={s["id"][1:]:(s["a"],s["b"]) for s in J["shots"]}
V=json.load(open("src/trailer/voice.json")); clean=lambda w:re.sub(r"[^a-z']","",w.lower())
def W(i,w,e="a"): return next(q for q in V["words"] if q["id"]==i and clean(q["w"])==w)[e]*30
v,_=sf.read("work/voice.wav"); v=resample_poly(v,2,1); v=np.pad(v,(0,max(0,N-len(v))))[:N]; v=X.hp(v,75); fx=np.zeros(N); bed=np.zeros(N); mus=np.zeros(N); cues=[]
def c(f,x,db,name): X.add(fx,x,f/30,10**(db/20)); cues.append((round(f,1),name,db))
def b(a,z,kind,db):
    d=(z-a)/30; x=X.tone(d+.06,kind,int(a)+3)*10**(db/20); x=X.fade(x,.05,.05); X.add(bed,x,a/30-.03)
pop4=round(W("4","pop","b"))+1; pop9=round(W("9","pop","b"))+1; last=T-14; stop=W("12","stops"); crash=S["15"][0]; mute=(round(next(l for l in V["lines"] if l["id"]=="14")["b"]*30),crash)
b(0,S["2"][0],"class",-16); b(S["2"][0],S["6"][0],"class",-22); b(S["6"][0],S["7"][0],"town",-15); b(S["7"][0],S["10a"][0],"gym",-15); b(S["10a"][0],S["12"][1],"room",-16); b(S["13a"][0],mute[0],"room",-24); b(crash+24,T,"town",-16)
# S1-S5 school
c(3,X.creak(.5,2,240),-25,"lamp creak"); c(14,X.buzz(.8)*np.hanning(int(.8*SR)),-36,"lamp buzz"); c(W("1","told")-3,X.whoosh(.3),-21,"punch-in"); c(W("2","homework")-9,X.whoosh(.3,250,1500,4),-23,"arm in"); c(W("2","homework")+1,X.cloth(5),-20,"open hand"); c(S["3"][0]+4,X.cloth(8,.22),-20,"shrug"); c(W("3","it")+6,X.gulp(),-19,"gulp")
c(pop4,X.pop(1.0),-5,"POP 1 cm"); c(pop4+2,X.cloth(3),-21,"hem"); c(S["5"][0]+1,X.paper(2),-17,"paper"); c(S["5"][0]+20,X.paper(7,.18),-26,"paper")
# S6 street
a,z=S["6"]
for f in range(a,z):
    if f%12==0: c(f,X.step(f,1.25),-17,"step")
    if f%6==3 or f%13==0: c(f,X.paw(f),-29,"paws")
c(a+4,X.chirp(3),-29,"bird"); c(a+30,X.chirp(6),-31,"bird"); c(z-7,X.yip(),-23,"dog")
# S7-S9 gym
a,z=S["7"]; c(a+3,X.ballb(),-24,"ball far"); c(a+17,X.ballb(),-27,"ball far"); c(a+40,X.squeak(2),-33,"shoe squeak"); c(W("7","basketball")-3,X.cloth(9),-23,"coach lifts ball"); c(S["8"][0]+3,X.cloth(4),-22,"hands on hips")
c(pop9,X.pop(.8),-5,"POP 2"); c(pop9+2,X.clang(),-13,"rim"); c(pop9+4,X.rattle(),-19,"backboard")
# S10-S14 dinner
a=S["10a"][0]; c(a+4,X.clink(2,.8),-25,"cutlery"); c(a+14,X.clink(5,1.1),-28,"cutlery"); c(W("10","serves")+2,X.cloth(6),-25,"grandma leans"); a,z=S["10b"]; c(a,X.bubbles((z-a)/30),-21,"soup"); c(a+6,X.plop(.8),-13,"fish surfaces"); c(a+17,X.squeak(4),-27,"fish eye")
c(W("11","do")+5,X.shimmer(),-29,"glasses glint"); a=S["12"][0]
for i,f in enumerate((a+1,a+6,a+11,a+15)): c(f,X.clink(20+i,.75+.12*i),-23,"spoons")
c(stop+3,X.clink(31,.6),-18,"last spoon")
for i,f in enumerate(range(round(stop)+12,mute[0]-3,15)): c(f,X.tick(i),-24,"clock")
c(W("13a","look")+3,X.creak(.22,5,330),-31,"neck"); c(W("13b","look")+4,X.creak(.4,7,150),-26,"ceiling")
# S15-S19 roofs
c(crash,X.crash(),0,"CRASH"); c(crash,X.pop(.5),-9,"POP under crash"); c(crash+13,X.flap(6),-22,"wings"); c(crash+17,X.flap(6,9),-24,"wings"); c(crash+20,X.coo(),-20,"pigeon")
a=S["16"][0]; c(a+2,X.whoosh(1.0,200,900,7),-31,"wind"); c(a+20,X.chirp(9),-33,"bird"); c(a+50,X.chirp(12),-34,"bird"); c(S["17"][0]-3,X.whoosh(.2,400,2600,5),-25,"snap"); c(S["17"][0]+18,X.gulp(),-24,"dad swallows"); c(W("18","gym")-6,X.rise(.5),-31,"brow"); c(S["19"][0]+2,X.whoosh(.45,300,1800,8),-20,"pull back"); c(W("19","pizzeria")+1,X.thunk(),-21,"sign")
c(last,X.pop(.66),-4,"POP dad"); c(last+4,X.tile(5),-22,"tile"); c(last+7,X.tile(9),-26,"tile")
# ---- score: 110 bpm, C major, pizzicato + marimba + bass, original
B=60/110; n=lambda m:440*2**((m-69)/12); CH=[(48,[64,67,72]),(45,[64,69,72]),(50,[65,69,74]),(43,[62,67,71])]; MEL=[72,None,76,74,None,72,69,None,74,None,77,76,None,74,71,67]
def score(t0,t1):
    k=0
    while t0+k*B/2<t1:
        t=t0+k*B/2; bar=(k//8)%4; r,ch=CH[bar]; q=k%8
        if q in(0,4): X.add(mus,X.bass(n(r-(5 if q else 0)+(0 if r-5>38 or not q else 12))),t,.8)
        if q in(2,6): [X.add(mus,X.pluck(n(m)),t+.004*i,.3) for i,m in enumerate(ch)]
        if q in(3,7): X.add(mus,X.pluck(n(ch[1]+12)),t,.18)
        m=MEL[(k+(k//16)*3)%16]
        if m and k>1: X.add(mus,X.marimba(n(m)),t,.42)
        k+=1
score(0,stop/30); i0,i1=int((W("12","whole"))/30*SR),int((stop+4)/30*SR); mus[i0:i1]*=np.linspace(1,0,i1-i0)**1.5; mus[i1:]=0; score((S["16"][0]+4)/30,(last-5)/30); e=int((last-4)/30*SR); g=int(.05*SR); mus[e-g:e]*=np.linspace(1,0,g); mus[e:]=0
# ---- mix
rms=lambda x:np.sqrt((x[np.abs(x)>1e-4]**2).mean()); vr=rms(v[np.convolve(np.abs(v),np.ones(2400)/2400,"same")>.01]); mus*=vr*10**(-22/20)/rms(mus); fx*=.62
def room(x,d,g): r=X.nz(d,5)*np.exp(-np.arange(int(d*SR))/SR/(d/5)); r=X.bp(r,250,5000); from scipy.signal import fftconvolve; y=fftconvolve(x,r/np.sqrt((r**2).sum()))[:N]; return x+g*y
i=[int(S["7"][0]/30*SR),int(S["10a"][0]/30*SR)]; w=np.zeros(N); w[i[0]:i[1]]=1; fx=fx*(1-w)+room(fx*w,.9,.3)
def duck(x,db,skip=()):
    g=np.zeros(N)
    for q in V["words"]:
        if clean(q["w"])=="pop" or q["id"] in skip: continue
        g[int(max(0,q["a"]-.03)*SR):int((q["b"]+.02)*SR)]=1
    k=int(.03*SR); g=np.convolve(g,np.hanning(k)/np.hanning(k).sum(),"same"); return x*10**(-db*g/20)
fx=duck(fx,8); bed=duck(bed,4)
def stereo(x,ms): d=int(ms*SR/1000); y=np.concatenate([np.zeros(d),x[:-d]]); return np.stack([.75*x+.35*y,.35*x+.75*y],1)
mix=np.stack([v,v],1)*.95+stereo(fx,7)+stereo(bed,11)+stereo(mus,9)
q0,q1=int(next(l for l in V["lines"] if l["id"]=="14")["b"]*SR),int(mute[1]/30*SR); mix[q0-480:q0]*=np.linspace(1,0,480)[:,None]; mix[q0:q1]=0; sf.write("work/pre.wav",mix,SR,subtype="FLOAT")
for nme,x in(("voice",v*.95),("fx",fx),("bed",bed),("music",mus)): sf.write(f"work/stem_{nme}.wav",x,SR,subtype="FLOAT")
def loud(p): e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; e=e[e.rfind("Summary"):]; return float(re.search(r"I:\s+(-?[\d.]+)",e)[1]),float(re.search(r"Peak:\s+(-?[\d.]+)",e)[1])
gain=-14-loud("work/pre.wav")[0]
for _ in range(4):
    subprocess.run(["ffmpeg","-y","-v","error","-i","work/pre.wav","-af",f"volume={gain}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=disabled,aresample=48000","-ar","48000","-c:a","pcm_s24le","public/audio/trailer.wav"],check=True); L,P=loud("public/audio/trailer.wav"); gain+=-14-L
print("LUFS",L,"true peak",P,"seconds",sf.info("public/audio/trailer.wav").duration,"| music under voice",round(20*np.log10(vr/rms(mus)),1),"dB")
json.dump(sorted(cues),open("work/cues.json","w"))
# spoken words that effects come close to covering (100 ms windows, 300-5000 Hz)
sb=lambda x:X.bp(x,300,5000); vv,oo=sb(v*.95),sb(fx+bed+mus)
for q in V["words"]:
    a,z=int(q["a"]*SR),int(q["b"]*SR); r=20*np.log10((np.sqrt((vv[a:z]**2).mean())+1e-9)/(np.sqrt((oo[a:z]**2).mean())+1e-9))
    if r<9: print("  close:",q["id"],q["w"],round(r,1),"dB")
