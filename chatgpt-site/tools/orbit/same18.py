# same18.py <folder a> <folder b>: how far apart are the stills of the same name? (0..255)
import sys,os,subprocess
a,b=sys.argv[1:3]
for f in sorted(os.listdir(a)):
    if not os.path.exists(b+'/'+f):continue
    d=subprocess.check_output(['ffmpeg','-v','error','-i',a+'/'+f,'-i',b+'/'+f,'-filter_complex','[0]format=gbrp[x];[1]format=gbrp[y];[x][y]blend=all_mode=difference,format=gbrp','-f','rawvideo','-pix_fmt','gray','-'])
    n=len(d);c=[0]*256
    for v in range(256):c[v]=d.count(v)
    print(f'{f:22} mean {sum(v*k for v,k in enumerate(c))/n:.3f}  largest {max(v for v in range(256) if c[v]):3}  points over 8: {sum(c[9:])/n*100:.2f} %')
