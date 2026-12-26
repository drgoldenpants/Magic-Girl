#!/bin/bash
# join_parts.sh <folder with the pieces of render_part.mjs> <song.wav> <out.mp4> [number of pictures, 2767 = the normal film] : joins all pieces without drawing or encoding them again; stops if a picture is missing
set -e; P=$1; at=0; END=${4:-2767}; L=$(mktemp); trap 'rm -f "$L"' EXIT
for f in $(ls "$P"/*.mkv | sort); do b=$(basename "$f" .mkv); a=$((10#${b%%_*})); n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$f" | tr -d ,)
 [ $a = $at ] || { echo "gap: expected picture $at, found $a ($b)"; exit 1; }; echo "$b $n"; at=$((a+n)); echo "file '$(realpath "$f")'" >> "$L"; done
[ $at = $END ] || { echo "ends at $at, not at $END"; exit 1; }
ffmpeg -v error -y -f concat -safe 0 -i "$L" -i "$2" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "$3"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of csv=p=0 "$3"
