#!/bin/bash
# Renders on GitHub, not on this PC. Run from studio/:  bash scripts/cloud.sh <Composition> <audio in public/> <name> [full|draft] [outDir]
set -e
C=${1:-Trailer}; A=${2:-audio/trailer.wav}; N=${3:-trailer}; Q=${4:-full}; O=${5:-../out/cloud}
cd "$(git rev-parse --show-toplevel)"
git add -A
# safety net: private material must never be uploaded
if git ls-files | grep -iE '(^|/)(reference|study|out|work)/|PROMPT|\.env|look_comparison|EMOTION_MAP|STYLE_BIBLE'; then echo "STOP: private files listed above"; git reset -q; exit 1; fi
git diff --cached --quiet || git commit -qm "Update studio"
git push -q
SHA=$(git rev-parse HEAD); BEFORE=$(gh run list -w render.yml -L 1 --json databaseId -q '.[0].databaseId // 0')
gh workflow run render.yml -f composition="$C" -f audio="$A" -f name="$N" -f quality="$Q"
for i in $(seq 30); do ID=$(gh run list -w render.yml -L 1 --json databaseId -q '.[0].databaseId // 0'); [ "$ID" != "$BEFORE" ] && break; sleep 2; done
[ "$ID" != "$BEFORE" ] || { echo "the run did not start"; exit 1; }
echo "run $ID  commit $SHA"; gh run view "$ID" --json url -q .url
gh run watch "$ID" --exit-status --interval 20 > /dev/null || { gh run view "$ID" --log-failed | tail -40; exit 1; }
cd studio; mkdir -p "$O"; rm -f "$O/$N.mp4"; gh run download "$ID" -n video -D "$O"; ls -la "$O/$N.mp4"
