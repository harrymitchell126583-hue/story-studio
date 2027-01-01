# Sound for the lines 8-14 scene: voice, effects, room and score that follow the story, mastered to -14 LUFS.
# python scripts/sound2.py <voice.wav> <out.wav>     cue frames come from work/scene2.json
import json,sys,subprocess,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly,fftconvolve
sys.path.insert(0,"library/audio"); import fx as X
SR=48000; J=json.load(open("work/scene2.json")); T=J["total"]; N=int(T/30*SR); S={s["id"]:(s["a"],s["b"]) for s in J["shots"]}; C=J["cue"]; off=J["start"]/30
S["14"]=S["14a"]; V=json.load(open("src/trailer_v2/voice.json")); Ls={q["l"]:(q["a"]-off,q["b"]-off) for q in V["lines"]}
v,r=sf.read(sys.argv[1]); v=resample_poly(v,SR//1000,r//1000); v=v[int(off*SR):]; v=np.pad(v,(0,max(0,N-len(v))))[:N]; k=int(.02*SR); v[:k]*=np.linspace(0,1,k); v=X.hp(v,70)
cutv=int((Ls[14][1]+.12)*SR); v[cutv:]=0
fx,bed,mus=np.zeros(N),np.zeros(N),np.zeros(N); cues=[]
def c(f,x,db,n): X.add(fx,x,f/30,10**(db/20)); cues.append((round(f,1),n))
def b(a,z,kind,db): d=(z-a)/30; X.add(bed,X.fade(X.tone(d+.06,kind,int(a)+3),.06,.12)*10**(db/20),a/30)
# 8: the room goes quiet. 9: nothing but the pop
b(0,S["8"][1],"class",-26); b(S["9"][0],C["pop1"]-9,"room",-30); b(C["pop1"],S["11"][0],"class",-20); b(S["11"][0],Ls[11][1]*30-3,"class",-26); b(C["land"]+4,S["14"][0]-8,"class",-16); b(C["breath"]+30,T,"room",-34)   # gaps are real silence: before both pops, after each question, before the breath
c(C["shrug"]-3,X.cloth(8,.22),-22,"shrug"); c(C["pop1"]+2,X.pop(.86),17,"pop"); c(C["pop1"]+2,np.tanh(2*X.pop(.5)),5,"body of the pop"); c(C["pop1"]+3,X.cloth(3,.3),-20,"clothes stretch")
# 8: her pen taps until the word, then his tuft springs up. 11: the pen knocks on the desk
i=7
while i<C["word"]-5: c(i,X.tick(1),-19,"pen taps her palm"); i+=10
c(14,X.rattle(1.1,7)*np.linspace(.1,1,len(X.rattle(1.1,7))),-25,"tuft trembles"); c(C["word"]+5,X.pop(1.5)*.5,-17,"tuft springs up")
c(C["ask"],X.clink(3,.9),-13,"pen on the desk"); c(C["ask"]+7,X.clink(3,.9),-14,"pen on the desk")
# 10: the desk
a=C["lift"]; c(a+1,X.thunk(),3,"knees hit the desk"); c(a+1,X.creak(.5,2,170),-9,"wood groans"); c(a+4,X.rattle(.5,6),-10,"desk rattles"); c(a+3,X.squeak(3),-24,"chair leg"); c(a+12,X.thunk(),-14,"chair falls")
a=C["tip"]; c(a,X.creak(.4,5,230),-18,"desk tips")
for i in range(5): c(a-2+i*2.6,X.tick(i),-18-i*.5,"pencil rolls"); c(a+16+i*2.6,X.clink(40+i,.45),-19-i,"pencil lands")
c(C["sip"],X.bubbles(.55,9),-17,"straw"); [c(S["10c"][0]+14+i*3,X.tick(i),-25,"pencil rolls past") for i in range(9)]; c(C["sip"]+13,X.gulp(),-22,"swallow")
a=S["11"][0]; c(a+2,X.creak(.7,9,140),-25,"desk keeps rising"); c(round(Ls[11][1]*30)+2,X.tick(1),-17,"last pencil")
# 12: biggest hit of the scene
a=C["pop2"]; z=C["land"]; c(a+2,X.pop(.62),4,"deep pop"); c(a+2,X.whoosh(.3,250,2600,4),-5,"desk flies up, Theo with it"); c(a-28,X.creak(.35,8,190),-21,"desk starts to rise"); c(a-9,X.thunk(),-20,"Theo takes hold")
bt=X.t_(.42); boom=np.sin(X.TAU*(58*bt+34*.05*(1-np.exp(-bt/.05))))*np.exp(-bt/.13)*np.minimum(1,bt/.002)
c(z,X.clang(),0,"desk lands on his head"); c(z,X.thunk(),10,"thud"); c(z,X.pop(.45)*.6,7,"low body of the hit"); c(z,np.tanh(2.2*boom),9,"weight of the desk"); c(z,np.tanh(3*X.thunk()),9,"body of the thud"); c(z+2,X.rattle(.7,3),-7,"desk settles"); c(z+5,X.whoosh(.35,500,2400,7),-17,"class gasps")
a=C["hang"]; d=C["drop"]; c(a+4,X.creak(.45,11,150),-9,"desk tips under Theo"); [c(a+8+i*6,X.cloth(20+i,.12),-20,"legs kick") for i in range(3)]; c(a+15,X.thunk(),-4,"hand catches the desk leg"); c(a+16,X.rattle(.25,4),-15,"desk levels"); c(a+32,X.bubbles(.4,12),-12,"one calm sip"); c(d+1,X.cloth(31,.2),-18,"Theo lets go"); c(d+10,X.thunk(),-3,"Theo lands"); c(d+13,X.gulp(),-17,"swallow")
c(C["breath"]+3,X.bp(X.nz(.8,31),500,2600)*np.sin(np.pi*np.linspace(0,1,int(.8*SR))**1.4)**2*.5,-12,"breath in")
# score, original: 110 bpm, C major plucks and marimba; one low held note for the suspicion
B=60/110; n=lambda m:440*2**((m-69)/12); CH=[(45,[64,69,72]),(50,[65,69,74]),(41,[65,69,72]),(43,[62,67,71])]; MEL=[72,None,76,74,None,77,76,None,79,None,77,76,None,81,79,76]
def pad(m,t0,t1,g):
    d=t1-t0; t=X.t_(d); x=sum(np.sin(X.TAU*n(m)*h*t+h)*w for h,w in((1,1),(2,.35),(3,.12)))*(1+.08*np.sin(X.TAU*4.6*t)); X.add(mus,X.fade(x,.35,.25),t0,g)
def score(t0,t1,level,tune):
    k=0
    while t0+k*B/2<t1-.02:
        t=t0+k*B/2; rt,ch=CH[(k//8)%4]; q=k%8
        if q in(0,4): X.add(mus,X.bass(n(rt+(7 if q else 0))),t,.8*level)
        if q in(2,6): [X.add(mus,X.pluck(n(m)),t+.004*i,.3*level) for i,m in enumerate(ch)]
        if level>1 and q%2: X.add(mus,X.pluck(n(ch[q//2%3]+12)),t,.2*level)
        m=MEL[k%16]
        if m and tune: X.add(mus,X.marimba(n(m)),t,.42*level)
        k+=1
def stop(f): i=int(f/30*SR); g=int(.04*SR); mus[i-g:i]*=np.linspace(1,0,g); mus[i:]=0
pad(38,.1,S["8"][1]/30,.34); pad(45,1.0,S["8"][1]/30,.16)
score(C["lift"]/30,S["11"][0]/30,.8,True); score(S["11"][0]/30,Ls[11][1],1.0,False); stop(Ls[11][1]*30-2); score((C["land"]+10)/30,(S["13"][0]+30)/30,1.25,True); stop(S["13"][0]+30)
for i,m in enumerate([60,64,67,71]): X.add(mus,X.fade(X.marimba(n(m),1.6)*.5+X.pluck(n(m),1.6,.1)*.4,.01,.5),(C["breath"]+6+i*17)/30,.34)
# mix
rms=lambda x:np.sqrt((x[np.abs(x)>1e-4]**2).mean()); vr=rms(v[np.convolve(np.abs(v),np.ones(2400)/2400,"same")>.01]); mus*=vr*10**(-20/20)/rms(mus); fx*=.6
def room(x,d,g): q=X.bp(X.nz(d,5)*np.exp(-np.arange(int(d*SR))/SR/(d/5)),250,5000); return x+g*fftconvolve(x,q/np.sqrt((q**2).sum()))[:N]
fx=room(fx,.45,.22); v=room(v,.3,.05)
def duck(x,db):
    g=np.zeros(N)
    for a,z in Ls.values():
        if z>0 and a<T/30: g[int(max(0,a-.03)*SR):int(min(z+.02,T/30)*SR)]=1
    k=int(.04*SR); return x*10**(-db*np.convolve(g,np.hanning(k)/np.hanning(k).sum(),"same")/20)
fx=duck(fx,6); bed=duck(bed,4)
st=lambda x,ms:(lambda y:np.stack([.75*x+.35*y,.35*x+.75*y],1))(np.concatenate([np.zeros(int(ms*SR/1000)),x[:-int(ms*SR/1000)]]))
mix=np.stack([v,v],1)*.95+st(fx,7)+st(bed,11)+st(mus,9); g=int(.2*SR); mix[-g:]*=np.linspace(1,0,g)[:,None]; sf.write("work/pre2.wav",mix,SR,subtype="FLOAT")
def loud(p): e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; e=e[e.rfind("Summary"):]; return float(re.search(r"I:\s+(-?[\d.]+)",e)[1]),float(re.search(r"Peak:\s+(-?[\d.]+)",e)[1])
gain=-14-loud("work/pre2.wav")[0]
for _ in range(4):
    subprocess.run(["ffmpeg","-y","-v","error","-i","work/pre2.wav","-af",f"volume={gain}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=disabled,aresample=48000","-ar","48000","-c:a","pcm_s24le",sys.argv[2]],check=True); L,P=loud(sys.argv[2]); gain+=-14-L
print("LUFS",L,"true peak",P,"seconds",round(sf.info(sys.argv[2]).duration,2),"| music under voice",round(20*np.log10(vr/rms(mus)),1),"dB")
sb=lambda x:X.bp(x,300,5000); vv,oo=sb(v*.95),sb(fx+bed+mus)
for l,(a,z) in Ls.items():
    if a>=0 and a<T/30: a,z=int(a*SR),min(N,int(z*SR)); print(" line",l,"voice above everything else by",round(20*np.log10(np.sqrt((vv[a:z]**2).mean())/np.sqrt((oo[a:z]**2).mean()+1e-12)),1),"dB")
