# finds a reading of "Pop." that cannot be misheard (speech recognition without any hint)
import sys; sys.stdout.reconfigure(encoding="utf8",line_buffering=True)
src=open("scripts/voice.py",encoding="utf8").read().split("buf=[")[0]; exec(src)
from faster_whisper import WhisperModel
m=WhisperModel("small.en",compute_type="int8",cpu_threads=6); os.makedirs("work/pop",exist_ok=True); one=sf.read("work/voice.wav")[0]; tail=one[int(6.12*SR):int(7.05*SR)]
def hear(x): return " ".join(g.text.strip() for g in m.transcribe(resample_poly(np.concatenate([np.zeros(8000),x,np.zeros(9000)]),2,3).astype("float32"),condition_on_previous_text=False,temperature=0.0,beam_size=1)[0])
k=0
for sp in (.9,1.05):
    for t,ph,cut in (("pˈɑːp.",1,0),("pʰˈɑːpʰ.",1,0),("pˈɔp!",1,0),("Pop goes the hoodie.",0,1),("Pop! One centimeter.",0,1),("Then, pop!",0,2),("It goes pop.",0,2)):
        x,_=K.create(t,voice="am_puck",speed=sp,lang="en-us",is_phonemes=bool(ph)); e=env(x)
        if cut:
            ws=[w for g in m.transcribe(resample_poly(np.concatenate([np.zeros(6000),x,np.zeros(6000)]),2,3).astype("float32"),word_timestamps=True,temperature=0.0)[0] for w in g.words]; p=[w for w in ws if "pop" in w.word.lower()]
            if not p: print(k,ascii(t),"no pop heard:",[w.word for w in ws]); k+=1; continue
            a=int((p[0].start-.25-.03)*SR); b=int((p[0].end-.25+.05)*SR) if cut==1 else len(x); x=x[max(0,a):b]
        if np.abs(x).max()<.05: print(k,"empty"); k+=1; continue
        x=trim(x); a=env(x); x=x*(.11/np.sqrt((x[a>.02]**2).mean())); sf.write(f"work/pop/n{k}.wav",x,SR); print(k,ascii(t),sp,f"{len(x)/SR:.2f}s","| alone:",hear(x),"| in line:",hear(np.concatenate([x,np.zeros(int(.12*SR)),tail]))); k+=1
