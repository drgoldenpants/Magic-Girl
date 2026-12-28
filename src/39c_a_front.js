// ---------- fronts with windows: plaster, stone, brick, concrete (scene E, used by 39c_city_houses.js) ----------
// One way of drawing for every distance. What is finer than a pixel is not left out but counted by its exact share, so no front ever glitters, runs together
// into blocks or changes as she comes nearer: windows by the share of the pixel they cover, their light from one table that has been averaged beforehand,
// joints, courses and slabs by their mean. Near by there are rooms behind the windows, reveals, curtains, frames, grain, rain marks and the light of the lamps.
const HFRONT=(()=>{
// the light in every window of the city: 4 boards of 128 x 128 windows, on each a larger share is lit. Flats are one to three windows wide and have one colour of light;
// most of it is warm, a few rooms are neutral or cool; a few lamps are so bright that they burn out in the picture, most are dim, as in photographs of a town by night
function windows(){const n=256,d=new Float32Array(n*n*4),R=rng(9090),P=[.32,.46,.60,.76],T=[[1,.68,.38],[1,.74,.46],[1,.80,.56],[1,.87,.69],[.90,.95,1.02],[1,.60,.32]],W=[.30,.56,.76,.90,.96,1];
 for(let b=0;b<4;b++)for(let j=0;j<128;j++)for(let i=0;i<128;){const on=R()<P[b],k=R(),c=T[W.findIndex(w=>k<w)],l=min(2.7,.60*Math.exp((R()+R()+R()-1.5)*2.5)),w=1+(R()*3|0);
  for(let m=0;m<w&&i<128;m++,i++){const r=R(),q=on?(r<.20?.02:l*(.65+.7*R())):r<.05?.16:0,o=(((b>>1)*128+j)*n+(b&1)*128+i)*4;for(let a=0;a<3;a++)d[o+a]=c[a]*q;d[o+3]=R();}}
 const t=tex2D(n,n,gl.RGBA16F,{mips:true,repeat:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,n,gl.RGBA,gl.FLOAT,d);gl.generateMipmap(gl.TEXTURE_2D);
 const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t;}
// what the shader has to know of the balconies: how far they stand out (metres), whether the depth changes from floor to floor, whether a lamp hangs beside every second pier.
// It travels behind the point of the style number: hundredths = 20 x depth, +50: in waves; +40: lamps
const code=(o,wave,lamps)=>(Math.round(o*20)+(wave?50:0))/100+(lamps?40:0);
// D() and paint() of constant colours are worked out here, not for every pixel
const num=x=>x.map(v=>v.toFixed(5)).join(','),film=v=>{const y=Math.min(Math.pow(v/255,2.2),.985),a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-Math.sqrt(Math.max(0,q*q-4*a*c)))/(2*a);};
const solid=s=>s.replace(/\bD\((\d+\.?\d*),(\d+\.?\d*),(\d+\.?\d*)\)/g,(m,...c)=>'vec3('+num(c.slice(0,3).map(v=>film(+v)))+')').replace(/\bpaint\(vec3\((\d+\.?\d*),(\d+\.?\d*),(\d+\.?\d*)\)\)/g,(m,...c)=>{const v=c.slice(0,3).map(v=>Math.pow(+v/255,2.2)),l=v[0]*.3+v[1]*.59+v[2]*.11;return'vec3('+num(v.map(a=>Math.max(0,l+(a-l)*1.06)*.9))+')';});
const LI=`const vec3 MOON=vec3(.600,.215,-.770);   // where the moon stands (CITY.moon)
// the light of the hour on a wall or ledge, what comes from above and what from below: the dome of the sky, darker down between the houses; the last glow over the mountain; the moon over the sea;
// the lamps of the street 7 m up and 8 m from the walls, and what the pavement throws back. g: how much street is near, hg: height above it
void lights(vec3 n,float g,float hg,out vec3 top,out vec3 low){float up=n.y*.5+.5,open=mix(1.,smoothstep(-8.,52.,hg+22.*max(n.y,0.)),.66*g),w=max(0.,dot(n,normalize(vec3(-1.,.12,-.30)))),h=hg-7.,q=64.+h*h,lamp=512./(q*sqrt(q));
 // Cool flat planes on the upper walls and steps of warm light below the eaves.
 float dk=mix(.40,.74,max(n.y,0.));
 float stepLight=.12+.39*smoothstep(.18,.30,lamp)+.49*smoothstep(.60,.75,lamp);
 lamp+=clamp(stepLight-lamp,-.15*lamp,.15*lamp)*.42*smoothstep(.06,.20,lamp);
 top=dk*(D(97.,112.,162.)*(.27+.74*up)*open+mix(D(206.,160.,150.),D(232.,176.,140.),smoothstep(60.,190.,hg))*.34*w*w*smoothstep(26.,100.,hg)+D(150.,166.,206.)*.66*max(0.,dot(n,MOON))*mix(.10,1.,smoothstep(8.,85.,hg)));
 low=vec3(1.,.71,.41)*g*(lamp*(.92-.46*n.y)+exp(-max(hg,0.)*.034)*.36*(1.05-.95*n.y));}
vec3 hlight(vec3 n,float g,float hg){vec3 a,b;lights(n,g,hg,a,b);return a+b;}
`;
const GL=`
uniform sampler2D uWin;
${LI}// a: place in windows (along the wall, floor), w: windows to the pixel, B: where this house reads the table
vec3 winAt(vec2 a,vec2 w,vec3 B,vec2 gx,vec2 gy){vec2 e=floor(a+.5),s=mix(e+clamp((a-e)/max(w,vec2(1e-4)),-.5,.5),a,step(1.,w));
 return textureGrad(uWin,(mod(s+B.xy,128.)+vec2(mod(B.z,2.),floor(B.z*.5))*128.)/256.,gx/256.,gy/256.).rgb;}
vec3 board(float seed,float more){float k=hh(3.,0.,seed)+more;return vec3(floor(hh(1.,1.,seed)*128.),floor(hh(2.,1.,seed)*128.),k<.34?0.:k<.70?1.:k<.95?2.:3.);}
// every house has its own white, from candle light to daylight, and is more or less awake
vec3 homely(float seed){float k=hh(4.,0.,seed);return (k<.45?vec3(1.06,.96,.84):k<.80?vec3(1.):k<.93?vec3(.94,1.,1.10):vec3(1.10,.88,.80))*(.72+.66*hh(5.,0.,seed));}
#define ROOM vec3(.60,.53,.43)
struct Fr{float style,shop,gw,fine,bal,wave;};
Fr decode(float w){Fr f;f.fine=step(39.5,w);w-=40.*f.fine;f.gw=step(19.5,w);w-=20.*f.gw;f.shop=step(9.5,w);w-=10.*f.shop;f.style=floor(w+.001);float c=floor(fract(w+.001)*100.+.5);f.wave=step(49.5,c);f.bal=(c-50.*f.wave)*.05;return f;}
float reach(Fr f,float j,float s){return f.bal*(f.wave>.5?.75+.35*sin((j-1.)*.8+s*9.):1.);}   // how far the balcony of floor j stands out
// windows of a house: width, sill, what is left above, how deep they sit in the wall. Towers have one of four patterns: single windows, ribbons, high windows between piers, upright strips
void pattern(Fr f,float seed,float cw,float ground,out float ww,out float sill,out float head,out float rec,out float strip){float k=fract(seed*.713);strip=0.;rec=.16;
 if(f.style<.5){ww=.42*cw;sill=.92;head=.46;rec=.28;}
 else if(f.bal>.1||f.style<1.5){ww=.86*cw;sill=.10;head=.30;if(f.fine<.5&&f.style<1.5){float q=fract(seed*.291);if(q<.26)ww=.58*cw;else if(q<.50){ww=.72*cw;head=.42;}}}
 else if(f.style<2.5){if(k<.28){ww=.60*cw;sill=.85;head=.35;rec=.24;}else if(k<.52){ww=.97*cw;sill=.80;head=.34;rec=.12;}else if(k<.76){ww=.80*cw;sill=.12;head=.28;rec=.20;}else{ww=.64*cw;sill=.08;head=.12;rec=.30;strip=1.;}}
 else if(f.style<4.5){ww=.72*cw;sill=.35;head=.35;}
 else{ww=.56*cw;sill=.45;head=.36;rec=.24;}
 if(f.shop*ground>.5){ww=.88*cw;sill=.18;head=1.05;rec=.12;}}
// a wall of joints: stones or bricks b wide and high, every second row set off; jw: the joint. Each stone a little different; the mean stays the same at every distance
float masonry(float u,float v,vec2 b,float jw,float off,float px,float py,float dark,float vary,float sd){float r=floor(v/b.y),x=u+off*b.x*mod(r,2.),fx=1.-smoothstep(.25,.7,max(px/b.x,py/b.y)),jt=max(lines(v,b.y,jw,py),lines(x,b.x,jw,px)*fx),m=jw/b.y+jw/b.x*fx;
 return (1.-dark*(jt-m))*mix(1.,1.-vary*.5+vary*hh(floor(x/b.x),r,sd),fx);}
// the skin of the wall: plaster with grain, patches and fine cracks; slabs of stone; brick; concrete cast in panels. fy: metres above the floor line, H: height of the floor
vec3 skin(vec3 al,Fr f,float u,float v,float fy,float H,float cw,float ground,float seed,float px,float py,float hg){float w=max(px,py),ne=1.-smoothstep(.012,.05,w),mi=1.-smoothstep(.05,.30,w),k=fract(seed*.377),big=n2(vec2(u*.13,v*.09)+seed);
 vec3 c=al*(.86+.28*mix(.5,big,1.-smoothstep(3.,9.,w)));if(w>.8)return c;c*=mix(1.,.90+.20*n2(vec2(u*.9,v*.5)+seed*1.7),1.-smoothstep(.3,.8,w));
 float red=step(1.9,al.r/max(al.g,.01));
 if(f.style<.5||f.style==4.||(f.style<1.5&&k<.5)){   // plaster
  if(ne>0.){float g=n2(vec2(u,v)*23.)*.4+n2(vec2(u,v)*71.)*.6,re=n2(vec2(u,v)*47.)-n2(vec2(u,v+.016)*47.);c*=mix(1.,(.91+.18*g)*(1.+.22*re),ne);
   // cables along the wall, sagging from clip to clip, some of them go down beside the windows
   if(px<.03&&f.bal<.1&&f.style<1.5&&ground<.5){float t=fract(u/1.7),y0=H-.34-.05*4.*t*(1.-t)+.02*sin(u*.7),r=hh(floor(u/cw),1.,seed+71.),x=u-floor(u/cw)*cw-.16-.03*sin(v*1.3+r*20.),on=step(hh(floor(v/40.),2.,seed+72.),.7)*step(r,.30),w_=.010,a=max(smoothstep(w_+px*.6,w_-px*.6,abs(fy-y0)),on*smoothstep(w_+px*.6,w_-px*.6,abs(x))*step(fy,y0+.02)),b=max(smoothstep(.045,.0,abs(fy-y0+.035)),on*smoothstep(.045,.0,abs(x-.03)));
    c=mix(c*(1.-.30*b*ne),vec3(.018,.018,.022),a*min(1.,.016/max(px,.001))*step(hh(floor((v+50.)/H/2.),3.,seed),.6));}}
  if(mi>0.)c=mix(c,c*vec3(1.06,1.03,.98),mi*smoothstep(.60,.64,n2(vec2(u*.45,v*.6)+seed*5.)));
  if(ground>.5)c*=masonry(u,v,vec2(1.1,.46),.045,.5,px,py,.50,.06,seed+3.);}
 else if(red>.5)c*=masonry(u,v,vec2(.25,.083),.014,.5,px,py,.42,.34,seed+5.)*mix(1.,.90+.20*n2(vec2(u,v)*41.),ne);
 else if(k<.62||f.style==5.)c*=masonry(u,v,vec2(1.20,.60),.014,.5,px,py,.55,.14,seed+7.)*mix(1.,.90+.20*n2(vec2(u*17.,v*29.)),ne);
 else{   // concrete: one panel to each window and floor, the four holes of the formwork, boards
  float jt=max(lines(v+.01,H,.022,py),lines(u+.01,cw,.022,px));c*=1.-.55*jt;vec2 h=abs(vec2(mod(u,cw)-cw*.5,fy-H*.5))-vec2(cw*.36,H*.36);c*=1.-.45*ne*smoothstep(.035,.02,length(h));
  c*=mix(1.,(.86+.28*n2(vec2(u*2.3,v*2.9)+seed))*(.92+.16*n2(vec2(u,v)*37.)),mi);}
 // rain: dark runs below each slab and ledge, a dirty foot, a pale edge where the water washes
 if(mi<=0.)return c;float st=n2(vec2(u*1.3,v*.23)+seed)*.62+n2(vec2(u*5.,v*.45)+seed*2.)*.38,dr=0.,jf=floor(v/H);
 for(float k=0.;k<2.;k++){float p=.23+.19*k,a=u/p+k*.37,b=floor(a),h=hh(b,jf,seed+81.+k),h2=fract(h*37.7),e=(fract(a)-.3-.4*fract(h*91.))*p,l=.18+1.5*h2*h2,wd=.012+.030*fract(h*17.);dr+=step(h,.30)*exp(-e*e/(wd*wd+w*w*.3))*wd/sqrt(wd*wd+w*w*.3)*exp(-max(H-fy,0.)/l)*(.5+.5*h2);}
 c*=1.-mi*min(.44*dr+.20*smoothstep(.40,.75,st)*exp(-max(H-fy,0.)*1.6),.6);c*=1.-.35*smoothstep(1.6,0.,hg)*(.5+.5*st);return c;}
// on the slope the houses stand on their garages: open slots with columns, inside cold tubes or warm lamps; below them a wall of rough stone, plants hang over its edge. Dark where it meets the ground
vec3 podium(float u,float v,float hg,vec3 top,vec3 low,float seed,float px,float py){float y=-v,k=hh(8.,1.,seed),p=3.1,j=floor(y/p),w=max(px,py),D_=k<.8?p*(1.+floor(hh(8.,2.,seed)*3.)):0.,near=1.-smoothstep(.25,.8,w);
 float co=floor(v/.55),bl=mix(.5,hh(floor(u/1.1+.5*mod(co,2.)),co,seed+4.),near);vec3 st=mix(paint(vec3(158.,146.,130.)),paint(vec3(122.,120.,126.)),step(.5,fract(k*7.)))*(top*.8+low);
 vec3 c=st*(.62+.48*bl+.36*(n2(vec2(u*.23,v*.17)+seed)-.5))*(1.-.30*lines(v,.55,.035,py))*(1.-.25*lines(u-.6,7.7,.5,px));
 float op=lines(y-.85,p,1.30,py)*step(y,D_)*(1.-lines(u,5.2,.6,px)),on=mix(step(hh(j,3.,seed),.62),.62,smoothstep(.8,1.8,py)),tube=lines(u-1.,2.6,1.2,px)*lines(y-.95,p,.14,py);
 c=mix(c,vec3(.010,.012,.018)+mix(vec3(.74,.90,1.),vec3(1.,.80,.52),step(.45,hh(8.,4.,seed)))*on*(.075+2.2*tube),op);
 float gr=smoothstep(.0,.35,(n2(vec2(u*.55,1.)+seed)*.65+n2(vec2(u*2.7,v*.9)+seed)*.35-.42)*3.-abs(y-D_-.6)*.42);c=mix(c,paint(vec3(74.,104.,56.))*(top+low)*(.7+.6*mix(.5,n2(vec2(u,v)*6.),near)),gr);
 return c*mix(.28,1.,smoothstep(.0,6.,hg));}
// the light of the wall lamps beside every second pier (furnish() in 39c_city_houses.js hangs them there): a small source .17 m before the wall
float sconce(float u,float fy,float cw,float px,float py){float ap=cw*2.,U=u+.35,dx=U-floor(U/ap+.5)*ap,dy=fy-1.93,r=dx*dx+dy*dy,e=.17/pow(r+.029+px*px+py*py,1.5);return min(e*.62,5.)+.16*exp(-sqrt(r)*1.1);}
// a plant in a pot, long leaves that bend outwards or a small tree of round ones. p: metres from its foot, s: a chance, w: size of a pixel there. rgb, and how much of the pixel it covers
vec4 potted(vec2 p,float s,float w){float H=mix(.80,1.40,fract(s*3.17)),pw=.12+.05*p.y/.32,d=1.,id=s*97.;w=max(w,.003);if(abs(p.x)>.85||p.y<0.||p.y>1.75)return vec4(0.);
 float a=smoothstep(w,-w,max(abs(p.x)-pw,p.y-.32));vec3 c=mix(vec3(.36,.17,.09),vec3(.52,.50,.46),step(.5,fract(s*11.7)))*(.66+.5*smoothstep(.15,-.15,p.x)),l1=vec3(.022,.066,.018),l2=vec3(.105,.215,.055),lc=l1;vec2 q=p-vec2(0.,.28);
 if(fract(s*7.31)<.55){float r=length(q)+1e-4,b=1.+.65*r*r,an=atan(q.x,q.y)/b,i=clamp(floor(an/.31+.5),-4.,4.),l=H*(.52+.48*hh(i+9.,3.,id))*(1.-.032*i*i),g=min(r/l,1.),o=abs(an-i*.31)*b*r;d=max(o-.058*pow(g,.4)*(1.-g*g*g),r-l);
  lc=mix(l1,l2,hh(i+9.,5.,id)*.6+.4*g)*(1.+.8*smoothstep(.006+w,.0,o));}
 else{vec2 o=vec2(p.x-.05*sin(p.y*4.+id),p.y-H*.90);d=max(abs(o.x)-.013,o.y);for(float k=0.;k<1.5;k++){vec2 e=o*vec2(8.,9.5)+k*vec2(.37,.5);e.x+=.5*mod(floor(e.y),2.);vec2 m=floor(e),f_=fract(e)-.5;float h1=hh(m.x+40.,m.y+40.,id+k*7.),t=(h1-.5)*2.6,u=cos(t),v=sin(t);f_=vec2(f_.x*u-f_.y*v,f_.x*v+f_.y*u);
   vec2 cc=o+(-fract(e)+.5)/vec2(8.,9.5);float dd=max((length(f_*vec2(1.,1.6))-.5)/9.,length(cc*vec2(1.,.84))-.40+.14*h1);if(dd<w)lc=mix(l1,l2,h1)*(.60+.75*smoothstep(-.4,.4,o.y))*(1.+.5*smoothstep(.05+w*9.,0.,abs(f_.y)));d=min(d,dd);}}
 float lf=smoothstep(w,-w,d);return vec4(mix(c,lc,lf*step(.0,q.y+.02+lf)),max(a,lf));}
void over(inout vec3 c,vec3 a,float k){c=mix(c,a,clamp(k,0.,1.));}
// a shop: three windows wide, with its goods in the window (z .4), its wares behind them and shelves on the far wall. y counts from the pavement
vec3 shopIn(vec2 q,vec3 d,float ww,float wh,float sill,float H,float i,float seed,vec3 L,float px,float py){float id=floor(i/3.),k=floor(hh(id,11.,seed)*5.99),w=max(px,py)*1.25+.002,fn=1.-smoothstep(.02,.07,w),x0=q.x+(i-id*3.)*(ww+.35),De=4.6,H1=H-.45,y0=q.y+sill;
 float ty=d.y>0.?(H1-y0)/max(d.y,1e-4):-y0/min(d.y,-1e-4),tz=De/d.z,t=min(ty,tz);vec3 h=vec3(x0+d.x*t,y0+d.y*t,d.z*t),wc=mix(vec3(.60,.50,.38),mix(vec3(.24,.30,.29),vec3(.58,.54,.50),step(.5,fract(seed*.71+id*.37))),step(.4,hh(id,12.,seed))),c;
 if(t==ty){if(d.y>0.){vec2 g=(fract(vec2(h.x/1.1,h.z/1.2))-.5)*vec2(1.1,1.2);c=vec3(.62,.59,.54)+vec3(5.,4.4,3.6)*smoothstep(.075+w,.075-w,length(g))*min(1.,.075/w);}else{vec2 g=abs(fract(h.xz/.6)-.5);c=mix(vec3(.42,.36,.29),vec3(.26,.17,.10),step(.5,hh(id,13.,seed)))*(1.-.35*step(.485,max(g.x,g.y))*fn)*(.75+.6*exp(-pow(h.z-1.4,2.)*.5));}}
 else{ // shelves
  float r=floor(h.y/.42),b=floor(h.x/.11),a=hh(b+50.,r,seed+id),on=step(h.y,2.55)*step(.32,h.y);vec3 g=mix(mix(vec3(.55,.20,.13),vec3(.72,.58,.36),fract(a*7.)),mix(vec3(.16,.30,.34),vec3(.80,.76,.68),fract(a*13.)),step(.5,fract(a*3.)));if(k==3.)g=mix(vec3(.04,.12,.03),vec3(.75,.30,.38),step(.78,a));
  c=wc*(.75+.35*smoothstep(3.2,1.2,h.y));vec3 s=mix(vec3(.22,.16,.10),mix(vec3(.40,.33,.25),g,step(fract(h.y/.42),.35+.45*fract(a*17.))*fn+(1.-fn)*.6),1.-lines(h.y,.42,.035,w));c=mix(c,s*(.7+.6*exp(-pow(fract(h.y/.42)-.9,2.)*8.)),on);}
 // the middle of the shop: tables of a cafe, clothes on rails, or a counter
 {float z=2.1;vec2 p=vec2(x0,y0)+d.xy/d.z*z;if(z<h.z){float b=floor(p.x/.085),a=hh(b+20.,7.,seed+id);
  if(k<1.5){float e=abs(fract(p.x/1.7)-.5)*1.7;over(c,vec3(.10,.065,.04),max(rct(vec2(e,p.y),vec2(0.,.74),vec2(.36,.02),w),max(rct(vec2(e,p.y),vec2(0.,.37),vec2(.025,.37),w),rct(vec2(e,p.y),vec2(.56,.45),vec2(.18,.025),w)+rct(vec2(e,p.y),vec2(.73,.46),vec2(.02,.46),w)))*fn*smoothstep(-.55,-.25,d.y));
   // seen from above: round table tops and seats
   if(d.y<-.12)for(float m=0.;m<2.;m++){float hy=m<.5?.46:.74,tt=(y0-hy)/-d.y;vec2 g=vec2(x0+d.x*tt,d.z*tt);if(tt>0.&&tt<t&&g.y>.95){vec2 o=(fract(g/vec2(1.7,1.5))-.5)*vec2(1.7,1.5);over(c,m<.5?vec3(.30,.19,.11):vec3(.66,.60,.50),smoothstep(-.25,-.45,d.y)*(m<.5?rct(vec2(abs(o.x),o.y),vec2(.60,0.),vec2(.18),w):smoothstep(.36+w,.36-w,length(o)))*mix(.7,1.,fn));}}}
  else if(k<2.5){float e=fract(p.x/2.2);over(c,mix(mix(vec3(.62,.16,.18),vec3(.12,.20,.36),step(.4,fract(a*5.))),vec3(.80,.74,.62),step(.7,fract(a*9.)))*(.7+.5*fract(p.x/.085)),step(e,.78)*rct(vec2(0.,p.y),vec2(0.,1.10-.12*fract(a*3.)),vec2(1.,.42+.12*fract(a*3.)),w)*mix(.8,1.,fn));over(c,vec3(.6),rct(vec2(0.,p.y),vec2(0.,1.62),vec2(1.,.015),w));}
  else over(c,wc*.45,rct(vec2(0.,p.y),vec2(0.,.5),vec2(1.,.5),w));
  // lamps hang in a row
  vec2 g=vec2((fract(p.x/.95)-.5)*.95,p.y-2.15);float r=length(g);over(c,vec3(.03),rct(g,vec2(0.,.7),vec2(.007,.6),w)*min(1.,.012/w));over(c,vec3(3.4,2.7,1.8),smoothstep(.10+w,.10-w,r));c+=vec3(.5,.36,.2)*exp(-r*r*9.);}}
 // the window itself: a low stage with goods
 {float z=.40;vec2 p=vec2(x0,y0)+d.xy/d.z*z;over(c,wc*.8+.06,rct(vec2(0.,p.y),vec2(0.,.17),vec2(1.,.17),w));float b=floor(p.x/.46),a=hh(b,5.,seed+id*7.),e=(fract(p.x/.46)-.5)*.46,y=p.y-.34;
  if(k==3.||a<.22){vec4 g=potted(vec2(e,y)*(k==3.?1.5:2.),a*3.3+.05,w*2.);over(c,g.rgb*1.6,g.a);}
  else if(a<.86){float hh_=.16+.34*fract(a*11.),v=clamp(y/hh_,0.,1.),r=k<.5?.12:k<1.5?.09*(.55+.45*sin(v*3.1+fract(a*5.)*2.)):k<2.5?.13:.10*(.6+.5*sin(v*4.4+a*9.));vec3 g=mix(mix(vec3(.70,.24,.16),vec3(.86,.72,.40),fract(a*7.)),mix(vec3(.14,.34,.40),vec3(.90,.86,.78),fract(a*13.)),step(.45,fract(a*3.7)));over(c,g*(.75+.5*smoothstep(.12,-.12,e)),smoothstep(w,-w,max(abs(e)-r,y-hh_))*step(0.,y+w));}}
 return c*L*1.35;}
// the room behind a window. q: where the ray passes the glass (metres from the lower left corner of the window), d: along, up, inwards; L: its light; r0,r1: chances
vec3 room(vec2 q,vec3 d,Fr f,float ww,float wh,float x0,float cw,float sill,float H,float ground,vec3 L,float r0,float r1,float px,float py){
 float rx0=-x0*.9,rx1=cw-x0*1.1,ry0=-sill,ry1=H-sill-.12,depth=3.2+2.6*r1;if(f.fine>.5)depth+=1.6;
 float tx=d.x>0.?(rx1-q.x)/d.x:(rx0-q.x)/min(d.x,-1e-4),ty=d.y>0.?(ry1-q.y)/max(d.y,1e-4):(ry0-q.y)/min(d.y,-1e-4),tz=(depth)/d.z,t=min(min(tx,ty),tz);vec3 h=vec3(q+d.xy*t,d.z*t);
 vec3 wc=mix(vec3(.62,.52,.40),mix(vec3(.50,.54,.56),vec3(.60,.36,.26),step(.7,fract(r1*5.))),step(.55,fract(r1*9.))),c=wc,wood=mix(vec3(.20,.12,.07),vec3(.44,.30,.18),fract(r1*13.)),acc=mix(mix(vec3(.12,.18,.26),vec3(.36,.15,.10),step(.4,fract(r1*19.))),vec3(.34,.32,.28),step(.75,fract(r1*19.)));
 float w=max(px,py)*1.25+.002,fn=1.-smoothstep(.015,.05,w),W=rx1-rx0,by=h.y-ry0,x=h.x-rx0,home=1.-f.shop*ground,z1=depth*(.36+.14*fract(r0*17.)),xl=W*(.32+.36*fract(r0*13.)),pend=home*step(fract(r1*7.),.62);
 if(t==ty){if(d.y>0.)c=vec3(.78,.74,.67);else{float b=floor(h.x/.15);c=wood*(.86+.28*mix(.5,hh(b+20.,floor(h.z/1.6+fract(b*.37)),r0*91.),fn))*(1.-.35*lines(h.x,.15,.010,w));
   vec2 g=vec2(x-xl,h.z-z1);float ru=rct(g,vec2(0.),vec2(min(1.15,W*.34),.95),w*2.);over(c,mix(acc*1.25,vec3(.62,.54,.42),step(.5,fract(r0*37.)))*(.88+.24*step(.5,fract(g.x*4.)))*(1.-.35*step(.86,abs(g.y))),ru*home*step(.35,fract(r0*51.)));}}
 else if(t==tx){c=wc*.72;over(c,vec3(.80,.76,.68)*.72,rct(vec2(h.z,by),vec2(depth,.05),vec2(depth,.05),w)*home);if(home>.5){vec2 g=vec2(h.z-depth*(.30+.4*fract(r0*83.)),by-1.62);over(c,vec3(.10,.08,.06),rct(g,vec2(0.),vec2(.36,.27),w)*step(.5,fract(r1*73.)));over(c,mix(vec3(.62,.56,.46),acc*1.5,n2(g*6.+r0*40.)),rct(g,vec2(0.),vec2(.31,.22),w)*step(.5,fract(r1*73.)));}}
 else{{float dx=x-W*fract(r1*23.),sx=x-W*(.25+.5*fract(r0*5.3)),k=fract(r0*3.1);
   over(c,vec3(.80,.76,.68),rct(vec2(x,by),vec2(W*.5,.05),vec2(W,.05),w));
   // a picture in its frame, or a screen
   vec2 g=vec2(x-W*fract(r0*29.),by-1.68);if(fract(r1*83.)<.72){over(c,mix(vec3(.05,.04,.035),vec3(.46,.34,.18),step(.5,fract(r1*31.))),rct(g,vec2(0.),vec2(.44,.33),w));over(c,vec3(.72,.70,.64),rct(g,vec2(0.),vec2(.41,.30),w));over(c,mix(vec3(.10,.16,.24),vec3(.60,.40,.24),smoothstep(.3,.7,n2(g*vec2(3.,7.)+r1*60.))),rct(g,vec2(0.),vec2(.33,.22),w));}
   // a door that stands open to a dark corridor, or shelves full of books
   if(k>.70){over(c,vec3(.66,.58,.46),rct(vec2(dx,by),vec2(0.,1.06),vec2(.52,1.08),w));over(c,wc*.20,rct(vec2(dx,by),vec2(0.,1.02),vec2(.42,1.02),w));}
   else if(k>.36){float in_=rct(vec2(dx,by),vec2(0.,1.02),vec2(.58,1.02),w),r_=floor(by/.34),b=floor(dx/.043),hb=hh(b+40.,r_,r1*77.);over(c,wood*.8,in_);
    vec3 bk=mix(vec3(.42,.12,.08),mix(vec3(.10,.20,.26),vec3(.60,.52,.38),step(.5,fract(hb*7.))),step(.33,hb));bk=mix(vec3(.30,.24,.19),bk,fn);over(c,mix(vec3(.05,.035,.025),bk,mix(.62,step(fract(by/.34),.60+.26*fract(hb*13.))*step(.12,hh(b+40.,r_+9.,r1*77.)),fn)),rct(vec2(dx,by),vec2(0.,1.02),vec2(.54,.98),w)*(1.-lines(by-.005,.34,.028,w)));}
   // the sofa: back, seat, arms, two cushions, its shade on the floor side
   if(fract(r0*7.7)>.30){vec2 p=vec2(abs(sx),by);over(c,c*.45,rct(p,vec2(0.,.10),vec2(1.08,.14),w*3.));over(c,acc*.85,rct(p,vec2(0.,.50),vec2(.98,.30),w));over(c,acc*1.30,rct(p,vec2(0.,.36),vec2(.86,.10),w));over(c,acc*.62,rct(p,vec2(0.,.18),vec2(.98,.09),w));over(c,acc*1.08,rct(p,vec2(.96,.36),vec2(.12,.27),w));
    over(c,mix(vec3(.62,.50,.30),vec3(.66,.62,.56),step(.5,fract(r1*59.))),rct(p,vec2(.56,.60),vec2(.21,.17),w));over(c,acc*.4,lines(sx,1.72,.02,w)*rct(p,vec2(0.,.48),vec2(.86,.26),w)*fn);}
   float lx=x-W*fract(r0*41.);if(fract(r1*29.)>.42){vec4 a=potted(vec2(lx,by),fract(r1*67.)+.01,w);over(c,a.rgb,a.a);}
   if(fract(r1*47.)>.45){float X=lx+.95;over(c,vec3(.06,.05,.045),rct(vec2(X,by),vec2(0.,1.05),vec2(.014,1.05),w));over(c,vec3(2.6,2.1,1.5),smoothstep(w,-w,max(abs(X)-.12-.32*clamp(2.32-by,0.,.32),abs(by-2.16)-.16)));}}}
 if(t!=ty)c*=.62+.38*smoothstep(0.,1.2,by);
 // under the ceiling the wall grows as light as the ceiling, and a cornice runs there: seen from below, a pale ceiling with a hard edge looked like a second sheet of glass over half the pane
 if(t!=ty||d.y>0.){float up_=t==ty?0.:ry1-h.y,sd_=t==ty?min(min(h.x-rx0,rx1-h.x),depth-h.z):0.;vec3 ce=vec3(.78,.74,.67);if(t!=ty)c=mix(c,ce*.62,.92*smoothstep(1.7,.0,up_));else c*=mix(.80,1.,smoothstep(0.,1.3,sd_));c*=1.-.20*fn*smoothstep(.030+w,.0,abs(up_+sd_-.13));}
 // one lamp in the room, its light falls off; a bright disc of it on the ceiling
 vec3 lp=vec3(rx0+xl,mix(ry0,ry1,pend>.5?.66:.90),z1),e=h-lp;c*=.40+1.80/(1.+dot(e,e)*.62);
 // before the wall, in the middle of the room: a table with chairs, a lamp hanging over it
 if(home>.5&&h.z>z1&&fn>0.){vec2 p=q+d.xy/d.z*z1-vec2(rx0+xl,ry0);float u=abs(p.x),y1=(ry1-ry0)*.66,k=fract(r1*89.);
  if(k<.72){vec3 wd=wood*1.5;over(c,wd*.45,(rct(vec2(u,p.y),vec2(.88,.24),vec2(.20,.022),w)+rct(vec2(u,p.y),vec2(1.05,.46),vec2(.020,.46),w)+rct(vec2(u,p.y),vec2(.72,.22),vec2(.018,.22),w))*fn);over(c,wd*.5,rct(vec2(u,p.y),vec2(.52,.36),vec2(.024,.36),w)*fn);over(c,wd*1.9,rct(p,vec2(0.,.735),vec2(.62,.022),w)*fn);
   if(fract(r0*61.)>.4){vec4 a=potted((p-vec2(.12,.75))*2.7,fract(r0*47.)+.02,w*2.7);over(c,a.rgb*1.5,a.a*fn);}}
  if(pend>.5){over(c,vec3(.05),rct(p,vec2(0.,y1+1.2),vec2(.006,1.),w)*step(p.y,ry1-ry0)*min(1.,.012/w));float sh=smoothstep(w,-w,max(u-.13-.42*clamp(y1+.22-p.y,0.,.24),abs(p.y-y1-.10)-.12));over(c,mix(vec3(1.1,.85,.55),vec3(3.4,2.8,2.0),smoothstep(y1+.2,y1-.02,p.y)),sh);}}
 return c*L*1.55;}
// what the houses far from her way have no shape for: balconies with their slab and glass rail (on some only before every second flat), piers, ledges
vec3 farther(vec3 c,Fr f,vec3 al,vec3 top,vec3 low,vec3 sky,float seed,float u,float v,float fh,float cw,float px,float py){float k=hh(6.,1.,seed);
 if(f.bal>.1){float on=k<.45?1.:lines(u,cw*4.,cw*2.,px),sl=lines(v+.16,fh,.26,py)*on,ra=lines(v-.1,fh,1.0,py)*on;c=mix(c,c*.78+sky*.16+paint(vec3(150.,160.,172.))*(top+low)*.10,ra*.7);return mix(c,paint(vec3(244.,240.,230.))*(top*.75+low*1.1),sl);}
 float per=cw*(k<.5?3.:4.),pi_=lines(u+.35,per,.7,px),co=lines(v+.5,fh*(k<.3?6.:8.),.6,py)*step(fh,v),sh=lines(v+1.1,fh*(k<.3?6.:8.),.6,py)*step(fh,v);
 if(f.style==2.||f.style==5.||k<.4)c=mix(c,al*(top+low)*1.12,pi_*.8);return mix(c*(1.-.35*sh),al*(top*1.1+low*1.2),co*.8);}
// the glass wall she flies along: how much of a pane the picture is smeared over. She passes half a pane from one picture to the next, so close to her every upright joint must be drawn as its mean over that way, or the wall flashes. 0 where it moves slowly
float swept(vec3 n,vec3 V,float dist,float cw){vec3 s=uEye-uPEye,T=vec3(n.z,0.,-n.x);vec2 q=vA.xy/vA.w-vB.xy/vB.w;float way=abs(dot(s,T)+dot(s,n)*dot(V,T)/max(-dot(V,n),.07));float a=length(q)*.5;/* one whole pane is the way whose mean is even: with less, single joints stand as dark bars at other places in every picture */return mix(min(way/cw*2.,2.)*smoothstep(.02,.07,a),1.,smoothstep(.10,.22,way/cw)*smoothstep(.0015,.006,a))*step(.5,uJ);}
vec3 front(vec3 n,vec3 V,float dist,float hg,vec4 m,vec3 al,float gw){
 Fr f=decode(vS.w);float seed=vS.x*977.,fh=vS.y,cw=vS.z,g0=vG,u=vU.x,v=vU.y;if(uFarB>.5&&f.style==1.&&f.bal<.1)f.bal=1.1;float px=fwidth(u),py=fwidth(v);vec2 a=vec2(u/cw,v/fh),gx=dFdx(a),gy=dFdy(a);
 float ground=step(v,g0),j=ground>.5?0.:1.+floor((v-g0)/fh),fy=ground>.5?v:v-g0-(j-1.)*fh,H=ground>.5?g0:fh,i=floor(u/cw),x=u-i*cw,ww,sill,head,rec,strip;pattern(f,seed,cw,ground,ww,sill,head,rec,strip);if(gw>.5){ww=cw-.05;sill=hh(0.,j,seed)<.3?.12:.62;head=.30;rec=0.;strip=0.;}
 float x0=(cw-ww)*.5,wh=H-sill-head,run=gw>.5?swept(n,V,dist,cw):0.,pw=px+run*cw,cu=lines(u-x0,cw,ww,pw),cv=ground>.5?clamp((min(v+py*.5,sill+wh)-max(v-py*.5,sill))/max(py,1e-4),0.,1.):lines(v-g0-sill,fh,wh,py),cov=cu*cv*step(0.,v),lod=clamp(log2(max(px/cw,py/fh)*3.4),0.,1.),dim=max(smoothstep(.055,.17,max(px/cw,py/fh)),min(run*2.,1.));
 vec3 T=normalize(vec3(n.z,0.,-n.x)+1e-5),d=vec3(dot(V,T),V.y,max(-dot(V,n),.07)),top,low;lights(n,m.w,hg,top,low);
 float ux=dFdx(u),uy=dFdy(u),bend=abs(ux)>abs(uy)?dot(dFdx(n),T)/ux:dot(dFdy(n),T)/(abs(uy)<1e-7?1e-7:uy);   // how much the wall turns to the metre
 // the slab above keeps off the sky, the slab below the light of the street: every floor runs from cool at its foot to warm under the next slab
 float o1=j<.5?0.:reach(f,j,vS.x),o2=reach(f,j+1.,vS.x),hi=1.,lo=1.;
 if(f.bal>.1){float q=H-fy,r=smoothstep(.25,.7,py/H),mean=(sqrt(H*H+f.bal*f.bal)-f.bal)/H;hi=mix(q/sqrt(q*q+o2*o2+1e-4),mean,r);lo=mix(o1>0.?fy/sqrt(fy*fy+o1*o1):1.,mean,r);}
 else hi=1.-.45*exp(-(H-fy)*7.)*(1.-smoothstep(.05,.2,py));
 vec3 E=top*(.14+.86*hi)+low*(.12+.88*lo),wl=v<0.?podium(u,v,hg,top,low,seed,px,py):skin(al,f,u,v,fy,H,cw,ground,seed,px,py,hg)*E;
 if(gw>.5)wl=mix(al*(top+low)*.5,glassRefl(n,u,v,envAt(reflect(V,n),1.)),.72);
 // a frame of pale stone round single windows, with a sill; painted shutters where a house has no real ones
 if(gw<.5&&ground<.5&&v>0.&&strip<.5&&(f.style<.5||f.style==5.||f.style==2.&&ww<.65*cw)){float cu2=lines(u-x0+.15,cw,ww+.30,px),cv2=lines(v-g0-sill+.20,fh,wh+.38,py),s_=clamp(cu2*cv2-cov,0.,1.),ne=1.-smoothstep(.02,.06,max(px,py)),so=fy-sill;vec3 fr=paint(vec3(228.,220.,204.))*E*(1.-.25*ne*smoothstep(.0,.03,-abs(so+.02)+.03))*(so<0.?1.12:1.);
  wl=mix(wl*(1.-.30*ne*step(so,-.20)*exp(-max(-so-.20,0.)*9.)*cu2),fr,s_/max(1.-cov,1e-3));
  if(f.style<.5&&f.bal>.02){float sw=ww*.48,sh=max(lines(u-x0+sw+.05,cw,sw,px),lines(u-x0-ww-.05,cw,sw,px))*cv,k=fract(seed*.531);vec3 sc=k<.3?paint(vec3(58.,88.,72.)):k<.55?paint(vec3(66.,84.,112.)):k<.75?paint(vec3(122.,72.,54.)):paint(vec3(150.,146.,136.));wl=mix(wl,sc*E*(.80+.40*mix(.5,fract((v-g0)/.06),1.-smoothstep(.015,.04,py))),sh/max(1.-cov,1e-3));}}
 // under both ends of every sill the rain has left its run
 if(ground<.5&&v>0.&&sill>.3&&gw<.5&&px<.10){float h=hh(i,j,seed+91.),h2=fract(h*53.),a=min(x-x0+.13,1e3),b=x-x0-ww-.13,wd=.022+.022*h2,q=max(sill-.20-fy,0.),e1=exp(-a*a/(wd*wd+px*px*.3)),e2=exp(-b*b/(wd*wd+px*px*.3));wl*=1.-.42*(1.-smoothstep(.04,.10,px))*step(fy,sill-.19)*(e1*step(h,.75)*exp(-q/(.20+.7*h2))+e2*step(.3,h)*exp(-q/(.75-.5*h2)))-.10*(1.-smoothstep(.04,.10,px))*step(fy,sill-.19)*lines(u-x0,cw,ww,px)*exp(-q*2.2);}
 // the panels between the windows of an upright strip are dark
 if(strip>.5&&ground<.5)wl=mix(wl,paint(vec3(74.,80.,92.))*E*1.1+envAt(reflect(V,n),3.)*.05,cu*(1.-cv));
 // light of the windows: from the table, one stairwell burns all night
 vec3 B=board(seed,f.fine*.62+.12*step(f.style,1.5)),hue=homely(seed),L=winAt(vec2(a.x,ground>.5?.5:(v-g0)/fh+1.),vec2(px/cw,py/fh),B,gx,gy)*hue;
 float is=floor(hh(9.,1.,seed)*6.+1.),stair=step(f.style,2.5)*(1.-f.shop*ground)*step(hh(9.,2.,seed),.6)*lines(u-is*cw,1e4,cw,px);L=mix(L,vec3(.80,.72,.54),stair*.9);
 if(f.shop*ground>.5)L=mix(vec3(1.,.80,.55),vec3(1.,.95,.86),step(.5,hh(i,3.,seed)))*(.55+.75*mix(.6,hh(i,4.,seed),1.-lod));
 if(fh>5.)L=vec3(1.,.72,.42)*(.62+.55*hh(floor(i),j,seed))*step(hh(i,j,seed+2.),.86);
 vec3 rf=reflect(V,normalize(n+(T*(hh(i,j,seed+5.)-.5)+vec3(0.,hh(i,j,seed+8.)-.5,0.))*.022*(1.-lod)));float an=max(length(fwidth(reflect(V,n))),1e-5),F=.15+.85*pow(1.-min(d.z,1.),5.);vec3 sky=envAt(rf,max(log2(an*230.),2.*lod)),fc=f.style<.5||f.style>3.5?paint(vec3(222.,214.,198.)):paint(vec3(70.,74.,84.));
 vec3 farw=mix(L*.62+vec3(.012,.015,.024),sky,F);farw=mix(farw,fc*E,.13);
 vec3 win=farw;
 if(lod<1.&&cov>.002){float ox=clamp(x-x0,0.,ww),oy=clamp(fy-sill,0.,wh);vec2 q=vec2(ox,oy);
  if(abs(bend)>.02){float a=clamp((ox-ww*.5)*bend,-.9,.9),sa=sin(a),ca=cos(a);vec3 nc=n*ca-T*sa,tc=T*ca+n*sa;d=vec3(dot(V,tc),V.y,max(-dot(V,nc),.07));q=vec2(ww*.5+sa/bend,oy)-d.xy/d.z*(1.-ca)/bend;q.x=clamp(q.x,0.,ww);}
  q+=d.xy/d.z*rec;
  if(q.x<0.||q.x>ww||q.y<0.||q.y>wh)win=mix(al,paint(vec3(236.,228.,210.)),.55)*((top*.55+low*.65)*(q.y>wh?.45:q.y<0.?1.10:.80)+L*(q.y<0.?.40:.24));
  else{float r0=hh(i,j,seed),r1=hh(i+31.,j,seed+3.);bool on=max(L.r,L.b)>.05;vec3 rl=on?L:vec3(.018,.024,.042)*(1.+5.*low),rm=rl*ROOM,rc=dim>=1.?rm:f.shop*ground>.5?shopIn(q,d,ww,wh,sill,H,i,seed,rl,px,py):room(q,d,f,ww,wh,x0,cw,sill,H,ground,rl,r0,r1,px,py);rc=mix(rc,rm,dim);
   if(gw<.5&&on&&r0<.12)rc*=vec3(.42,.62,1.25)*(f.fine>.5?.70+.62*n2(vec2(uT*.55+r1*50.,r0*90.)):1.);   // somebody has only the screen on; near by one sees its light change, slowly
   float ax=px*1.1+1e-4,ay=py*1.1+1e-4,sx=px*1.5+1e-4,sy=py*1.5+1e-4;
   // now and then a cat sits on the sill and looks out, or a plant stands there
   if(on&&fract(r1*23.)<.16+.20*f.fine){float cx=mix(.25,.75,fract(r0*71.))*ww,X=(ox-cx)/.17,Y=(oy-.02)/.17,cat=step(.5,fract(r1*37.)),b=max(step(length(vec2(X,(Y-.75)/1.15)),.72),step(length(vec2(X-.05,Y-2.05)),.50));
    b=max(b,step(abs(abs(X-.05)-.30)+max(Y-2.35,0.)*.5,.17)*step(Y,2.85)*step(2.2,Y));float at_=step(0.,ox)*step(0.,Y);vec4 pl=potted(vec2(ox-cx,oy-.02)*2.4,fract(r0*131.)+.01,max(px,py)*2.6);
    rc=mix(rc,cat>.5?vec3(.02,.016,.018):pl.rgb*(L*.9+low*.5+top*.4),at_*(cat>.5?b:pl.a));}
   // curtains hang in folds beside or before the window and glow with the light behind them; blinds are let down to one height or another
   if(f.shop*ground<.5){float k=fract(r0*97.),cl=k<.60?.10+fract(r1*31.)*.32:0.,cr=k<.60?.10+fract(r1*43.)*.32:k<.70?1.:0.,fold=.74+.26*sin(q.x*27.+r0*60.+2.*n2(vec2(q.x*5.,r0*9.)))*(1.-smoothstep(.04,.1,px)),cm=max(clamp((ww*cl-q.x)/sx+.5,0.,1.)*step(.001,cl),clamp((q.x-ww*(1.-cr))/sx+.5,0.,1.)*step(.001,cr));
    vec3 cc=mix(vec3(.92,.86,.74),mix(vec3(.72,.40,.30),vec3(.52,.60,.66),step(.5,fract(r1*61.))),step(.68,fract(r1*51.)));rc=mix(rc,cc*fold*(on?L*.62:(top+low)*.16),cm*.94);
    if(k>.84){float yl=wh*(1.-fract(r1*67.));rc=mix(rc,(on?L*.50:(top+low)*.14)*vec3(.95,.91,.82)*(1.-.40*lines(q.y,.055,.016,py)),clamp((q.y-yl)/sy+.5,0.,1.));}}
   // frame and bars
   // each by its true share of a pixel and a half: thin bars turn pale with distance instead of going on and off
   float bp=max(.9,ww/3.),fr=max(f.style<.5?lines(q.x-ww*.5+.035,1e4,.07,sx):lines(q.x+.035,bp,.07,sx),max(1.-lines(q.x-.06,1e4,ww-.12,sx),1.-lines(q.y-.06,1e4,wh-.12,sy)));
   if(f.style<.5||f.style==5.)fr=max(fr,lines(q.y-wh*.70+.03,1e4,.06,sy));if(gw>.5)fr=max(1.-lines(q.y-.05,1e4,wh-.10,sy),lines(q.x+.02,1e4,.04,sx)*(1.-run));
   if(gw>.5){rc=mix(rc,fc*E,fr);float Y=dot(rc,vec3(.3,.55,.15));rc*=min(1.,(.065+(Y-.065)*.08)/max(Y,1e-4));rc=mix(vec3(.018,.018,.024),rc,smoothstep(3.,16.,dist)*(1.-.92*min(run,1.)));/* nor where they rush past one after the other; */ /* no lit room flashes by when a pane is within reach */win=mix(rc*.9,glassRefl(n,u,v,sky),min(.92,.42+.55*pow(1.-d.z,2.))*(1.-fr*.8));}
   else win=mix(mix(rc,sky,F),fc*E*.95+fc*L*.05,fr);}
  win=mix(win,farw,lod);}
 // lamps on the wall, what the lit rooms throw on the piers
 if(f.fine>.5&&ground<.5&&v>0.)wl+=al*vec3(1.,.70,.40)*sconce(u,fy,cw,px,py)*(1.-smoothstep(1e-4,2e-3,length(fwidth(n))));
 vec3 c=mix(wl,win,cov);
 if(uFarB>.5&&v>g0)c=farther(c,f,al,top,low,sky,seed,u,v-g0,fh,cw,px,py);
 // warm floodlights at the foot and under the eaves of some houses
 float gr=step(5.,fh),fl=max(gr,step(hh(5.,2.,seed),f.style<.5?.28:f.style==5.?.75:.10))*step(0.,v);if(fl>0.){float s=fwidth(u)/(cw*2.),b=fract(u/(cw*2.))-.5;c+=al*vec3(1.,.76,.48)*(1.-.75*cov)*(gr>.5?.10+.52*exp(-max(v,0.)*.10)+.46*exp(-(v<g0?v:v<11.6?v-g0:v-11.6)*.42):.80*exp(-max(v,0.)*.14)+.04)*mix(.30+1.05*exp(-18.*b*b),.72,smoothstep(.12,.4,s));}
 return c;}
// one window of a dormer, a turret or a lift house: frame and bars, the evening in the glass, behind it a small room. vU: metres from its lower left corner, vS: (seed, width, height, light: 0 dark, 1 warm, 2 pale, 3 a lantern room), vG: panes side by side
vec3 casement(vec3 n,vec3 V,float hg,vec4 m,vec3 al){float w=vS.y,h=vS.z,sd=floor(vS.x*977.),px=fwidth(vU.x),py=fwidth(vU.y),r0=hh(1.,2.,sd),r1=hh(2.,2.,sd);vec3 T=normalize(vec3(n.z,0.,-n.x)+1e-5),d=vec3(dot(V,T),V.y,max(-dot(V,n),.07)),top,low;lights(n,m.w,hg,top,low);
 vec3 L=vS.w<.5?vec3(0.):vS.w<1.5?mix(vec3(1.,.64,.34),vec3(1.,.80,.54),r0)*(.50+.55*r1):vS.w<2.5?vec3(.86,.93,1.)*.6:vec3(1.,.74,.44)*.95,E=top+low,rf=reflect(V,normalize(n+vec3(r0-.5,r1-.5,0.)*.03)),sky=envAt(rf,log2(max(length(fwidth(rf)),1e-5)*230.)),fc=al*E;
 float F=.13+.87*pow(1.-min(d.z,1.),5.),lod=clamp(log2(max(px/w,py/h)*5.),0.,1.);vec3 far_=mix(mix(L*.60+vec3(.010,.013,.022),sky,F),fc+al*L*.10,.20),c=far_;
 if(lod<1.){vec2 q=vU+d.xy/d.z*.09;float sx=px*1.5+1e-4,sy=py*1.5+1e-4;
  if(q.x<0.||q.x>w||q.y<0.||q.y>h)c=al*(E*.55+L*.30);
  else{Fr f=decode(0.);vec3 rc=room(q,d,f,w,h,.5,w+1.,.7,h+1.,0.,vS.w>.5?L:vec3(.018,.024,.042)*(1.+3.*low.r),r0,r1,px,py);
   if(vS.w<2.5){float k=.12+.30*r1,cm=max(step(q.x,w*k),step(w*(1.-k*fract(r0*7.)*1.4),q.x)),fold=.76+.24*sin(q.x*31.+r0*50.)*(1.-smoothstep(.04,.1,px));rc=mix(rc,mix(vec3(.92,.86,.74),vec3(.70,.42,.32),step(.7,fract(r1*51.)))*fold*(vS.w>.5?L*.62:E*.16),cm*.93);}
   float pw=w/max(vG,1.),fr=max(lines(q.x+.028,pw,.056,sx)*step(pw*.5,q.x)*step(q.x,w-pw*.5),max(1.-lines(q.x-.055,1e4,w-.11,sx),1.-lines(q.y-.055,1e4,h-.11,sy)));
   fr=max(fr,lines(q.y-h*.66+.022,1e4,.044,sy));c=mix(mix(rc,sky,F),fc*.95+al*L*.06,fr);}
  c=mix(c,far_,lod);}
 return c;}
// boards one over the other, each turned a little up to the sky, dark gaps between: shutters, screens, grilles. vU: metres from the lower left corner, vS: (seed, width, height, from board to board), vG: width of the frame; below 0: a wall lamp hangs before it (furnish())
vec3 louvres(vec3 al,vec3 n,vec4 m,float hg){float p=vS.w,f=abs(vG),w=vS.y,h=vS.z,px=fwidth(vU.x),py=fwidth(vU.y),u=vU.x,v=vU.y;vec3 top,low,t2,l2;lights(n,m.w,hg,top,low);lights(normalize(n+vec3(0.,.8,0.)),m.w,hg,t2,l2);
 float in_=lines(u-f,1e4,w-2.*f,px)*(lines(v-f,1e4,h-2.*f,py)-lines(v-h*.52,1e4,f*.9,py)),k=(v-f)/p,b=fract(k),near=1.-smoothstep(.25,.6,py/p),gap=mix(.17,smoothstep(.17+py/p,.17-py/p,b)+smoothstep(1.-py/p,1.+py/p,b),near),sh=mix(.86,.52+.68*b,near);
 vec3 wood=mix(al,vec3(dot(al,vec3(.3,.55,.15))),.16)*1.15*(.86+.28*mix(.5,n2(vec2(u*3.+vS.x*50.,floor(k)*7.3)),near))*(1.-.10*n2(vec2(u*9.,v*1.3)+vS.x*90.)),E=mix(top+low,mix(top+low*1.15,t2+l2,.55)*sh*(1.-gap*.88),in_);
 // the frame throws a little shade on the boards
 E*=1.-.35*in_*max(exp(-max(h-f-v,0.)*14.),exp(-max(w-f-u,0.)*16.)*.6);
 if(vG<0.){float dx=u-.14,dy=v-1.79,r=.1225+dx*dx+dy*dy;E+=vec3(1.,.70,.40)*.13/(r*sqrt(r))*mix(1.,sh*(1.-gap*.9)*1.1,in_);}
 return wood*E;}
// the front of a cooling unit: a round grille, the fan behind it, slots beside it. vS: (seed, width, height, -)
vec3 cooler(vec3 al,vec3 li){float px=max(fwidth(vU.x),fwidth(vU.y)),R=vS.z*.41;vec2 q=vU-vec2(vS.z*.52,vS.z*.5);float r=length(q),in_=smoothstep(R+px*.6,R-px*.6,r),near=1.-smoothstep(.02,.05,px),bl=.5+.5*sin(atan(q.y,q.x)*3.+r*8.+vS.x*20.),sl=lines(vU.y-.03,.05,.02,fwidth(vU.y))*step(vS.z+.02,vU.x)*step(vU.x,vS.y-.05);
 vec3 c=al*li*(1.-.55*sl),g=al*li*mix(.30,(.05+.22*bl)*(1.-lines(r,.036,.008,px))+lines(r,.036,.008,px)*.8,near);c=mix(c,g,in_);return c*(1.-.4*smoothstep(.03+px,.0,abs(r-R)));}
// top and underside of a balcony (uv: metres along the wall, metres from it; vG: floor, +1000 underneath): the light of the rooms behind it falls out on it, from below comes the street, from above the evening sky
vec3 slab(vec3 al,vec3 n,vec4 m,float hg){Fr f=decode(vS.w);float seed=vS.x*977.,fh=vS.y,cw=vS.z,un=step(500.,vG),j=vG-1000.*un,u=vU.x,s=max(vU.y,.03),px=fwidth(u),py=fwidth(vU.y);
 float o=max(reach(f,un>.5?j+1.:j,vS.x),.3),y1=un>.5?.14:.02,y2=un>.5?fh-.26:fh-.38,E=.5*(s/sqrt(s*s+y1*y1)-s/sqrt(s*s+y2*y2)),e=clamp(s/o,0.,1.),nr=1.-smoothstep(.07,.12,px);vec3 L,top,low;lights(n,m.w,hg,top,low);vec2 g=vec2(max(dFdx(u),px)/cw,0.);if(un<.5){float k=hh(8.,5.,seed);al=k<.36?paint(vec3(182.,172.,158.)):k<.62?paint(vec3(178.,122.,94.)):k<.82?paint(vec3(150.,114.,84.)):paint(vec3(138.,140.,144.));}
 vec3 B=board(seed,f.fine*.62+.12*step(f.style,1.5));
 if(nr<1.)L=winAt(vec2(u/cw,j+.5),vec2(1.),B,g,vec2(0.,g.x))*.80;   // farther off the light of neighbouring rooms runs together
 if(nr>0.){float i=floor(u/cw),ww=.86*cw,x0=.07*cw;vec3 N=vec3(0.);for(float k=-1.;k<1.5;k++){float a=(i+k)*cw+x0-u;N+=winAt(vec2(i+k+.5,j+.5),vec2(.01),B,vec2(0.),vec2(0.))*(atan((a+ww)/s)-atan(a/s))*.3183;}L=nr<1.?mix(L,N,nr):N;}
 vec3 c=al*(un>.5?top*.45*(.3+.7*e)+low*(.30+.70*e)*1.25:(top*(.35+.65*e)+low*.4)*.80)+al*L*homely(seed)*E*1.05;
 if(nr>0.){float ne=1.-smoothstep(.02,.07,max(px,py)),i=floor(u/cw),on=step(hh(i,j+un,seed+61.),.30)*nr,dx=u-(i+.5)*cw,ds=vU.y-o*.52,r2=dx*dx+ds*ds;   // small lamps let into the underside of some balconies, and their pools on the floor below
  if(un>.5){c*=(.88+.24*n2(vec2(u*1.7,vU.y*3.)+seed))*(1.-.35*lines(u,cw,.02,px));c+=vec3(1.,.80,.54)*(3.4*smoothstep(.075+px,.05,sqrt(r2))+.10*exp(-r2*5.))*on;}
  else c=c*(1.-.40*max(lines(u,.60,.012,px),lines(vU.y,.60,.012,py))*nr)*mix(1.,.90+.20*hh(floor(u/.6),floor(vU.y/.6),seed),ne)+al*vec3(1.,.74,.46)*on*.85*exp(-r2*1.1);}
 if(f.fine>.5){float ap=cw*2.,U=u+.35,dx=U-floor(U/ap+.5)*ap,dz=s-.14,q=un>.5?max(fh-2.11,.5):1.85,r=dx*dx+dz*dz+q*q;c+=al*vec3(1.,.70,.40)*.55*q/(r*sqrt(r));}
 return c;}
`;
return{GL:GL.replace(LI,''),LI,windows,code,solid};})();
