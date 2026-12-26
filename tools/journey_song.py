#!/usr/bin/env python3
"""journey_song.py <song.mp3> <pictures> <out.wav> - soundtrack of the journey, the film without a cut: one single stretch of the original song, not edited.

It starts on the bar line that lets the last chord end with the last picture (30 pictures a second), nothing is cut, stretched or mixed; only the first 30 ms and the last second are faded.
Needs numpy, scipy (song.py) and ffmpeg."""
import subprocess,sys
from song import GRID,at,beat_of
song,n,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]; L=n/30; END=247.5
b=float(beat_of(END-L)); a=min((at(4*k) for k in range(-74,1)),key=lambda t:abs(t-(END-L))); a=max(0.,a-.012)          # 12 ms before the attack
subprocess.run(['ffmpeg','-v','error','-y','-ss','%.4f'%a,'-t','%.4f'%L,'-i',song,'-map','0:a:0','-af','afade=t=in:d=.03,apad=whole_dur=%.4f,afade=t=out:st=%.3f:d=1'%(L,L-1),'-ar','48000','-ac','2',out],check=True)
print('song %.2f to %.2f s, film %.2f s'%(a,a+L,L))
