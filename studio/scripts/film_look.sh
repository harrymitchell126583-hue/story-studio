#!/bin/bash
# bash scripts/film_look.sh <first line> <last line> <tag> [points in a shot, default 0.25,0.8]   small stills of every shot, two browsers at once
set -e; rm -rf work/film/$3; mkdir -p work/film/$3
python - "$1" "$2" "${4:-0.25,0.8}" > work/film/$3/list.txt <<'P'
import json,sys
a,b=float(sys.argv[1]),float(sys.argv[2]); U=[float(x) for x in sys.argv[3].split(',')]; F=[]
for s in json.load(open('work/film/plan.json')):
    if a<=s['l']<=b: F+=[min(s['b']-1,round(s['a']+u*(s['b']-s['a']))) for u in U]
print(','.join(map(str,F)))
P
JOBS=3 node scripts/stills.mjs Film work/film/$3/s_ "$(cat work/film/$3/list.txt)" 0.3333 2>&1 | grep -v "^still" | head -20; ls work/film/$3/*.png | wc -l
