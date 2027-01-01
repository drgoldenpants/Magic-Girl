// ---------- the towers of the city: the plan of their floors, how they step back, and a top of its own for every one ----------
// Used by 39c_city_houses.js. TOWERS.plan() gives every residential and glass tower (types 2 and 3) a form: footprint, tiers, kind of top and its light; towers that stand near each other
// never get the same. Everything by chances of its own, so nothing else in the city moves. The tops are real shapes at every distance: they never change, only their finest lines go over to their mean.
const TOWERS=(()=>{
let K=null,R=null,T=null;   // the tools of 39c_city_houses.js; chances and form of the tower being built
// colours of light, the same list as hueC() in the shader; -1: the red of the warning lights
const WARM=0,IVORY=1,COOL=2,TEAL=3,ROSE=4,AMBER=5,VIOLET=6,BLUE=7,RED=-1,HUES=[[1,.66,.34],[1,.84,.62],[.78,.90,1.10],[.22,.85,.78],[1,.36,.48],[1,.50,.15],[.52,.40,1.05],[.22,.46,1.1]];
const STEEL=[158,162,170],PALE=[210,216,226],DARK=[62,64,70],STONE=[226,214,194],BRONZE=[150,112,80],SLATE=[106,109,116],COPPER=[96,160,144],WOODS=[[168,122,84],[140,100,70],[190,150,108]],YEL=[236,176,50];
const pickR=a=>a[min(a.length-1,(R()*a.length)|0)];
// ---- outlines of a floor: edges as ring() in 39c_city_houses.js makes them, u running left to right seen from outside; c: a point from which every edge is seen
function edges(P,c=[0,0]){let s=0;const E=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue;E.push({a,b,u:s,l,flat:a[2]===b[2]&&a[3]===b[3]});s+=l;}E.len=s;E.c=c;return E;}
// corners [x,z,radius] in that order; each corner rounded with its radius, also the inner ones
function outline(C,k=4,c){const n=C.length,Q=C.map((B,i)=>{const A=C[(i+n-1)%n],D=C[(i+1)%n],dir=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l,l];},d=dir(A,B),e=dir(B,D),m=[-d[1],d[0]],o=[-e[1],e[0]],f=Math.acos(clamp(d[0]*e[0]+d[1]*e[1],-1,1)),g=Math.tan(f/2)||1e-6,r=min(B[2]||0,.45*min(d[2],e[2])/g);
  if(r<.05||f<.03)return[[B[0],B[1],...m],[B[0],B[1],...o]];
  const s=d[0]*e[1]-d[1]*e[0]<0?1:-1,x=B[0]-d[0]*r*g-m[0]*r*s,z=B[1]-d[1]*r*g-m[1]*r*s,P=[];for(let j=0;j<=k;j++){const t=j/k,a=sin((1-t)*f),b=sin(t*f),v=[m[0]*a+o[0]*b,m[1]*a+o[1]*b],l=Math.hypot(...v);v[0]/=l;v[1]/=l;P.push([x+v[0]*r*s,z+v[1]*r*s,...v]);}return P;});
 return edges([Q[0].at(-1),...Q.slice(1).flat(),...Q[0]],c);}
const curve=(n,f)=>edges(Array.from({length:n+1},(_,i)=>{const a=-PI+i/n*2*PI,e=1e-3,p=f(a),q=f(a+e),l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[...p,-(q[1]-p[1])/l,(q[0]-p[0])/l];}));
const FOOT={
 rect:(w,d,k)=>outline([[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]],k),
 soft:(w,d,k)=>outline([[-w/2,d/2,5],[w/2,d/2,5],[w/2,-d/2,5],[-w/2,-d/2,5]],k),
 oval:(w,d,k)=>curve(k*7,a=>[sin(a)*w/2,cos(a)*d/2]),
 round:(w,d,k)=>{const r=min(w,d)/2*1.04;return curve(k*7,a=>[sin(a)*r,cos(a)*r]);},
 squircle:(w,d,k)=>curve(k*8,a=>{const c=cos(a),s=sin(a),f=Math.pow(Math.pow(abs(c),3.4)+Math.pow(abs(s),3.4),-1/3.4);return[s*f*w/2,c*f*d/2];}),
 tri:(w,d,k)=>outline([[-w*.56,d*.46,3.4],[w*.56,d*.46,3.4],[0,-d*.66,3.4]],k),
 oct:(w,d,k)=>{const c=min(w,d)*.27,x=w/2,z=d/2;return outline([[-x+c,z],[x-c,z],[x,z-c],[x,-z+c],[x-c,-z],[-x+c,-z],[-x,-z+c],[-x,z-c]],k);},
 hex:(w,d,k)=>outline([[-w*.27,d/2],[w*.27,d/2],[w*.54,0],[w*.27,-d/2],[-w*.27,-d/2],[-w*.54,0]],k),
 lens:(w,d,k)=>{const P=[],x=w*.54,z=d*.5,n=k*3,N=(t,s)=>{const g=-2*t*z/x*s,l=Math.hypot(g,1);return[-g/l*s,1/l*s];};for(const s of[1,-1])for(let i=0;i<=n;i++){const t=(i/n*2-1)*s;const m=N(t,s);P.push([t*x,s*z*(1-t*t),abs(m[0])*Math.sign(t||1e-9),m[1]]);}P.push(P[0]);return edges(P);},
 ell:(w,d,k)=>{const x=w/2,z=d/2,a=w*.46,b=d*.48;return outline([[-x,z],[x,z],[x,z-b],[-x+a,z-b],[-x+a,-z],[-x,-z]],k,[-x+a/2,z-b/2]);},
 cross:(w,d,k)=>{const x=w/2,z=d/2,a=w*.21,b=d*.21;return outline([[-x+a,z],[x-a,z],[x-a,z-b],[x,z-b],[x,-z+b],[x-a,-z+b],[x-a,-z],[-x+a,-z],[-x+a,-z+b],[-x,-z+b],[-x,z-b],[-x+a,z-b]],k);},
 notch:(w,d,k)=>{const x=w/2,z=d/2,a=w*.30,b=d*.32;return outline([[-x,z],[x-a,z],[x-a,z-b],[x,z-b],[x,-z],[-x+a,-z],[-x+a,-z+b],[-x,-z+b]],k);},
 trap:(w,d,k)=>outline([[-w*.5,d*.5],[w*.34,d*.5],[w*.5,-d*.5],[-w*.40,-d*.5]],k)};
// moved and turned
function shift(E,x,z,a=0){if(!x&&!z&&!a)return E;const c=cos(a),s=sin(a),f=p=>[c*p[0]+s*p[1]+x,-s*p[0]+c*p[1]+z,...(p.length>2?[c*p[2]+s*p[3],-s*p[2]+c*p[3]]:[])];const o=E.map(e=>({...e,a:f(e.a),b:f(e.b)}));o.len=E.len;o.c=f(E.c);return o;}
// the bays of a facade: whole ones between two corners, so windows never run round an edge
function bays(E,bay,S){const G=[];for(const e of E){const g=G.at(-1);if(g&&!e.flat&&!g.flat)g.e.push(e),g.l+=e.l;else G.push({flat:e.flat,e:[e],l:e.l});}
 if(G.length>1&&!G[0].flat&&!G.at(-1).flat){const g=G.pop();G[0].e.unshift(...g.e);G[0].l+=g.l;}let n=0;for(const g of G){const m=max(1,Math.round(g.l/bay)),w=g.l/m;let u=n*w;for(const e of g.e){e.S=[S[0],S[1],w,S[2],S[3]];e.q=u;u+=e.l;}n+=m;}return E;}
function facade(E,y0,y1,col,mat,base){for(const e of E){const{a,b,l,q,S}=e;K.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[[a[2],0,a[3]],[b[2],0,b[3]],[b[2],0,b[3]],[a[2],0,a[3]]],[[q,y0-base],[q+l,y0-base],[q+l,y1-base],[q,y1-base]],col,mat,S);}}
// ---- roofs and terraces: uv = metres along the edge, metres from it. kind 0 paving, 1 boards, 2 lawn with a path, 3 pale membrane, 4 dark felt; lit: how many of the small lamps in the parapet are on
const DECK=[[176,168,158],[172,128,92],[70,104,58],[184,180,172],[92,90,92]];
function deck(E,y,kind=0,lit=.3,rim=true,col){const c=E.c,S=[T.seed,kind,K.angle(),lit,0];const N=E.length,dir=q=>Math.atan2(q.b[1]-q.a[1],q.b[0]-q.a[0]),round=E.every((e,i)=>{const t=abs(dir(E[(i+1)%N])-dir(e));return min(t,2*PI-t)<.26;});E.forEach(e=>{const{a,b,u,l}=e,h=abs((c[0]-a[0])*a[2]+(c[1]-a[1])*a[3])||1,m=((c[0]-a[0])*(b[0]-a[0])+(c[1]-a[1])*(b[1]-a[1]))/l,o=round?u:-l/2,free=l-4.7/Math.sin(Math.atan2(h,clamp(min(m,l-m),.1,1e3)));
  K.quad([[c[0],y,c[1]],[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]]],[0,1,0],[[o+m,h],[o,0],[o+l,0],[o+m,h]],col||DECK[kind],15,round?S:[S[0],S[1],S[2],S[3],free>.01?free:-1]);});
 if(rim){const s=E===T.top&&T.skirt||.35;K.band(E,y-s,1+s,.14,T.trim,undefined,1);}}
// is x,z inside, at least m metres from every edge
function inside(E,x,z,m=0){let n=0,d=1e9;for(const{a,b,l}of E){const X=b[0]-a[0],Z=b[1]-a[1],t=clamp(((x-a[0])*X+(z-a[1])*Z)/(l*l));d=min(d,Math.hypot(x-a[0]-X*t,z-a[1]-Z*t));if((a[1]>z)!==(b[1]>z)&&x<a[0]+(z-a[1])/Z*X)n^=1;}return n&&d>=m;}
// up to n places inside, none nearer than g to another
function places(E,n,m,g){const P=[],w=E.reduce((s,e)=>max(s,abs(e.a[0]-E.c[0]),abs(e.a[1]-E.c[1])),0);for(let i=0;i<n*14&&P.length<n;i++){const x=E.c[0]+(R()*2-1)*w,z=E.c[1]+(R()*2-1)*w;if(inside(E,x,z,m)&&!P.some(p=>Math.hypot(p[0]-x,p[1]-z)<g))P.push([x,z]);}return P;}
// ---- small parts
const glow=(x,y,z,r,h,k=1)=>K.light(x,y,z,r,h<0?[1,.045,.03]:HUES[h],k);
const haze=(y,r,k=1)=>{if(T.hue>=0)K.light(0,y,0,r*.8,HUES[T.hue],.075*k,1);};
const red=(x,y,z,r=.42,k=5)=>glow(x,y,z,r,RED,k);
// a bar between two points
function beam(p,q,t,col=STEEL,mat=9,S,t2=t){const e=V.norm(V.sub(q,p)),s=V.norm(V.cross(e,abs(e[1])>.9?[1,0,0]:[0,1,0])),n=V.cross(s,e),l=V.len(V.sub(q,p)),a=t/2,b=t2/2,at=(o,i,j)=>V.add(o,V.add(V.mul(s,i*a),V.mul(n,j*b)));
 for(const[i,j,k,m,N]of[[-1,1,1,1,n],[1,1,1,-1,s],[1,-1,-1,-1,V.mul(n,-1)],[-1,-1,-1,1,V.mul(s,-1)]])K.quad([at(p,i,j),at(q,i,j),at(q,k,m),at(p,k,m)],N,[[0,0],[0,l],[t,l],[t,0]],col,mat,S);}
// stone or metal lit from its foot: strength, metres until it fades to a third, metres from lamp to lamp, colour
const up=(I,l,s,h)=>[I,l,s,h,0];
// a tree: a trunk and one to four round heads of twigs, or a slim one, or a palm. The chances it takes from R are the same as ever
function tree(x,y,z,h,o={}){const c=pickR([[62,88,48],[78,100,52],[54,78,54],[92,106,58]]),q=(Math.abs(Math.sin(x*12.7+z*7.9+h*31))*977)%1,full=T.leafy&&T.full,k=T.leafy?(full?1:.55):.34;if(T.leafy){if(!o.slim)R();}else if(!o.one){R();R();}
 if(q<.26&&!o.slim&&h>2.2){const t=h*.86;for(let i=0;i<3;i++)K.box(x+i*h*.012,y+t*i/3,z,h*.045-i*.012*h*.6+.05,t/3+.03,h*.045-i*.012*h*.6+.05,[112,92,72],1,i);K.lit(20);for(const[f,u]of[[1,0],[.8,.07]])K.fern(x+.02*h,y+t+h*u*.4,z,h*.30*f);K.lit(0);return;}
 K.box(x,y,z,h*.05+.06,h*.46,h*.05+.06,[92,70,54]);K.lit(20);if(o.slim)K.foliage(x,y+h*.22,z,h*.17,{n:34*k|0,tall:2.7,kind:2,col:c.map((v,i)=>v*[.72,.66,.74][i])});
 else{// the crown: a dark heart and clumps of leaves on the ends of the boughs, each of its own size, height and green, with gaps between them and twigs that stand out
  const H=i=>{const a=Math.sin(q*91.7+i*78.233)*43758.5453;return a-Math.floor(a);},N=k>.8?7:k>.4?5:3,wide=.85+.4*H(1),G=c.map((v,i)=>v*[.70,.62,.72][i]);
  K.foliage(x,y+h*.40,z,h*.17,{n:max(5,13*k|0),tall:1.1,kind:0,col:G.map(v=>v*.66)});
  for(let i=0;i<N;i++){const a=H(2)*6.3+i*2.39996,t=(i+.5)/N,o=h*wide*(.27-.16*t)*(.75+.5*H(10+i)),r=h*(.115+.075*H(20+i)),yy=y+h*(.33+.40*t+.10*(H(30+i)-.5)),X=x+cos(a)*o,Z=z+sin(a)*o;
   K.foliage(X,yy,Z,r,{n:max(5,(12+5*H(40+i))*k|0),tall:.62+.45*H(50+i),kind:H(3)<.5?0:2,col:G.map(v=>v*(.78+.50*H(60+i)))});
   if(k>.4)for(let m=0;m<2;m++){const b=a+(H(70+i*2+m)-.5)*2.4,u=[cos(b)*.8,.25+.6*H(90+i+m),sin(b)*.8];K.twig([X+u[0]*r*.8,yy+r*.4,Z+u[2]*r*.8],u,[cos(b)*.6,.8,sin(b)*.6],h*.085,h*.055,2,G.map(v=>v*1.15),.75,.2);}}}K.lit(0);}
function hedge(x,y,z,w,d,h=.9,a=0){K.box(x,y,z,w,.45,d,[150,142,132],1,a);K.lit(20);const col=pickR([[54,80,46],[66,90,52],[50,74,54]]);K.box(x,y+.45,z,w-.12,h-.45,d-.12,col,7,a);if(T.leafy){const l=max(w,d),n=Math.round(l/.42),ca=cos(a),sa=sin(a),s=min(w,d);for(let i=0;i<n;i++)for(const k of s>1.2?[-1,0,1]:[-1,1]){const u=((i+.5)/n-.5)*(l-.2),v=k*(s*.5-.12),X=w>=d?u:v,Z=w>=d?v:u,ox=w>=d?0:k,oz=w>=d?k:0;K.twig([x+ca*X+sa*Z,y+h-.16-.10*(i*7%3)/2,z-sa*X+ca*Z],[(ca*ox+sa*oz)*.7+((i*5%7)/7-.5)*.5,.8,(-sa*ox+ca*oz)*.7+((i*3%7)/7-.5)*.5],[(ca*ox+sa*oz)*.9,.7,(-sa*ox+ca*oz)*.9],.52,.40,2,col,.75,.2);}}K.lit(0);}
// rows of solar panels on a flat roof, tilted to the south, on low frames; they leave the middle free
function solar(E,y,k){const w=T.w*.5,d=T.d*.5,n=Math.floor(d*2*.62/2.1);for(let i=0;i<n;i++){const z=(i-(n-1)/2)*2.1;for(const s of[-1,1]){const x0=s*max(1.9,w*.16),x1=s*w*(.50+.10*(k*7%1)),m=(x0+x1)/2,l=abs(x1-x0);if(l<2||!inside(E,x1,z+.8,.5)||!inside(E,x1,z-.8,.5))continue;const c=cos(.42),q=sin(.42),P=(u,v)=>[m+u*l/2,y+.42+v*.78*q,z-v*.78*c];
   K.quad([P(-1,-1),P(1,-1),P(1,1),P(-1,1)],[0,c,q],[[0,0],[l,0],[l,1.56],[0,1.56]],[40,50,88],14,[T.seed,2,1.02,0,0]);K.box(m,y,z+.70,l,.12,.08,STEEL,9);K.box(m,y,z-.70,l,.70,.06,STEEL,9);}}}
