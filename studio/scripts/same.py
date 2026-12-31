# python scripts/same.py <dirA> <dirB>   determinism: the same frame rendered in another run must match
import sys,os,numpy as np
from PIL import Image
a,b=sys.argv[1:]; w=[]
for f in sorted(os.listdir(b)): x,y=(np.asarray(Image.open(f"{d}/{f}").convert("RGB")).astype(int) for d in (a,b)); e=np.abs(x-y); w.append((int(e.max()),round(float(e.mean()),5),f))
print("PASS" if max(q[0] for q in w)==0 else "DIFF",f"determinism: {len(w)} frames, worst pixel difference {max(w)}, identical {sum(q[0]==0 for q in w)}")
