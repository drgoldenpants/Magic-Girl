#!/bin/bash
# join_first.sh <pieces of the first film> <pieces of its joins, letter Q> <song.wav> <out.mp4> : the first film with the shots of one place joined, order clouds, coast, meadows, race, train, forest, evening sea; at the end she flies on into the light.
# Whole pieces are taken over without encoding them again; only A and K lose pictures at the front (30 and 6) and N its held ones at the end; these three are encoded once more, with the settings of render_part.mjs so that all fit together.
set -e; P=$1; Q=$2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; L=$T/list; at=0
num(){ ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$1" | tr -d ,; }
add(){ local n=$(num "$1"); [ "$n" = "$2" ] || { echo "$(basename $1) has $n pictures, not $2"; exit 1; }; echo "file '$(realpath "$1")'" >> $L; echo "$at $(basename $1) $n"; at=$((at+n)); }
cut(){ ffmpeg -v error -y -i "$1" -vf "select='between(n,$2,$4)',setpts=N/30/TB" -r 30 -c:v libx264 -preset medium -crf 18 -x264-params open-gop=0:keyint=90 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv "$3"; }
q(){ local f=$Q/$(printf %05d $1)_Q.mkv; add $f $2; }
cut $P/00000_A.mkv 30 $T/A.mkv 101 & cut $P/01884_K.mkv 6 $T/K.mkv 199 & cut $P/02598_N.mkv 0 $T/N.mkv 145 & wait
add $P/01079_G.mkv 292; q 0 30; add $T/A.mkv 72; q 30 75; add $T/N.mkv 146; q 105 60; add $P/01371_H.mkv 208
add $P/00102_B.mkv 106; q 165 100; add $P/00409_D.mkv 94; add $P/00503_D.mkv 94; add $P/00597_D.mkv 93; add $P/00690_D.mkv 94
add $P/00208_C.mkv 201; q 265 90; add $T/K.mkv 194; add $P/02084_K.mkv 108
add $P/00784_F.mkv 98; add $P/00882_F.mkv 99; add $P/00981_F.mkv 98; add $P/01579_I.mkv 199; add $P/02192_L.mkv 250; add $P/01778_J.mkv 106; q 355 90; add $P/02442_M.mkv 156; q 445 60
echo "$at pictures"; [ -n "$COUNT" ] && exit 0
ffmpeg -v error -y -f concat -safe 0 -i $L -i "$3" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "$4"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,nb_read_packets,duration -of csv=p=0 "$4"
