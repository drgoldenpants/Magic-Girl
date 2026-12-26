#!/bin/bash
# build_dress.sh [step ...] : everything of the dress from scratch. Without a step: all of them, in this order
#   solver   garment.c -> garment.wasm (needs clang with the wasm32 target)
#   mesh     cut of the dress, coarse and fine mesh (parts_dress.py)                 about 5 min
#   motion   camera and pose of every shot (motion.cjs; needs the built page)        about 5 min
#   drape    dress in the plain riding pose, straps and belt, body with its shadows  about 3 min
#   sim      cloth, hair and bow of every shot (simshots.mjs), PROCS=2 at a time     about 25 min on the coarse mesh
#   pack     compact copy for the page (assets/), full copy for the film (film_data/)
# env: MESH=coarse (default: 8500 points, the page refines them) or fine (33700 points, about four times as long), SHOTS="A B .." only these shots, RCACHE work folder, PY python with Blender and scipy, RUN prefix for heavy commands (a queue), PROCS
set -e; set -o pipefail; H=$(cd "$(dirname "$0")" && pwd); R=$H/../..; export RCACHE=${RCACHE:-$R/../cache}; PY=${PY:-python3}; RUN=${RUN:-}; PROCS=${PROCS:-2}; export MESH=${MESH:-coarse}; mkdir -p "$RCACHE"
range(){ case $1 in A) echo 0-101;; B) echo 102-207;; C) echo 208-408;; D) echo 409-508;; D2) echo 509-783;; F) echo 784-1078;; G) echo 1079-1370;; H) echo 2000-2207;; I) echo 2208-2406;; J) echo 2407-2512;; K) echo 2513-2820;; L) echo 2821-3070;; M) echo 3071-3226;; N) echo 3227-3372;; *) echo "unknown shot $1" >&2; exit 1;; esac; }
SHOTS=${SHOTS:-A B C D D2 F G H I J K L M N}; STEPS=${*:-solver mesh motion drape sim pack}
for s in $STEPS; do t0=$(date +%s); case $s in
 solver) (cd $H && clang --target=wasm32 -O3 -msimd128 -mbulk-memory -ffast-math -nostdlib -fvisibility=hidden -Wl,--no-entry -Wl,--export-dynamic -o garment.wasm garment.c);;
 mesh) $RUN $PY $H/parts_dress.py | grep "^dress\|fine mesh\|neckline";;
 motion) node $R/tools/build.mjs | tail -1; for q in $SHOTS; do $RUN node $H/motion.cjs $RCACHE/motion_$q.json $(range $q); done;;
 drape) $RUN node $H/dressup.mjs - $RCACHE/w7.f32 40; $RUN $PY $H/parts_gear.py | tail -1; $RUN $PY $H/assemble.py | tail -1;;
 sim) one(){ $RUN node $H/simshots.mjs $1 > $RCACHE/sim_$1.log 2>&1 && tail -1 $RCACHE/sim_$1.log || { echo "shot $1 FAILED"; tail -5 $RCACHE/sim_$1.log; return 1; }; }; export -f one; export H RUN RCACHE MESH
  $RUN node $H/dressup.mjs settle   # the dressed girl is kept in the cache; made once before the shots start side by side
  S=" $SHOTS "; [[ $S == *' D '* ]] && S=${S/ D2 / }   # D and D2 follow each other without a cut: one run writes both
  echo $S | tr ' ' '\n' | xargs -P $PROCS -I{} bash -c 'one {}';;
 pack) $RUN $PY $H/compress.py | grep "error\|rider_\|dress"; $RUN node $H/film_data.mjs; node $R/tools/build.mjs | tail -1;;
 *) echo "unknown step $s"; exit 1;; esac; echo "== $s $(( $(date +%s)-t0 )) s"; done
