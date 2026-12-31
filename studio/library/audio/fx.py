# Synthesised cartoon sound library (numpy/scipy). Every function returns mono float at 48 kHz. No samples used.
import numpy as np
from scipy import signal
SR=48000; TAU=2*np.pi
def t_(d): return np.arange(int(d*SR))/SR
def R(s): return np.random.default_rng(s)
def nz(d,s): return R(s).standard_normal(int(d*SR))
def bp(x,a,b,o=2): return signal.sosfilt(signal.butter(o,[a,min(b,SR*.45)],"bandpass",fs=SR,output="sos"),x)
def lp(x,f,o=2): return signal.sosfilt(signal.butter(o,f,"lowpass",fs=SR,output="sos"),x)
def hp(x,f,o=2): return signal.sosfilt(signal.butter(o,f,"highpass",fs=SR,output="sos"),x)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-np.maximum(t-a,0)/d)
def norm(x,p=1.): return x*(p/max(1e-9,np.abs(x).max()))
def fade(x,a=.004,b=.02):
    x=x.copy(); n,m=int(a*SR),int(b*SR); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); return x
def add(out,x,at,g=1.):
    i=int(at*SR); j=max(0,-i); i=max(0,i); n=min(len(out)-i,len(x)-j)
    if n>0: out[i:i+n]+=x[j:j+n]*g
    return out
def sweep(f): return np.sin(TAU*np.cumsum(f)/SR)
def pop(k=1.):  # signature growth pop: a cork-like "bloop"; k < 1 = bigger body, lower pitch
    t=t_(.24); f=k*(300+620*np.minimum(t/.045,1)**1.6); x=sweep(f)*env(len(t),.002,.038)+.35*sweep(2*f)*env(len(t),.002,.018)
    c=bp(nz(.24,3),1500*k,6000*k)*env(len(t),.0005,.004)*1.4; b=np.sin(TAU*np.cumsum(k*(170-60*np.minimum(t/.1,1)))/SR)*env(len(t),.002,.05)*.6
    s=sweep(k*(900+500*t/.24))*env(len(t),.05,.05)*.12; return fade(norm(x+c+b+s))
def whoosh(d=.35,lo=300,hi=2600,s=1):
    n=int(d*SR); x=nz(d,s); t=np.arange(n)/n; e=np.sin(np.pi*t**.8)**2; out=np.zeros(n)
    for i in range(6): fc=lo+(hi-lo)*(i/5); w=np.exp(-((t-(.2+.5*i/5))/.2)**2); out+=bp(x,fc*.7,fc*1.4)*w
    return norm(out*e)
def cloth(s=1,d=.2): n=int(d*SR); return norm(bp(nz(d,s),700,5200)*env(n,.03,.05)*(1+.6*np.sin(TAU*31*np.arange(n)/SR)))
def paper(s=1,d=.32):
    n=int(d*SR); x=np.zeros(n); r=R(s)
    for _ in range(38): i=int(r.uniform(0,.75)*n); m=int(r.uniform(.002,.011)*SR); m=min(m,n-i); x[i:i+m]+=r.standard_normal(m)*r.uniform(.2,1)*np.hanning(m)
    return norm(hp(x,1500))
def step(s=1,big=1.): n=int(.13*SR); t=np.arange(n)/SR; return norm(np.sin(TAU*np.cumsum(95/big+60*np.exp(-t/.012))/SR)*env(n,.001,.026)+.45*bp(nz(.13,s),900,3800)*env(n,.001,.014))
def paw(s=1): n=int(.05*SR); return norm(bp(nz(.05,s),1800,6500)*env(n,.0008,.006))
def modal(fs,ds,gs,d,s=0,click=.2): t=t_(d); x=sum(g*np.sin(TAU*f*t+i)*np.exp(-t/q) for i,(f,q,g) in enumerate(zip(fs,ds,gs))); return fade(norm(x+click*hp(nz(d,s+9),3000)*np.exp(-t/.003)),.0008)
def clink(s=1,p=1.): r=R(s); f=np.array([2650,4180,5900,7600])*p*r.uniform(.96,1.05); return modal(f,[.09,.06,.04,.02],[1,.6,.35,.2],.3,s)
def clang(): return modal([212,398,655,980,1420,2150],[.35,.3,.22,.16,.1,.06],[1,.85,.8,.5,.4,.3],.8,3,.5)
def rattle(d=.7,s=4):
    out=np.zeros(int((d+.1)*SR)); T=0;g=1
    while T<d: add(out,modal([330,720,1330,2400],[.03,.025,.02,.01],[1,.7,.5,.3],.09,s),T,g); T+=.047+.02*(1-g); g*=.8
    return norm(out)
def ballb(): t=t_(.22); return norm(np.sin(TAU*np.cumsum(120+70*np.exp(-t/.02))/SR)*env(len(t),.001,.045)+.3*np.sin(TAU*840*t)*env(len(t),.001,.02)+.3*bp(nz(.22,6),600,2400)*env(len(t),.001,.008))
def squeak(s=1): t=t_(.12); f=1900+500*np.sin(t*70+s); return norm((sweep(f)+.4*sweep(2.02*f))*env(len(t),.01,.03))
def plop(k=1.): t=t_(.26); return norm(sweep(k*(260+700*(t/.26)**2))*env(len(t),.004,.06)+.3*bp(nz(.26,8),700,3000)*env(len(t),.002,.02))
def bubbles(d,s=5):
    out=np.zeros(int(d*SR)); r=R(s)
    for _ in range(int(d*11)): add(out,plop(r.uniform(1.1,2.3)),r.uniform(0,d-.1),r.uniform(.08,.35))
    return out