// the fan in a cooling tower: seven blades, a hub, a ring
function fan(x,y,z,r){for(let i=0;i<7;i++){const a=i/7*6.283;K.box(x+sin(a)*r*.54,y,z+cos(a)*r*.54,r*.24,.05,r*.86,[118,124,134],9,a);}K.turned(x,y-.05,z,[[r*.20,0],[r*.20,.2],[0,.26]],DARK,9,10);}
function unit(x,y,z,a=0,s=1){K.box(x,y+.25,z,2.0*s,1.35*s,1.6*s,[170,174,182],9,a);K.box(x,y+.25+1.35*s,z,1.3*s,.16,1.3*s,DARK,9,a);}
function lift(x,y,z,w=3.6,h=3.4,d=3.2){K.box(x,y,z,w,h,d,[188,182,172]);K.box(x,y+h,z,w+.4,.22,d+.4,STEEL,9);K.box(x,y+.1,z+d/2+.02,1,2.1,.06,[255,218,160],6,0,1);glow(x,y+2.5,z+d/2+.35,.12,WARM,5);}
function tank(x,y,z,r=1.7,h=3){for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])K.box(x+a*r*.6,y,z+b*r*.6,.2,2,.2,DARK,9);K.turned(x,y+2,z,[[r,0],[r,h],[r*1.08,h+.05],[0,h+1.1]],[132,100,76],1,12);for(const k of[.25,.6,.9])K.turned(x,y+2+h*k,z,[[r+.05,0],[r+.05,.12]],DARK,9,12);}
function dish(x,y,z,r,a=0){K.box(x,y,z,.18,1.3,.18,DARK,9);K.turned(x,y+1.3,z,[[0,0],[r*.6,r*.18],[r,r*.5]],PALE,9,12);}
// a window cleaning crane, folded: a foot on rails, an arm along the roof
function gondola(x,y,z,a,l=9){const c=cos(a),s=sin(a);K.box(x,y,z,2.2,1.5,2.2,[196,190,176],9,a);K.box(x,y+1.5,z,1.1,1.6,1.1,STEEL,9,a);beam([x-c*2.4,y+3.2,z+s*2.4],[x+c*l,y+4.2,z-s*l],.5,PALE);beam([x+c*l,y+4.2,z-s*l],[x+c*l,y+2.6,z-s*l],.16,DARK);K.box(x+c*l,y+1.9,z-s*l,.8,.8,2.4,[200,120,60],9,a);}
// bulbs on a wire from p to q, sagging
function bulbs(p,q,sag=.9,h=WARM){const l=V.len(V.sub(q,p)),n=max(3,Math.round(l/(T.full?.7:1.3)));for(let i=0;i<=n;i++){const t=i/n,a=V.mix(p,q,t);K.light(a[0],a[1]-sag*4*t*(1-t),a[2],.085,h<0?[1,.045,.03]:HUES[h],5,.25);}}
const post=(x,y,z,h,t=.12)=>K.box(x,y,z,t,h,t,DARK,9);
function parasol(x,y,z,c){post(x,y,z,2.3,.07);K.turned(x,y+1.95,z,[[1.55,0],[.05,.62]],c,1,8);}
function lounger(x,y,z,a){K.box(x,y+.18,z,.68,.16,1.5,[232,226,214],1,a);K.box(x-sin(a)*.72,y+.3,z-cos(a)*.72,.68,.42,.16,[232,226,214],1,a);}
// a pool with a pale rim, its light and what stands beside it
function pool(x,y,z,w,d,a=0){K.lit(20);K.box(x,y,z,w+1.6,.55,d+1.6,[232,224,208],1,a);K.lit(0);K.box(x,y+.55,z,w,.05,d,[40,196,212],8,a,16);const c=cos(a),s=sin(a),at=(u,v)=>[x+c*u+s*v,z-s*u+c*v],col=pickR([[206,84,66],[232,218,186],[62,110,150],[222,170,84]]);
 for(let i=0,n=max(2,Math.floor(w/2.3));i<n;i++){const p=at(-w/2+(i+.5)*w/n,d/2+2.1);lounger(p[0],y,p[1],a);if(i%3===1){const q=at(-w/2+(i+1)*w/n,d/2+2.3);parasol(q[0],y,q[1],col);}}
 for(let i=0,n=max(2,Math.round(w/3));i<=n;i++)for(const k of[-1,1]){const p=at(-w/2+i*w/n,k*(d/2+.55));glow(p[0],y+.62,p[1],.10,k>0?WARM:TEAL,4);}}
// what stands on every ordinary roof, clear of m metres round the edge
function plant(E,y,n=5,m=2.2,o={}){const P=places(E,n+1,m+1.2,4.2);P.forEach(([x,z],i)=>{if(!i&&!o.nolift)lift(x,y,z);else{const k=R();if(k<.55){unit(x-1.1,y,z);unit(x+1.1,y,z);}else if(k<.72)dish(x,y,z,.7+R()*.9);else if(k<.84&&T.H-y<40)tank(x,y,z,1.4,2.4);else{K.box(x,y,z,.12,3+R()*4,.12,DARK,9);K.box(x,y+2.4,z,1,.06,.06,DARK,9);}}});}
function garden(E,y,n,m,hmax=5.5){const P=places(E,n,m,2.9);P.forEach(([x,z],i)=>{const h=(.55+.45*R())*hmax;tree(x,y,z,h,{one:!T.full,slim:R()<.25});if(i%2===0)glow(x+.8,y+.35,z+.6,.12,WARM,4.5);});return P;}
// a shrub in a pot, close to the eye: three clumps of dark leaves of unlike size round thin stems, twigs that stand out, no two alike. q: any number, its own chance
function bush(x,y,z,q){const h=k=>{const a=Math.sin(q*12.9898+k*78.233+T.seed*37.7)*43758.5453;return a-Math.floor(a);},n=T.leafy?(T.full?34:20):12,C=[[34,52,30],[42,58,30],[30,46,34]][h(1)*3|0],t=.72+.55*h(2);
 for(let i=0;i<3;i++)K.box(x+(h(3+i)-.5)*.3,y,z+(h(6+i)-.5)*.3,.045,.35*t+.2,.045,[82,64,48]);K.lit(20);for(let i=0;i<4;i++){const a=h(9)*6.3+i*2.2,o=i?.20+.16*h(10+i):0;K.foliage(x+cos(a)*o,y+(i?.10+.42*h(14+i):.12)*t,z+sin(a)*o,(i?.24+.15*h(18+i):.36)*t,{n:i?n*.6|0:n,tall:.75+.7*h(22+i),kind:h(1)<.4?0:2,col:C.map(v=>v*(.82+.4*h(26+i)))});}
 if(T.leafy)for(let i=0;i<9;i++){const a=i*.7+h(30+i)*.6,e=.30+.25*h(40+i);K.twig([x+cos(a)*e*.7,y+(.25+.7*h(50+i))*t,z+sin(a)*e*.7],[cos(a)*.7,.5+.5*h(60+i),sin(a)*.7],[cos(a)*.8,.6,sin(a)*.8],.34+.2*h(70+i),.22,2,C.map(v=>v*1.2),.75,.2);}K.lit(0);}
// a great roof of slate: also its round corners have dormers, copper lies over the hips, the gutter and the upper edge carry small lamps, panes lie in the metal of the upper roof. A, B: foot and head of the slope, D: foot of the lantern
function slates(A,B,D,y,h,s,gab){const Y=t=>y+.4+t*(h*.74-.4),up_=(p,t)=>{const kx=mix(1,.70/1.03,t),kz=mix(1,.66/1.03,t);return[p[0]*kx,Y(t),p[1]*kz];};
 // runs of the round parts
 const G=[];for(const e of A){if(e.flat){G.push(null);continue;}const g=G.at(-1);if(g)g.push(e);else G.push([e]);}if(G.length>1&&G[0]&&G.at(-1))G[0].unshift(...G.pop());
 for(const g of G){if(!g)continue;const l=g.reduce((a,e)=>a+e.l,0),n=Math.floor(l/3.6);for(let i=0;i<n;i++){let u=(i+.5)*l/n,e=g[0];for(e of g){if(u<=e.l)break;u-=e.l;}const t=min(1,u/e.l),p=V2(e,t),nx=mix(e.a[2],e.b[2],t),nz=mix(e.a[3],e.b[3],t),a=Math.atan2(nx,nz);
   for(const row of[0,1]){const lit=R()<.5;if(row&&i%2)continue;const k=.10+row*.36;K.dormer(p[0]*(1-k*.30)+nx*1.1,y+.6+h*(.04+row*.33),p[1]*(1-k*.34)+nz*1.1,a,1.05,1.45,2.4,STONE,s,lit?1:0,gab,14,[T.seed,3,.5,0,0]);}}}
 // copper over the hips
 const hip=(a,nx,nz)=>{const p=up_(a,0),q=up_(a,1);beam([p[0]+nx*.06,p[1]+.05,p[2]+nz*.06],[q[0]+nx*.06,q[1]+.05,q[2]+nz*.06],.20,[58,72,72],14,[T.seed,0,.62,0,0]);};A.forEach((e,i)=>{const o=A[(i+1)%A.length];if(e.flat!==o.flat||e.flat&&o.flat&&abs(e.b[2]-o.a[2])+abs(e.b[3]-o.a[3])>.2)hip(e.b,e.b[2],e.b[3]);});
 K.band(A,y+.38,.16,.52,[84,104,98]);K.band(B,y+h*.74-.42,.34,.16,[70,86,84]);
 // hooks that hold the snow, two rows
 for(const t of[.30,.80])for(let u=.7;u<A.len;u+=T.full?1.05:2.1){const p=K.along(A,u),q=up_(p,t);K.box(q[0]+p[2]*.12,q[1],q[2]+p[3]*.12,.34,.16,.07,DARK,9,Math.atan2(p[2],p[3]));}
 // lamps in the gutter, washing up the slate, and under the upper edge
 for(let u=1.2;u<A.len;u+=2.9){const p=K.along(A,u);glow(p[0]+p[2]*.30,y+.72,p[1]+p[3]*.30,.085,WARM,3.2);}
 for(let u=1;u<B.len;u+=2.4){const p=K.along(B,u);glow(p[0]+p[2]*.34,y+h*.74-.5,p[1]+p[3]*.34,.075,IVORY,3);}
 if(!D)return;const y0=y+h*.74+.35,y1=y0+min(2.6,h*.16);
 // panes in the upper roof, warm from below; hatches, pipes and pots along the walk
 for(let i=0,n=max(6,Math.round(B.len/6.5));i<n;i++){const p=K.along(B,(i+.5)/n*B.len),q=K.along(D,(i+.5)/n*D.len),d=[q[0]-p[0],y1-y0,q[1]-p[1]],l=V.len(d),e=V.mul(d,1/l),sd=V.norm(V.cross(e,[0,1,0])),nn=V.cross(sd,e),at=(t,o)=>[p[0]+d[0]*t+sd[0]*o+nn[0]*.14,y0+d[1]*t+sd[1]*o+nn[1]*.14,p[1]+d[2]*t+sd[2]*o+nn[2]*.14],w=min(1.0,l*.13),t0=.36,t1=min(.74,.36+2.9/l),H=l*(t1-t0);
  if(i%3===2){const c=at(.42,0);if(i%2)unit(c[0],c[1]-.2,c[2],Math.atan2(p[2],p[3]),.8);else{K.box(c[0],c[1]-.3,c[2],.5,1.5,.5,STEEL,9);K.turned(c[0],c[1]+1.1,c[2],[[.52,0],[.52,.18],[.06,.5]],DARK,9,8);}}
  else{K.quad([at(t0,-w),at(t0,w),at(t1,w),at(t1,-w)],nn,[[0,0],[w*2,0],[w*2,H],[0,H]],[196,204,216],13,[.5,1.0,H,WARM,y0]);for(const o of[-w,0,w])beam(at(t0,o),at(t1,o),.12,DARK);for(const t of[t0,(t0+t1)/2,t1])beam(at(t,-w),at(t,w),.12,DARK);}}
 const W=T.ring(.655,.615);for(let u=1.5;u<W.len;u+=5.2){const p=K.along(W,u);K.box(p[0]*.97,y0+.05,p[1]*.97,.62,.55,.62,[168,96,70]);bush(p[0]*.97,y0+.55,p[1]*.97,u);glow(p[0]*1.0,y0+1.12,p[1]*1.0,.10,WARM,4);}}
// a slanting roof on posts, seen from above: strips of glass between strips of metal, beams under them that stand out at the eaves, a gutter, bulbs below; P(along, across, height) as in cano(), k0 and k1: heights of its two ends
function sail(P,l,w,k0,k1,y){const at=(u,v,o)=>P(u,v,mix(k0,k1,u/l+.5)+o),n=max(3,Math.round(w/1.7)),b=w/n,m=max(2,Math.round(l/1.5));
 for(let i=0;i<n;i++){const v0=-w/2+i*b+.07,v1=v0+b-.14;const A=[at(-l/2+.25,v1,.07),at(l/2-.25,v1,.07),at(l/2-.25,v0,.07),at(-l/2+.25,v0,.07)];let N=V.norm(V.cross(V.sub(A[1],A[0]),V.sub(A[3],A[0])));if(N[1]<0)N=V.mul(N,-1);
  if(i%3===0)K.quad(A,N,[[0,0],[l-.5,0],[l-.5,b-.14],[0,b-.14]],[196,204,216],13,[.5,1.0,b,WARM,y]);else K.quad(A,N,[[0,0],[l-.5,0],[l-.5,b-.14],[0,b-.14]],i%3===1?[74,96,90]:[34,44,72],i%3===1?14:9,i%3===1?[T.seed,0,.6,0,0]:undefined);
  for(let j=0;j<=m;j++){const u=-l/2+.25+(l-.5)*j/m;beam(at(u,v0,.09),at(u,v1,.09),.05,i%3===0?DARK:STEEL);}}
 for(let i=0;i<=n;i++)beam(at(-l/2,-w/2+i*b,.09),at(l/2,-w/2+i*b,.09),.13,DARK);for(const s of[-1,1]){beam(at(s*l/2,-w/2-.1,.02),at(s*l/2,w/2+.1,.02),.26,BRONZE);beam(at(-l/2,s*w/2,-.02),at(l/2,s*w/2,-.02),.24,BRONZE);}
 for(let i=1;i<n;i+=2){const v=-w/2+i*b;bulbs(at(-l/2+.4,v,-.22),at(l/2-.4,v,-.22),.18);}
 // a long table and benches under it, seen where the glass and the open side let the eye in
 const wood=pickR(WOODS),q=P(1,0,0)[0]!==P(0,0,0)[0]?0:PI/2;for(const v of[-w*.22,w*.22]){const c=at(0,v,0),L=l*.5;K.box(c[0],y+.70,c[2],L,.09,.95,wood,1,q);for(const s of[-1,1]){const e=P(0,v+s*.95,0);K.box(e[0],y+.40,e[2],L,.09,.34,wood,1,q);}for(const t of[-.3,0,.3]){const e=P(L*t,v,0);glow(e[0],y+.95,e[2],.10,AMBER,4);}}}
// a pair of slanting panes in an iron frame, light under them
function lights(x,y,z,l){const g=[.5,1.0,1.1,WARM,y];for(const s of[-1,1]){K.quad([[x-l/2,y+.3,z+s*.85],[x+l/2,y+.3,z+s*.85],[x+l/2,y+.95,z],[x-l/2,y+.95,z]],V.norm([0,.85,s*.65]),[[0,0],[l,0],[l,1.07],[0,1.07]],[196,204,216],13,g);for(let i=0;i<=4;i++)beam([x-l/2+l*i/4,y+.33,z+s*.87],[x-l/2+l*i/4,y+.98,z],.07,DARK);}K.box(x,y,z,l+.2,.3,1.9,STEEL,9);K.box(x,y+.93,z,l+.2,.1,.14,DARK,9);}
// the paved roof round a little dome (at cx, cz, radius r): boards with sofas and a parasol, a clipped garden, panes in the floor, pots along the edge
function court(y,cx,cz,r){const w=T.w,d=T.d,sd=cx>0?-1:1,X=min(6.5,w*.30),Z=min(5,d*.34),bx=sd*(w/2-X/2-1.5),bz=d/2-Z/2-1.6,cush=pickR([[226,216,196],[150,70,58],[70,96,122],[196,150,84]]),free_=(x,z,m)=>Math.hypot(x-cx,z-cz)>r*1.15+m;
 if(free_(bx,bz,2.4)){deck(shift(FOOT.rect(X,Z,3),bx,bz),y+.14,1,.5,false);for(const s of[-1,1]){K.box(bx,y+.30,bz+s*(Z/2-.6),X*.55,.34,.85,cush);K.box(bx,y+.62,bz+s*(Z/2-.25),X*.55,.42,.2,cush);hedge(bx+s*(X/2+.45),y,bz,.7,Z,.95);}K.box(bx,y+.16,bz,1.5,.34,.8,pickR(WOODS));glow(bx,y+.68,bz,.13,AMBER,5);parasol(bx-X*.32,y+.14,bz,cush);}
 // on the other side a clipped garden: four squares of green in low hedges round a pot, a bench on each side
 {const gx=-sd*(w/2-X/2-1.2),gz=d*.10,U=X*.92,V_=min(d*.5,6.4);if(free_(gx,gz,U/2-.4)){deck(shift(FOOT.rect(U,V_,3),gx,gz),y+.05,1,.3,false);for(const s of[-1,1])for(const t of[-1,1]){const hx=gx+s*U*.27,hz=gz+t*V_*.27,a=U*.38,b=V_*.38;K.box(hx,y+.06,hz,a,.12,b,[52,84,44],7);for(const e of[-1,1]){hedge(hx,y,hz+e*(b/2-.15),a,.34,.62);hedge(hx+e*(a/2-.15),y,hz,.34,b,.62);}tree(hx,y+.1,hz,1.7,{one:1,slim:true});glow(hx-s*(a/2+.22),y+.24,hz-t*(b/2+.22),.085,WARM,4);}K.turned(gx,y,gz,[[.42,0],[.6,.5],[.3,.62],[.3,.8],[.62,1.05],[.56,1.1]],[214,200,176],1,10);tree(gx,y+.9,gz,1.5,{one:1});for(const s of[-1,1]){K.box(gx,y+.34,gz+s*(V_/2+.35),1.9,.1,.5,[168,122,84],1);K.box(gx,y+.6,gz+s*(V_/2+.6),1.9,.42,.08,[168,122,84],1);}}}
 lights(w*.24,y,-d*.30,min(3.4,w*.2));if(free_(w*.02,-d*.02,1.4))lights(w*.02,y,-d*.04,min(3.4,w*.2));
 for(let i=0,n=max(3,Math.round(d/3.4));i<n;i++)for(const s of[-1,1]){const x=s*(w/2-.95),z=-d/2+1.6+i*(d-3.2)/(n-1);if(!free_(x,z,.7)||abs(x-bx)<X/2+.9&&abs(z-bz)<Z/2+.4)continue;K.turned(x,y,z,[[.34,0],[.5,.62],[.44,.64]],[176,104,76],1,8);if(i%2)tree(x,y+.4,z,1.9,{one:1,slim:true});else hedge(x,y+.35,z,.7,.7,.75);if(i%2===0)glow(x-s*.6,y+.3,z,.09,WARM,4);}
 for(const[x,z]of[[w*.08,-d*.38],[-w*.32,-d*.12],[w*.36,-d*.06]])if(free_(x,z,.6)){K.box(x,y,z,.26,.8,.26,STEEL,9);K.turned(x,y+.8,z,[[.32,0],[.32,.10],[.04,.34]],DARK,9,8);}}
