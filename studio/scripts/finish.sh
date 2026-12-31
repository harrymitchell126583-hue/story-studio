#!/bin/sh
# encode, storyboard, then QA of the delivered file itself
set -e
[ "$(ls work/final/f*.png | wc -l)" = 928 ] || { echo "frames missing"; exit 1; }
ffmpeg -y -v error -framerate 30 -i work/final/f%04d.png -i public/audio/trailer.wav -map 0:v:0 -map 1:a:0 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset slow -crf 15 -profile:v high -c:a aac -b:a 320k -movflags +faststart ../out/trailer/trailer.mp4
python scripts/qa.py ../out/trailer/trailer.mp4
