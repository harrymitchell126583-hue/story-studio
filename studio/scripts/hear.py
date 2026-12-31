# python scripts/hear.py a.wav b.wav ...   what speech recognition hears, against the script
import sys, json, re, difflib
from faster_whisper import WhisperModel
m=WhisperModel("small.en",compute_type="int8"); n=lambda s:re.sub(r"[^a-z' ]","",s.lower()).split(); S=n(" ".join(w["w"] for w in json.load(open("src/trailer/voice.json"))["words"]))
for f in sys.argv[1:]:
    s,_=m.transcribe(f,condition_on_previous_text=False,beam_size=5); H=n(" ".join(x.text for x in s))
    print(f,[(" ".join(S[a:b]),"->"," ".join(H[c:d])) for t,a,b,c,d in difflib.SequenceMatcher(None,S,H,False).get_opcodes() if t!="equal"])