// the leads: a flat roof between slopes of slate, lived on: boards under a frame of beams with bulbs, sofas round a table with a lantern, tubs, and behind the chimneys panes, hatches and pipes
function leads(y,w,d){const wood=pickR(WOODS),X=w*.60,Z=d*.40,z0=d*.5-Z/2-1.0,al=w>=d,cush=pickR([[226,216,196],[150,70,58],[70,96,122],[196,150,84]]);if(w<7||d<6)return;
 deck(shift(FOOT.rect(X,Z,3),0,z0),y+.16,1,.5,false);for(const s of[-1,1]){K.box(s*X/2,y,z0,.14,.2,Z,wood,1);K.box(0,y,z0+s*Z/2,X,.2,.14,wood,1);}
 // rail along the whole edge
 const x1=w/2-.35,z1=d/2-.35,rail=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=max(2,Math.round(l/1.6));beam([a[0],y+1.05,a[1]],[b[0],y+1.05,b[1]],.09,DARK);beam([a[0],y+.55,a[1]],[b[0],y+.55,b[1]],.05,DARK);for(let i=0;i<n;i++)K.box(mix(a[0],b[0],i/n),y,mix(a[1],b[1],i/n),.07,1.05,.07,DARK,9);};
 rail([-x1,z1],[x1,z1]);rail([x1,z1],[x1,-z1]);rail([x1,-z1],[-x1,-z1]);rail([-x1,-z1],[-x1,z1]);
 // the frame with its bulbs
 const a=X*.46,b=Z*.42,cx=-X*.22,H=2.7;for(const s of[-1,1])for(const t of[-1,1])post(cx+s*a/2,y+.16,z0+t*b,H,.16);for(const t of[-1,1])K.box(cx,y+H,z0+t*b,a+.7,.2,.14,wood,1);for(let i=0;i<=6;i++)K.box(cx+(i/6-.5)*a,y+H+.2,z0,.10,.14,b*2+.8,wood,1);
 for(const t of[-.6,0,.6])bulbs([cx-a/2,y+H-.02,z0+t*b],[cx+a/2,y+H-.02,z0+t*b],.35);
 // sofas and a low table under it; two chairs that look out
 const so=(x,z,l,q)=>{const c=cos(q),k=sin(q);K.box(x,y+.18,z,l,.34,.86,[150,118,86],1,q);K.box(x,y+.52,z,l-.1,.16,.8,cush,1,q);K.box(x-k*.36,y+.52,z-c*.36,l,.48,.18,cush,1,q);for(const s of[-1,1])K.box(x+c*s*(l/2-.35)-k*.1,y+.68,z-k*s*(l/2-.35)-c*.1,.42,.34,.16,[236,228,212],1,q);};
 so(cx,z0-b+.8,min(a-1,3),0);so(cx-a/2+.8,z0+.3,1.9,PI/2);K.box(cx+.2,y+.18,z0+.35,1.2,.36,.75,wood,1);glow(cx+.2,y+.72,z0+.35,.13,AMBER,5);K.turned(cx-.1,y+.54,z0+.3,[[.09,0],[.11,.14],[0,.15]],[214,222,226],1,6);
 for(const k of[0,1])lounger(X*.20+k*1.3,y,z0+.5,0);parasol(X*.20+.65,y+.16,z0-.5,cush);
 // tubs with hedges and little trees round the boards
 for(const s of[-1,1]){hedge(s*(X/2+.6),y,z0,.7,Z-1,.9);for(const t of[-1,1]){K.turned(s*(X/2+.55),y,z0+t*(Z/2+.35),[[.34,0],[.5,.62],[.44,.64]],[176,104,76],1,8);tree(s*(X/2+.55),y+.4,z0+t*(Z/2+.35),1.9,{one:1,slim:true});}glow(s*(X/2-.2),y+.35,z0+Z/2-.2,.10,WARM,4);}
 // behind: panes with light under them, a hatch, pipes with hoods, a small unit
 const zb=-d*.34;for(const x of[-w*.33,-w*.02]){const l=min(3.2,w*.22),g=[.5,1.0,1.1,WARM,y];for(const s of[-1,1]){K.quad([[x-l/2,y+.3,zb+s*.85],[x+l/2,y+.3,zb+s*.85],[x+l/2,y+.95,zb],[x-l/2,y+.95,zb]],V.norm([0,.85,s*.65]),[[0,0],[l,0],[l,1.07],[0,1.07]],[196,204,216],13,g);for(let i=0;i<=4;i++)beam([x-l/2+l*i/4,y+.33,zb+s*.87],[x-l/2+l*i/4,y+.98,zb],.07,DARK);}K.box(x,y,zb,l+.2,.3,1.9,STEEL,9);K.box(x,y+.93,zb,l+.2,.1,.14,DARK,9);}
 unit(w*.30,y,zb,0,.8);for(const[x,z,k]of[[w*.17,zb+.7,.9],[w*.20,zb-.5,.6],[-w*.18,zb+.3,.8],[-w*.42,zb+1.1,1.1]]){K.box(x,y,z,.26,k,.26,STEEL,9);K.turned(x,y+k,z,[[.32,0],[.32,.10],[.04,.34]],DARK,9,8);}
 beam([w*.17,y+.12,zb+.7],[w*.17,y+.12,-d*.12],.14,STEEL);beam([w*.17,y+.12,-d*.12+.6],[w*.42,y+.12,-d*.12+.6],.14,STEEL);}
// ---- walls that go on up to a height that changes over the plan (f(x,z), metres above y), and the roof that follows it
function cut(E,y,f,o={}){const step=o.step||1.7,c=E.c,M=o.m||7,g=(x,z)=>{const e=.12,a=(f(x+e,z)-f(x-e,z))/(2*e),b=(f(x,z+e)-f(x,z-e))/(2*e);return V.norm([-a,1,-b]);},uv=o.uv||((x,z)=>[x,z]),RS=o.roofS||[T.seed,0,.62,0,0];
 for(const e of E){const{a,b,l,q=0,S}=e,n=max(1,Math.ceil(l/step)),at=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)];for(let i=0;i<n;i++){const p=at(i/n),r=at((i+1)/n),h=f(p[0],p[1]),k=f(r[0],r[1]),u0=q+l*i/n,u1=q+l*(i+1)/n;
   if(h>.02||k>.02)K.quad([[p[0],y,p[1]],[r[0],y,r[1]],[r[0],y+k,r[1]],[p[0],y+h,p[1]]],[[p[2],0,p[3]],[r[2],0,r[3]],[r[2],0,r[3]],[p[2],0,p[3]]],o.gable?[[u0,0],[u1,0],[u1,k],[u0,h]]:[[u0,y-T.base],[u1,y-T.base],[u1,y+k-T.base],[u0,y+h-T.base]],o.gable?o.gable.col:T.col,o.gable?o.gable.mat:T.mat,o.gable?o.gable.S:S);
   // the edge of the roof: a fascia with a flat top
   if(o.rim!==0){const w=o.rimW||.5,P=(v,s,t)=>[v[0]+v[2]*s,y+f(v[0],v[1])+t,v[1]+v[3]*s];K.quad([P(p,.16,-.5),P(r,.16,-.5),P(r,.16,.34),P(p,.16,.34)],[[p[2],0,p[3]],[r[2],0,r[3]],[r[2],0,r[3]],[p[2],0,p[3]]],[[u0,0],[u1,0],[u1,.8],[u0,.8]],o.rimC||T.trim,o.rimM||9,o.rimS);K.quad([P(p,.16,.34),P(r,.16,.34),P(r,.16-w,.34),P(p,.16-w,.34)],[0,1,0],[[u0,0],[u1,0],[u1,w],[u0,w]],o.rimC||T.trim,9);}
   for(let j=0;j<M;j++){const s=j/M,t=(j+1)/M,X=(v,m)=>{const x=mix(c[0],v[0],m),z=mix(c[1],v[1],m);return[x,y+f(x,z)+.06,z];},A=X(p,t),B=X(r,t),C=X(r,s),D=X(p,s);K.quad([A,B,C,D],[A,B,C,D].map(v=>g(v[0],v[2])),[A,B,C,D].map(v=>uv(v[0],v[2])),o.roofC||SLATE,o.roofM||14,RS);}}}}
const smooth=(E,n)=>E;
// ribs that carry such a roof, up the slope (al: it climbs along x), and purlins across: they tell the eye how it bends, where a smooth skin looked like paper
function ribs(f,al,n,o={}){const E=T.top,L=(al?T.w:T.d)/2-.15,B=(al?T.d:T.w)/2-.2,m=o.m||8,t=o.t||.32,c=o.c||T.trim,P=(u,v)=>{const x=al?u:v,z=al?v:u;return[x,T.y+f(x,z)+.12,z];},ok=p=>inside(E,p[0],p[2],.12);
 for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const v=(i/n*2-1)*B,p=P((j/m*2-1)*L,v),q=P(((j+1)/m*2-1)*L,v);if(ok(p)&&ok(q))beam(p,q,t,c);}
 for(let k=1,K_=o.cross??3;k<=K_;k++)for(let i=0;i<n;i++){const u=(k/(K_+1)*2-1)*L,p=P(u,(i/n*2-1)*B),q=P(u,((i+1)/n*2-1)*B);if(ok(p)&&ok(q))beam(p,q,t*.7,c);}}
// upright fins before the walls under such a roof, every p metres, some with a strip of light beside them
function fins(f,p,c,lit){const E=T.top,n=max(6,Math.round(E.len/p));for(let i=0;i<n;i++){const q=K.along(E,(i+.5)/n*E.len),h=f(q[0],q[1]);if(h<1)continue;const a=Math.atan2(q[2],q[3]);K.box(q[0],T.y,q[1],.18,h-.1,.62,c,9,a);if(lit&&i%3===1&&h>2.4)K.box(q[0]+q[3]*.5,T.y+.6,q[1]-q[2]*.5,.16,h-1.5,.10,lit,6,a,1);}}
// ---- the form of a tower: which top suits it, and what the floors below do
// f: footprints, h: height of the top (metres; w: width of the tower), min: least height of the whole tower, low: may stand beside her way, L: chances of its light [dark, warm, cool, a colour], big: it needs free air above
const KIND={
 terraces:{flat:.4,f:['rect'],h:()=>0,low:1,min:60,L:[.5,.5,0,0]},
 sail:{f:['rect','lens'],h:w=>w*(1.0+.4*R()),min:60,L:[.45,.15,.35,.05]},
 wave:{flat:.5,f:['rect','soft'],h:w=>10+8*R(),low:1,min:45,L:[.5,.2,.25,.05]},
 wedge:{f:['rect','trap','tri'],h:w=>w*(.8+.5*R()),min:50,L:[.55,.15,.30,0]},
 crystal:{f:['rect','hex','trap','tri'],h:w=>w*(1.1+.5*R()),min:70,L:[.6,0,.35,.05]},
 slant:{f:['round','oval','squircle'],h:w=>w*(.75+.45*R()),min:55,L:[.4,.2,.3,.1]},
 wings:{f:['rect','rect','hex'],h:w=>15+10*R(),min:55,L:[.6,.2,.2,0]},
 vault:{flat:.3,f:['rect'],h:w=>w*.52,min:45,low:1,L:[.2,.5,.3,0]},
 saddle:{f:['soft','squircle','oval'],h:w=>15+9*R(),min:55,L:[.55,.15,.3,0]},
 pyramid:{f:['rect','oct','cross'],h:w=>w*(1.3+.6*R()),min:75,L:[.25,.5,.15,.1]},
 cone:{f:['round','round','squircle'],h:w=>w*(1.0+.6*R()),min:60,L:[.45,.35,.1,.1]},
 dome:{f:['oct','round','rect'],h:w=>w*.78+6,min:60,L:[.2,.4,.3,.1]},
 drum:{f:['oct','round','rect'],h:w=>15,min:80,wide:1,L:[.1,.4,.3,.2]},
 lattice:{f:['rect','oct','hex'],h:w=>w*(.8+.6*R()),min:70,L:[.4,.25,.35,0]},
 arches:{f:['rect','oct'],h:w=>18+9*R(),min:70,L:[.3,.5,.1,.1]},
 twin:{f:['rect','rect','soft'],h:w=>w*(1.0+.5*R()),min:80,L:[.45,.1,.35,.1]},
 spire:{f:['rect','oct','cross','round'],h:w=>w*(1.3+.7*R()),min:95,L:[.4,.3,.3,0]},
 blades:{f:['round','oval','soft','squircle'],h:w=>15+12*R(),min:70,L:[.25,.2,.35,.2]},
 // flat: hardly seen from the side, so not for those that stand in the great view over the harbour
 garden:{flat:1,f:['ell','tri','cross','soft'],h:()=>0,low:1,min:40,L:[.3,.7,0,0]},
 pool:{flat:1,f:['soft','rect','ell','oval'],h:()=>0,low:1,min:40,L:[.2,.8,0,0]},
 helipad:{flat:1,f:['round','oct','squircle'],h:()=>5.5,low:1,min:70,wide:1,L:[.6,0,.4,0]},
 works:{flat:1,f:['rect','notch','ell'],h:()=>9,min:50,L:[.8,.2,0,0]},
 crane:{f:['rect','ell'],h:()=>30,min:75,L:[0,0,1,0]},
 lantern:{f:['rect','oct','squircle'],h:w=>14+12*R(),min:60,L:[0,.35,.35,.3]},
 gate:{f:['rect'],h:w=>w*(.85+.2*R()),min:85,L:[.35,.3,.25,.1]},
 stack:{flat:1,f:['rect'],h:()=>0,min:70,low:1,wide:1,L:[.5,.5,0,0]},
 mast:{f:['tri','rect','notch'],h:w=>34+16*R(),min:85,L:[1,0,0,0]},
 canopy:{flat:.6,f:['oval','soft','rect','lens'],h:()=>9,low:1,min:55,wide:1,L:[.1,.6,.3,0]},
 deco:{f:['rect','cross'],h:w=>w*.95,min:85,L:[.2,.7,.1,0]},
 mansard:{f:['rect','rect','cross'],h:w=>w*.52,low:1,min:40,max:95,L:[.6,.4,0,0]},
 organ:{f:['rect'],h:w=>w*(.8+.3*R()),min:75,L:[.4,.1,.4,.1]},
 spiral:{f:['round','squircle'],h:w=>19+10*R(),min:75,L:[.4,.2,.3,.1]},
 petals:{f:['round','squircle'],h:w=>15+7*R(),min:75,wide:1,L:[.1,.2,.2,.5]}};
const all=Object.keys(KIND);
// how much air there is over a lot, and how near the flight comes to its walls
function air(q){air.P||=(()=>{const P=[];for(let f=CITY.E0;f<4812;f+=2)P.push(CITY.at(f));if(typeof CUP!=='undefined')for(let f=4812;f<=4952;f+=3)P.push(spline(CUP.eye,f).slice(0,3));return P;})();
 const r=Math.hypot(q.w,q.d)/2;let top=1e3,side=1e3;for(const p of air.P){const d=Math.hypot(p[0]-q.x,p[2]-q.z);if(d<r+9&&p[1]>q.y+q.h*.8)top=min(top,p[1]-q.y-8);if(p[1]<q.y+q.h+60)side=min(side,d-r);}return{top,side};}
// how large a tower stands in the pictures over the harbour and along the coast (share of the picture's height, at most 1)
function sight(q){sight.P||=CWAY.looks();let m=0;for(const c of sight.P){const v=c.vp,x=q.x,y=q.y+q.h,z=q.z,w=v[3]*x+v[7]*y+v[11]*z+v[15];if(w<20)continue;const X=(v[0]*x+v[4]*y+v[8]*z+v[12])/w,Y=(v[1]*x+v[5]*y+v[9]*z+v[13])/w;if(abs(X)<1.1&&Y>-.4&&Y<1.1)m=max(m,q.h*c.F/w*.5);}return min(1,m*2.4);}
function plan(lots){const L=lots.filter(q=>q.type===2||q.type===3),done=[],use={};
 // the ones that show most choose first: high ones and those beside her way
 L.forEach(q=>{q.air=air(q);q.sight=sight(q);});const show=q=>q.h/(120+q.near)+(q.air.side<60?.6:0);L.sort((a,b)=>show(b)-show(a));
 for(const q of L){R=rng(40100+((q.seed*1e6)|0));const beside=q.air.side<34,w=min(q.w,q.d);let best=null,bs=1e9;
  const near=done.map(o=>[o,Math.hypot(o.x-q.x,o.z-q.z)]).filter(a=>a[1]<330);
  for(const k of all){const D=KIND[k];if(q.h<D.min||D.max&&q.h>D.max||q.mark!=='glass'&&(beside&&!D.low||D.wide&&q.air.side<16))continue;if(k==='crane'&&((use.crane||0)>1||q.air.side<90))continue;if(k==='mast'&&(use.mast||0)>7)continue;
   if(q.mark==='glass'&&k!=='sail'&&k!=='wedge')continue;let c=(use[k]||0)*.035+R()*.55+(D.flat||0)*1.6*q.sight;for(const[o,d]of near)if(o.form.kind===k)c+=2.6*exp(-d/110);if(c<bs){bs=c;best=k;}}
  best||='garden';use[best]=(use[best]||0)+1;const D=KIND[best];
  // footprint and light too are unlike the neighbours'
  const least=(A,f)=>A.map(a=>{let c=R()*.5;for(const[o,d]of near)if(f(o.form)===a)c+=exp(-d/80);return[c,a];}).sort((a,b)=>a[0]-b[0])[0][1];
  const foot=q.mark==='glass'||best==='terraces'?'rect':q.row==='canyon'||q.mark==='canyon'||beside&&q.near<34?(R()<.6?'soft':'rect'):least(D.f,o=>o.foot);const da=D.L[0]*(1-.62*min(1,q.sight*1.6)),dk=(1-da)/max(.01,1-D.L[0]),W=[da,D.L[1]*dk,D.L[2]*dk];let r=R(),li=0;while(li<3&&r>W[li])r-=W[li++];
  const hue=q.mark==='glass'?COOL:li===0?-1:li===1?(R()<.6?WARM:IVORY):li===2?COOL:pickR([TEAL,ROSE,AMBER,VIOLET,BLUE]);
  q.form={kind:best,foot,hue,seed:R(),beside};done.push(q);shape(q);}
 // the flat roofs of the others
 const Q=lots.filter(q=>(q.type===1||q.type===5)&&!q.form),d2=[],n2={};for(const q of Q){R=rng(43300+((q.seed*1e6)|0));const near=d2.map(o=>[o,Math.hypot(o.x-q.x,o.z-q.z)]).filter(a=>a[1]<200);let best=null,bs=1e9;for(const k of LOWS){if((k==='mans'||k==='belv'||k==='cupola')&&q.h>38||(k==='solar'||k==='saw')&&q.type===5)continue;let c=(n2[k]||0)*.02+R()*.5;for(const[o,d]of near)if(o.low.kind===k)c+=2.4*exp(-d/55);if(c<bs){bs=c;best=k;}}n2[best]=(n2[best]||0)+1;const r=R();q.low={kind:best,hue:r<.45?WARM:r<.72?IVORY:r<.92?COOL:TEAL,seed:R(),foot:'rect'};d2.push(q);}
 return L;}
