#!/bin/bash
# FIG=<work folder> PY=<python with numpy, scipy, cv2> run.sh : the figure -> ../hair_locks.json. Then run parts_hair.py, hairsim.mjs head <shots>, pack_head.py
# Needs in FIG: stl_out/welded.npz, stl_out/head.npz (figure and its head axes), stlface/map.npz (head unrolled), stl_kit/lib (embreex). Work files: FIG/hair/figout
# cut: head in our units; curve: curvature; trace: tips, middle line, width, thickness of every claw and the smooth surface; extra: three claws that lie on the skin; build: on to the band, fill layers
set -e; D=$(cd "$(dirname "$0")" && pwd); export FIG; mkdir -p "$FIG/hair/figout"
for s in cut curve trace extra; do "$PY" -P "$D/$s.py" > /dev/null; done
"$PY" -P "$D/build.py" "$D/nape.json"; cp "$FIG/hair/figout/hair_locks.json" "$D/../hair_locks.json"
