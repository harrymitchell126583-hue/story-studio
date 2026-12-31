# python scripts/ends.py <framedir> <out> <shot> <shot>...  first, middle, last frame of each shot, large
import sys,json,os
from PIL import Image,ImageDraw
d,o,*ids=sys.argv[1:]; S={s["id"]:s for s in json.load(open("work/shots.json"))["shots"]}; F=[f for i in ids for f in (S[i]["a"],(S[i]["a"]+S[i]["b"])//2,S[i]["b"]-1)]; I=Image.new("RGB",(2000,563*((len(F)+1)//2)))
for k,f in enumerate(F): m=Image.open(f"{d}/f{f:04d}.png").convert("RGB").resize((998,561),Image.LANCZOS); ImageDraw.Draw(m).text((8,8),str(f),fill="red"); I.paste(m,(k%2*1000,k//2*563))
I.save(o,quality=90)