// tiers: [{y0,y1,E(k)}] from the foot to the roof on which the top stands
function shape(q){const F=q.form,D=KIND[F.kind];R=rng(41200+((q.seed*1e6)|0));const w=q.w,d=q.d,k=F.kind,free=q.air.side>45;
 if(q.mark==='glass'){const hc=D.h(min(w,d)*.5+w*.5)*.8,E=n=>FOOT.rect(w*.8,d*.8,n);Object.assign(F,{H:q.h+hc,hc,y:q.h+.5,w:w*.8,d:d*.8,cx:0,cz:0,a:0,tiers:[{y0:0,y1:q.h,w,d,x:0,z:0,a:0,E}]});return;}
 let H=q.h*(free?1+(R()-.35)*.34:1);H=min(H,q.air.top);let hc=min(D.h(min(w,d)*.5+w*.5),H*.42);if(k==='spire'||k==='mast'){if(free)H=min(H+hc*.5,q.air.top);}let y=H-hc;F.H=H;F.hc=hc;F.y=y;const Z=(sx,sz,x=0,z=0,a=0)=>n=>shift(FOOT[F.foot](w*sx,d*sz,n),x,z,a),tiers=[];F.tiers=tiers;F.cx=F.cz=0;F.a=0;
 const add=(y0,y1,sx,sz,x,z,a)=>tiers.push({y0,y1,w:w*sx,d:d*sz,x:x||0,z:z||0,a:a||0,E:Z(sx,sz,x,z,a)});
 if(k==='terraces'){   // step by step a strip less, each time on another side
  const n=4+(R()*2.4|0),y0=H*(.50+.12*R()),st=(H-y0)/n;let x0=-w/2,x1=w/2,z0=-d/2,z1=d/2,s=(R()*4)|0,dir=R()<.5?1:3;add(0,y0,1,1);F.strips=[];for(let i=0;i<n;i++){const o=[x0,x1,z0,z1],a=w*(.12+.05*R()),b=d*(.13+.05*R());if(s===0)x1-=a;else if(s===1)z1-=b;else if(s===2)x0+=a;else z0+=b;
   F.strips.push({y:y0+i*st,o,n:[x0,x1,z0,z1],s});const sx=(x1-x0)/w,sz=(z1-z0)/d;add(y0+i*st,y0+(i+1)*st,sx,sz,(x0+x1)/2,(z0+z1)/2);s=(s+dir)&3;}
  F.foot_=F.foot;}
 else if(k==='stack'){const n=5+(R()*3|0),st=H/n;let px=0,pz=0;for(let i=0;i<n;i++){const o=F.beside?.8:2.1,x=i?clamp((R()*2-1)*o*1.6,-o,o):0,z=i?clamp((R()*2-1)*o*1.4,-o,o):0;add(i*st,(i+1)*st,.90+.08*R(),.90+.08*R(),x,z);}F.soffit=1;}
 else if(k==='spire'){const s=[1,.82,.66,.50,.34],t=[.60,.77,.88,.95,1];let a=0;s.forEach((v,i)=>{add(a,y*t[i],v,v);a=y*t[i];});}
 else if(k==='deco'){const s=[1,.88,.76,.62,.46],t=[.66,.78,.88,.95,1];let a=0;s.forEach((v,i)=>{add(a,y*t[i],v,mix(v,1,.15));a=y*t[i];});}
 else if(k==='pyramid'||k==='dome'||k==='drum'||k==='arches'||k==='lattice'){const v=.80+.12*R(),a=y*(.70+.18*R());add(0,a,1,1);add(a,y,v,v);}
 else if(H>78&&R()<.42&&k!=='crane'){const v=.80+.12*R(),a=y*(.45+.3*R()),x=(R()<.5?0:(1-v)*.5*w)*(R()<.5?-1:1);add(0,a,1,1);add(a,y,v,v+.04,x,0);}
 else add(0,y,1,1);
 const t=tiers.at(-1);F.cx=t.x;F.cz=t.z;F.w=t.w;F.d=t.d;
 // a few turn as they rise, a few grow slimmer: only those without balconies near by
 if(tiers.length===1&&q.near>330&&H>85&&!q.mark){const r=R();if(r<.20&&'soft rect tri squircle oval hex lens'.includes(F.foot))F.twist=(R()<.5?-1:1)*(.55+.75*R());else if(r<.42)F.taper=.66+.16*R();}
 if(F.taper){F.w*=F.taper;F.d*=F.taper;}F.a=F.twist||0;}
// ---- what is built
function start(q,full){T=q.form;T.full=full;T.leafy=full||q.near<330||q.mark==='glass';R=rng(42300+((q.seed*1e6)|0));T.trim=T.trim||pickR([[226,220,208],[196,202,212],[120,128,144],[92,98,112],[206,186,158]]);}
// the lowest tower wall, floor by floor where it turns or grows slimmer
function body(q,col,mat,S,bay,base){T.base=base;T.col=col;T.mat=mat;const n=T.full?5:q.near<330?4:3;
 T.tiers.forEach((t,i)=>{const E=bays(t.E(n),bay,S);if(T.twist||T.taper){const m=Math.max(8,Math.round((t.y1-t.y0)/(T.twist?4.5:16))),at=y=>{const v=(y-t.y0)/(t.y1-t.y0),k=T.taper?mix(1,T.taper,v*v*.4+v*.6):1,a=(T.twist||0)*v,c=cos(a)*k,s=sin(a)*k;return p=>[c*p[0]+s*p[1],-s*p[0]+c*p[1],(cos(a)*p[2]+sin(a)*p[3]),(-sin(a)*p[2]+cos(a)*p[3])];};
   for(let j=0;j<m;j++){const y0=mix(t.y0,t.y1,j/m),y1=mix(t.y0,t.y1,(j+1)/m),f=at(y0),g=at(y1);for(const e of E){const a=f(e.a),b=f(e.b),c=g(e.b),d=g(e.a);K.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],[a,b,c,d].map(p=>[p[2],0,p[3]]),[[e.q,y0-base],[e.q+e.l,y0-base],[e.q+e.l,y1-base],[e.q,y1-base]],col,mat,e.S);}}}
  else facade(E,t.y0-(i?0:6),t.y1,col,mat,base);
  terrace(i,n);});}
// the roof of tier i, as far as the next one does not cover it, and the soffit of one that reaches out
function terrace(i,n){const t=T.tiers[i],u=T.tiers[i+1],F=T;if(T.soffit&&i){const E=t.E(n);for(const{a,b}of E)K.quad([[t.x,t.y0,t.z],[a[0],t.y0,a[1]],[b[0],t.y0,b[1]],[t.x,t.y0,t.z]],[0,-1,0],[[0,0],[1,0],[1,1],[0,0]],[190,184,174],1);}
 if(!u)return;deck(t.E(n),t.y1,F.kind==='terraces'||F.kind==='stack'?(R()<.5?1:0):0,.3);
 if(F.kind==='stack'||F.kind==='terraces')return;
 // green on the ledge between the two outlines
 const A=t.E(n),B=u.E(n),P=[];for(let i=0;i<60&&P.length<(F.full?14:7);i++){const p=K.along(A,R()*A.len),x=p[0]-p[2]*1.1,z=p[1]-p[3]*1.1;if(!inside(A,x,z,.5)||inside(B,x,z,0)||P.some(o=>Math.hypot(o[0]-x,o[1]-z)<2.2))continue;P.push([x,z]);if(R()<.7)tree(x,t.y1,z,1.6+1.6*R(),{one:1});else glow(x,t.y1+.5,z,.10,WARM,4);}}
