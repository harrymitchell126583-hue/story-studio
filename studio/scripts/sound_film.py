# Sound for the bodyguard film: voice, effects, rooms and an original score, mastered to -14 LUFS.
# python scripts/sound_film.py <voice.wav> <out.wav>    times come from work/film/cues.json (scripts/film_cues.mjs) and src/film/voice.json
import json,sys,subprocess,re,numpy as np,soundfile as sf
from scipy.signal import resample_poly,fftconvolve
sys.path.insert(0,"library/audio"); import fx as X
SR=48000; J=json.load(open("work/film/cues.json")); V=json.load(open("src/film/voice.json")); WHO=V["who"]; Ls={q["l"]:(q["a"],q["b"]) for q in V["lines"]}; T=V["total"]; N=int(T*SR)
SH={f'{s["l"]}@{s["u"]}':s for s in J["shots"]}; EV={}
for e in J["ev"]: EV.setdefault(e["s"],{}).setdefault(e["k"],[]).append(e["f"])
v,r=sf.read(sys.argv[1]); v=resample_poly(v,SR//1000,r//1000); v=np.pad(v,(0,max(0,N-len(v))))[:N]; v=X.hp(v,70)
fx,bed,mus=np.zeros(N),np.zeros(N),np.zeros(N); miss=[]; SNAPS=[]
t_=X.t_; db=lambda d:10**(d/20)
def c(f,x,d,out=None): f=max(0,f); X.add(fx if out is None else out,x,f/30,db(d)) if f/30<T-.05 else None
def E(s,k,n=0):
    try: return EV[s][k][n]
    except Exception: miss.append((s,k)); return -10**6
S=lambda s,n=0: SH[s]["a"]+n
F=lambda l,u: (Ls[l][0]+(Ls[l][1]-Ls[l][0])*u)*30
def put(f,x,d): c(f,x,d) if f>=0 else None
# ---------- sounds made here ----------
def boom(f0=52,d=.5,q=.16): t=t_(d); return np.sin(X.TAU*(f0*t+34*.05*(1-np.exp(-t/.05))))*np.exp(-t/q)*np.minimum(1,t/.002)
def whistle(d,a=1500,b=520): t=t_(d); return X.fade(X.sweep(a+(b-a)*(t/d)**1.3+14*np.sin(X.TAU*6*t)),.08,.02)
def snore(s=1): a=X.bp(X.nz(.62,s),180,900)*np.sin(np.pi*np.linspace(0,1,int(.62*SR)))**1.5*(1+.7*np.sin(X.TAU*27*t_(.62))); b=X.bp(X.nz(.7,s+1),900,3800)*np.sin(np.pi*np.linspace(0,1,int(.7*SR)))**2*.45; return X.norm(np.concatenate([a,np.zeros(int(.12*SR)),b]))
def scratch(d=.5,s=3,k=5): t=t_(d); return X.norm(X.bp(X.nz(d,s),1500,6000)*(.35+.65*np.abs(np.sin(np.pi*k*t/d)))*np.sin(np.pi*t/d)**.4)
def splat(s=4): return X.norm(X.plop(.6)[:int(.24*SR)]*.8+X.bp(X.nz(.24,s),300,2400)[:int(.24*SR)]*X.env(int(.24*SR),.002,.05)*1.2)
def splash(d=1.6,s=8): n=int(d*SR); t=np.arange(n)/SR; x=X.bp(X.nz(d,s),350,7000)*np.minimum(t/.03,1)*np.exp(-t/(d*.28)); y=X.lp(X.nz(d,s+1),260)*np.exp(-t/.25); z=X.fade(X.norm(X.bubbles(d*.9,s)),.2,.2); o=X.norm(x)*.9+X.norm(y)*.7; o[:len(z)]+=.25*z; return X.norm(o)
def rumble(d,s=5,w=5.): t=t_(d); return X.fade(X.norm(X.lp(X.nz(d,s),150,3)*(1+.55*np.sin(X.TAU*w*t))+.25*X.bp(X.nz(d,s+1),150,700)*(1+.8*np.sin(X.TAU*w*t))),.15,.1)
def wheels(d,s=7): t=t_(d); return X.fade(X.norm(X.bp(X.nz(d,s),500,2600)*(1+.8*np.sign(np.sin(X.TAU*9*t)))+.5*X.bp(X.nz(d,s+2),200,500)),.1,.1)
def engine(d,a=52,b=52): t=t_(d); f=a+(b-a)*t/d; return X.fade(X.norm(X.lp(sum(X.sweep(f*k)/k for k in(1,2,3,5))*(1+.3*np.sin(X.TAU*13*t)),900)),.15,.25)
def strings(): return X.norm(sum(np.pad(X.pluck(440*2**((m-69)/12),2.2,.9),(int(.012*i*SR),0))[:int(2.1*SR)] for i,m in enumerate([28,33,34,41,46,47,54,61,62,69,70])))
def ping(f=1750,d=1.1): return X.modal([f,f*1.5,f*2.76,f*.5],[.45,.3,.15,.4],[1,.5,.3,.4],d,4,.7)
def snip(): return X.norm(np.concatenate([X.bp(X.nz(.1,3),3000,9000)*np.linspace(.2,1,int(.1*SR)),X.clink(3,1.1)]))
def crowdy(d,s=1,hi=1800): # a murmur of many small voices
    t=t_(d); o=np.zeros(len(t))
    for i in range(14): q=X.R(s*31+i); f=q.uniform(170,420); m=np.maximum(0,np.sin(X.TAU*q.uniform(1.6,3.6)*t+q.uniform(0,6)))**1.5; o+=X.sweep(f*(1+.06*np.sin(X.TAU*q.uniform(.7,2)*t+i)))*m*.35+X.sweep(3*f*(1+.05*np.sin(X.TAU*2*t+i)))*m*.14
    return X.fade(X.norm(X.bp(o+.5*X.bp(X.nz(d,s),400,hi),250,hi+900)),.2,.3)
def cheer(d=1.6,s=2): t=t_(d); return X.norm(crowdy(d,s,3000)*(1+t/d)+.6*X.bp(X.nz(d,s+4),900,4200)*np.sin(np.pi*t/d)**.7)
def gasp(d=.45,s=7): return X.norm(X.whoosh(d,500,2600,s)+.5*X.bp(X.nz(d,s+1),700,3000)[:len(X.whoosh(d,500,2600,s))]*np.sin(np.pi*np.linspace(0,1,len(X.whoosh(d,500,2600,s)))))
def heart(): a=boom(58,.22,.06); b=boom(50,.24,.07)*.7; o=np.zeros(int(.5*SR)); o[:len(a)]+=a; k=int(.2*SR); o[k:k+len(b)]+=b; return o
# ---------- the sound of something stopping in the air: a pull, a soft closed knock, a thin held note until it drops ----------
def stop(f,k=1.,to=None,note=76):
    if f<0: return
    SNAPS.append(f); c(f-9,X.whoosh(.3,260,2400,3),-9+4*k); c(f,np.tanh(2.4*boom(60/k**.3,.34,.08)),1+5*k); c(f,X.pop(1.25/k**.4)*.7,-3+3*k); c(f+1,X.shimmer(.8),-22)
    if to and to>f+12: d=(to-f)/30; t=t_(d); q=440*2**((note-69)/12); x=(np.sin(X.TAU*q*t)+.5*np.sin(X.TAU*q*1.003*t)+.2*np.sin(X.TAU*q*2*t))*(1+.25*np.sin(X.TAU*5.5*t)); c(f+2,X.fade(x,.25,.03),-31)
def hit(f,k=1.,s=3):
    if f<0: return
    c(f,np.tanh(3*boom(56/k**.35,.3+.25*k,.07+.08*k)),3+5*k); c(f,np.tanh(2.6*X.thunk()),1+4*k); c(f+1,X.rattle(.3+.3*k,s),-16+6*k)
    if k>1.2: c(f+1,X.crash(),-8+5*k); c(f+2,X.lp(X.nz(.9,s),190)*np.exp(-t_(.9)/.28)*4,-6)
fall=lambda a,b,d=-27: c(a,whistle((b-a)/30),d) if b>a>0 else None
# ================= cues, by line =================
c(S("1@0",20),X.chirp(2),-25); c(S("1@0",44),X.chirp(5),-27); fall(S("1@0.5",6),S("4@0")-100 if 0 else S("1@0.5")+76)
a=E("4@0","card:snap"); z=E("5@0","card:dust"); fall(S("4@0"),a,-22); stop(a,1.5,z-7); c(a+1,strings()[:int(.9*SR)],-17); hit(z,2.1); c(z,strings(),-2); c(z+3,X.crash(),-3); [c(z+12+i*7,X.tile(i+4),-16-i) for i in range(5)]
c(S("7@0",8),X.cloth(4),-26); c(S("8@0"),X.whoosh(.5,300,1800,9),-20)
c(E("8@0.55","go:dodge"),X.whoosh(.7,250,1500,5),-15); c(F(8,.78)+8,X.thunk(),-7); c(F(8,.78)+9,X.rattle(.3,4),-18); c(F(8,.95)-12,X.fade(X.sweep(210+25*np.sin(X.TAU*3*t_(.9)))*.6+X.sweep(420+50*np.sin(X.TAU*3*t_(.9)))*.5,.2,.3),-25)
c(F(10,.36),X.shimmer(.8),-19); c(F(10,.36)+2,X.cloth(3,.14),-26)
a=E("11@0","go:tile"); c(a-3,X.creak(.5,5,260),-15); c(a+1,X.tile(3),-15); a=E("12@0","card:snap"); z=E("12@0","card:dust"); stop(a,.8,z-7); hit(z,.9); c(z,X.tile(2),-6); c(z+2,X.tile(7),-9); c(z+6,X.tile(5),-14)
a=E("15@0","card:snap"); z=E("15@0","go:bball"); stop(a,.7,S("15@0",98)); c(S("15@0",107),X.ballb(),-6); c(S("15@0.44",8),X.ballb(),-10); c(S("15@0.44",24),X.ballb(),-15); c(E("15@0.44","card:dust"),X.thunk(),-9); c(S("15@0.66",1),X.whoosh(.4,600,4200,6),-15); c(S("15@0.66",14),X.tick(1),-13)
c(F(16,.3)-3,X.squeak(4),-19); c(F(16,.3)+2,X.thunk(),-15); c(E("16@0","go:turkey")-8,scratch(.35,5,2),-20); a=E("16@0","card:snap"); z=E("17@0","card:dust"); stop(a,1,z-7); c(F(16,.84),X.pop(1.4),-9); c(F(16,.84)+2,X.paper(3,.2),-20); hit(z,1.2); c(z,splat(5),-7); a=E("17@0","card:mash"); c(a,splat(3),0); c(a,X.thunk(),-6)
k=0
for f in range(S("22@0",26),S("24@0"),9 ): c(f,X.marimba(440*2**(([0,2,4,7,9][k%5]+12*(k//5)-5)/12)),-17+min(4,k*.3)) if f>=S("22@0.55") or k<2 else None; k+=1 if k<14 else 0
c(F(22,.52),X.clink(4,1.2),-12); d=(SH["24@0"]["b"]-S("24@0"))/30; t=t_(d); c(S("24@0"),X.norm(engine(d,88,74)*np.sin(np.pi*t/d)),-15); c(S("21@0",70),snore(3),-26)
bedwind=lambda s: c(S(s),X.fade(X.norm(X.bp(X.nz((SH[s]["b"]-S(s))/30,9),250,900)),.3,.3),-24); bedwind("24@0"); bedwind("25@0")
[c(S("26@0",6+i*15),X.cloth(6+i,.22),-24) for i in range(4)]; c(F(26,.62),scratch(.5,4,1),-13)
c(F(32,.84),X.creak(.6,6,150),-10); c(F(32,.84)+8,X.rattle(.4,3),-22); a=E("33@0","card:snap"); z=E("33@0","card:dust"); stop(a,1.2,z-8); hit(z,1.5); [c(z+i*2.3,splat(i+2),-7-i*.8) for i in range(7)]; [c(z+20+i*9,X.thunk(),-16-i*2) for i in range(4)]
[c(F(35,.8)+i*6,scratch(.14,i+2,1),-24) for i in range(7)]; [c(F(36,.1)+i*8,scratch(.14,i+2,1),-23) for i in range(5)]
a=E("37@0","sleep:birdie"); c(a+8,X.cloth(5,.24),-12); c(a+8,X.thunk(),-11)
a=E("38@0.55","stop:ham"); c(E("38@0.55","go:ham"),X.whoosh(.5,300,1500,3),-15); c(a,X.thunk(),-5); c(a,X.cloth(7,.16),-14); hit(a,.4)
d=(SH["39@0"]["b"]-S("39@0"))/30; c(S("39@0"),wheels(d),-27); c(E("39@0.55","card:tk"),X.paper(3,.25),-12); c(E("39@0.55","card:tk")+3,X.tick(1),-10)
a=E("43@0","card:dust"); fall(a-26,a-1,-26); hit(a,1.1); c(a,X.modal([165,290,440],[.14,.1,.06],[1,.6,.4],.5,2,.3),2); a=E("43@0.34","card:dust"); fall(a-20,a-1,-27); hit(a,.7); c(a,X.cloth(8,.4),-5); a=E("43@0.64","card:dust"); fall(a-30,a-1,-25); hit(a,1.1); c(a,X.modal([165,290,440],[.14,.1,.06],[1,.6,.4],.5,2,.3),2)
[c(S("44@0",4+i*13),X.squeak(i%2+2),-20) for i in range(6)]; d=79/30; c(S("44@0"),wheels(d,4),-27)
c(F(47,.62),X.cloth(5,.25),-20); c(F(47,.78),X.tick(0),-15); c(F(47,.95),X.tick(1),-15)
i=0
for s in("49@0","49@0.55"):
    for k,fs in sorted(EV[s].items(),key=lambda q:q[1]):
        if fs[0]>S(s): c(fs[0],X.marimba(440*2**(([0,2,4,7,9,12,14,16,19,21][i%10])/12)),-14); c(fs[0],X.tick(i),-15); i+=1
for f in EV["50@0"].get("stop:bball",[]): c(f,X.ballb(),-9)
[c(S("50@0",10+i*21),X.squeak(i),-24) for i in range(6)]; c(F(50,.84),X.creak(.55,7,120),-9); c(F(50,.84)+10,ping(900,.7),-15)
a=E("52@0","card:snap"); z=E("52@0.36","card:dust"); [c(S("52@0",i*3.1),X.step(i),-17) for i in range(28)]; [c(S("52@0",5+i*17),X.squeak(i+3),-22) for i in range(5)]; stop(a,1.5,z-8); c(a,X.buzz(.5),-17); c(E("52@0.36","stop:bball"),X.thunk(),-8); c(E("52@0.36","stop:bball"),X.cloth(2,.12),-15); hit(z,2); c(z,X.clang(),1); c(z+4,X.buzz(.35),-10); [c(z+14+i*6,X.clink(i+3,.7),-14-i*1.5) for i in range(5)]
c(E("53@0","go:bball",-1),X.whoosh(.35,300,2000,4),-11); c(F(53,.85),X.whoosh(.2,1500,6000,6),-9); [c(F(53,.85)+14+i*11,X.ballb(),-10-i*4) for i in range(3)]
c(F(56,.35),scratch(.5,6,2),-15); c(F(56,.8),splat(9)*.5,-12); [c(F(57,.05)+i*7,scratch(.13,i+2,1),-24) for i in range(4)]
c(S("58@0"),X.whoosh(.6,300,2400,8),-15); c(F(58,.97),X.clink(6,.7),-9); c(F(58,.97)+1,X.tick(0),-8); c(F(59,.75),X.creak(.5,3,210),-17)
d=(SH["61@0"]["b"]-S("61@0"))/30; c(S("61@0"),engine(d,70,42),-11); c(S("61@0",48),X.squeak(1),-15); c(S("61@0",80),X.thunk(),-12); c(F(64,.5),X.squeak(6),-17); c(F(64,.75),X.squeak(9),-19)
c(F(65,.1),X.clink(4,1.3),-16); c(F(65,.86),snip(),-5); c(S("66@0"),X.pop(1.1),-4); c(S("66@0",1),cheer(1.5,3),-16); c(S("66@0",4),X.rise(.5),-20)
a=E("69@0","card:snap"); c(a,ping(1750,1.3),-5); c(a,X.clang(),-15); c(a+2,X.creak(.7,5,100),-9); c(S("71@0",6),ping(1560,1.),-3); c(S("71@0",42),ping(1390,1.),-1); [c(S("71@0",i*4.2),X.step(i+2),-15) for i in range(20)]; fall(S("71@0",60),S("71@0.42",5),-21)
a=E("71@0.42","card:snap"); z=E("71@0.42","card:dust"); stop(a,2,z-8,69); c(a,ping(700,.9),-8); hit(z,2.4); [c(z+i*2.2,X.modal([300+90*i,560+70*i,990],[.07,.05,.03],[1,.6,.4],.3,i,.5),-3-i*.7) for i in range(14)]
c(F(72,.45),X.thunk(),-15); c(F(72,.7),X.thunk(),-15); c(S("76@0",14),X.cloth(4,.3),-20); c(F(77,.28),X.whoosh(.35,400,2600,5),-18); c(F(77,.9),snip(),-10); c(F(81,.05),scratch(.5,8,4),-19)
a=E("85@0","card:shoe"); [c(a+9+i*8,X.thunk(),-8-i*1.6) for i in range(6)]
c(F(94,.15),scratch(.9,9,7),-20); [c(F(95,.44)+i*7,X.clink(3,.8),-9) for i in range(3)]; c(S("95@0.55",10),X.creak(.4,8,240),-19)
c(S("97@0",8),X.squeak(2),-17); c(S("97@0",34),X.step(2,1.3),-8); c(S("97@0.44",1),X.paper(4,.3),-13)
c(S("100@0.3",6),X.rise(1.1),-14); c(S("100@0.3",42),X.marimba(1046,.6),-9); a=E("102@0","card:snap"); fall(a-24,a-1,-25); hit(a,.9); [c(a+1+i*2,X.tile(i+3),-6-i*1.5) for i in range(7)]
a=E("106@0","card:dust"); c(a-14,X.creak(.45,4,170),-9); hit(a,1.3); c(a,X.creak(.3,9,120),-4); c(F(106,.82),scratch(.4,6,4),-20)
c(S("107@0",6),X.norm(X.bp(X.nz(1.5,4),150,1100)*(1+.5*np.sin(X.TAU*11*t_(1.5)))),-14); c(S("107@0.27",3),X.shimmer(.8),-18)
for s,q in(("112@0",1),("112@0.2",.9),("112@0.37",.7)): c(S(s),X.pop(q*.8),-4); c(S(s),X.whoosh(.25,400,2200,3),-14)
a=E("115@0","card:dust"); c(a-4,X.creak(.35,6,190),-9); hit(a,.6)
for s in("122@0","122@0.58"): d=(SH[s]["b"]-S(s))/30; c(S(s),wheels(d,6),-27); [c(S(s,8+i*19),X.squeak(i%2+5),-24) for i in range(int(d*30/19))]
c(S("127@0.42"),X.fade(X.whoosh(1.6,200,700,6),.3,.3),-20); a=E("129@0","card:dst"); c(a,X.thunk(),-4); c(a,X.cloth(3,.15),-14); stop(E("129@0.42","card:snap"),.7,S("132@0",2)); a=E("132@0","card:dst"); c(S("132@0",8),X.ballb(),-9); c(a,X.cloth(9,.3),-10); c(a,X.thunk(),-10)
c(F(133,.93),snip(),-8); c(F(133,.93)+5,X.tick(1),-12); c(S("136@0",5),X.cloth(5,.25),-15); c(S("140@0",2),X.paper(5,.35),-12); c(S("143@0.56",8),scratch(.9,7,6),-16); c(F(143,.84),scratch(.5,8,3),-15)
c(S("144@0",1),X.paper(3,.3),-14); c(F(144,.3),X.pop(1.3),-9); c(F(144,.42),X.whoosh(.3,500,2500,4),-15); c(S("144@0.55",3),X.thunk(),-8)
c(S("149@0",3),cheer(2.4,5),-17); c(F(149,.72),X.squeak(8),-18); c(F(149,.9),X.squeak(4),-19); [c(F(150,.06)+i*6,X.creak(.2,i+2,180+i*15),-18) for i in range(6)]
a=E("153@0.68","card:snap"); c(a-3,snip(),2); c(a,X.clang(),-7); [c(a+1+i,X.cloth(i+2,.3),-16) for i in range(5)]; [c(a+12+i*1.2,splat(i),-5-.5*i) for i in range(9)]; c(a+4,gasp(.5,4),-11); fall(a+4,S("154@0",46),-27)
c(S("154@0.34",2),X.squeak(3),-13); c(S("154@0.34",6),X.cloth(6,.15),-18); c(S("154@0.8",1),X.whoosh(.4,300,2600,5),-10); c(S("154@0.8",1),X.squeak(7),-12)
a=S("155@0",1); hit(a,.9); fall(E("155@0","go:pumpkin"),E("155@0.56","card:snap"),-21); a=E("155@0.56","card:snap"); z=E("158@0","card:dust"); stop(a,2.3,S("157@0.44",50),64); [c(F(157,u),heart(),1) for u in(.58,.72,.86)]; c(S("157@0.44",42),X.cloth(4,.3),-10)
hit(z,2.8); c(z,X.crash(),0); c(z+6,X.creak(.9,3,95),-2); c(z+28,X.creak(.7,6,130),-5); c(S("158@0.42",4),X.squeak(2),-16)
c(E("159@0","card:dust")-12,X.whoosh(.4,300,2000,5),-12); hit(E("159@0","card:dust"),.6); c(F(159,.58),X.creak(.9,4,85),-3); a=E("159@0.5","card:dust"); hit(a,2.4)
WG=["158@0.42","158@0.66","160@0","160@0.45","161@0","163@0.84","164@0","168@0","169@0","169@0.48","171@0"]; PK=["159@0.5","160@0","160@0.45","161@0.28","161@0.58","162@0","163@0","165@0","167@0","168@0.46","169@0","171@0"]
for i,s in enumerate(WG): c(S(s),wheels((SH[s]["b"]-S(s))/30+.1,i+5),-22)
for i,s in enumerate(PK): o=50 if s=="159@0.5" else 0; c(S(s,o),rumble((SH[s]["b"]-S(s)-o)/30+.1,i+5,4+.15*i),-9 if s!="163@0" else -18)
for f in range(S("161@0.28",6),S("161@0.58"),9): c(f,X.thunk(),-8)
[c(S("161@0",4+i*8),X.whoosh(.2,500,2600,i),-15) for i in range(6)]; c(S("161@0.28",26),gasp(.5,6),-10)
[c(S("163@0",8+X.R(4).uniform(0,1,60)[i]*40),X.step(i+3),-15) for i in range(60)]; c(S("163@0",20),X.cloth(3,.5),-12); [c(S("163@0.52",10+i*22),X.step(i,.8),-12) for i in range(2)]
c(F(165,.5),X.whoosh(.25,400,2000,2),-22); c(E("168@0.46","go:balloons"),X.whoosh(.6,250,1800,4),-8); c(E("168@0.46","go:balloons")+2,X.squeak(6),-13); c(E("168@0.46","stop:balloons"),X.thunk(),-6)
[c(S("169@0",4+i*11),X.whoosh(.28,350,1900,i+3),-11) for i in range(5)]; c(S("169@0.48",2),X.whoosh(.8,400,2200,8),-11); a=E("169@0.48","card:snap"); c(a,X.clink(5,.6),-2); c(a,X.thunk(),0); c(a+3,X.creak(.5,4,210),-9); c(a+8,X.rise(.7),-16)
a=E("172@0","card:snap"); hit(a,1.4); c(a+1,X.whoosh(.9,300,3000,6),-5); c(a+4,X.rise(.8),-15); bedwind("173@0"); c(S("173@0",2),X.shimmer(.8),-17); a=S("175@0",1); c(a,X.thunk(),-3); c(a,X.cloth(6,.25),-9); hit(a,.45)
d=(S("176@0.76")-S("176@0"))/30; t=t_(d); c(S("176@0"),rumble(d,9,2.4)*(t/d)**1.3,-5); [c(S("176@0.36",q),np.tanh(2*boom(46,.4,.12)),3) for q in(26,52,74)]; a=E("179@0","card:snap"); d=(a-S("179@0"))/30; c(S("179@0"),rumble(d,4,5)*np.linspace(.4,1,int(d*SR)+0)[:len(rumble(d,4,5))] if 0 else rumble(d,4,5),-4)
z=E("181@0","go:pumpkin"); stop(a,2.8,z,64); c(a,X.creak(.6,3,90),-7); [c(F(180,u),heart(),3) for u in(.28,.42,.56)]; c(F(180,.5),X.tick(0),-10); c(F(181,.06),heart(),4); c(F(181,.95),heart(),4); [c(z+i*10,X.creak(.3,i+2,90),-9) for i in range(3)]
d=54/30; c(S("182@0",2),rumble(d,8,6),-4); [c(S("182@0",18+i*4),X.thunk(),-4) for i in range(9)]; a=E("182@0.38","card:spl"); c(a,np.tanh(3*boom(44,.8,.22)),10); c(a,splash(2.,4),4); c(S("182@0.66",26),X.whoosh(.35,400,3000,4),-9); a=S("182@0.66",32); c(a,splash(1.,9),3); c(a,X.thunk(),-2); [c(S("183@0",3+i*9),X.plop(1.5),-17) for i in range(3)]; c(S("183@0",8),X.flap(4,3),-17)
c(S("184@0",3),X.norm(X.bp(X.nz(2.6,5),1800,5200)*np.linspace(1,.1,int(2.6*SR))),-22); c(F(184,.68),X.clink(3,.8),-8); c(F(187,.55),X.cloth(3,.15),-20); [c(S("189@0",4+i*7),X.clink(i+2,.9),-21) for i in range(13)]
d=(SH["191@0"]["b"]-S("191@0"))/30; c(S("191@0"),engine(1.5,75,40),-9); c(S("191@0",14),X.norm(X.sweep(1500-500*t_(.6))*np.sin(np.pi*t_(.6)/.6)+.3*X.bp(X.nz(.6,2),1200,4000)),-15); c(F(191,.5),X.thunk(),-6); c(S("193@0.5",1),X.whoosh(.5,300,1700,4),-12); c(E("193@0.5","card:spl"),splash(.9,6),-3)
c(S("194@0.56",3),scratch(1.3,4,2),-12); c(F(198,.62),X.shimmer(.8),-19); a=E("200@0","go:tile"); c(a-3,X.creak(.5,5,260),-14); c(a,X.tile(3),-14); [stop(E(s,"card:snap"),q,SH[s]["b"],n) for s,q,n in(("201@0",.8,69),("201@0.33",.9,72),("201@0.58",1.4,76))]; c(F(204,.3),X.shimmer(.8),-18)
a=E("209@0","card:snap"); c(E("209@0","go:toast"),X.pop(1.1),0); c(E("209@0","go:toast"),ping(1900,.5),-10); stop(a,.9,(E("211@0","go:toast")+7)-8,79); a=(E("211@0","go:toast")+7); c(a,X.paper(3,.15),-10); c(a+1,X.tick(1),-10); a=F(211,.64); c(a,splash(.6,5),-2); c(a,X.thunk(),0); c(a,splat(4),-4); c(a+4,X.rattle(.3,3),-14)
[c(S("212@0",6+i*20),X.cloth(i+3,.35),-17) for i in range(3)]; [c(S("212@0.54",62+i*16),X.cloth(i+6,.3),-17) for i in range(2)]; c(F(212,.8),X.thunk(),-12)
# footsteps from the drawings, and the little snore wherever the z's are
for s,K in EV.items():
    st=SH[s]["set"]; big=len([1 for k in K if k.startswith("step:")])>2
    for k,fs in K.items():
        if k.startswith("step:") and not big:
            for i,f in enumerate(fs): c(f,X.step(f%7+1,.9 if "birdie" in k else 1.15),(-17 if st in("stairs","hall","museum","hospital","kitchen","bedroom") else -20)-(3 if "birdie" in k else 0))
Z=[s for s in SH if "card:zz" in EV.get(s,{})]
for s in Z:
    f=max(E(s,"card:zz"),S(s))+4
    while f<SH[s]["b"]-20: c(f,snore(int(f)%9+1),-21 if s in("175@0","213@0","15@0.44") else -25); f+=57
# ================= rooms =================
def b(a,z,kind,d): dd=(z-a)/30; X.add(bed,X.fade(X.tone(dd+.06,kind,int(a)%97+3),.06,.12)*db(d),a/30) if dd>.05 else None
KIND={"hill":("town",-25),"yard":("town",-23),"camp":("town",-25),"kitchen":("room",-30),"bedroom":("room",-31),"hospital":("room",-30),"stairs":("room",-30),"museum":("room",-25),"hall":("room",-28),"grocery":("room",-25),"fgym":("gym",-25),"corridor":("class",-27)}
i=0; Q=J["shots"]
while i<len(Q):
    j=i
    while j+1<len(Q) and Q[j+1]["set"]==Q[i]["set"]: j+=1
    b(Q[i]["a"],Q[j]["b"],*KIND[Q[i]["set"]]); i=j+1
def crowdbed(a,z,d): dd=(z-a)/30; X.add(bed,crowdy(dd,int(a)%50)*db(d),a/30)
crowdbed(S("52@0"),S("52@0")+50,-20); crowdbed(S("127@0"),S("127@0.42"),-25); crowdbed(S("149@0"),S("153@0.68",50),-23); crowdbed(S("160@0.45"),S("163@0"),-20)
for s in("172@0","182@0"): a=S(s); z=S("180@0.56") if s=="172@0" else S("197@0.32"); d=(z-a)/30; t=t_(d); X.add(bed,X.fade(X.norm(X.bp(X.nz(d,6),300,1400)*(.35+.65*np.sin(X.TAU*.28*t)**2)),.4,.4)*db(-29),a/30)
a=S("198@0"); 
# ================= score, original =================
n=lambda m:440*2**((m-69)/12); mem={}
def I(kind,m,d=None):
    k=(kind,m,d)
    if k not in mem: mem[k]={"b":lambda:X.bass(n(m)),"p":lambda:X.pluck(n(m)),"m":lambda:X.marimba(n(m)),"M":lambda:X.fade(X.marimba(n(m),1.6)*.5+X.pluck(n(m),1.6,.1)*.4,.01,.5)}[kind]()
    return mem[k]
def pad(m,t0,t1,g):
    d=t1-t0
    if d<.3: return
    t=t_(d); x=sum(np.sin(X.TAU*n(m)*h*t+h)*w for h,w in((1,1),(2,.35),(3,.12)))*(1+.08*np.sin(X.TAU*4.6*t)); X.add(mus,X.fade(x,min(.5,d/3),min(.5,d/3)),t0,g)
MOOD={ # bpm, chords (root, notes), tune (eighths), density
"play":(112,[(45,[64,69,72]),(50,[65,69,74]),(43,[62,67,71]),(48,[64,67,72])],[72,None,76,74,None,77,76,None,79,None,77,76,None,74,71,None, 72,None,None,79,76,None,74,72,71,None,74,None,67,None,None,None],1),
"sneak":(100,[(45,[60,64,69]),(45,[60,64,69]),(41,[60,65,69]),(40,[59,64,68])],[None,69,None,72,71,None,68,None,69,None,None,None,64,None,65,None, None,69,None,72,74,None,71,None,72,None,68,None,69,None,None,None],.8),
"bright":(124,[(48,[64,67,72]),(53,[65,69,72]),(55,[62,67,71]),(48,[64,67,72])],[79,None,76,79,81,None,79,None,77,76,None,74,72,None,None,None, 76,None,77,79,None,84,83,None,81,79,None,77,79,None,None,None],1.1),
"tense":(132,[(38,[62,65,69]),(38,[62,65,68]),(34,[58,62,65]),(33,[57,61,64])],[],1),
"chase":(156,[(45,[64,69,72]),(43,[62,67,71]),(41,[60,65,69]),(40,[59,64,68])],[76,None,76,77,76,None,72,None,74,None,74,76,74,None,71,None, 72,None,72,74,72,None,69,None,68,None,71,None,76,None,None,None],1.4)}
def score(t0,t1,mood,level=1.,tune=True):
    bpm,CH,MEL,dn=MOOD[mood]; B=60/bpm; k=0
    while t0+k*B/2<t1-.05:
        t=t0+k*B/2; rt,ch=CH[(k//8)%4]; q=k%8; sw=.03 if q%2 and mood in("play","sneak") else 0; up=1 if (k//32)%3!=2 else 0
        if q in(0,4): X.add(mus,I("b",rt+(7 if q else 0)),t,.8*level)
        if q in(2,6) and mood!="tense": [X.add(mus,I("p",m),t+.004*i,.28*level) for i,m in enumerate(ch)]
        if mood in("tense","chase"): X.add(mus,I("b",rt+(12 if q%2 else 0)),t,.42*level); (q in(3,7)) and X.add(mus,I("p",ch[(k//4)%3]+12),t,.2*level)
        if dn>=1 and q%2 and up: X.add(mus,I("p",ch[q//2%3]+12),t+sw,.16*level)
        if MEL and tune and up:
            m=MEL[k%32]
            if m: X.add(mus,I("m",m),t+sw,.4*level)
        k+=1
    cut=int(t1*SR); g=int(.05*SR); mus[max(0,cut-g):cut]*=np.linspace(1,0,min(g,cut)); mus[cut:]=0
TC=[(48,[60,64,67,71]),(45,[57,60,64,67]),(41,[57,60,65,69]),(43,[55,59,62,67])]
def tender(t0,t1,level=1.,bar=3.4,low=False):
    k=0
    while t0+k*bar<t1-.8:
        rt,ch=TC[k%4]; a=t0+k*bar; z=min(t1,a+bar+.4); pad(rt-(12 if low else 0),a,z,.16*level); [pad(m,a,z,.055*level) for m in ch[1:3]]
        [X.add(mus,I("M",m+12),a+.1+i*bar/4.3,.24*level) for i,m in enumerate(ch) if a+.1+i*bar/4.3<t1-.6]; k+=1
def low(t0,t1,m=33,g=.3): pad(m,t0,t1,g); pad(m+7,t0+min(.6,(t1-t0)/4),t1,g*.4)
A=lambda l:Ls[l][0]; Zz=lambda l:Ls[l][1]; fs=lambda f:f/30
M=[("sneak",A(1),fs(E("4@0","card:snap"))-.35,.9),("play",A(7),Zz(8),1),("TENDER",A(9),fs(E("11@0","go:tile"))-.2,1),("sneak",A(13)-.1,A(15)-.1,.7),("sneak",A(16),fs(E("16@0","go:turkey"))-.1,.9),("sneak",fs(S("16@0.68",8)),fs(E("17@0","go:turkey")),.8),("play",A(21),A(25)-.05,1),("sneak",A(26),Zz(27),.75),("play",A(30),A(31)-.05,.9),("play",A(35),A(42)-.05,1),("bright",A(42),fs(E("43@0","card:dust")),.9),("sneak",A(44),Zz(47),.8),("play",A(49),F(50,.8)/30,1),("bright",A(53)+.9,A(55)-.05,1.1),("play",A(58),Zz(61),1),("bright",A(64),Zz(66),1),("sneak",A(67),fs(E("69@0","card:snap"))-.3,.7),("play",A(75),A(80)-.05,.95),("play",A(81),Zz(81),.9),("TENDER",A(82),Zz(84),.7),("TENDER",A(88),Zz(90),.8),("play",A(91),Zz(94),.9),("sneak",A(95),Zz(98),.9),("sneak",A(101),fs(E("102@0","card:snap"))-.1,.8),("sneak",A(104),fs(E("106@0","card:dust"))-.3,.8),("LOW",fs(S("107@0.27")),Zz(111),1),("TENDER",A(112),Zz(121),.85),("bright",A(122),Zz(126),.9),("play",A(127),A(128)-.05,.9),("play",A(133),Zz(138),1),("TENDER",A(139),Zz(143),.7),("play",A(144),Zz(145),.9),("TENDER",A(146),Zz(148),.6),("bright",A(149),Zz(152),1),("tense",A(153),fs(E("153@0.68","card:snap"))-.25,1),("LOW",fs(S("155@0",10)),fs(E("155@0.56","card:snap"))-.2,1),("tense",fs(E("158@0","card:dust"))+.8,fs(S("159@0.5",50)),1.1),("chase",A(160),A(162)-.05,1.2),("chase",F(163,.84)/30,fs(E("169@0.48","card:snap")),1.2),("bright",A(170),fs(E("172@0","card:snap"))-.05,1),("TENDER",A(173),Zz(175),1),("LOW",A(176),A(177)-.1,1.2),("LOW",A(180),F(181,.9)/30,.8),("play",A(184),Zz(187),.8),("TENDER",A(188),Zz(190),.9),("play",A(191),F(193,.35)/30,.9),("TENDER",A(194),F(200,.8)/30,1),("TENDER",A(202),Zz(208),1.1),("bright",A(209),fs(E("209@0","card:snap"))-.15,.9),("sneak",A(212),Zz(212),.8)]
for m,a,z,l in M:
    if z-a<.6: print("short music",m,round(a,1),round(z,1)); continue
    if m=="TENDER": tender(a,z,l)
    elif m=="LOW": low(a,z,33,.34*l)
    else: score(a,z,m,l)
# last button, after the last word
for i,m in enumerate([60,64,67,72]): X.add(mus,I("M",m),Zz(213)+.25+i*.11,.5)
X.add(mus,I("b",36),Zz(213)+.72,1.); X.add(mus,I("M",84),Zz(213)+.72,.4)
# ================= mix =================
rms=lambda x:np.sqrt((x[np.abs(x)>1e-4]**2).mean()); vr=rms(v[np.convolve(np.abs(v),np.ones(2400)/2400,"same")>.01]); mus*=vr*10**(-19/20)/rms(mus); fx*=.6
def room(x,d,g): q=X.bp(X.nz(d,5)*np.exp(-np.arange(int(d*SR))/SR/(d/5)),250,5000); return x+g*fftconvolve(x,q/np.sqrt((q**2).sum()))[:N]
fx=room(fx,.45,.2); v=room(v,.3,.045)
def duck(x,d):
    g=np.zeros(N)
    for a,z in Ls.values(): g[int(max(0,a-.03)*SR):int(min(z+.02,T)*SR)]=1
    k=int(.05*SR); return x*10**(-d*fftconvolve(g,np.hanning(k)/np.hanning(k).sum(),"same")/20)
fx=duck(fx,6.5); bed=duck(bed,4); mus=duck(mus,3)
# a hit keeps its weight, but the words win: effects step back further inside a line that would be covered
_sb=lambda x:X.bp(x,300,5000); _v=_sb(v*.95); _f=_sb(fx); _r=_sb(bed+mus); G=np.zeros(N)
for a,z in Ls.values():
    for w0 in np.arange(a,z,.25):
        i,j=int(w0*SR),min(N,int(min(z,w0+.25)*SR))
        if j-i<2000: continue
        pv,pf,pr=[(q[i:j]**2).mean()+1e-12 for q in(_v,_f,_r)]
        need=10*np.log10(pf/max(1e-12,pv*10**-.6-pr*.5)) if pv>1e-5 else 0   # effects at least 6 dB under the voice in every quarter second
        G[i:j]=min(14,max(0,need))
k=int(.09*SR); G=fftconvolve(G,np.hanning(k)/np.hanning(k).sum(),"same"); fx=fx*10**(-G/20)
st=lambda x,ms:(lambda y:np.stack([.75*x+.35*y,.35*x+.75*y],1))(np.concatenate([np.zeros(int(ms*SR/1000)),x[:-int(ms*SR/1000)]]))
mix=np.stack([v,v],1)*.95+st(fx,7)+st(bed,11)+st(mus,9); g=int(.25*SR); mix[-g:]*=np.linspace(1,0,g)[:,None]; sf.write("work/film/pre.wav",mix.astype(np.float32),SR,subtype="FLOAT")
def loud(p): e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",p,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr; e=e[e.rfind("Summary"):]; return float(re.search(r"I:\s+(-?[\d.]+)",e)[1]),float(re.search(r"Peak:\s+(-?[\d.]+)",e)[1])
gain=-14-loud("work/film/pre.wav")[0]
for _ in range(3):
    subprocess.run(["ffmpeg","-y","-v","error","-i","work/film/pre.wav","-af",f"volume={gain}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=disabled,aresample=48000","-ar","48000","-c:a","pcm_s16le",sys.argv[2]],check=True); L,P=loud(sys.argv[2]); gain+=-14-L
    if abs(L+14)<.15: break
print("LUFS",L,"true peak",P,"seconds",round(sf.info(sys.argv[2]).duration,2),"stops",len(SNAPS),"missing cues",miss)
sb=lambda x:X.bp(x,300,5000); vv,oo=sb(v*.95),sb(fx+bed+mus); bad=[]; al=[]
for l,(a,z) in Ls.items():
    a,z=int(a*SR),min(N,int(z*SR)); q=20*np.log10(np.sqrt((vv[a:z]**2).mean()+1e-12)/np.sqrt((oo[a:z]**2).mean()+1e-12)); al.append(q)
    if q<9: bad.append((l,round(q,1)))
print("voice over the rest: median",round(float(np.median(al)),1),"dB, lines under 9 dB:",bad)
