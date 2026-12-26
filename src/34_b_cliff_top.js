// ---------- the dive of the one flight only: cliff, spur and meadow as one land ----------
// The spur of the short film's dive stands alone before the big cliff. In the one flight a saddle of the same land joins them, and rock and turf are made here, in metres of the world
// (no picture stretched over steep faces): one set of beds runs through all of it, the steep sides break into ledges, the meadow has tufts, tracks, stone walls and wind. No flowers here (owner): they end with the flower hill.
// Nothing here is used by the first film (34_cliff.js asks for it only while LAY.now is set). Everything is a matter of place; only the wind goes with the clock.
const G_CLIFFX=`
uniform float uJx;uniform float uRim[40];
float cxInland(vec3 p){float k=clamp((-p.z+200.)/20.,0.,38.999);int i=int(k);return mix(uRim[i],uRim[i+1],k-float(i))-p.x;}
// the meadow seen from above and afar: lumps and hollows with their own light and shadow, dark heather, rock breaking through, wet hollows
float cxWorley(vec2 q,out vec2 r,out float id);float cxFade(float size,float px);
float cxH(vec2 q){return 6.*fbm2(q*.062+27.,3)+1.7*fbm2(q*.19+41.,3);}
vec3 cxMoor(vec3 gr,vec2 g,vec3 p,float px,vec2 sd2,vec3 ns){float on=smoothstep(118.,100.,p.y)*smoothstep(56.,66.,p.y)*smoothstep(.70,.86,abs(ns.y));if(on<=0.)return gr;
 float H=cxH(g),Hx=cxH(g+vec2(.8,0.)),Hz=cxH(g+vec2(0.,.8));vec3 nb=normalize(vec3((H-Hx)/.8*1.6,1.,(H-Hz)/.8*1.6));float sl=uSun.y/max(length(uSun.xz),.1);
 float lit=clamp(.30+1.0*max(dot(nb,uSun),0.),.3,1.35),sh=smoothstep(0.,.7,max(cxH(g+sd2*2.5)-H-2.5*sl*.55,cxH(g+sd2*6.)-H-6.*sl*.55));
 // heath out of bloom: dark brown and olive, grainy
 float he=smoothstep(.53,.59,fbm2(g*.047+63.,4)+.10*(n2(g*.5)-.5));vec3 hc=mix(vec3(62.,52.,38.),vec3(86.,80.,46.),smoothstep(.4,.75,n2(g*.33+5.)))*(.6+.8*mix(.5,n2(g*1.8),cxFade(.6,px)));gr=mix(gr,hc,he*.9*on);
 // wet hollows: dark rushes, a little standing water that takes the sky
 float wh=smoothstep(2.9,2.5,H)*on;gr=mix(gr,vec3(36.,62.,30.)*(.7+.6*mix(.5,n2(g*2.6),cxFade(.4,px))),wh*.8);gr=mix(gr,vec3(118.,150.,176.),smoothstep(2.35,2.15,H)*smoothstep(.55,.7,n2(g*.23+9.))*on*.7);
 // rock breaking through: slabs with a sunny edge and a shadow under it
 float o0=fbm2(g*.085+77.,4),o1=fbm2((g-sd2*1.1)*.085+77.,4),ro=smoothstep(.635,.66,o0),rsh=smoothstep(.635,.66,fbm2((g+sd2*2.2)*.085+77.,4))*(1.-ro);
 vec2 r;float id,d=cxWorley(g*.45+n2(g*.7),r,id);vec3 rc=mix(vec3(88.,86.,78.),vec3(124.,117.,100.),id)*(1.+clamp((o0-o1)*9.,-.4,.4))*mix(1.,1.-.5*smoothstep(.55,.85,d),cxFade(2.,px));gr=mix(gr,rc,ro*on);
 gr*=mix(1.,lit*(1.-.45*sh)*(1.-.45*rsh),on);return gr;}
float cxWorley(vec2 q,out vec2 r,out float id){vec2 i=floor(q),f=fract(q);float md=9.;r=vec2(0.);id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(i)+ivec2(x,y);vec2 d=vec2(x,y)+.15+.7*vec2(h12(c),h12(c+37))-f;float e=dot(d,d);if(e<md){md=e;r=-d;id=h12(c+91);}}return sqrt(md);}
float cxFade(float size,float px){return smoothstep(size*.9,size*.3,px);}
vec2 g_(vec3 p){return p.xz+vec2(p.y*.35,-p.y*.25);}
float q_(vec3 p){return p.x*.78+p.z*.62;}
// height of the rock face in metres out of the plain face: hard beds stand out as ledges, soft ones are eaten away, upright joints cut them into blocks
float cxRock(vec3 p,float px,out float bed,out float crack,out float lip){
 float q=p.x*.78+p.z*.62,q2=p.z*.78-p.x*.62;
 float yb=p.y+.07*p.x-.05*p.z+3.2*(fbm2(vec2(q,q2)*.035,3)-.5)+.8*(n2(vec2(q*.21,q2*.21))-.5);
 float k=yb/4.3+.9*(n2(vec2(yb*.17,(q+q2)*.012))-.5)+.35*(n2(vec2(q*.07,q2*.07))-.5),i=floor(k),f=fract(k);bed=mix(h12(ivec2(int(i)+200,7)),h12(ivec2(int(i)+201,7)),smoothstep(.85,1.,f));
 float hard=smoothstep(.34,.52,h12(ivec2(int(i)+200,7)));lip=smoothstep(.76,.90,f)*smoothstep(1.,.93,f)*hard*smoothstep(.36,.56,n2(vec2(q*.11+i*7.3,q2*.11)));
 float h=hard*1.1*smoothstep(0.,.22,f)*smoothstep(1.,.86,f);
 float k2=yb/.85+.6*n2(vec2(q*.6,q2*.6)),f2=fract(k2);h+=(.22*smoothstep(0.,.25,f2)*smoothstep(1.,.8,f2))*cxFade(.85,px);
 float wob=1.6*(n2(vec2(q*.13,yb*.3))-.5)+.5*(n2(vec2(q2*.4,yb*.8))-.5);
 float c1=abs(fract((q+.55*q2)/4.6+wob*.35+.37*i)-.5)*4.6,c2=abs(fract((q2-.35*q)/7.3+wob*.2+.61*i)-.5)*7.3;
 crack=(1.-smoothstep(.04,.20+px,min(c1,c2)))*cxFade(1.2,px)*smoothstep(.0,.15,f)*smoothstep(1.,.85,f);
 h-=.8*crack;h+=.9*(n2(vec2(q*.33,yb*.55)+n2(vec2(q2*.3,yb*.2)))-.5)+.45*(n2(vec2(q2*.9,yb*1.3))-.5)*cxFade(1.,px)+.10*(n2(vec2(q*3.,yb*3.3))-.5)*cxFade(.3,px);
 return h;}
// p place, ng the sheet's own normal, ds distance, px metres per picture point, sh: light and shadow the sheet carries (1: none). Colour as the other sheets give it (0..255)
vec3 cliffx(vec3 p,vec3 ng,float ds,float px,float sh,float top){
 vec3 dpx=dFdx(p),dpy=dFdy(p),face=normalize(cross(dpx,dpy));if(dot(face,uEye-p)<0.)face=-face;
 vec3 n=normalize(ng);if(dot(n,face)<0.)n=-n;vec3 ns=n;n=normalize(mix(n,face,.2));
 float bed,crack,lip,hr=cxRock(p,px,bed,crack,lip);
 // where turf lies: on what is nearly level, ragged, and in pads on the ledges
 float ragged=fbm2(p.xz*.16+p.y*.11,4),turf=smoothstep(.46,.56,ns.y+.34*(ragged-.5)+top+.08*(fbm2(p.xz*1.3+p.y*.7,3)-.5)+.16*(n2(g_(p)*1.9)-.5)+.10*(n2(g_(p)*5.)-.5)*cxFade(.2,px));
 float pad=lip*smoothstep(.46,.62,fbm2(vec2(p.x+p.z,p.y*2.)*.19+3.,3))*smoothstep(3.,12.,p.y);turf=max(turf,pad);
 // ---- turf: hummocks, tufts, blades ----
 vec2 g=p.xz+vec2(p.y*.35,-p.y*.25);
 float hum=fbm2(g*.11,3),hx=fbm2((g+vec2(1.2,0.))*.11,3),hz=fbm2((g+vec2(0.,1.2))*.11,3);
 vec2 sd2=normalize(uSun.xz);float slope=((hum-fbm2((g+sd2*1.6)*.11,3)))*5.;
 vec2 r,r2;float id,id2;float d1=cxWorley(g*.62+1.4*vec2(n2(g*.4),n2(g*.4+7.)),r,id);float d2=cxWorley(g*1.9,r2,id2);
 float fa=cxFade(1.6,px),fb=cxFade(.52,px);
 float tuft=smoothstep(.75,.15,d1),side=dot(r,-sd2);
 float big=fbm2(g*.018+4.,4),mid=fbm2(g*.055+11.,4);
 vec3 gr=mix(vec3(64.,102.,32.),vec3(112.,138.,46.),smoothstep(.34,.66,mid));gr=mix(gr,vec3(146.,138.,72.),smoothstep(.52,.70,big));gr=mix(gr,vec3(44.,86.,30.),smoothstep(.50,.30,big));
 float lt=clamp(1.+slope*.55,.62,1.35);float clump=smoothstep(.30,.62,fbm2(g*.45+13.,3));lt*=mix(1.,(.84+.28*tuft)*(1.+.40*side*tuft)*(.90+.20*id),fa*clump);lt*=mix(1.,.86+.30*smoothstep(.7,.1,d2)+.2*(id2-.5),fb);lt*=mix(1.,.74+.52*fbm2(g*.7+vec2(n2(g*.2)*3.,0.),3),.8);
 // swells of the ground, lit on the side to the sun
 lt*=clamp(1.+3.2*(fbm2(g*.034+8.,3)-fbm2((g+sd2*6.)*.034+8.,3)),.68,1.34);
 // wind going over the grass: pale waves where the blades lie over
 float wv=fbm2(g*vec2(.035,.075)+vec2(-uT*.55,uT*.22),3);gr=mix(gr,gr*vec3(1.28,1.22,1.05)+vec3(10.,8.,6.),smoothstep(.54,.70,wv)*.65);
 gr*=lt;
 // bare earth and stones
 float bare=smoothstep(.66,.74,fbm2(g*.085+31.,4));gr=mix(gr,vec3(126.,106.,74.)*(.75+.5*n2(g*1.7)),bare*.8);
 float st=step(.90,id)*smoothstep(.55,.35,d1)*smoothstep(.45,.62,fbm2(g*.04+17.,3));gr=mix(gr,vec3(112.,106.,92.)*(.8+.5*side),st*fa);
 // near at hand: tuft by tuft, each a fan of blades, its sunny side light, dark ground between
 {float nr=smoothstep(130.,45.,ds)*cxFade(.45,px);if(nr>0.){vec2 q3;float i3,d3=cxWorley(g*1.25+.7*vec2(n2(g*1.7),n2(g*1.7+3.)),q3,i3);
   float ang=atan(q3.y,q3.x),bl=n2(vec2(ang*5.+i3*40.,d3*1.5+i3*9.)),dome=smoothstep(.85,.15,d3),lit=clamp(dot(q3,-sd2)*1.6,-1.,1.);
   vec3 nc=gr*(.62+.55*dome+.30*lit*dome+.55*(bl-.5)*cxFade(.14,px));nc=mix(nc,nc*vec3(1.22,1.14,.80),step(.72,i3));gr=mix(gr,nc,nr);}}
 // sheep tracks
 float tk=fbm2(g*.021+vec2(2.,9.),3),tw=abs(tk-.50),tk2=abs(fbm2(g*.043+vec2(20.,3.),3)-.47);
 float track=max(1.-smoothstep(.004,.009+px*.01,tw),.7*(1.-smoothstep(.003,.008+px*.012,tk2)));gr=mix(gr,vec3(156.,132.,88.)*(.85+.3*n2(g*2.3)),track*.85);
 // dry stone walls round the fields: stone by stone, their shadow on the side away from the sun
 {vec2 w=vec2(dot(g,vec2(.83,.55)),dot(g,vec2(-.55,.83)))+9.*vec2(fbm2(g*.017,3),fbm2(g*.017+5.,3));vec2 cell=vec2(46.,34.);
  vec2 sw=vec2(dot(sd2,vec2(.83,.55)),dot(sd2,vec2(-.55,.83)));
  for(int ax=0;ax<2;ax++){float c=ax==0?w.x:w.y,o=ax==0?w.y:w.x,S=ax==0?cell.x:cell.y,O=ax==0?cell.y:cell.x;float li=floor(c/S+.5),dc=c-li*S;float on=step(.64,h12(ivec2(int(li)*3+ax,int(floor(o/O)))));
   float fld=smoothstep(112.,98.,p.y)*smoothstep(.76,.88,abs(ns.y));on*=fld;float gap=smoothstep(.34,.42,n2(vec2(o*.11,li*7.3+float(ax)*31.)));float fallen=(1.-smoothstep(1.2,2.6,abs(dc)))*(1.-gap)*on*step(.66,n2(g*1.9));on*=gap;gr=mix(gr,vec3(100.,97.,84.)*(.6+.7*n2(g*4.)),fallen);float wd=.62,a=(1.-smoothstep(wd-px*.6,wd+px*.6,abs(dc)))*on,sdw=(ax==0?sw.x:sw.y),sh2=(1.-smoothstep(.6,1.2+px,abs(dc+sign(sdw)*1.25)))*on*(1.-a);
   gr*=1.-.55*sh2;float sid=h12(ivec2(int(floor(o*1.25)),int(li)*5+ax));vec3 wc=vec3(108.,106.,92.)*(.62+.7*sid)*(1.+.35*clamp(dc*sign(sdw)/wd,-1.,1.))*mix(1.,.55+.55*smoothstep(0.,.22,abs(fract(o*1.25)-.5)*-1.+.5),cxFade(.8,px));gr=mix(gr,wc,a*.95);}}
 gr=cxMoor(gr,g,p,px,sd2,ns);
 // the meadow's brink: the grass thins out to short grey-green turf, then the rock shows through
 {float in_=cxInland(p)+14.*(fbm2(p.xz*.07+61.,3)-.5),onTop=smoothstep(118.,100.,p.y)*smoothstep(56.,66.,p.y);
  float edge=(1.-smoothstep(3.,26.,in_))*onTop;gr=mix(gr,mix(vec3(96.,108.,56.),vec3(140.,132.,82.),n2(g*.6))*(.75+.5*n2(g*2.4)*cxFade(.4,px)+.25*(1.-cxFade(.4,px)))*clamp(1.+slope*.4,.7,1.25),edge*.85);
  turf*=1.-smoothstep(.60,.70,fbm2(p.xz*.23+91.,4))*(1.-smoothstep(1.,16.,in_))*onTop;}
 // no blade is brighter than sunlit grass
 {float gy=max(gr.r,gr.g);if(gy>112.)gr*=(112.+40.*(1.-exp((112.-gy)/40.)))/gy;}
 // ---- rock ----
 float wet=smoothstep(.56,.72,fbm2(vec2((p.x*.78+p.z*.62)*.16,p.y*.018)+9.,4));
 vec3 rk=mix(vec3(110.,97.,82.),vec3(196.,174.,142.),smoothstep(.25,.75,bed*.6+.7*(fbm2(vec2((p.x+p.z)*.08,p.y*.16),3)-.3)));
 rk=mix(rk,vec3(108.,112.,110.),smoothstep(.45,.7,fbm2(vec2(p.x-p.z,p.y*1.5)*.045+40.,3))*.7);
 rk*=.82+.36*fbm2(vec2((p.x+p.z)*.9,p.y*1.7),3)*cxFade(.6,px)+.18*(1.-cxFade(.6,px));
 rk*=1.-.45*wet*(1.-lip);rk*=1.-.55*crack*mix(.45,1.,smoothstep(40.,130.,ds));rk*=1.+.30*lip;
 // buttresses in the sun and gullies in shade from top to foot, so the beds do not read as ruled lines
 {float bt=fbm2(vec2((p.x*.78+p.z*.62)*.075+.6*n2(vec2(p.y*.06,3.)),p.y*.006)+23.,3),gl2=fbm2(vec2((p.x*.62-p.z*.78)*.23,p.y*.035)+7.,3);rk*=(.52+.96*smoothstep(.30,.70,bt))*(.78+.44*smoothstep(.34,.66,gl2));}
 rk=mix(rk,vec3(226.,222.,208.),smoothstep(.72,.84,fbm2(vec2((p.x+p.z)*.45,p.y*1.4)+60.,3))*smoothstep(.62,.75,fbm2(vec2(p.x-p.z,p.y)*.06+5.,3))*lip*.35);       // where the birds sit
 // where the rock lies level: a broken pavement, slab by slab, with grit and green in its joints
 {float lv=max(smoothstep(.45,.75,ns.y),smoothstep(.05,.30,ns.y)*smoothstep(180.,80.,ds));if(lv>0.){vec2 gp=g_(p),u=gp*.95+1.6*vec2(n2(gp*.6),n2(gp.yx*.6+4.)),a,b;float ia,ib,da=cxWorley(u,a,ia);cxWorley(u*3.1,b,ib);
   float joint=smoothstep(.55,.82,da)*cxFade(1.3,px);vec3 pv=rk*(.74+.42*ia)*(1.+.45*dot(a,-normalize(uSun.xz))*cxFade(1.3,px))*(.82+.36*ib*cxFade(.45,px)+.18*(1.-cxFade(.45,px)))*(.8+.4*fbm2(p.xz*2.3,3));
   pv=mix(pv,vec3(38.,52.,22.),joint*.9);pv*=.86;rk=mix(rk,pv,lv);}}
 rk=mix(rk,vec3(146.,140.,62.),smoothstep(.62,.74,fbm2(p.xz*.35+p.y*.3+80.,3))*.6*step(.45,n.y+.3));   // lichen
 // the face as it is shaped: the slope of the height above, sun on edges, shade in clefts
 vec3 bx=cross(dpy,n),by=cross(n,dpx);float det=dot(dpx,bx);vec3 gradh=(bx*dFdx(hr)+by*dFdy(hr))*sign(det)/max(abs(det),1e-9);
 float gl=length(gradh);vec3 nb=normalize(n-gradh*min(1.,1.1/max(gl,1e-4))*mix(.18,.5,smoothstep(30.,110.,ds))*(1.-turf));
 float ao=clamp(.68+.30*hr,.5,1.1);
 rk*=(.58+.90*max(dot(nb,uSun),0.)+.22*max(nb.y,0.))*ao;
 rk*=mix(1.,.82+.36*n2(vec2(q_(p)*.55,p.y*.22)+n2(p.xz*.35)*1.5),cxFade(2.,px));
 vec3 gn=normalize(mix(normalize(ng),vec3(0.,1.,0.),.55));gr*=.48+.62*max(dot(gn,uSun),0.);
 // a shadowed lip under the turf
 vec3 c=mix(min(rk,vec3(178.,166.,148.)),gr,turf);c*=1.-.38*smoothstep(.0,.5,turf)*smoothstep(1.,.5,turf);
 c*=sh;
 // the foot: wet and black, and the surf round it
 float wl=p.y+2.6*(fbm2(p.xz*.19+vec2(0.,uT*.25),3)-.5);c=mix(c,c*vec3(.34,.36,.38),smoothstep(7.,2.5,wl));
 float fm=smoothstep(2.3,.6,wl)*smoothstep(.36,.62,fbm2(p.xz*.55+vec2(uT*.5,-uT*.3),4));c=mix(c,vec3(214.,230.,234.),fm);
 return c;}
`;
function cliffRim(v){const R=new Float32Array(40).fill(-1e9);for(let k=0;k<v.length;k+=12){const i=Math.round((200-v[k+2])/20);if(i>=0&&i<40&&v[k]<0)R[i]=Math.max(R[i],v[k]);}for(let i=0;i<40;i++)if(R[i]<-1e8)R[i]=-170;return R;}
// ledges broken into the steep faces: moves the points of a sheet out and in, by place only, so sheets that meet stay together. st: numbers per point; keep(i): 0 leaves a point where it is
function cliffBreak(v,st,keep,amp=1){const o=new Float32Array(v);for(let k=0,i=0;k<o.length;k+=st,i++){const x=v[k],y=v[k+1],z=v[k+2],nx=v[k+3],ny=v[k+4],nz=v[k+5],l=Math.hypot(nx,nz);if(l<.15)continue;
  const w=sstep(.72,.34,Math.abs(ny)/(Math.hypot(nx,ny,nz)||1))*(keep?keep(k):1)*sstep(-1,5,y);if(w<=0)continue;
  const q=x*.78+z*.62,q2=z*.78-x*.62,yb=y+.07*x-.05*z+3.2*(noise3(q*.07,1.7,q2*.07)-.5),s=yb/7.2,j=floor(s),f=s-j,h=x=>{const a=sin(x*127.1+9.3)*43758.5453;return a-floor(a);};
  const d=((h(j)-.5)*2.6*sstep(0,.2,f)+(h(j-1)-.5)*2.6*(1-sstep(0,.2,f))+(noise3(q*.23,yb*.12,q2*.23)-.5)*3.4+(noise3(q*.6,yb*.45,q2*.6)-.5)*1.4)*w*amp;
  o[k]+=nx/l*d;o[k+2]+=nz/l*d;}return o;}