const TOP={
 // terraces: trees, hedges and lamps on every strip, a pavilion on the highest
 terraces(){for(const s of T.strips){const[a,b,c,d]=s.o,[x0,x1,z0,z1]=s.n,y=s.y,r=s.s===0?[x1,b,c,d]:s.s===2?[a,x0,c,d]:s.s===1?[a,b,z1,d]:[a,b,c,z0],W=r[1]-r[0],D=r[3]-r[2],along=W>D,l=along?W:D,m=along?D:W,out=s.s===0||s.s===1?1:-1,mid=[(r[0]+r[1])/2,(r[2]+r[3])/2],at=(u,v)=>along?[mid[0]+u,mid[1]+v*out]:[mid[0]+v*out,mid[1]+u];
   {const p=at(0,m/2-.75);hedge(p[0],y,p[1],along?l-1.6:.9,along?.9:l-1.6,1.05);}for(let u=-l/2+1.6;u<l/2-1;u+=3.1+R()*2.2){const p=at(u,m/2-1.0-R()*.5);tree(p[0],y,p[1],2.6+2.6*R(),{one:!T.full,slim:R()<.3});}
   for(let u=-l/2+2;u<l/2-1;u+=T.hue<0?9:4.6){const p=at(u,-m/2+.55);glow(p[0],y+2.3,p[1],.13,WARM,5);}}
  const s=T.strips.at(-1).n,E=T.top;deck(E,T.y,1,.6);const w=(s[1]-s[0])*.5,d=(s[3]-s[2])*.45;K.box(0,T.y,0,w,3,d,[196,150,96],13,0,15,[.5,1.5,3,WARM,T.y]);K.box(0,T.y+3,0,w+1.6,.28,d+1.6,T.trim,9);for(const[a,b]of[[-1,-1],[1,1]])tree(a*(s[1]-s[0])*.38,T.y,b*(s[3]-s[2])*.36,3.6,{one:1});red(0,T.y+3.8,0,.3);},
 // one side runs up in a curve like a sail before the wind
 sail(){const h=T.hc,s=R()<.5?-1:1,conv=R()<.5,w=T.w*(T.foot==='lens'?1.08:1),f=(x,z)=>{const t=clamp(x*s/w+.5);return h*(conv?sin(t*PI/2):1-sqrt(max(0,1-t*t*.985)));};
  cut(T.top,T.y,f,{roofC:pickR([[158,170,190],[112,122,142],[190,196,206]]),roofS:[T.seed,1,1.5,20+(T.hue>=0?T.hue:IVORY),0]/* glass with rooms behind: as bare metal the whole side of the tower was one blank pale sheet */,uv:(x,z)=>[z,x],m:9,rimC:PALE});/* its flat sides keep the windows of the tower */haze(T.y+h*.5,h*.45,.35);const x=s*w*.47;red(x,T.y+h*1.0+1.0,0,.40);if(T.hue>=0)for(let i=-3;i<=3;i++)glow(-s*w*.40,T.y+f(-s*w*.4,0)+.7,i*T.d*.13,.15,T.hue,4);ribs(f,true,6,{m:9});
  for(const z of[-1,1])beam([x,T.y+h-.4,z*T.d*.30],[x,T.y+h+2.6,z*T.d*.30],.22,DARK);},
 wave(){const h=T.hc,ph=R()*6,n=1.05+R()*.5,al=T.w>T.d,l=max(T.w,T.d),f=(x,z)=>h*(.5+.5*sin((al?x:z)/l*2*PI*n+ph))+1;cut(T.top,T.y,f,{roofC:pickR([[176,184,196],[118,136,146],[196,190,178]]),uv:(x,z)=>al?[z,x]:[x,z],m:9,rimW:.9,rimC:PALE});ribs(f,al,5,{m:12,cross:0});
  if(T.hue>=0)for(const e of T.top)if(e.flat&&e.l>8)for(let u=2;u<e.l-1;u+=3.4){const t=u/e.l,x=mix(e.a[0],e.b[0],t),z=mix(e.a[1],e.b[1],t);glow(x+e.a[2]*.6,T.y+f(x,z)-1.1,z+e.a[3]*.6,.13,T.hue,3.5);}red(0,T.y+h+2,0,.3);},
 // one clean slope over a terrace at its low end
 // its walls are sheets of metal with fins: as glass they mirrored the rocks, and the roof seemed to lean in the air like a plank
 wedge(){const G=[BRONZE,[112,118,130],[150,142,128],[92,100,116]][T.seed*37%4|0],h=T.hc,al=R()<.55,s=R()<.5?-1:1,l=al?T.w:T.d,m=.22,f=(x,z)=>h*clamp(((al?x:z)*s/l+.5-m)/(1-m)),so=R()<.45;cut(T.top,T.y,f,{roofC:so?[40,52,86]:[150,160,178],roofS:so?[T.seed,2,1.1,0,0]:[T.seed,1,1.6,T.hue>=0?20+T.hue:0,0],uv:(x,z)=>al?[z,x]:[x,z],m:8,rimC:PALE,gable:{col:G,mat:9}});ribs(f,al,5,{cross:4});fins(f,2.3,T.trim,T.hue===COOL?[128,146,166]:[166,128,86]);
  const E=T.top;for(let i=-2;i<=2;i++){const v=i*(al?T.d:T.w)*.17,x=al?-s*l*.42:v,z=al?v:-s*l*.42;if(inside(E,x,z,.6)){if(i&1)tree(x,T.y,z,2.8+R(),{one:1});else glow(x,T.y+.7,z,.14,WARM,5);}}
  const p=al?[s*l*.44,0]:[0,s*l*.44];red(p[0],T.y+h+1.1,p[1],.42);},
 // a cut stone: three or four planes meet at a tip out of the middle
 crystal(){const h=T.hc,a0=R()*6.28,n=3+(R()*2|0),tip=[(R()-.5)*T.w*.4,(R()-.5)*T.d*.4],P=Array.from({length:n},(_,i)=>{const a=a0+i/n*6.28+(R()-.5)*.6;return[cos(a),sin(a),(.75+.75*R())*h/(T.w*.62)];}),f=(x,z)=>{let v=1e9;for(const[c,s,k]of P)v=min(v,h-((x-tip[0])*c+(z-tip[1])*s)*k);return max(v,.4);};
  cut(T.top,T.y,f,{roofC:[120,136,164],roofS:[T.seed,1,1.8,T.hue>=0?20+T.hue:0,0],m:12,step:1.3,rimC:[186,196,212],rimW:.3});red(tip[0],T.y+h+.9,tip[1],.44);if(T.hue>=0)for(const[c,s]of P){const x=tip[0]+c*T.w*.24,z=tip[1]+s*T.d*.24;glow(x,T.y+f(x,z)+.5,z,.14,T.hue,3);}},
 // a round tower cut off aslant
 slant(){const h=T.hc,a=R()*6.28,c=cos(a),s=sin(a),r=max(T.w,T.d)/2,f=(x,z)=>h*(.5+.5*clamp((x*c+z*s)/r,-1,1));const gl=R()<.6;cut(T.top,T.y,f,{roofC:gl?[96,112,140]:pickR([COPPER,[172,180,192]]),roofS:gl?[T.seed,1,1.7,T.hue>=0?20+T.hue:0,0]:[T.seed,0,.62,0,0],uv:(x,z)=>[x*s-z*c,x*c+z*s],m:6,rimW:.8,rimC:PALE,...(T.hue>=0&&!gl?{rimM:12,rimS:up(1.1,3,30,T.hue)}:{})});ribs(f,abs(c)>abs(s),6,{m:7});red(c*r*.94,T.y+h+1.2,s*r*.94,.42);},
 // two halves folded up like wings
 wings(){const h=T.hc,al=T.w>=T.d,l=al?T.w:T.d,o=(R()-.5)*.24,f=(x,z)=>{const t=(al?x:z)/l+.5,m=.5+o;return .8+h*Math.pow(t<m?(m-t)/m:(t-m)/(1-m),1.15)*(t<m?1:.72);};cut(T.top,T.y,f,{roofC:pickR([[186,190,198],[128,138,156]]),uv:(x,z)=>al?[z,x]:[x,z],m:9,rimW:1.1,rimC:PALE,roofS:[T.seed,R()<.4?2:0,R()<.4?1.1:.62,0,0]});ribs(f,al,5,{m:10,cross:0});for(const s of[-1,1])red(al?s*l*.47:0,T.y+f(al?s*l*.47:0,al?0:s*l*.47)+1.1,al?0:s*l*.47,.34);if(T.hue>=0)for(let i=-2;i<=2;i++)glow(al?o*l:i*T.w*.17,T.y+1.6,al?i*T.d*.17:o*l,.16,T.hue,4);},
 // a barrel of glass, lit from inside
 vault(){const h=T.hc,al=T.d>=T.w,b=(al?T.w:T.d)/2-.6,E=T.top;deck(E,T.y,0,.2);const I=T.hue>=0?.55:.16,H=max(T.hue,0),G=K.ringOf(al?b*2:T.w-2.4,al?T.d-2.4:b*2),n=14,L=al?T.d-2.4:T.w-2.4,P=i=>{const a=PI*(1-i/n);return[cos(a)*b,sin(a)*h];};
  for(let i=0;i<n;i++){const[p,q]=[P(i),P(i+1)],m=V.norm([(p[0]+q[0])/2/b/b,0,(p[1]+q[1])/2/h/h]),X=(v,z)=>al?[v[0],T.y+1.2+v[1],z]:[z,T.y+1.2+v[1],-v[0]],N=al?[m[0],m[2],0]:[0,m[2],-m[0]],s=i/n*b*3;K.quad([X(p,-L/2),X(p,L/2),X(q,L/2),X(q,-L/2)],N,[[0,s],[L,s],[L,s+b*3/n],[0,s+b*3/n]],[196,204,216],13,[1+I,2.2,2.6,H,T.y]);
   for(const z of[-L/2,L/2]){const c=al?[0,T.y+1.2,z]:[z,T.y+1.2,0];K.quad([c,X(p,z),X(q,z),c],al?[0,0,Math.sign(z)]:[Math.sign(z),0,0],[[b,0],[p[0]+b,p[1]],[q[0]+b,q[1]],[b,0]],[196,204,216],13,[1+I*1.2,2,2.6,H,T.y]);}
   {const M=max(4,2*Math.round(L/7));for(let j=0;j<=M;j++){const z=(j/M-.5)*L,c=X(p,z),d=X(q,z);beam(c,d,j%2||0?.24:.42,PALE);}if(i===4||i===10)beam(X(p,-L/2),X(p,L/2),.26,PALE);if(i===7)beam(X(p,-L/2),X(p,L/2),.7,PALE);}}
  K.walls(G,T.y,T.y+1.2,T.trim,1,undefined,T.y);red(0,T.y+h+2,0,.34);},
 saddle(){const h=T.hc,f=(x,z)=>h*(.5+.5*((x/T.w*2)**2-(z/T.d*2)**2))+.6;cut(T.top,T.y,f,{roofC:pickR([[196,200,208],[150,166,176]]),uv:(x,z)=>[x,z],m:8,rimW:1.0,rimC:PALE});ribs(f,true,6,{m:8,cross:4,t:.26});for(const s of[-1,1])red(s*T.w*.46,T.y+f(s*T.w*.46,0)+1.1,0,.36);if(T.hue>=0)for(const s of[-1,1])for(let i=-1;i<=1;i++)glow(i*4,T.y+f(i*4,s*T.d*.4)+.7,s*T.d*.4,.15,T.hue,4);},
 // a slim pyramid: stone lit from its foot, slate, or glass with light in it
 pyramid(){const h=T.hc,E=T.top,A=T.ring(.90,.90),B=T.ring(.035,.035),y=T.y+1.6,k=T.hue<0?0:R()<.62?1:2;deck(E,T.y,0,T.hue<0?.1:.8);K.walls(T.ring(.93,.93),T.y,y,T.trim,k===1?12:1,k===1?up(.9,2,2.4,T.hue):undefined,T.y);
  K.slope(A,B,y,y+h-2,k===1?pickR([STONE,[206,196,180],PALE]):k===2?[190,200,214]:pickR([SLATE,COPPER,[74,84,108]]),k===1?12:k===2?13:14,k===1?up(.58,h*.36,3,T.hue):k===2?[.62,1.7,3.2,T.hue,T.y]:[T.seed,3,.9,0,0]);
  // rows of small dormers up its sides, two in three lit: without them it was one flat bright triangle
  if(k!==2)[.07,.24,.41,.58].forEach((t,r)=>{const q=mix(.90,.035,t);for(const e of A)if(e.flat){const n=Math.floor(e.l*q/.9/3.4);for(let i=0;i<n;i++){const m=V2(e,(i+.5)/n),u=q/.90;K.dormer(m[0]*u+e.a[2]*.35,y+t*(h-2)-.2,m[1]*u+e.a[3]*.35,Math.atan2(e.a[2],e.a[3]),1.15,1.75,2.4,k===1?[206,196,180]:T.trim,SLATE,(i*7+r*5+(T.seed*50|0))%3?1:0,true,14,[T.seed,3,.6,0,0]);}}});
  for(const e of A)if(e.flat&&T.foot!=='cross'){const f=.035/.90;beam([e.a[0],y,e.a[1]],[e.a[0]*f,y+h-2,e.a[1]*f],.45,PALE);}
  K.turned(0,y+h-2.2,0,[[.9,0],[.9,.9],[.35,1.6],[.10,2.4],[.06,5.2]],PALE,9,8);red(0,y+h+3.2,0,.42);haze(T.y+h*.35,h*.42);if(k)glow(0,y+h-1.4,0,.5,T.hue,3.4);
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])if(T.foot==='rect')K.turned(a*T.w*.455,T.y,b*T.d*.455,[[.7,0],[.7,2.6],[.95,2.7],[0,5]],T.trim,k===1?12:9,8);},
 cone(){const h=T.hc,r=min(T.w,T.d)/2,E=T.top,k=T.hue<0?0:R()<.5?1:2,y=T.y,H=T.hue>COOL?IVORY:T.hue;deck(E,y,0,.5);const P=[],Q=[],m=.52;for(let i=0;i<=8;i++){const t=i/8;P.push([r*1.0*Math.pow(1-t,.92)+.12,3.2+(h-4)*t]);}
  const body=k===2?[190,200,214]:pickR([SLATE,[116,142,130],[150,92,74]]),mat=k===2?13:k?12:14,st=Math.round(6.283*r/4.4),S=k===2?[.5,.8,3,T.hue,y]:k?up(1.15,h*.24,6.283*r/st,H):[T.seed,3,.9,0,0];
  K.turned(0,y,0,[[r*.93,0],[r*.93,2.6],[r*1.02,2.8],[r*1.02,3.2]],T.trim,k?12:1,28,k?up(.8,2.5,30,H):undefined);if(k===2)K.turned(0,y,0,P,body,mat,28,S);
  else{const rm=r*Math.pow(1-m,.92)+.12,ym=3.2+(h-4)*m;K.turned(0,y,0,[...P.slice(0,5),[rm,ym]],body,mat,28,S);K.turned(0,y,0,[[rm,ym],[rm+.75,ym+.10],[rm+.75,ym+.42],[rm-.05,ym+.46]],T.trim,9,24);for(let i=0;i<16;i++){const a=i/16*6.283;K.box(sin(a)*(rm+.62),y+ym+.42,cos(a)*(rm+.62),.07,.95,.07,DARK,9,a);}K.turned(0,y,0,[[rm+.60,ym+1.34],[rm+.68,ym+1.34],[rm+.68,ym+1.42],[rm+.60,ym+1.42]],DARK,9,24);
   K.turned(0,y+ym+.4,0,[[rm-.45,0],[rm-.45,2.5]],[196,204,216],13,20,[k?.6:.3,1.1,2.4,k?H:WARM,y+ym+.4]);const g=(h-4-(ym-3.2)-2.5),q=[];for(let i=0;i<=5;i++){const t=i/5;q.push([(rm+.1)*Math.pow(1-t,.92)+.12,ym+2.9+g*t]);}K.turned(0,y,0,q,body,mat===12?14:mat,24,mat===12?[T.seed,0,.6,0,0]:S);
   for(let i=0;i<10;i++){const a=i/10*6.283+.31,o=r*.97,lit=(i*7+T.seed*50|0)%3!==0;K.dormer(sin(a)*o,y+3.2+h*.045,cos(a)*o,a,1.15,1.7,2.6,T.trim,SLATE,lit?1:0,true,14,[T.seed,3,.5,0,0]);}
   for(let i=0;i<10;i++)for(let j=0;j<4;j++){const a=i/10*6.283,A=P[j],B=j<3?P[j+1]:[rm,ym];beam([sin(a)*(A[0]+.05),y+A[1],cos(a)*(A[0]+.05)],[sin(a)*(B[0]+.05),y+B[1],cos(a)*(B[0]+.05)],.26,T.trim);}
   for(const t of[.24,.40]){const R1=r*Math.pow(1-t,.92)+.12,Y1=3.2+(h-4)*t;K.turned(0,y,0,[[R1+.02,Y1-.18],[R1+.16,Y1-.05],[R1+.10,Y1+.2]],T.trim,9,28);}
   if(k)for(let i=0;i<st;i++){const a=(i+.5)/st*6.283;glow(sin(a)*r*.99,y+3.35,cos(a)*r*.99,.13,H,4);}}
  K.turned(0,y+h-.9,0,[[.45,0],[.5,.6],[.1,1.2],[.06,4.6]],PALE,9,8);red(0,y+h+3.8,0,.36);},
 // a drum with windows, a dome with ribs and a small lantern on it
 dome(){const r=min(T.w,T.d)*.43,E=T.top,g=T.hue>=0,H=max(T.hue,0),y=T.y,hd=T.hc-6;deck(E,y,0,.5);K.turned(0,y,0,[[r*1.10,0],[r*1.10,.6],[r,.7]],T.trim,1,30);K.turned(0,y+.7,0,[[r*.97,0],[r*.97,4]],[196,204,216],13,30,[g?.55:.22,.95,4.4,g?H:WARM,y+.7]);for(let i=0;i<15;i++){const a=i/15*6.283;K.box(sin(a)*r,y+.7,cos(a)*r,.55,4,.55,T.trim,1,a);}K.turned(0,y+4.7,0,[[r*1.12,0],[r*1.12,.7],[r*1.02,.8]],T.trim,1,30);
  const P=[];for(let i=0;i<=9;i++){const a=i/9*PI/2*.94;P.push([cos(a)*r,sin(a)*hd]);}const gl=g&&R()<.7;K.turned(0,y+5.4,0,P,gl?[200,208,220]:pickR([COPPER,SLATE,[206,176,120],[160,168,184]]),gl?13:g?12:14,30,gl?[.55,1,2.6,H,y+4.7]:g?up(.8,hd*.6,30,H):[T.seed,0,1.1,0,0]);
  for(let i=0;i<10;i++){const a=i/10*6.283;for(let k=1;k<P.length;k++)beam([sin(a)*(P[k-1][0]+.1),y+5.4+P[k-1][1],cos(a)*(P[k-1][0]+.1)],[sin(a)*(P[k][0]+.1),y+5.4+P[k][1],cos(a)*(P[k][0]+.1)],.36,gl?PALE:T.trim);}
  haze(y+hd*.6,r*1.2);const t=y+5.4+P[9][1];K.turned(0,t,0,[[1.3,0],[1.3,2.2],[1.6,2.3],[.5,3.4],[.1,4],[.08,6.4]],T.trim,9,10);glow(0,t+1.2,0,.75,g?H:WARM,g?3:1.4);red(0,t+6.8,0,.34);},
 // a round storey that stands out over a slim neck, a ring of light under it
 drum(){const o=T.side<16?.92:1.10,r=min(T.w,T.d)*.5*o,y=T.y,E=T.top,H=max(T.hue,WARM);deck(E,y,0,.3);K.turned(0,y,0,[[r*.52,0],[r*.52,4.2]],T.trim,12,24,up(.9,3,2.2,H));K.turned(0,y+4.2,0,[[r*.5,0],[r*.96,1.3],[r,1.7],[r,2.1]],PALE,9,36);K.turned(0,y+6.3,0,[[r*.985,0],[r*.985,3.1]],[196,204,216],13,36,[.60,1.15,3.4,T.hue<0?WARM:H,y+6.3]);K.turned(0,y+9.4,0,[[r,0],[r*1.03,.5],[r*.96,1.1],[r*.55,1.7]],PALE,9,36);
  if(T.hue>=0)K.turned(0,y+5.35,0,[[r*.90,0],[r*.955,.17]],HUES[H].map(v=>min(255,200*v+55)),6,36);K.turned(0,y+11.1,0,[[r*.52,0],[r*.52,2.2],[r*.30,2.8],[0,3]],T.trim,9,24);K.turned(0,y+14,0,[[.35,0],[.22,5],[.08,11]],PALE,9,8);red(0,y+25.4,0,.42);red(0,y+19.4,0,.3);for(let i=0;i<10;i++){const a=i/10*6.283;glow(sin(a)*r*.6,y+11.3,cos(a)*r*.6,.12,IVORY,3);}},
 // an open frame of steel above the roof, the sky stands in it
 lattice(){const h=T.hc,E=T.ring(.97,.97),y=T.y,m=Math.max(6,Math.round(E.len/6.2)),lv=[0,.34,.68,1],H=max(T.hue,0),S=T.hue<0?undefined:up(.62,h*.45,40,H),mt=T.hue<0?9:12,c=T.hue<0?pickR([STEEL,[96,104,120],[190,196,206]]):PALE;deck(T.top,y,4,.1);
  // posts stand at the corners first, so the frame has clean edges
  const Q=[];for(const e of E){if(!e.flat)continue;const n=Math.max(1,Math.round(e.l/6));for(let i=0;i<n;i++)Q.push(V2(e,i/n));}if(Q.length<4)for(let i=0;i<m;i++){const p=K.along(E,i/m*E.len);Q.push([p[0],p[1]]);}
  const bar=(p,q,t)=>beam(p,q,t,c,mt,S);for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length];K.box(p[0],y,p[1],.62,h,.62,c,mt,0,15,S);for(const v of lv){if(v)bar([p[0],y+h*v,p[1]],[q[0],y+h*v,q[1]],v===1?1.0:.46);}for(let j=0;j<3;j++){const a=y+h*lv[j],b=y+h*lv[j+1];((i+j)&1)?bar([p[0],a,p[1]],[q[0],b,q[1]],.34):bar([p[0],b,p[1]],[q[0],a,q[1]],.34);}}
  plant(E,y,4,3);if(T.hue>=0)for(const p of Q)glow(p[0]*.93,y+.5,p[1]*.93,.22,H,5);for(let i=0;i<Q.length;i+=Math.max(1,Q.length>>2))red(Q[i][0],y+h+1.1,Q[i][1],.36);},
 // tall open arches round a court under the sky
 arches(){const h=T.hc,E=T.ring(.95,.95),y=T.y,H=max(T.hue,0),lit=T.hue>=0,th=1.3,c=lit?STONE:pickR([STONE,[196,190,186],BRONZE]),S=up(.95,h*.5,30,H);deck(T.top,y,0,.6);
  for(const e of E){if(!e.flat||e.l<3)continue;const n=Math.max(1,Math.round(e.l/7.4)),W=e.l/n,p0=e.a,tx=(e.b[0]-e.a[0])/e.l,tz=(e.b[1]-e.a[1])/e.l,nx=e.a[2],nz=e.a[3],P=(u,v,o)=>[p0[0]+tx*u-nx*o,y+v,p0[1]+tz*u-nz*o],pier=min(.95,W*.14),r=W/2-pier,sp=max(2,h-r-2.4),N=8;
   for(let i=0;i<n;i++){const u0=i*W,um=u0+W/2,arc=j=>{const a=PI*(1-j/N);return[um+cos(a)*r,sp+sin(a)*r];},face=(o,d)=>{const NN=[nx*d,0,nz*d],m=d<0&&lit?12:lit?12:1,Q=(a,b,c_,d_)=>K.quad([P(...a,o),P(...b,o),P(...c_,o),P(...d_,o)],NN,[a,b,c_,d_].map(v=>[v[0],v[1]]),c,m,d<0?S:up(.45,h*.5,30,H));
     Q([u0,0],[u0+pier,0],[u0+pier,h],[u0,h]);Q([u0+W-pier,0],[u0+W,0],[u0+W,h],[u0+W-pier,h]);for(let j=0;j<N;j++){const a=arc(j),b=arc(j+1);Q(a,b,[b[0],h],[a[0],h]);}};face(0,1);face(th,-1);
    const in_=(a,b,m)=>K.quad([P(...a,0),P(...b,0),P(...b,th),P(...a,th)],[tx*m[0],m[1],tz*m[0]],[[0,a[1]],[0,b[1]],[th,b[1]],[th,a[1]]],c,lit?12:1,S);in_([u0+pier,0],[u0+pier,sp],[1,0]);in_([u0+W-pier,0],[u0+W-pier,sp],[-1,0]);for(let j=0;j<N;j++){const a=arc(j),b=arc(j+1);in_(a,b,[-(a[0]+b[0]-2*um)/2/r,-(a[1]+b[1]-2*sp)/2/r]);}
    if(lit)glow(...P(u0+W/2,.4,2.2),.2,H,4);}
   beam(P(-.2,h+.35,th/2),P(e.l+.2,h+.35,th/2),1.9,T.trim,1,undefined,.7);}
  garden(T.ring(.7,.7),y,5,1.5,4.2);for(const[a,b]of[[-1,-1],[1,1]])red(a*T.w*.46,y+h+1.6,b*T.d*.46,.36);},
 // two blades of the tower go on alone, a slot of sky between them
 twin(){const h=T.hc,y=T.y,al=T.w>=T.d*.9,W=al?T.w:T.d,D=al?T.d:T.w,t=W*.33,h2=h*(.55+.3*R()),lit=T.hue>=0;deck(T.top,y,0,.4);for(const s of[-1,1]){const hh=s<0?h:h2,o=s*(W/2-t/2),E=bays(shift(FOOT[T.foot==='soft'?'soft':'rect'](al?t:D,al?D:t,T.full?5:3),al?o:0,al?0:o),3,T.S);const sl=hh*.34,q=s<0?1:-1;cut(E,y,(x,z)=>hh-sl*(.5-.5*q*clamp((al?z:x)/D*2,-1,1)),{m:3,step:4,roofC:SLATE,rimC:PALE});
   // the inner cheek carries the light
   if(lit)K.box(al?o-s*(t/2+.05):0,y+1,al?0:o-s*(t/2+.05),al?.16:D*.09,hh*.74,al?D*.09:.16,HUES[T.hue].map(v=>min(255,190*v+50)),6);red(al?o:q*D*.42,y+hh+1,al?q*D*.42:o,.42);}haze(y+h*.4,h*.4);
  for(const k of[.35,.72])beam(al?[-W*.18,y+h2*k,0]:[0,y+h2*k,-W*.18],al?[W*.18,y+h2*k,0]:[0,y+h2*k,W*.18],1.7,[176,186,202],13,[.35,1.2,2,lit?T.hue:WARM,y+h2*k-1],2.4);if(lit)for(let i=-1;i<=1;i++)glow(al?0:i*D*.28,y+.5,al?i*D*.28:0,.24,T.hue,4);},
 // step upon step into a needle
 spire(){const h=T.hc,y=T.y,r=min(T.w,T.d)*.42,lit=T.hue>=0,S=up(1,h*.30,20,max(T.hue,0));deck(T.top,y,0,.3);K.turned(0,y,0,[[r,0],[r*.92,h*.10],[r*.60,h*.16],[r*.52,h*.34],[r*.30,h*.40],[r*.24,h*.62],[r*.11,h*.67],[.16,h*.94],[.09,h]],lit?PALE:STEEL,lit?12:9,T.foot==='oct'?8:16,lit?S:undefined);for(const f of[.16,.40,.67])K.turned(0,y+h*f-.2,0,[[r*(1.0-f)+.35,0],[r*(1.0-f)+.35,.5],[.2,.7]],PALE,9,16);
  for(const f of[.40,.67,1.0])red(0,y+h*f+.6,f<1?r*(1-f)+.4:0,f<1?.36:.5,6);red(0,y+h*.40+.6,-r*.6-.4,.36);
  T.tiers.forEach((t,i)=>{if(i&&lit)for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])glow(a*t.w*.5+a*.5,t.y0+.5,b*t.d*.5+b*.5,.2,max(T.hue,0),4);});},
 // upright blades round the edge, higher and lower, lit from their feet
 // they stand in a ring beam, two hoops hold them; behind them the drum with the machines of the house, so the city does not show through from below
 blades(){const h=T.hc,y=T.y,E=T.ring(1.0,1.0),n=Math.max(18,Math.round(E.len/2.1)),a0=R()*6.28,m=R()<.4?1:R()<.6?2:3,lit=T.hue>=0,S=up(.50,h*.36,40,max(T.hue,0)),c=lit?PALE:pickR([STEEL,PALE,[206,176,130]]),D=T.ring(.76,.76),hd=h*.40;deck(T.top,y,0,.3);
  for(let i=0;i<n;i++){const p=K.along(E,i/n*E.len),k=.42+.58*Math.pow(.5+.5*cos(i/n*6.283*m+a0),1.2),a=Math.atan2(p[2],p[3]);K.box(p[0],y+.1,p[1],.34,h*k-.1,1.15,c,lit?12:9,a,31,lit?S:undefined);}
  K.band(E,y-1.5,1.9,.95,T.trim,undefined,1);K.band(E,y+h*.22,.42,-.15,STEEL,undefined,9);K.band(E,y+h*.40,.42,-.15,STEEL,undefined,9);
  K.walls(D,y,y+hd,[96,101,112],9,undefined,y);for(let v=.7;v<hd-1.9;v+=1.05)K.band(D,y+v,.5,.16,[134,140,152],undefined,9);K.band(D,y+hd-1.25,.34,.06,[176,138,92],undefined,6);deck(D,y+hd,4,.3);
  if(lit)for(let i=0;i<n;i+=2){const p=K.along(E,(i+.5)/n*E.len);glow(p[0]-p[2]*.9,y+.45,p[1]-p[3]*.9,.17,T.hue,4);}plant(T.ring(.66,.66),y+hd,4,1.2);const p=K.along(E,-a0/6.283/m*E.len);red(p[0],y+h+.6,p[1],.4);},
 garden(){const E=T.top,y=T.y;deck(E,y,2,.7);const big=T.beside?4.6:6.4,P=garden(E,y,T.full?16:12,1.6,big);
  // a pergola with bulbs, a small house of glass
  const c=E.c;K.box(c[0],y,c[1],5.2,3.1,3.8,[190,176,150],13,0,15,[.42,1.3,3.1,WARM,y]);K.box(c[0],y+3.1,c[1],6.4,.3,5,T.trim,9);const l=min(T.w,T.d)*.34,pts=[[-l,-l],[l,-l],[l,l],[-l,l]].map(p=>[p[0]+c[0],p[1]+c[1]]).filter(p=>inside(E,p[0],p[1],.8));for(const p of pts)post(p[0],y,p[1],3.4);
  for(let i=0;i<pts.length;i++)bulbs([pts[i][0],y+3.4,pts[i][1]],[pts[(i+1)%pts.length][0],y+3.4,pts[(i+1)%pts.length][1]]);if(pts.length>2)bulbs([pts[0][0],y+3.4,pts[0][1]],[pts[2][0],y+3.4,pts[2][1]],1.2);if(!T.beside){lift(c[0]*.2+l*.8,y,c[1]*.2-l*.7);red(c[0]*.2+l*.8,y+4.4,c[1]*.2-l*.7,.3);}},
 pool(){const E=T.top,y=T.y;deck(E,y,1,.8);const c=E.c,big=T.foot==='ell',w=big?T.w*.40:min(T.w*.56,15),d=big?T.d*.24:min(T.d*.30,6.4),z=c[1]-(big?0:T.d*.10);pool(c[0],y,z,w,d);
  if(!big){const z=c[1]+T.d*.34;}const bx=big?-T.w*.27:-T.w*.26,bz=big?-T.d*.26:-T.d*.33;K.box(bx,y,bz,5.4,3,3,[196,150,96],13,0,15,[.55,1.35,3,WARM,y]);K.box(bx,y+3,bz,6.8,.28,4.4,T.trim,9);for(let i=0;i<4;i++)glow(bx-2.6+i*1.75,y+2.7,bz+2.1,.10,WARM,5);
  for(const[x,z]of places(E,7,1.2,3)){if(abs(x-c[0])<w/2+2&&abs(z-c[1]+T.d*.05)<d/2+3.4||abs(x-bx)<4&&abs(z-bz)<3)continue;tree(x,y,z,2.4+2*R(),{one:!T.full,slim:R()<.4});}if(!T.beside){const x=T.w*.30,z=-T.d*.33;if(inside(E,x,z,2)){lift(x,y,z);red(x,y+4.2,z,.3);}}},
 // a landing deck on struts, lamps round its edge
 helipad(){const E=T.top,y=T.y,r=min(T.w,T.d)*.5*(T.side<16?.86:1.04),h=T.beside?1.6:5;deck(E,y,4,.2);for(let i=0;i<8;i++){const a=i/8*6.283;beam([sin(a)*r*.45,y,cos(a)*r*.45],[sin(a)*r*.86,y+h,cos(a)*r*.86],.42,PALE);}K.turned(0,y+h,0,[[r*.4,-.5],[r*.98,-.1],[r,.1],[r,.55]],[150,158,172],9,32);K.turned(0,y+h,0,[[r,.55],[0,.56]],[78,86,104],1,32);
  const W=[238,236,228],t=y+h+.60;for(let i=0;i<28;i++){const a=i/28*6.283,b=(i+1)/28*6.283,q=(a,r)=>[sin(a)*r,t,cos(a)*r];K.lit(20);K.quad([q(a,r*.60),q(b,r*.60),q(b,r*.70),q(a,r*.70)],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],W,1);K.quad([q(a,r*.93),q(b,r*.93),q(b,r*.985),q(a,r*.985)],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],W,1);K.lit(0);}
  K.lit(20);for(const x of[-r*.20,r*.20])K.box(x,t-.04,0,r*.085,.05,r*.72,W,1,0,16);K.box(0,t-.04,0,r*.36,.05,r*.085,W,1,0,16);K.lit(0);for(let i=0;i<16;i++){const a=i/16*6.283;glow(sin(a)*r*.96,y+h+.75,cos(a)*r*.96,.17,i&1?TEAL:IVORY,4.2);}for(const a of[.6,2.2,3.8,5.4])red(sin(a)*r*1.0,y+h-.2,cos(a)*r*1.0,.3);if(!T.beside){lift(-r*.9,y,-r*.62,3,h+.2,3);gondola(T.w*.24,y,T.d*.26,.4,7);}},
 // the machines of the house: cooling towers with their steam, tanks, dishes, a mast
 works(){const E=T.top,y=T.y,al=T.w>=T.d;deck(E,y,4,.15);const n=T.w>26?4:3,z=-T.d*.18;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*5.6;if(!inside(E,x,z,2.4))continue;K.box(x,y,z,4.9,1.2,4.9,[150,156,166],9);K.turned(x,y+1.2,z,[[2.1,0],[1.95,1.6],[2.05,3.4],[2.2,4],[1.95,4],[1.8,2.9],[0,2.8]],[186,190,198],9,20);fan(x,y+4.1,z,1.75);if(i!==1)K.steam(x,y+5.2,z,1.9,T.beside?7:13);}
  // a screen of slats round them
  for(let k=0;k<3;k++)for(const s of[-1,1])beam([-T.w*.44,y+1.2+k*1.3,z+s*3.6],[T.w*.44,y+1.2+k*1.3,z+s*3.6],.5,[120,128,144],9,undefined,.14);
  const Q=places(E,7,1.8,3.6);let j=0;for(const[x,zz]of Q){if(abs(zz-z)<5)continue;const k=j++;if(k===0)lift(x,y,zz);else if(k===1)tank(x,y,zz,2,3.2);else if(k===2){for(const s of[-1,1])dish(x+s*1.3,y,zz,1.3);}else if(k===3)tank(x,y,zz,1.7,2.8);else unit(x,y,zz);}
  {const x=T.w*.36,zz=T.d*.30;if(inside(E,x,zz,.8)&&!T.beside){for(const[a,b]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])beam([x+a,y,zz+b],[x+a*.3,y+15,zz+b*.3],.16,STEEL);for(let k=1;k<7;k++)K.box(x,y+k*2.2,zz,1.1-k*.1,.12,1.1-k*.1,STEEL,9);K.box(x,y+15,zz,.14,4,.14,[214,70,56],9);red(x,y+19.3,zz,.36);red(x,y+9,zz+.6,.24);}}gondola(-T.w*.32,y,T.d*.30,-.2,8);},
 // still being built: open floors with their lamps, and the crane beside them
 crane(){const E=T.top,y=T.y,fh=4,n=4,G=[150,146,140];for(let k=0;k<n;k++){const yy=y+k*fh;K.band(E,yy,.32,.25,G);for(const{a,b}of E)K.quad([[E.c[0],yy+.33,E.c[1]],[a[0],yy+.33,a[1]],[b[0],yy+.33,b[1]],[E.c[0],yy+.33,E.c[1]]],[0,1,0],[[0,0],[1,0],[1,1],[0,0]],G,1);const top=k===n-1;for(const e of E){const m=Math.max(1,Math.round(e.l/5));for(let i=0;i<m;i++){const p=V2(e,(i+.5)/m);K.box(mix(p[0],E.c[0],.05),yy,mix(p[1],E.c[1],.05),.6,top?2.4:fh,.6,[160,156,150]);if(top)for(const s of[-.2,.2])K.box(mix(p[0],E.c[0],.05)+s,yy+2.4,mix(p[1],E.c[1],.05),.05,1.1,.05,[150,90,60],9);}}
   for(const[x,z]of places(E,5,2,4)){glow(x,yy+3.1,z,.30,COOL,6);}if(!top&&k)for(const e of E)if(e.flat&&R()<.5){const p=V2(e,.1),q=V2(e,.9);K.quad([[p[0],yy+.3,p[1]],[q[0],yy+.3,q[1]],[q[0],yy+fh,q[1]],[p[0],yy+fh,p[1]]],[e.a[2],0,e.a[3]],[[0,0],[1,0],[1,1],[0,1]],pickR([[52,120,96],[206,120,60],[70,110,160]]),1);}}
  K.box(E.c[0],y,E.c[1],6,n*fh+3,6,[164,160,154]);const x=T.w*.5+2.4,z=-T.d*.22,h=30,q=(a,b,c,d)=>beam(a,b,c||.22,YEL,9,undefined,d);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])q([x+a*.9,y-26,z+b*.9],[x+a*.9,y+h,z+b*.9],.30);for(let i=0;i<20;i++){const a=y-26+i*(h+26)/20,b=a+(h+26)/20,s=i&1?1:-1;for(const k of[-1,1]){q([x-s*.9,a,z+k*.9],[x+s*.9,b,z+k*.9],.17);q([x+k*.9,a,z-s*.9],[x+k*.9,b,z+s*.9],.17);}}
  // the arm over the roof, its counterweight, the cab, the hook
  const t=y+h,J=-34;q([x+11,t+.6,z-.6],[x+J,t+.6,z-.6],.34);q([x+11,t+.6,z+.6],[x+J,t+.6,z+.6],.34);q([x+2,t+2.1,z],[x+J+1,t+2.1,z],.32);for(let i=0;i<14;i++){const a=x+1-i*2.45;for(const s of[-1,1])q([a,t+.6,z+s*.6],[a-1.22,t+2.1,z],.15);q([a-1.22,t+2.1,z],[a-2.45,t+.6,z+.6],.15);}q([x,t,z],[x,t+8,z],.8);q([x,t+8,z],[x+J*.62,t+2.2,z],.14);q([x,t+8,z],[x+10,t+1,z],.14);K.box(x+9.4,t-1.4,z,3.4,2.4,1.9,[120,124,132]);K.box(x-1.5,t-2,z+1.6,1.7,2,1.6,[230,214,170],13,0,15,[.6,.85,2,WARM,t-2]);K.box(x+J*.62,t-13,z,.10,13.4,.10,DARK,9);K.box(x+J*.62,t-14.4,z,1.6,1.4,1.6,[190,120,60]);
  red(x,t+8.6,z,.44);red(x+J,t+2.8,z,.38);red(x+11,t+2,z,.38);for(let i=1;i<9;i++)glow(x+J*i/9,t+.3,z,.14,IVORY,5);},
 // a box of light set back behind its columns
 lantern(){const h=T.hc,y=T.y,A=T.ring(.80,.80),H=max(T.hue,0),I=H>2?.40:.50;deck(T.top,y,0,.4);K.walls(A,y,y+h,[196,204,216],13,[I,1.25,h>10?h/3.02:h/2.02,H,y],y);const B=T.ring(.86,.86);K.band(B,y+h,.8,.1,T.trim);for(const{a,b}of B)K.quad([[0,y+h+.8,0],[a[0],y+h+.8,a[1]],[b[0],y+h+.8,b[1]],[0,y+h+.8,0]],[0,1,0],[[0,0],[1,0],[1,1],[0,0]],[104,110,124],1);const n=Math.round(B.len/3.4);for(let i=0;i<n;i++){const p=K.along(B,(i+.5)/n*B.len);K.box(p[0],y,p[1],.34,h,.5,T.trim,9,Math.atan2(p[2],p[3]));}
  unit(-2,y+h+.8,1);unit(1,y+h+.8,-1.4);K.box(3,y+h+.8,2,.14,5,.14,DARK,9);red(3,y+h+6.1,2,.32);},
 // a slab with a round opening through which the sky is seen
 gate(){const h=T.hc,y=T.y,al=T.w>=T.d*.9,W=al?T.w:T.d,D=(al?T.d:T.w)*.46,r=min(h*.36,W*.27),cy=h*.54,H=max(T.hue,0),lit=T.hue>=0,N=28,P=(u,v,o)=>al?[u,y+v,o]:[o,y+v,-u];deck(T.top,y,0,.5);const rim=a=>{const c=cos(a),s=sin(a),k=min(W/2/max(abs(c),1e-4),(s>0?h-cy:cy)/max(abs(s),1e-4));return[c*k,cy+s*k];};
  // the opening is an arch with a level sill: a round hole with its pale edge looked like an eye from afar
  const hole=a=>{const c=cos(a),s=sin(a),e=v=>Math.sign(v)*Math.pow(abs(v),.30);return s>=-1e-6?[c*r,cy+s*r]:[e(c)*r,cy+e(s)*r*1.22];};
  const A=[];for(let i=0;i<N;i++)A.push(i/N*2*PI);for(const[x,v]of[[W/2,h-cy],[-W/2,h-cy],[-W/2,-cy],[W/2,-cy]])A.push((Math.atan2(v,x)+2*PI)%(2*PI));A.sort((a,b)=>a-b);for(let i=0;i<A.length;i++){const a=A[i],b=i+1<A.length?A[i+1]:A[0]+2*PI,p=hole(a),q=hole(b),s=rim(a),t=rim(b);for(const k of[-1,1])K.quad([P(...p,k*D/2),P(...q,k*D/2),P(...t,k*D/2),P(...s,k*D/2)],al?[0,0,k]:[k,0,0],[p,q,t,s].map(v=>[v[0]+W,y+v[1]-T.base]),T.col,T.mat,T.S0);
   const tl=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nu=-(q[1]-p[1])/tl,nv=(q[0]-p[0])/tl;K.quad([P(...p,-D/2-.3),P(...q,-D/2-.3),P(...q,D/2+.3),P(...p,D/2+.3)],al?[nu,nv,0]:[0,nv,-nu],[[a*r,0],[b*r,0],[b*r,D+.6],[a*r,D+.6]],lit?[186,180,170]:[150,154,164],lit?12:9,lit?up(.55,D*.42,2.4,H):undefined);}
  for(const s of[-1,1])K.quad([P(s*W/2,0,-D/2),P(s*W/2,0,D/2),P(s*W/2,h,D/2),P(s*W/2,h,-D/2)],al?[s,0,0]:[0,0,-s],[[0,y-T.base],[D,y-T.base],[D,y+h-T.base],[0,y+h-T.base]],T.col,T.mat,T.S0);{const c=P(0,h,0);K.box(c[0],c[1],c[2],al?W+.5:D+.5,.7,al?D+.5:W+.5,T.trim,9);}
  for(const s of[-1,1]){const c=P(s*W*.46,h+1.4,0);red(...c,.4);}for(let i=-2;i<=2;i++){const c=P(i*W*.18,0,D/2+2.2);if(i)tree(c[0],y,c[2],3,{one:1});else glow(c[0],y+.6,c[2],.2,WARM,4);}},
 stack(){const E=T.top,y=T.y;R()<.5?TOP.garden():TOP.pool();T.tiers.forEach((t,i)=>{const u=T.tiers[i+1];if(!u)return;for(let k=0;k<5;k++){const p=K.along(t.E(3),R()*100),x=p[0]-p[2]*.9-T.cx,z=p[1]-p[3]*.9-T.cz;if(!inside(shift(u.E(3),-T.cx,-T.cz),x,z,-.3))tree(x,t.y1,z,1.5+R(),{one:1});}});},
 // a tall mast of steel in red and white
 mast(){const h=T.hc,y=T.y,E=T.top;deck(E,y,4,.1);const c=E.c,n=7,W=2.3,a=i=>W*(1-i/n*.80),col=i=>i&1?[214,72,58]:[230,230,232];K.box(c[0],y,c[1],7,2.6,7,[150,154,164]);const y0=y+2.6,H=h-2.6;for(let i=0;i<n;i++){const p=y0+i*H/n,q=y0+(i+1)*H/n,r=a(i),s=a(i+1);for(const[j,k]of[[-1,-1],[1,-1],[1,1],[-1,1]]){beam([c[0]+j*r,p,c[1]+k*r],[c[0]+j*s,q,c[1]+k*s],.36,col(i));const l=[-k,j];beam([c[0]+j*r,p,c[1]+k*r],[c[0]+l[0]*s,q,c[1]+l[1]*s],.2,col(i));}K.box(c[0],q-.1,c[1],s*2+.5,.24,s*2+.5,STEEL,9);if(i>1&&i<6){const b=R()*6.28;dish(c[0]+sin(b)*(s+.7),q,c[1]+cos(b)*(s+.7),.8);}
   if(i%2)for(const k of[-1,1])red(c[0]+k*(s+.3),q+.4,c[1]+k*(s+.3),.36,6);}K.box(c[0],y+h,c[1],.22,7,.22,[230,230,232],9);red(c[0],y+h+7.3,c[1],.5,7);plant(E,y,5,2.2,{nolift:0});},
 // a thin roof floating on slim columns over a bar
 canopy(){const y=T.y,E=T.top,o=T.side<16?.98:1.07,h=7.2,H=T.hue<0?WARM:T.hue;deck(E,y,1,.7);const A=T.ring(.60,.56),B=T.ring(.92,.90),C=T.ring(o,o);K.walls(A,y,y+4,[196,170,130],13,[.46,1.4,4,H,y],y);deck(A,y+4,4,0,false);const n=Math.max(8,Math.round(B.len/6.5));for(let i=0;i<n;i++){const p=K.along(B,(i+.5)/n*B.len);K.turned(p[0],y,p[1],[[.26,0],[.22,h]],PALE,9,7);glow(p[0]*.94,y+h-.35,p[1]*.94,.15,H,4.5);}
  K.band(C,y+h,.75,.02,T.trim);K.lidC(C,y+h,[214,206,192],-1);const k=R();if(k<.5){T.E_=C;deck(C,y+h+.76,2,.2,false);garden(C,y+h+.76,6,2,2.6);}else for(const{a,b}of C)K.quad([[C.c[0],y+h+.76,C.c[1]],[a[0],y+h+.76,a[1]],[b[0],y+h+.76,b[1]],[C.c[0],y+h+.76,C.c[1]]],[0,1,0],[[C.c[0],C.c[1]],[a[0],a[1]],[b[0],b[1]],[C.c[0],C.c[1]]],[44,56,90],14,[T.seed,2,1.1,0,0]);
  for(const[x,z]of places(E,8,.9,3.2))if(!inside(A,x,z,-.8)){if(R()<.6)tree(x,y,z,2.4,{one:1,slim:1});else glow(x,y+.5,z,.13,WARM,4);}red(0,y+h+1.8,0,.32);},
 // stone steps with pinnacles, each lit from its own ledge
 deco(){const y=T.y,h=T.hc,lit=T.hue>=0,H=max(T.hue,0),c=lit?STONE:[186,180,172],m=lit?12:1;deck(T.top,y,0,.6);T.tiers.forEach((t,i)=>{if(!i)return;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=T.tiers[i-1],x=a*(p.w/2-.9),z=b*(p.d/2-.9);K.turned(x,t.y0,z,[[.85,0],[.85,3],[1.1,3.2],[.55,3.9],[.12,6.6]],c,m,8,lit?up(1.1,4,20,H):undefined);if(lit)glow(x+a*.7,t.y0+.4,z+b*.7,.17,H,4);}
    // upright ribs of stone
    for(let k=-2;k<=2;k++)for(const s of[-1,1]){K.box(k*t.w*.19,t.y0,s*(t.d/2+.12),.7,t.y1-t.y0+1.2,.36,c,m,0,31,lit?up(.9,6,20,H):undefined);K.box(s*(t.w/2+.12),t.y0,k*t.d*.19,.36,t.y1-t.y0+1.2,.7,c,m,0,31,lit?up(.9,6,20,H):undefined);}});
  let r=min(T.w,T.d)*.40,yy=y;for(let i=0;i<4;i++){const s=h*[.20,.17,.14,.10][i];K.box(0,yy,0,r*2,s,r*2,c,m,0,31,lit?up(1.05,4.5,2.4,H):undefined);yy+=s;r*=.72;}K.turned(0,yy,0,[[r*1.1,0],[.3,h*.24],[.12,h*.55]],PALE,9,4);red(0,yy+h*.56,0,.42);},
 mansard(){const gab=T.seed*13%1<.65,h=T.hc,E=T.top,y=T.y,s=pickR([[108,110,116],[116,108,106],[98,112,106]]),A=T.ring(1.03,1.03),B=T.ring(.70,.66),C=T.ring(.30,.10);K.band(A,y-.5,.9,.35,STONE);K.slope(A,B,y+.4,y+h*.74,s,14,[T.seed,3,.55,0,0]);K.band(B,y+h*.74,.35,.25,STEEL);if(T.foot==='rect')K.slope(B,C,y+h*.74+.35,y+h,s,14,[T.seed,3,.55,0,0]);if(T.foot==='rect')K.lidC(C,y+h,s);
  // on other plans the upper roof is sheet metal laid in seams, rising to a glazed lantern, with a walk and a rail round it
  else{const D=T.ring(.20,.16),D1=T.ring(.17,.13),y0=y+h*.74+.35,y1=y0+min(2.6,h*.16),W=T.ring(.66,.62);K.slope(B,D,y0,y1,s,14,[T.seed,0,.62,0,0]);K.band(D,y1-.2,2.1,.10,STONE);for(const e of D){const m=V2(e,.5);if(e.l>.35)K.box(m[0]+e.a[2]*.12,y1+.35,m[1]+e.a[3]*.12,e.l*.7,1.15,.05,[255,216,158],6,Math.atan2(e.a[2],e.a[3]),.8);}K.band(D,y1+1.9,.3,.28,STEEL);K.slope(D1,T.ring(.02,.02),y1+2.2,y1+3.4,s,14,[T.seed,0,.62,0,0]);
   for(const e of W){const P=t=>{const v=V2(e,t);return[v[0],y0+1.05,v[1]];};beam(P(0),P(1),.10,DARK);const n=max(1,Math.round(e.l/2.2));for(let i=0;i<n;i++){const v=V2(e,i/n);K.box(v[0],y0+.1,v[1],.09,.98,.09,DARK,9);}}}
  for(const row of[0,1])for(const e of A){if(!e.flat)continue;const n=Math.floor(e.l/3.5);for(let i=0;i<n;i++){const t=(i+.5)/n,p=V2(e,t),k=.10+row*.36,q=[p[0]*(1-k*.30),p[1]*(1-k*.34)],a=Math.atan2(e.a[2],e.a[3]),yy=y+.6+h*(.04+row*.33),lit=R()<.42;if(row&&(i===0||i===n-1))continue;K.dormer(q[0]+e.a[2]*1.2,yy,q[1]+e.a[3]*1.2,a,1.05,1.45,2.4,STONE,s,lit?1:0,gab,14,[T.seed,3,.5,0,0]);}}
  for(let i=0;i<4;i++){const x=(i&1?1:-1)*T.w*.22,z=(i>>1?1:-1)*T.d*.16;K.box(x,y+h*.6,z,1.3,h*.16+2.4,.8,[164,100,78],5);for(const k of[-.35,0,.35])K.box(x+k,y+h*.76+2.4,z,.2,.5,.2,[120,74,60]);}if(T.hue>=0)for(const e of A)if(e.flat)for(let u=1.5;u<e.l-1;u+=3.2){const p=V2(e,u/e.l);glow(p[0]+e.a[2]*.5,y-.6,p[1]+e.a[3]*.5,.14,T.hue,4);}slates(A,B,T.foot==='rect'?null:T.ring(.20,.16),y,h,s,gab);},
 // upright slabs in a row, each higher than the last
 organ(){const h=T.hc,y=T.y,al=T.w>=T.d*.9,W=al?T.w:T.d,D=al?T.d:T.w,n=6,s=R()<.5?-1:1,lit=T.hue>=0,H=max(T.hue,0);deck(T.top,y,0,.3);for(let i=0;i<n;i++){const u=s*(i/(n-1)-.5)*(W-1.6),k=.22+.78*Math.pow(i/(n-1),1.3),hh=h*k,dd=D*(.96-.05*(i&1));K.box(al?u:0,y,al?0:u,al?1.4:dd,hh,al?dd:1.4,lit?PALE:pickR([[196,202,212],[150,158,176]]),lit?12:9,0,31,lit?up(1.0,hh*.5+2,3.2,H):undefined);if(i<n-1&&lit)for(const v of[-.3,0,.3])glow(al?u+s*W/n*.45:v*D,y+.4,al?v*D:u+s*W/n*.45,.2,H,4);}const x=s*.5*(W-1.6);red(al?x:0,y+h+.9,al?0:x,.42);},
 // a wall that climbs once round the roof like the turn of a snail
 spiral(){const h=T.hc,y=T.y,E=T.ring(.98,.98),n=54,lit=T.hue>=0,S=lit?up(.9,h*.6,40,T.hue):undefined,g=t=>1.6+(h-1.6)*Math.pow(t,1.25),a0=R();deck(T.top,y,2,.5);for(let i=0;i<n;i++){const P=[i/n,(i+1)/n].map(t=>{const p=K.along(E,(a0+t)*E.len),k=1-.10*t;return{p:[p[0]*k,p[1]*k],n:[p[2],p[3]],h:g(t),t};}),[a,b]=P;for(const s of[1,-1]){const o=s>0?0:.55,q=(v,h)=>[v.p[0]-v.n[0]*o,y+h,v.p[1]-v.n[1]*o];K.quad([q(a,0),q(b,0),q(b,b.h),q(a,a.h)],[[a.n[0]*s,0,a.n[1]*s],[b.n[0]*s,0,b.n[1]*s],[b.n[0]*s,0,b.n[1]*s],[a.n[0]*s,0,a.n[1]*s]],[[a.t*E.len,0],[b.t*E.len,0],[b.t*E.len,b.h],[a.t*E.len,a.h]],PALE,lit&&s<0?12:9,lit&&s<0?S:undefined);}const q=(v,o)=>[v.p[0]-v.n[0]*o,y+v.h,v.p[1]-v.n[1]*o];K.quad([q(a,-.05),q(b,-.05),q(b,.6),q(a,.6)],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],T.trim,9);if(lit&&i%4===1)glow(a.p[0]*.84,y+.4,a.p[1]*.84,.2,T.hue,4);if(i===n-1)red(b.p[0],y+h+.8,b.p[1],.42);
   // it is built of plates between uprights, with a hoop at every floor and a slot of light at the foot of every third plate
   const an=Math.atan2(a.n[0],a.n[1]),mx=(a.p[0]+b.p[0])/2,mz=(a.p[1]+b.p[1])/2,wd=Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1]);if(i%2===0)K.box(a.p[0]+a.n[0]*.1,y,a.p[1]+a.n[1]*.1,.22,a.h+.3,.55,T.trim,9,an);
   for(let v=3.2;v<a.h-.6;v+=3.2)beam([a.p[0]+a.n[0]*.1,y+v,a.p[1]+a.n[1]*.1],[b.p[0]+b.n[0]*.1,y+v,b.p[1]+b.n[1]*.1],.26,T.trim);
   if(a.h>3)for(let v=0,k=i*7%5;v<a.h-3.4;v+=3.2,k++)if(k%5<2)K.box(mx+a.n[0]*.03,y+v+.9,mz+a.n[1]*.03,wd*.72,1.5,.05,k%5?[60,72,96]:[158,124,84],k%5?1:6,an,1);}garden(T.ring(.7,.7),y,6,1.5,4.4);},
 // leaves of metal that open outwards like a flower
 petals(){const h=T.hc,y=T.y,E=T.top,r=min(T.w,T.d)/2,H=T.hue<0?IVORY:T.hue,I=T.hue<0?.45:.95;deck(E,y,0,.5);for(const ring of[0,1])for(let i=0,n=8;i<n;i++){const a=(i+ring*.5)/n*6.283,c=sin(a),s=cos(a),m=6,g=5,hh=h*(ring?.72:1),R0=r*(ring?.62:.84),ang=k=>.52*Math.pow(max(0,1-k*k*k),.55),at=(k,v)=>{const o=R0*(1+.34*k*k)*(1-.05*v*v),b=a+v*ang(k)*(1.02-.2*k);return[sin(b)*o,y+hh*Math.pow(k,.92),cos(b)*o];},nm=(k,v)=>{const b=a+v*ang(k)*1.5;return V.norm([sin(b),-.38*k,cos(b)]);};
   const inn=(k,v)=>{const o=at(k,v),n=nm(k,v),t=.42;return[o[0]-n[0]*t,o[1]-n[1]*t*.3,o[2]-n[2]*t];},neg=v=>v.map(x=>-x),uv=(k,v)=>[v*3,k*hh],SI=up(I*1.5,hh*.34,40,H),SO=up(I*.26,hh*.30,40,H),out=ring?[168,170,178]:[142,146,158];
   for(let k=0;k<m;k++){const p=k/m,q=(k+1)/m;for(let j=0;j<g;j++){const u=j/g*2-1,w=(j+1)/g*2-1,V4=[uv(p,u),uv(p,w),uv(q,w),uv(q,u)];K.quad([at(p,u),at(p,w),at(q,w),at(q,u)],[nm(p,u),nm(p,w),nm(q,w),nm(q,u)],V4,out,12,SO);K.quad([inn(p,u),inn(p,w),inn(q,w),inn(q,u)],[nm(p,u),nm(p,w),nm(q,w),nm(q,u)].map(neg),V4,PALE,12,SI);}
    for(const s of[-1,1]){const n=[cos(a)*s,.2,-sin(a)*s];K.quad([at(p,s),inn(p,s),inn(q,s),at(q,s)],V.norm(n),[uv(p,0),uv(p,.15),uv(q,.15),uv(q,0)],PALE,12,up(I*.7,hh*.5,40,H));}
    K.quad([-.045,.045,.045,-.045].map((v,i)=>V.add(at(i>1?q:p,v),V.mul(nm(i>1?q:p,v),.16))),nm((p+q)/2,0),[[0,0],[.3,0],[.3,1],[0,1]],PALE,9);}
   if(ring)glow(c*r*.40,y+.5,s*r*.40,.26,H,4);else glow(c*r*1.02,y+.3,s*r*1.02,.2,H,3.5);}K.turned(0,y,0,[[r*.30,0],[r*.30,3.2],[r*.36,3.4],[0,4.2]],[196,204,216],13,18,[.5,1.1,3.2,H,y]);red(0,y+5,0,.34);}};
