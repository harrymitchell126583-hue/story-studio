# python scripts/sheet.py <dir> <out.jpg> [cols] [cellw] [story]   contact sheet of fNNNN.jpg, labelled with shot and frame
import sys, os, json, re
from PIL import Image, ImageDraw, ImageFont
d,out=sys.argv[1:3]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 5; w=int(sys.argv[4]) if len(sys.argv)>4 else 480; story=len(sys.argv)>5
S=json.load(open("work/shots.json"))["shots"]; F=sorted(f for f in os.listdir(d) if re.match(r"f\d+\.jpg",f)); h=w*9//16; lab=22+(30 if story else 0); T=ImageFont.truetype("arialbd.ttf",15)
V={l["id"]:" ".join(p[0] for p in l["parts"]) for l in json.load(open("src/trailer/voice.json"))["lines"]}
rows=(len(F)+cols-1)//cols; I=Image.new("RGB",(cols*w,rows*(h+lab)),"white"); D=ImageDraw.Draw(I)
for i,f in enumerate(F):
    n=int(f[1:5]); s=next(q for q in S if q["a"]<=n<q["b"]); x,y=i%cols*w,i//cols*(h+lab); I.paste(Image.open(os.path.join(d,f)).resize((w,h),Image.LANCZOS),(x,y+lab)); D.text((x+5,y+3),f'{s["id"]}  f{n} (+{n-s["a"]})',fill="black",font=T)
    if story: k=s["id"][1:]; k={"10a":"10","10b":"10"}.get(k,k); D.text((x+5,y+25),(V.get(k) or "(crash)")[:62],fill="#5a2fb0",font=T)
I.save(out,quality=88)
