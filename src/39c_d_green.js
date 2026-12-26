// 39c_d_green.js: the plants of the city buildings. Every plant is a handful of cards; on each card a twig with many leaves is cut out by a picture that is painted once (GREEN.picture).
// A card (GREEN.STRIDE numbers): root x,y,z, length | where it grows to, width | colour by day, light (0 deep inside - 1 outside, +2 stands in the light of lamps) | face, kind + how far it bends
// kinds: 0 broad leaves, 1 a frond, 2 small leaves, 3 blossoms (colour: theirs, the leaves between them stay green)
const GREEN=(()=>{
const STRIDE=16;
function picture(){const S=512,W=S*2,mk=()=>{const c=document.createElement('canvas');c.width=c.height=W;return c.getContext('2d',{willReadFrequently:true});},A=mk(),C=mk(),R=rng(77),sn=Math.sin,cs=Math.cos;
 A.fillStyle='#000';A.fillRect(0,0,W,W);C.fillStyle='rgb(118,128,0)';C.fillRect(0,0,W,W);let ox=0,oy=0;
 // canvas y is the way up the twig. k: tile; a leaf from x,y at angle a (0: up the twig), length l, half width w, brightness s, b: petal
 const tile=k=>{ox=(k%2)*S;oy=(k>>1)*S;},P=(x,y)=>[ox+x*S,oy+y*S],
 leaf=(x,y,a,l,w,s,b=0,blunt=.35)=>{const ux=sn(a),uy=cs(a),at=(t,o)=>P(x+ux*l*t+uy*o,y+uy*l*t-ux*o);for(const k of[-1,1])for(const X of[A,C]){X.fillStyle=X===A?'#fff':`rgb(${s*(k<0?250:226)|0},${128+k*78*uy*(b?.6:1)|0},${b*255|0})`;X.beginPath();X.moveTo(...at(0,0));X.bezierCurveTo(...at(.22,k*w*1.25),...at(1-blunt,k*w*1.1),...at(1,0));X.closePath();X.fill();}
  if(!b){C.strokeStyle=`rgb(${min(255,s*330)|0},128,0)`;C.lineWidth=max(1,w*S*.09);C.beginPath();C.moveTo(...at(.02,0));C.lineTo(...at(.93,0));C.stroke();}},
 stem=(pts,w,s=.5)=>{for(const X of[A,C]){X.strokeStyle=X===A?'#fff':`rgb(${s*200|0},128,0)`;X.lineWidth=w*S;X.lineCap='round';X.beginPath();pts.forEach((p,i)=>i?X.lineTo(...P(...p)):X.moveTo(...P(...p)));X.stroke();}};
 // behind the leaves in front always some in the shade, so that a twig is not a sieve
 const shade=(n,r,l,w,cx=.5,cy=.5,up=0)=>{for(let i=0;i<n;i++){const a=i*2.39996,q=r*Math.sqrt((i+.5)/n),L_=l*(.8+.4*R());leaf(clamp(cx+sn(a)*q,L_*.7+.03,.97-L_*.7),clamp(cy+cs(a)*q*1.08,.04+L_*.5,.96-L_),up?a*.0+(R()-.5)*2.2:a+(R()-.5),L_,L_*w,.20+.20*R(),0,.35);}};
 // broad leaves up a stem and four side shoots
 tile(0);shade(20,.33,.21,.24,.5,.46,1);stem([[.5,.0],[.49,.35],[.51,.8]],.011);for(const[x,y,X,Y]of[[.49,.10,.26,.44],[.51,.14,.76,.50],[.49,.34,.27,.70],[.51,.38,.73,.76]])stem([[x,y],[X,Y]],.008);
 for(const[bx,by,ax,ay,n]of[[.49,.34,.27,.70,5],[.51,.38,.73,.76,5],[.49,.10,.26,.44,5],[.51,.14,.76,.50,5],[.5,.04,.51,.80,9]])for(let i=0;i<n;i++){const t=(i+.4)/n,s=i%2?1:-1,x=mix(bx,ax,t),y=mix(by,ay,t),d=Math.atan2(ax-bx,ay-by),l=(.27-.07*t)*(.85+.3*R());leaf(clamp(x+s*.008,.06,.94),y,clamp(d+s*(1.12-.55*t)+(R()-.5)*.35,-2,2),min(l,.93-y,s>0?.95-x+.02:x-.05+.02),l*.22,.50+.42*R()*(.5+.5*t)+.08*t,0,.30);if(i===n-1)leaf(x,y,d,min(.24,.94-y),.045,.86,0,.3);}
 // a frond: narrow leaves both ways off one rib
 tile(1);stem([[.5,0],[.5,.95]],.013,.8);for(let i=0;i<30;i++){const t=i/29,y=.06+.87*t,l=.47*Math.pow(sn(PI*min(1,.16+t*.80)),.75);for(const s of[-1,1])leaf(.5,y,s*(1.12-.72*t+(R()-.5)*.10),min(l,(.95-y)*2.2+.05)*(.92+.12*R()),.0165,.42+.50*R(),0,.25);}
 // small leaves on nine thin twigs
 tile(2);shade(70,.40,.115,.27,.5,.55,1);for(let b=0;b<9;b++){const a=(b-4)*.235+(R()-.5)*.12,L_=.90-.055*abs(b-4)-.05*R(),at=t=>[.5+sn(a)*L_*t*(1-.14*t),.02+cs(a)*L_*t];stem([at(0),at(.35),at(.7),at(.97)],.0065,.45);for(let i=0;i<18;i++){const t=.14+.82*i/17,p=at(t),s=i%2?1:-1,l=.100*(.8+.4*R());leaf(clamp(p[0],.10,.90),p[1],a+s*(.95-.35*t)+(R()-.5)*.5,min(l,.97-p[1]),l*.27,.46+.50*R(),0,.42);}leaf(...at(.95),a,.05,.015,.9);}
 // blossoms between a few leaves
 tile(3);shade(34,.36,.20,.24);for(let i=0;i<19;i++){const r=.39*Math.sqrt((i+.3)/19),a=i*2.4,x=.5+sn(a)*r,y=.5+cs(a)*r,q=.066+.022*R(),t0=R()*6,sh=.74+.26*R();for(let j=0;j<5;j++)leaf(x,y,t0+j*1.2566,q,q*.46,sh*(.84+.16*(j%2)),1,.12);for(const X of[A,C]){X.fillStyle=X===A?'#fff':'rgb(235,128,120)';X.beginPath();X.arc(...P(x,y),q*.20*S,0,7);X.fill();}}
 const a=A.getImageData(0,0,W,W).data,c=C.getImageData(0,0,W,W).data,o=new Uint8Array(W*W*4);for(let i=0;i<o.length;i+=4){o[i]=c[i];o[i+1]=c[i+1];o[i+2]=c[i+2];o[i+3]=a[i];}
 const t=tex2D(W,W,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W,W,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.generateMipmap(gl.TEXTURE_2D);return t;}
// the bare card: two columns, four rows, so that it can bend
const CARD=[-1,0,1,0,-1,.36,1,.36,-1,.70,1,.70,-1,1,1,1],CARDI=[0,1,3,0,3,2,2,3,5,2,5,4,4,5,7,4,7,6];
const VS=CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;layout(location=4)in vec4 iD;
out vec3 vP,vN;out vec3 vT;out vec2 vQ;out vec4 vA,vB;flat out vec4 vC;flat out float vK;
void main(){float k=floor(iD.w),b=fract(iD.w),y=aQ.y,l=iA.w;vec3 e=iB.xyz,s=normalize(cross(e,iD.xyz)+vec3(1e-5,0.,0.)),n=normalize(cross(s,e));
 vP=iA.xyz+e*l*y*(1.-.25*b*y)+s*iB.w*.5*aQ.x-n*(b*l*y*y+.10*iB.w*aQ.x*aQ.x*y);vT=s;vN=normalize(n*(1.-.4*b*y)+e*b*y+iD.xyz*.7);vQ=aQ;vC=iC;vK=k;vA=uVP*vec4(vP,1.);vB=uPVP*vec4(vP,1.);gl_Position=vA;}`;
// uMs: the picture being drawn has several samples to the pixel, so the edges of the leaves are shares of it
const FS=pre=>CITYFS+pre+`in vec3 vN;in vec3 vT;in vec2 vQ;in vec4 vA,vB;flat in vec4 vC;flat in float vK;uniform sampler2D uLeaf;uniform float uMs,uJ;
void main(){if(vP.y<uClip)discard;vec4 t=texture(uLeaf,(vec2(mod(vK,2.),floor(vK*.5))+vec2(vQ.x*.485+.5,vQ.y*.97+.015))*.5);if(t.a<(uMs>.5?.10:.42))discard;
 vec3 V=vP-uEye;float dist=length(V);V/=dist;float lit=step(1.5,vC.a),h=clamp(vC.a-2.*lit,0.,1.);vec3 n=normalize(normalize(vN)+vT*(t.g*2.-1.)*.9);if(dot(n,V)>0.)n=-n;
 vec4 m=cmap(vP.xz);float hg=vP.y-m.x;vec3 leafc=vK>2.5?vec3(.052,.105,.034):paint(vC.rgb*255.),al=mix(leafc,vK>2.5?paint(vC.rgb*255.):leafc,t.b);
 // light on this side of the leaf, and what comes through from the other side, yellower
 vec3 e1=hlight(normalize(n+vec3(0.,.25,0.)),m.w,hg),e2=hlight(normalize(vec3(0.,.5,0.)-n),m.w,hg);float deep=mix(.34,1.,h)*(.55+.80*t.r);
 vec3 c=(al*e1*1.25+al*vec3(1.08,1.20,.55)*e2*.75)*deep;
 c+=lit*al*vec3(1.,.80,.52)*deep*(1.25-.55*h)*(1.05-.35*n.y);
 vec3 r=reflect(V,n);c+=envAt(r,4.5)*(.035+.30*pow(1.-abs(dot(V,n)),4.))*(1.-t.b)*mix(.35,1.,h);
 if(uJ>.5)c=damp(c,hg,m.x,dist);o=vec4(clamp(cair(c,vP),0.,64.),uMs>.5?min(1.,t.a*1.2):1.);vel=velo(vA,vB);}`;
return{STRIDE,picture,CARD,CARDI,VS,FS};})();