// ---- houses with flat roofs (apartments, hotels): lower tops, as many kinds, none like the one next door
const LOW={
 pent(){const h=3.1,y=T.y,A=T.ring(.64,.58),B=T.ring(.76,.72);deck(T.top,y,1,.4);K.walls(A,y,y+h,[196,204,216],13,[.38,1.5,h,hueL(),y],y);K.band(B,y+h,.32,.0,T.trim,undefined,9);deck(B,y+h+.32,T.seed*7%1<.5?4:3,0,false);if(T.seed*11%1<.6)solar(B,y+h+.32,T.seed*17%1);edgeGreen(.6);unit(0,y+h+.3,0);if(R()<.5)lift(T.w*.12,y+h+.3,-T.d*.08,2.6,2,2.4);},
 attic(){const y=T.y,b=T.bay;deck(T.top,y,0,.3);let a=.84,c=.76,yy=y;for(let i=0,n=1+(R()*2|0);i<=n;i++){const E=bays(T.ring(a,c),b,T.S),h=T.S[1];facade(E,yy,yy+h,T.col,T.mat,T.base);K.band(E,yy+h-.2,.4,.32,STONE);deck(E,yy+h,i===n?4:1,.3);yy+=h;a*=.78;c*=.74;}edgeGreen(.5);lift(0,yy,0,2.8,2.4,2.6);},
 perg(){const y=T.y,w=T.w*.62,d=T.d*.42,z=T.d*.16,n=Math.max(3,Math.round(w/2.6));deck(T.top,y,1,.4);for(let i=0;i<=n;i++){const x=-w/2+i*w/n;for(const s of[-1,1])K.box(x,y,z+s*d/2,.16,2.7,.16,WOODS[1]);K.box(x,y+2.7,z,.14,.2,d+1.1,WOODS[0]);}for(let i=0;i<5;i++)K.box(0,y+2.9,z-d/2+i*d/4,w+.9,.1,.12,WOODS[2]);for(const s of[-1,0,1])bulbs([-w/2,y+2.6,z+s*d*.42],[w/2,y+2.6,z+s*d*.42],.25);for(let i=0;i<n;i+=2)K.box(-w/2+(i+.5)*w/n,y,z,1.5,.5,.8,[226,214,192]);edgeGreen(.7);lift(-T.w*.2,y,-T.d*.26,3,2.8,2.6);unit(T.w*.2,y,-T.d*.28);unit(T.w*.32,y,-T.d*.28);},
 green(){deck(T.top,T.y,2,.6);garden(T.top,T.y,T.full?9:7,1.4,4.4);lift(T.w*.18,T.y,-T.d*.24,3,2.8,2.6);},
 pool(){const y=T.y,w=min(T.w*.5,10),d=min(T.d*.26,3.8);deck(T.top,y,1,.6);pool(-T.w*.08,y,T.d*.04,w,d);edgeGreen(.5);lift(T.w*.32,y,-T.d*.28,2.8,2.8,2.6);unit(-T.w*.3,y,-T.d*.32);},
 vault(){const y=T.y,al=T.w>=T.d,L=(al?T.w:T.d)*.74,b=(al?T.d:T.w)*.27,n=9,g=[1.22,2,2.4,hueL(),y];deck(T.top,y,0,.3);
  // one glass hall; two slim halls side by side; or a barrel of sheet metal with a strip of glass along its back
  const form=Math.floor(T.seed*53)%3,one=(cx,b,g,mat)=>{const at=p=>al?[p[0],p[1],p[2]+cx]:[p[0]+cx,p[1],p[2]],hh_=b*.8;K.box(al?0:cx,y,al?cx:0,al?L:b*2,1,al?b*2:L,T.trim);
   const X=(p,v)=>at(al?[v,y+1+p[1],p[0]]:[p[0],y+1+p[1],v]),P=i=>{const a=PI*(1-i/n);return[cos(a)*b,sin(a)*hh_];};
   for(let i=0;i<n;i++){const p=P(i),q=P(i+1),m=V.norm([(p[0]+q[0])/2,(p[1]+q[1])/2/.64,0]),s=i/n*b*2.8,S1=b*2.8/n,strip=mat===14&&i===(n>>1);
    K.quad([X(p,-L/2),X(p,L/2),X(q,L/2),X(q,-L/2)],al?[0,m[1],m[0]]:m,[[0,s],[L,s],[L,s+S1],[0,s+S1]],mat===14&&!strip?SLATE:[196,204,216],strip?13:mat,strip?[1.3,1.6,2.4,g[3],y]:mat===14?[T.seed,0,.55,0,0]:g);
    for(const v of[-L/2,L/2]){const N=al?[Math.sign(v),0,0]:[0,0,Math.sign(v)];K.quad([X([0,0],v),X(p,v),X(q,v),X([0,0],v)],N,[[b,0],[p[0]+b,p[1]],[q[0]+b,q[1]],[b,0]],[196,204,216],13,mat===14?[1.3,1.6,2.4,g[3],y]:g);}
    // the arches that carry it, thick at the ends
    const m_=max(3,Math.round(L/(mat===14?4.2:2.9)));for(let j=0;j<=m_;j++){const v=(j/m_-.5)*L,e=j===0||j===m_;beam(X(p,v),X(q,v),e?.34:.17,mat===14?STEEL:T.trim);}}
   for(const i of mat===14?[n>>1,(n>>1)+1]:[2,n-2])beam(X(P(i),-L/2),X(P(i),L/2),.15,mat===14?STEEL:T.trim);
   if(mat!==14){const w=.9,t=[0,hh_];K.box(al?0:cx,y+1+t[1]-.05,al?cx:0,al?L*.86:w,.42,al?w:L*.86,STEEL,9);}};
  if(form===1){const b2=b*.56,c=b*.68;one(-c,b2,g,13);one(c,b2,[1.36,1.6,2,g[3],y],13);}else one(0,b,g,form===2?14:13);edgeGreen(.35);},
 solar(){const y=T.y,m=Math.max(2,Math.floor(T.d*.7/2.6)),w=T.w*.62;deck(T.top,y,3,.15);for(let i=0;i<m;i++){const z=-T.d*.34+i*2.6;if(z>T.d*.36)break;K.quad([[-w/2-T.w*.08,y+.4,z+1.6],[w/2-T.w*.08,y+.4,z+1.6],[w/2-T.w*.08,y+1.5,z],[-w/2-T.w*.08,y+1.5,z]],V.norm([0,1.6,1.1]),[[0,0],[w,0],[w,1.95],[0,1.95]],[44,56,90],14,[T.seed,2,1.05,0,0]);for(const x of[-w*.45,0,w*.45])K.box(x-T.w*.08,y,z+.1,.12,1.45,.12,STEEL,9);}lift(T.w*.36,y,-T.d*.2,2.8,3,2.8);unit(T.w*.36,y,T.d*.18);},
 sky(){const y=T.y,n=T.w>20?3:2,h=hueL();deck(T.top,y,0,.3);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*T.w*.27,s=min(T.w*.20,T.d*.44,6.2);K.box(x,y,0,s+.5,.7,s+.5,T.trim);const A=shift(FOOT.rect(s,s,3),x,0),B=shift(FOOT.rect(.12,.12,3),x,0);K.slope(A,B,y+.7,y+.7+s*.62,[190,200,214],13,[.44,1.1,1.3,h,y]);glow(x,y+.8+s*.62,0,.12,h,3);}edgeGreen(.4);unit(-T.w*.36,y,-T.d*.34);unit(T.w*.36,y,-T.d*.34);},
 tanks(){const y=T.y;deck(T.top,y,4,.15);lift(-T.w*.06,y,-T.d*.12,4,3.4,3.2);for(let i=0,n=1+(R()*2.4|0);i<n;i++)tank(T.w*(.24-.52*(i&1)),y,T.d*(.18-.36*(i>>1)),1.5+R()*.5,2.6+R());for(const[x,z]of places(T.top,5,1.6,3.6)){if(abs(x)<T.w*.16&&abs(z)<T.d*.3)continue;R()<.6?unit(x,y,z):dish(x,y,z,.9+R()*.5);}if(R()<.6)K.box(T.w*.4,y,-T.d*.36,.12,6+3*R(),.12,DARK,9);},
 belv(){const y=T.y,bt=T.bt&&T.full,wall=bt?BRICKTOWER.wall:[[226,198,150],[232,222,202],[222,176,142]][T.seed*29%3|0],a=min(4.6,T.d*.34),x=(R()<.5?-1:1)*(T.w/2-a/2-.3),z=T.d/2-a/2-.3,h=4.6+R()*2.4;deck(T.top,y,1,.6);for(const s of[0,1,2,3]){const c=[0,1,0,-1][s],d=[1,0,-1,0][s];K.holed(x+c*(a/2),y,z+d*(a/2),a,h,a*.60,2.05,h-2.75,wall,s*PI/2,bt?5:1);K.framed(x+c*(a/2),y+h-2.75,z+d*(a/2),a*.60,2.05,s*PI/2,3,3,STONE);}K.box(x,y+h-.34,z,a+.34,.34,a+.34,STONE);K.box(x,y+h,z,a+.8,.4,a+.8,STONE);K.box(x,y,z,a+.24,.42,a+.24,STONE);K.box(x,y+h-3.12,z,a+.22,.18,a+.22,STONE);for(const sx of[-1,1])for(const sz of[-1,1]){if(T.full)for(let k=0,m=Math.floor((h-.8)/.42);k<m;k++){const w=k&1?.62:.42;K.box(x+sx*(a/2+.04-w/2),y+.44+k*.42,z+sz*(a/2+.04-(1.04-w)/2),w,.38,1.04-w,STONE);}else K.box(x+sx*(a/2-.20),y+.4,z+sz*(a/2-.20),.5,h-.8,.5,STONE);}
  if(T.full)for(let k=-3;k<=3;k++)for(const s of[-1,1]){const u=k*(a+.3)/7;K.box(x+u,y+h-.24,z+s*(a/2+.24),.15,.24,.26,STONE);K.box(x+s*(a/2+.24),y+h-.24,z+u,.26,.24,.15,STONE);}const A=shift(FOOT.rect(a+.6,a+.6,3),x,z),B=shift(FOOT.rect(.14,.14,3),x,z),t=a*(.7+R()*.9);K.slope(A,B,y+h+.4,y+h+.4+t,pickR([[196,104,72],SLATE,COPPER]),14,[T.seed,3,.62,0,0]/* over .6: no lamps in its gutter */);K.box(x,y+h+t,z,.1,2.2,.1,DARK,9);glow(x,y+h+t+2.5,z,.16,WARM,4);if(bt)BRICKTOWER.dress(K,beam,x,y,z,a,h,t);edgeGreen(.4);unit(-x*.6,y,-T.d*.26);unit(-x*.6+2.4*Math.sign(x),y,-T.d*.26);
  // a wooden terrace at the foot of the tower: benches, planters, bulbs on posts, and two skylights behind it
  const sg=Math.sign(x),r0=x-sg*(a/2+.7),r1=-sg*(T.w/2-1.6),L=min(abs(r1-r0),11),u0=r0-sg*L/2,D=min(T.d*.40,6),v0=T.d/2-D/2-1.1;
  if(L>4){K.box(u0,y,v0,L,.16,D,[164,118,78]);for(let k=1,m=Math.floor(L/.9);T.full&&k<m;k++)K.box(u0-L/2+k*L/m,y+.16,v0,.05,.012,D-.1,[104,72,48]);
   for(const k of[-1,1]){const u=u0+k*L*.25;K.box(u,y+.16,v0,1.5,.74,.8,[206,176,134]);for(const o of[-1,1]){K.box(u,y+.16,v0+o*.95,1.5,.44,.36,[150,104,68]);}glow(u,y+1.02,v0,.09,WARM,3.5);tree(u0+k*(L/2-.5),y+.16,v0-D/2+.5,1.7,{one:1,slim:1});}
   for(const k of[-1,1])for(const o of[-1,1])K.box(u0+k*(L/2-.08),y,v0+o*(D/2-.08),.09,2.7,.09,DARK,9);
   for(const o of[-1,1])for(let k=0,m=Math.floor(L/.8);k<=m;k++){const t=k/m*2-1;glow(u0+t*(L/2-.08),y+2.66-.42*(1-t*t),v0+o*(D/2-.08),.055,WARM,3.5);}}
  for(const k of[-1,1]){const u=sg*T.w*.10+k*2.1;K.box(u,y,-T.d*.24,2.5,.42,1.7,T.trim);K.box(u,y+.42,-T.d*.24,2.2,.10,1.4,[196,204,216],13,0,15,[.5,1.1,1.4,WARM,y]);}},
 cano(){const y=T.y,h=3.4,al=T.w>=T.d;deck(T.top,y,1,.5);for(const s of[-1,1]){const l=(al?T.w:T.d)*.36,w=(al?T.d:T.w)*.62,o=s*(al?T.w:T.d)*.22,P=(u,v,k)=>al?[o+u,y+k,v]:[v,y+k,o+u],a=h,b=h+l*.34;K.quad([P(-l/2,w/2,s<0?a:b),P(l/2,w/2,s<0?b:a),P(l/2,-w/2,s<0?b:a),P(-l/2,-w/2,s<0?a:b)],V.norm(al?[-s*-.34*-1,1,0]:[0,1,s*.34]),[[0,0],[l,0],[l,w],[0,w]],pickR([PALE,[178,186,200]]),14,[T.seed,0,.7,0,0]);for(const u of[-.42,.42])for(const v of[-.42,.42]){const p=P(u*l,v*w,0),k=a+(b-a)*((s<0?u:-u)+.5);K.box(p[0],y,p[2],.16,k-.1,.16,DARK,9);glow(p[0]*.96,y+k-.4,p[2]*.96,.10,WARM,4.5);}sail(P,l,w,s<0?a:b,s<0?b:a,y);}edgeGreen(.5);},
 saw(){const y=T.y,al=T.w>=T.d,L=(al?T.w:T.d)*.80,w=(al?T.d:T.w)*.66,n=Math.max(3,Math.round(L/4.6)),s=L/n,h=2.5,g=[.40,1.3,h,hueL(),y];deck(T.top,y,4,.2);for(let i=0;i<n;i++){const u=-L/2+i*s,P=(a,v,k)=>al?[u+a,y+k,v]:[v,y+k,u+a];{const nn=al?[-1,0,0]:[0,0,-1],G=(a,b,c,m,S,o=0)=>K.quad([P(-o,w/2,a),P(-o,-w/2,a),P(-o,-w/2,b),P(-o,w/2,b)],nn,[[0,0],[w,0],[w,b-a],[0,b-a]],c,m,S);/* a low wall, a strip of glass, a ridge that stands out over it; each row with its own light: as one lit face from foot to ridge the rows looked like cardboard boxes */
   G(.0,1.12,T.trim,1);G(1.12,h-.12,[196,204,216],13,[[.26,.10,.18,.05][(i+(T.seed*9|0))%4],1.3,h-1.2,g[3],y]);G(h-.34,h+.06,PALE,9,undefined,.34);K.quad([P(-.34,w/2,h+.06),P(-.34,-w/2,h+.06),P(.06,-w/2,h+.06),P(.06,w/2,h+.06)],[0,1,0],[[0,0],[w,0],[w,.4],[0,.4]],PALE,9);G(1.06,1.18,PALE,9,undefined,.10);
   for(let k=0,m=Math.round(w/2.6);k<=m;k++){const v=mix(-w/2,w/2,k/m),c=P(-.03,v,1.12);K.box(c[0],c[1],c[2],al?.10:.12,h-1.3,al?.12:.10,STEEL,9);}}K.quad([P(0,w/2,h),P(0,-w/2,h),P(s,-w/2,.3),P(s,w/2,.3)],V.norm(al?[h,s,0]:[0,s,h]),[[0,0],[w,0],[w,s],[0,s]],SLATE,14,[T.seed,0,.6,0,0]);for(const v of[-w/2,w/2])K.quad([P(0,v,0),P(s,v,0),P(s,v,.3),P(0,v,h)],al?[0,0,Math.sign(v)]:[Math.sign(v),0,0],[[0,0],[s,0],[s,.3],[0,h]],T.trim,1);}},
 mans(){const gab=T.seed*13%1<.65,y=T.y,h=4.4,s=pickR([[108,110,116],[116,108,106],[98,112,106]]),A=T.ring(1.02,1.03),B=T.ring(.80,.70);K.band(A,y-.5,.9,.35,STONE);K.slope(A,B,y+.4,y+h,s,14,[T.seed,3,.45,0,0]);K.band(B,y+h,.3,.2,STEEL);deck(B,y+h+.2,4,0,false);for(const e of A)if(e.flat){const n=Math.floor(e.l/3.1);for(let i=0;i<n;i++){const p=V2(e,(i+.5)/n),q=[p[0]*.945,p[1]*.925],a=Math.atan2(e.a[2],e.a[3]);R();K.dormer(q[0]+e.a[2]*.95,y+1,q[1]+e.a[3]*.95,a,.95,1.35,1.9,STONE,s,R()<.5?1:0,gab,14,[T.seed,3,.45,0,0]);}}for(let i=0;i<3;i++){const x=(i-1)*T.w*.28;K.box(x,y+h,-T.d*.12,1.2,1.9,.7,[176,110,84]);for(const k of[-.3,.3])K.box(x+k,y+h+1.9,-T.d*.12,.2,.45,.2,[120,74,60]);}for(let u=1.45;u<A.len;u+=2.9){const p=K.along(A,u);K.light(p[0]+p[2]*.30,y+.55,p[1]+p[3]*.30,.06,HUES[WARM],3,.25);}leads(y+h+.2,T.w*.80,T.d*.70);},
 cupola(){const y=T.y,r=min(T.d*.22,3.6),x=(R()<.5?0:R()<.5?-1:1)*(T.w/2-r-1),z=x?T.d/2-r-1:T.d*.1,c=pickR([COPPER,SLATE,[206,176,120]]);deck(T.top,y,0,.35);K.turned(x,y,z,[[r*1.05,0],[r*1.05,.5],[r*.96,.6],[r*.96,2.9],[r*1.12,3],[r*1.12,3.5]],T.col,1,20);for(let i=0;i<8;i++){const a=i/8*6.283;K.win(x+sin(a)*r*.985,y+.85,z+cos(a)*r*.985,r*.42,1.75,a,3,2);}const P=[];for(let i=0;i<=6;i++){const a=i/6*PI/2*.95;P.push([cos(a)*r*1.02,sin(a)*r*1.1]);}K.turned(x,y+3.5,z,P,c,14,20,[T.seed,0,.7,0,0]);K.turned(x,y+3.5+P[6][1],z,[[.5,0],[.5,1],[.7,1.1],[.1,1.8],[.06,3.4]],T.trim,9,8);glow(x,y+3.5+P[6][1]+3.6,z,.16,WARM,4);edgeGreen(.4);unit(-T.w*.2,y,-T.d*.3);unit(-T.w*.08,y,-T.d*.3);court(y,x,z,r);}};