// the saddle: from under the rim of the meadow out into the flank of the spur, its sides falling to the sea in ledges
function cliffSaddle(){const NX=150,NV=120,v=new Float32Array((NX+1)*(NV+1)*12),x0=-176,x1=(n)=>-16-.9*(n-44),ix=[];
 const P=new Float32Array((NX+1)*(NV+1)*3);
 for(let i=0;i<=NX;i++){const u=i/NX;for(let j=0;j<=NV;j++){const w=j/NV*2-1,a=Math.abs(w);
   const nc=mix(84,72,u)+9*(noise3(u*4.1,2.2,7.7)-.5),hw=mix(62,40,sstep(0,.45,u))*mix(1,1.15,sstep(.7,1,u));
   const x=mix(x0,x1(nc),u),n=nc+w*hw*(1+.34*(noise3(u*7.3,w*3.1,1.3)-.5)+.14*(noise3(u*19,w*9,4.1)-.5));
   const rim=plateauH(-170,n)-1.2,top=mix(rim,66,sstep(0,.45,u))+20*sstep(.62,1,u)+(noise3(x*.06,3.3,n*.06)-.5)*7*sstep(.02,.2,u)+(noise3(x*.2,5.1,n*.2)-.5)*1.6;
   // flat above, then steps down to the sea
   let f=sstep(.34,1,a+.20*(noise3(x*.05,9.9,n*.05)-.5));const S=5,s=f*S,q=floor(s),r=s-q;f=mix(f,(q+sstep(.25,.75,r))/S,.55);
   const y=mix(top-5*sstep(0,.45,a),-4,f);P.set([x+(noise3(y*.11,n*.09,2.2)-.5)*5*f,y,-n+(noise3(y*.13,x*.09,8.2)-.5)*7*f],(i*(NV+1)+j)*3);}}
 const at=(i,j)=>{const k=(clamp(i,0,NX)*(NV+1)+clamp(j,0,NV))*3;return[P[k],P[k+1],P[k+2]];};
 for(let i=0;i<=NX;i++)for(let j=0;j<=NV;j++){const k=i*(NV+1)+j;let m=V.norm(V.cross(V.sub(at(i+1,j),at(i-1,j)),V.sub(at(i,j+1),at(i,j-1))));if(m[1]<0)m=V.mul(m,-1);v.set([...at(i,j),...m,0,0,0,0,0,0],k*12);
   if(i<NX&&j<NV)ix.push(k,k+NV+1,k+1,k+1,k+NV+1,k+NV+2);}
 return{v:cliffBreak(v,12),ix};}
