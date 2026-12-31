# python scripts/compare.py out.jpg ours1 ref1 [ours2 ref2]   private side-by-side for the look test
import sys
from PIL import Image, ImageDraw, ImageFont
a=sys.argv[2:]; W,H=1280,720; n=len(a)//2; S=Image.new("RGB",(W*2+30,(H+50)*n),"white"); d=ImageDraw.Draw(S); F=ImageFont.truetype("arialbd.ttf",30)
for i in range(n):
    for j in (0,1):
        S.paste(Image.open(a[i*2+j]).convert("RGB").resize((W,H),Image.LANCZOS),(j*(W+30),i*(H+50)+46)); d.text((j*(W+30)+10,i*(H+50)+7),("OURS","REFERENCE (private)")[j],fill="black",font=F)
S.save(sys.argv[1],quality=92)