const LOWS=Object.keys(LOW),hueL=()=>T.hue<0?WARM:T.hue;
// trees, hedges and lamps along the front of a roof; k: how much of it
function edgeGreen(k){const y=T.y,z=T.d/2-.85;for(let x=-T.w/2+1.4;x<T.w/2-1;x+=2.4+R()*1.6){const r=R();if(r>k)continue;if(r<k*.45)tree(x,y,z,1.9+1.7*R(),{one:1,slim:R()<.4});else if(r<k*.75)hedge(x,y,z,1.7,.7,.85);else glow(x,y+.55,z,.12,WARM,4.5);}}
const V2=(e,t)=>[mix(e.a[0],e.b[0],t),mix(e.a[1],e.b[1],t)];
// the top of tower q; its body stands already (col, mat: the facade, S: [seed, height of a floor, style, ground floor])
function top(q,full,col,mat,S,bay,base){start(q,full);T.base=base;T.col=col;T.mat=mat;T.S=S;T.S0=[S[0],S[1],bay,S[2],S[3]];T.side=q.air.side;const n=full?5:q.near<330?4:3,k=T.taper||1;K.sub(T.cx,T.cz,T.a,()=>{T.ring=(a,b)=>FOOT[T.foot](T.w*a,T.d*b,n);T.top=bays(T.ring(1,1),bay,S);TOP[T.kind]();});}
// the top of a house with a flat roof: ring(a,b) its outline, y its roof
function low(q,full,ring,y,col,mat,S,bay,base,skirt=0){const F=q.low;T=F;Object.assign(T,{full,leafy:full||q.near<330,y,skirt,w:q.w,d:q.d,hc:0,H:y,base,col,mat,S,bay,ring,side:99});R=rng(44300+((q.seed*1e6)|0));T.trim=T.trim||pickR([[226,220,208],[206,198,186],[236,232,224],[150,152,160]]);T.top=ring(1,1);T.top.c||=[0,0];const g=T.ring;T.ring=(a,b)=>{const E=g(a,b);E.c||=[0,0];return E;};T.bt=BRICKTOWER.is(q);LOW[T.kind]();if(Math.hypot(q.x-82.7,q.z-922.45)<1)BBOARD.stand(q,y,{K,beam,bulbs,WARM});}
return{plan,top,low,body(q,full,...a){start(q,full);body(q,...a);},terrace(q,full,i){start(q,full);if(i)R=rng(42300+((q.seed*1e6)|0)+i*7919);terrace(i,full?5:4);},bays,facade,FOOT,KIND,TOP,shape,set tools(k){K=k;}};
})();
