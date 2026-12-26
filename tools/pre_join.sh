#!/bin/bash
# pre_join.sh <picture folder of letter Y> <first film.mp4> <sound of tools/pre_song.py> <out.mp4> [pictures, 514]: the first film with the take-off in front.
# The new pictures take the place of its first shot (102 pictures); everything after the first cut is taken over without encoding it again.
set -e; Y=$1; FILM=$2; SND=$3; OUT=$4; N=${5:-514}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
num(){ ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$1" | tr -d ,; }
even="setts=pts=round(PTS*TB*30)/30/TB:dts=round(DTS*TB*30)/30/TB:duration=1/30/TB"
for ((i=0;i<N;i++)); do f=$(printf %05d $i).png; [ -s "$Y/$f" ] || { echo "picture $f is missing"; exit 1; }; done
ffmpeg -v error -y -framerate 30 -i "$Y/%05d.png" -frames:v $N -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf 18 -x264-params open-gop=0:keyint=90 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -video_track_timescale 30000 "$T/a.mp4"
ffmpeg -v error -y -ss 3.42 -i "$FILM" -map 0:v -c copy -bsf:v "$even" -video_track_timescale 30000 "$T/b0.mp4"
ffmpeg -v error -y -i "$T/b0.mp4" -map 0:v -c copy -bsf:v "setts=pts=PTS-STARTPTS+2/30/TB:dts=DTS-STARTDTS:duration=1/30/TB" -video_track_timescale 30000 "$T/b.mp4"
echo "file '$T/a.mp4'" > $T/l; echo "file '$T/b.mp4'" >> $T/l; echo "new $(num $T/a.mp4), taken over $(num $T/b.mp4)"
ffmpeg -v error -y -f concat -safe 0 -i $T/l -i "$SND" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -video_track_timescale 30000 -movflags +faststart "$OUT"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,nb_read_packets,duration -of csv=p=0 "$OUT"
ffprobe -v error -select_streams v -show_entries packet=pts_time -of csv=p=0 "$OUT" | tr -d , | sort -n | awk 'NR>1{d=$1-p;if(d<.030||d>.0368){print "uneven clock at picture",NR-1,p,d;e=1}}{p=$1}END{print "clock "(e?"uneven":"even")", last picture at",p}'
