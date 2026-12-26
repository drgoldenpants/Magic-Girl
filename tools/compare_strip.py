# compare_strip.py <out.png> <folder with NNNNN.png> <clip 1> <clip 2> <first picture> <step> <count> <columns> : sheet with the clip above and the film below
import sys,os,subprocess
from PIL import Image,ImageDraw
out,D,*C=sys.argv[1:5];a,st,c,cols=map(int,sys.argv[5:9]);W,H=400,225;rows=(c+cols-1)//cols
o=Image.new('RGB',(W*cols,(H*2+8)*rows));d=ImageDraw.Draw(o)
F=[a+i*st for i in range(c)];part=1 if a<1371 else 2;loc=[n if part==1 else n-1371 for n in F]
r=subprocess.run(['ffmpeg','-v','error','-threads','2','-ss','%.4f'%((loc[0]-.4)/30),'-i',C[part-1],'-frames:v',str(loc[-1]-loc[0]+1),'-vf',f'scale={W}:{H}','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE,check=True).stdout
for i,n in enumerate(F):
    x=(i%cols)*W;y=(i//cols)*(H*2+8);k=(loc[i]-loc[0])*W*H*3
    o.paste(Image.frombytes('RGB',(W,H),r[k:k+W*H*3]),(x,y));p=f'{D}/{n:05d}.png'
    if os.path.exists(p):o.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(x,y+H))
    d.text((x+5,y+4),f'{n} clip',fill=(255,255,0));d.text((x+5,y+H+4),f'{n} film {n/30:.1f}s',fill=(255,255,0))
o.save(out)
