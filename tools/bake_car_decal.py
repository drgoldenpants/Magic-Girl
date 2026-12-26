"""Draws the made-up livery of the race car -> assets/car_decal.png (R = white ink, G = yellow, B = dark inside the yellow).
cells: flying broom 0,0 512x256 | cat's head 512,0 256x256 | bow 768,0 256x256 | number 0,256 256x128 | small lettering 256,256 512x64
usage: python3 tools/bake_car_decal.py assets/car_decal.png"""
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
K=4;W,H=1024,384;L=[Image.new('L',(W*K,H*K),0) for _ in range(3)];D=[ImageDraw.Draw(i) for i in L]
def spline(P,n=24):
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None];a,b,c,d=Q[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+[P[-1:]])
def pen(ch,P,box,w0,w1,ang=.7):
    """broad pen stroke: the width follows the direction"""
    x0,y0,w,h=box;p=spline(P)*[w,h]+[x0,y0];d=np.gradient(p,axis=0);a=np.arctan2(d[:,1],d[:,0]);wd=w0+(w1-w0)*np.abs(np.sin(a-ang))
    q=[p[0]];ww=[wd[0]]
    for i in range(1,len(p)):
        m=max(1,int(np.hypot(*(p[i]-p[i-1]))/1.2))
        for j in range(1,m+1): q.append(p[i-1]+(p[i]-p[i-1])*j/m);ww.append(wd[i-1]+(wd[i]-wd[i-1])*j/m)
    for (x,y),r in zip(q,ww): D[ch].ellipse([(x-r/2)*K,(y-r/2)*K,(x+r/2)*K,(y+r/2)*K],fill=255)
# all signs come from the film itself, so that none can be taken for a real company's
def poly(ch,P,v=255): D[ch].polygon([(x*K,y*K) for x,y in P],fill=v)
def oval(ch,x,y,a,b,v=255): D[ch].ellipse([(x-a)*K,(y-b)*K,(x+a)*K,(y+b)*K],fill=v)
# a flying broom with three lines of wind
b=(10,8,492,240)
pen(0,[(.40,.50),(.62,.42),(.80,.34),(.97,.22)],b,11,12)
for k in range(9):
    u=k/8;pen(0,[(.41,.47+.06*u),(.30,.44+.20*u),(.16,.40+.40*u),(.045+.03*abs(u-.5),.42+.50*u)],b,9,12)
pen(1,[(.385,.42),(.405,.52),(.425,.60)],b,13,13)
for y,x0,x1 in((.12,.30,.66),(.24,.12,.50),(.86,.44,.80)): pen(0,[(x0,y+.03),((x0+x1)/2,y),(x1,y-.05)],b,5,7)
# the head of a cat: ears, two yellow eyes, whiskers
c=(640,140);oval(0,c[0],c[1],84,72)
for m in(-1,1):
    poly(0,[(c[0]+m*82,c[1]-14),(c[0]+m*80,c[1]-122),(c[0]+m*16,c[1]-66)]);poly(0,[(c[0]+m*64,c[1]-48),(c[0]+m*66,c[1]-92),(c[0]+m*38,c[1]-66)],0)
    oval(0,c[0]+m*36,c[1]-4,23,17,0);oval(1,c[0]+m*36,c[1]-4,19,13);oval(2,c[0]+m*36,c[1]-4,5,13)
    for q in(-1,0,1): pen(0,[(m*.0+.5+m*.32,.60+.07*q),(.5+m*.42,.60+.10*q),(.5+m*.485,.59+.135*q)],(512,0,256,256),4,5)
poly(0,[(c[0]-11,c[1]+22),(c[0]+11,c[1]+22),(c[0],c[1]+35)],0)
# her bow
b=(776,8,240,240)
for m in(-1,1):
    pen(0,[(.5+m*.07,.44),(.5+m*.26,.20),(.5+m*.45,.17),(.5+m*.47,.42),(.5+m*.40,.64),(.5+m*.22,.60),(.5+m*.07,.50)],b,12,14)
    pen(0,[(.5+m*.09,.47),(.5+m*.20,.42),(.5+m*.31,.40)],b,6,7);pen(0,[(.5+m*.05,.55),(.5+m*.13,.74),(.5+m*.27,.92)],b,13,15)
oval(0,896,121,20,24)
# number as an outline
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',118*K);D[0].text((14*K,250*K),'07',font=f,fill=0,stroke_width=6*K,stroke_fill=255);t=Image.new('L',L[0].size,0);ImageDraw.Draw(t).text((14*K,250*K),'07',font=f,fill=255);L[0].paste(0,mask=t);D[0]=ImageDraw.Draw(L[0])
# small lettering: glyph-like blocks
rg=np.random.default_rng(5);x=264
while x<750:
    w=rg.integers(16,30);h=40;y=268;k=rg.integers(0,5)
    D[0].rectangle([x*K,y*K,(x+w)*K,(y+h)*K],fill=255)
    if k==0: D[0].rectangle([(x+8)*K,(y+8)*K,(x+w+1)*K,(y+h-8)*K],fill=0)
    elif k==1: D[0].rectangle([(x+8)*K,(y+8)*K,(x+w-8)*K,(y+h-8)*K],fill=0)
    elif k==2: D[0].rectangle([(x+8)*K,(y-1)*K,(x+w-8)*K,(y+16)*K],fill=0);D[0].rectangle([(x+8)*K,(y+24)*K,(x+w-8)*K,(y+h+1)*K],fill=0)
    elif k==3: D[0].rectangle([(x+8)*K,(y+8)*K,(x+w+1)*K,(y+h+1)*K],fill=0)
    else: D[0].rectangle([(x-1)*K,(y+8)*K,(x+w-8)*K,(y+16)*K],fill=0);D[0].rectangle([(x+8)*K,(y+24)*K,(x+w+1)*K,(y+h-8)*K],fill=0)
    x+=w+7
im=Image.merge('RGB',[i.resize((W,H),Image.LANCZOS) for i in L]).quantize(48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE);im.save(sys.argv[1],optimize=True)
import os;print(os.path.getsize(sys.argv[1])//1024,'KB')