def shimmer(d=.8):
    out=np.zeros(int(d*SR)); [add(out,modal([f,f*2.01],[.22,.1],[1,.3],.5,i,.05),i*.06,.5+.06*i) for i,f in enumerate([2093,2637,3136,3951,4186,5274])]; return norm(fade(out,.01,.15))
def tick(k=0): return modal([1750 if k%2 else 2150,3900,6100],[.012,.008,.004],[1,.6,.3],.06,k,.5)
def creak(d=.45,s=2,f0=190):
    n=int(d*SR); t=np.arange(n)/SR; r=R(s); f=f0*(1+.35*np.sin(np.pi*t/d))*(1+.03*np.cumsum(r.standard_normal(n))/np.sqrt(n)*3); ph=np.cumsum(f)/SR; imp=(np.diff(np.floor(ph),prepend=0)>0)*r.uniform(.4,1,n); return norm(sum(bp(imp,c*.9,c*1.12) for c in (620,1150,2100))*np.sin(np.pi*t/d)**.7)
def chirp(s=1):
    out=np.zeros(int(.5*SR)); r=R(s); f0=r.uniform(3000,4300)
    for i in range(r.integers(2,5)): t=t_(.055); add(out,sweep(f0*(1+.22*np.sin(np.pi*t/.055*r.uniform(.8,1.6))))*np.hanning(len(t)),i*.085,r.uniform(.6,1))
    return norm(out)
def coo(): t=t_(.5); f=430+55*np.sin(TAU*2*t)+14*np.sin(TAU*26*t); return norm(sweep(f)*np.sin(np.pi*t/.5)**.8*(.7+.3*np.sin(TAU*26*t)))
def flap(n=6,s=3):
    out=np.zeros(int((n*.075+.15)*SR)); [add(out,bp(nz(.08,s+i),350,2200)*np.hanning(int(.08*SR)),i*.075,1-.09*i) for i in range(n)]; return norm(out)
def yip(): t=t_(.13); f=620+420*np.sin(np.pi*t/.13); x=sweep(f)+.6*sweep(2*f)+.35*sweep(3*f)+.25*bp(nz(.13,2),900,4000); return norm(bp(x,500,3600)*np.sin(np.pi*t/.13)**.6)
def gulp(): t=t_(.2); return norm(sweep(260-140*(t/.2)+90*np.sin(TAU*9*t))*np.sin(np.pi*t/.2)**1.5+.15*bp(nz(.2,3),300,1500)*np.sin(np.pi*t/.2))
def rise(d=.5): t=t_(d); return norm(sweep(420+520*(t/d)**1.4+7*np.sin(TAU*6*t))*np.sin(np.pi*t/d)**.6)
def thunk(): return modal([128,243,410,890],[.09,.06,.04,.02],[1,.7,.5,.3],.35,2,.5)
def buzz(d): t=t_(d); return norm(np.sin(TAU*100*t)+.5*np.sin(TAU*200*t)+.3*bp(nz(d,2),2500,6000))
def tile(s): r=R(s); f=r.uniform(700,1500); return modal([f,f*1.83,f*2.9,f*4.2],[.05,.035,.02,.01],[1,.7,.5,.3],.18,s,.8)
def crash():
    n=int(1.5*SR); out=np.zeros(n); t=np.arange(n)/SR; r=R(77)
    out+=1.25*np.sin(TAU*np.cumsum(46+70*np.exp(-t/.05))/SR)*np.exp(-t/.17); out+=.95*norm(bp(nz(1.5,1),160,1700))*np.exp(-t/.09); out+=.5*norm(hp(nz(1.5,2),2200))*np.exp(-t/.045)
    for i in range(10): add(out,modal([r.uniform(180,420),r.uniform(500,900),r.uniform(1100,2300)],[.035,.025,.012],[1,.8,.6],.14,i,1.2),r.uniform(0,.13),r.uniform(.3,.7))
    for i in range(46): T=.05+r.exponential(.3); add(out,tile(i),T,.42*np.exp(-T/.5)*r.uniform(.4,1))
    out+=.16*norm(lp(nz(1.5,9),900))*np.minimum(t/.1,1)*np.exp(-t/.45); return fade(np.tanh(1.1*norm(out,1.5)),.0005,.25)
def tone(d,kind,s=1):  # quiet beds: room, class, gym, town
    x=lp(nz(d,s),{"room":420,"class":600,"gym":520,"town":700}[kind],1)*.5+bp(nz(d,s+1),200,900,1)*.2; t=np.arange(len(x))/SR; x*=1+.25*np.sin(TAU*.31*t+s)
    if kind=="class":
        r=R(s)
        for v in range(5): e=np.clip(np.interp(t,np.arange(0,d+.2,.13),r.uniform(-.7,1,len(np.arange(0,d+.2,.13)))),0,1); x+=.28*bp(nz(d,s+20+v),300+90*v,900+160*v)*e
    return x/np.sqrt((x**2).mean())*.1
def pluck(f,d=.34,bright=.5): t=t_(d); return fade(sum(np.sin(TAU*f*k*(1+.0004*k*k)*t)*np.exp(-t*(7+4.2*k))/k**(1.6-bright*.6) for k in range(1,9))*np.minimum(t/.002,1)+.05*bp(nz(d,int(f)),900,3500)*np.exp(-t/.006))
def marimba(f,d=.5): t=t_(d); return fade((np.sin(TAU*f*t)*np.exp(-t/.16)+.32*np.sin(TAU*3.93*f*t)*np.exp(-t/.035)+.1*np.sin(TAU*9.2*f*t)*np.exp(-t/.012))*np.minimum(t/.002,1))
def bass(f,d=.38): t=t_(d); return fade((np.sin(TAU*f*t)+.35*np.sin(TAU*2*f*t)+.12*np.sin(TAU*3*f*t))*np.exp(-t/.17)*np.minimum(t/.004,1))
