# Records every line (Kokoro, local), tightens pauses, lays the lines on the timeline and extracts word timings.
import os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly
SR=24000; c=os.path.expanduser("~/.cache/kokoro/"); K=Kokoro(c+"kokoro-v1.0.onnx",c+"voices-v1.0.bin")
# who: voice, speed, pitch ratio (made by resampling a slower/faster take, so no artefacts), gain
W={"N":("am_puck",1.09,1.0,"en-us"),"H":("am_liam",1.06,1.2,"en-us"),"G":("bf_emma",1.0,0.94,"en-gb")}
# id, who, parts (joined with .gap), gap after the line in seconds
L=[("1","N",["What if you grew every time you told a lie?"],0,0.12),("2","N",["Monday.","Your teacher wants your homework."],.12,0.12),("3","H",["My dog ate it."],0,0.15),
("4","N",["Pop.","One centimeter."],.18,0.15),("5","N",["You don't even have a dog."],0,0.16),("6","N",["By Wednesday, your jeans are shorts."],0,0.14),("7","N",["By Friday, the coach asks if you play basketball."],0,0.1),
("8","H",["Professionally."],0,0.14),("9","N",["Pop."],0,0.25),("10","N",["Sunday, Grandma serves her fish soup."],0,0.14),("11","G",["So?","Do you like it?"],.13,0.2),
("12","N",["The whole table stops chewing."],0,0.15),("13a","N",["You look at Grandma."],0,0.12),("13b","N",["You look at the ceiling."],0,0.18),("14","H",["It's delicious."],0,0.5),
("15",None,[],0,1.25),("16","N",["Across town, another head is poking through a roof."],0,0.14),("17","N",["It's Dad."],0,0.2),("18","N",["He said he was at the gym."],0,0.22),("19","N",["That's the pizzeria."],0,0.5)]
def env(x,n=240): return np.sqrt(np.convolve(x**2,np.ones(n)/n,"same"))
def trim(x):
    n=np.where(env(x)>.006)[0]; a,b=max(0,n[0]-240),min(len(x),n[-1]+700); y=x[a:b].copy(); f=120; y[:f]*=np.linspace(0,1,f); y[-480:]*=np.linspace(1,0,480); return y
def tight(x,mx=.09):  # caps silences inside a take
    e=env(x)>.007; out=[];i=0
    while i<len(x):
        j=i
        while j<len(x) and e[j]==e[i]: j+=1
        s=x[i:j]
        if not e[i] and len(s)>mx*SR: h=int(mx*SR/2); s=np.concatenate([s[:h],s[-h:]])
        out.append(s); i=j
    return np.concatenate(out)
def take(who,t):
    if t=="Pop.": x,_=sf.read("library/audio/pop_word.wav"); return np.concatenate([x,np.zeros(int(.438*SR)-len(x))])  # chosen take: scripts/pop_test.py
    v,sp,pr,lang=W[who]; x,_=K.create(t,voice=v,speed=sp/pr,lang=lang)
    if pr!=1: x=resample_poly(x,100,round(100*pr))
    x=tight(trim(x)); a=env(x); return x*(.11/np.sqrt((x[a>.02]**2).mean()))
buf=[np.zeros(int(.04*SR))]; t=.04; lines=[]
for id,who,parts,gap,after in L:
    st=t; pt=[]
    for i,p in enumerate(parts):
        if i: buf.append(np.zeros(int(gap*SR))); t+=int(gap*SR)/SR
        x=take(who,p); pt.append([p,round(t,3),round(t+len(x)/SR,3)]); buf.append(x); t+=len(x)/SR
    lines.append({"id":id,"who":who,"parts":pt,"a":round(st,3),"b":round(t,3)}); buf.append(np.zeros(int(after*SR))); t+=int(after*SR)/SR
y=np.concatenate(buf); sf.write("work/voice.wav",y,SR)
from faster_whisper import WhisperModel
m=WhisperModel("small.en",compute_type="int8"); words=[]; heard=[]
for l in lines:
    for p,a,b in l["parts"]:
        s=y[max(0,int((a-.05)*SR)):int((b+.12)*SR)]; s=resample_poly(np.concatenate([np.zeros(6000),s,np.zeros(9000)]),2,3).astype("float32")
        ws=[w for g in m.transcribe(s,word_timestamps=True,initial_prompt=p)[0] for w in g.words]
        heard.append((p,"".join(w.word for w in ws).strip())); off=max(0,a-.05)-.25
        words+=[{"id":l["id"],"w":w.word.strip(),"a":round(max(a,w.start+off),3),"b":round(min(b,w.end+off),3)} for w in ws]
json.dump({"total":round(t,3),"lines":lines,"words":words},open("src/trailer/voice.json","w"),indent=1)
tl=sum(b-a for l in lines for _,a,b in l["parts"]); nw=sum(len(p[0].split()) for l in lines for p in l["parts"])
for l in lines: print(l["id"],l["who"],l["a"],l["b"],"frames",round(l["a"]*30),round(l["b"]*30))
print("total",round(t,2),"talking",round(tl,2),"wpm",round(nw/tl*60)); [print("MISHEARD",a,"->",b) for a,b in heard if a.lower().strip(".?")!=b.lower().strip(".?")]
