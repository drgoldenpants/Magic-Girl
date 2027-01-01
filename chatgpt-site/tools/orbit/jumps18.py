# sudden changes in pieces of film: python3 jumps18.py <folder pieces>
import subprocess,sys,glob,os
W,H=96,54
def one(f):
    a=int(os.path.basename(f)[:5]);b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
    n=len(b)//(W*H);fr=[b[i*W*H:(i+1)*W*H] for i in range(n)]
    d=[0]+[sum(abs(x-y) for x,y in zip(fr[i],fr[i-1]))/(W*H) for i in range(1,n)]
    for i in range(2,n-1):
        near=sorted(d[max(1,i-6):i]+d[i+1:i+7]);m=near[len(near)//2]
        if d[i]>max(2.2*m,m+5):print(a+i,round(d[i],1),'usual',round(m,1),flush=True)
    print(os.path.basename(f),n,'pictures')
one(sys.argv[1])
