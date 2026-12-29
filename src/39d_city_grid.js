// ---------- the start straight of the city: grid with twenty single-seaters, gantry, stands, pits, masts (seen in SCENES.E, and in the journey as the beginning of the track in SCENES.F) ----------
// Axes of the city: the straight is the line x=0, she flies towards -z, start line at z=-200. The cross-section is the one the night track has at its first picture (WAY at 0), so the two worlds meet without a step:
// left rail at x=-7.7, stand behind it, right wall at x=12.1, masts at x=-9.8 and 9.8. ZC: place of her camera in the city when the worlds change = place 0 of the track.
const GRID={HZC:D(82,96,142),LINE:-200,ZC:-275,Y:3.2,GAP:8,LX:-7.69,RX:12.1,ML:-9.81,MR:9.84,HM:13.24,ACC:11,VM:88,
 // seconds since the five lights went out; F0 is set by the city: picture of that moment, counted back from the change of the worlds
 get F0(){return CITY.GO;},sec:f=>(f-GRID.F0)/30,
 // car i: reaction time, box (rear axle), livery
 react:i=>i<2?.10+.05*i:.17+.26*hash1(i*3.7+1.3)+(i===7?.35:0),box:i=>[i&1?4:-4,GRID.LINE+2.2+4.6+i*GRID.GAP],
 // way driven and speed after t seconds
 run(i,t){const s=t-this.react(i);if(s<=0)return[0,0];const T=this.VM/(this.ACC*(i<2?1.30-.05*i:1.04-.09*hash1(i*5.1))),e=exp(-s/T);let d=this.VM*(s-T*(1-e));return[d,this.VM*(1-e)];},
 // place [x, z, heading, speed] at second t: they weave a little for the clean line, never into each other
 car(i,t){const[x,z]=this.box(i),[d,v]=this.run(i,t),a=(hash1(i*9.3)-.5)*1.5,w=q=>a*sstep(20,120,q)+ (t-this.react(i)>0?.10*sin(q*.55+i)*exp(-q/7):0);return[x+w(d),z-d,Math.atan2(w(d+.5)-w(d-.5),1),v];}};
// liveries, all invented: body, second colour, trim
const GRIDT=[[[24,96,200],[240,240,236],[250,214,40]],[[238,240,242],[30,150,140],[230,60,50]],[[20,150,96],[244,206,40],[240,240,240]],[[206,150,20],[20,30,60],[40,90,200]],[[198,62,29],[214,214,216],[176,180,190]],[[34,38,52],[70,220,226],[240,120,30]],[[236,110,170],[40,50,120],[250,250,250]],[[120,60,190],[250,200,60],[60,200,120]],[[176,186,196],[210,40,60],[30,30,40]],[[14,120,140],[250,130,40],[230,230,60]]];
const GRIDCAR=i=>[4,0,1,2,3,5,6,7,8,9][(i*7+3)%10===0&&i?0:((i>>1)+(i&1)*5+3)%10];
// ---- geometry: position 3, normal 3, u v, kind, extra
class GridGeo{constructor(){this.v=[];}
 quad(p,uv,k,m=0,n){const a=V.sub(p[1],p[0]),b=V.sub(p[3],p[0]);n=n||V.norm(V.cross(a,b));for(const i of[0,1,2,0,2,3])this.v.push(...p[i],...n,uv[i][0],uv[i][1],k,m);}
 rect(p,k,m,w,h){this.quad(p,[[0,0],[w,0],[w,h],[0,h]],k,m);}
 // box between two corners; faces in metres
 box([x0,y0,z0],[x1,y1,z1],k,m=0,skip=''){const X=x1-x0,Y=y1-y0,Z=z1-z0;
  if(!skip.includes('f'))this.rect([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],k,m,X,Y);if(!skip.includes('b'))this.rect([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],k,m,X,Y);
  if(!skip.includes('r'))this.rect([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],k,m,Z,Y);if(!skip.includes('l'))this.rect([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],k,m,Z,Y);
  if(!skip.includes('t'))this.rect([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],k,m,X,Z);if(!skip.includes('u'))this.rect([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],k,m,X,Z);}
 // band along the road from place a to b between two points of the cross-section; u: metres along the road
 band(A,B,za,zb,k,m=0,st=1e9){for(let z=za;z>zb+1e-6;z-=st){const w=max(zb,z-st),a=typeof A==='function'?A:()=>A,b=typeof B==='function'?B:()=>B,p=a(z),q=a(w),r=b(w),s=b(z);this.quad([[p[0],p[1],z],[q[0],q[1],w],[r[0],r[1],w],[s[0],s[1],z]],[[-z,0],[-w,0],[-w,1],[-z,1]],k,m);}}
 bar(a,b,r,k,m=0){const d=V.norm(V.sub(b,a)),x=V.norm(V.cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),y=V.cross(x,d),l=V.len(V.sub(b,a)),c=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>V.add(V.mul(x,i*r),V.mul(y,j*r)));for(let i=0;i<4;i++){const p=c[i],q=c[(i+1)%4];this.rect([V.add(a,p),V.add(b,p),V.add(b,q),V.add(a,q)],k,m,l,2*r);}}
 mesh(){return new Mesh(new Float32Array(this.v),[3,3,2,2]);}}
const VS_GRID=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec2 aK;uniform mat4 uVP,uPVP;uniform vec3 uOff,uPOff;uniform float uFl,uZC;out vec3 vP,vN;out vec2 vU;flat out int vK;flat out float vM;out vec4 vC,vPC;
void main(){vP=aP;vN=aN;vU=aU;vK=int(aK.x+.5);vM=aK.y;vC=uVP*vec4(aP+uOff,1.);vPC=uPVP*vec4(aP+uPOff,1.);gl_Position=vC;
 // the one flight has no lap board at the end of the stand
 if(uFl>.5&&(vK==11||vK==18)&&abs(aP.z-uZC-84.2)<.6&&aP.x<-19.7)gl_Position=vec4(2.,2.,2.,1.);}`;
// light of the two rows of masts on a face (1 = the road between them), and the haze over the straight
const G_GRIDL=G_ROADLAMP+`uniform vec3 uHzC;uniform float uHz,uZC,uTk;uniform sampler2D uTr;
float masts(vec3 p,vec3 n){return rkMasts(p,n,uZC);}
vec3 airOf(vec3 L,float z){return rkAir(L,z,uHzC,uHz);}
`+G_LIGHTMAP+`// uTk 1: this is the world of the track, which develops its picture in another way. The light is translated, so that the finished picture is the same
vec3 toTrack(vec3 L){return uTk>0.?lmap(uTr,L):L;}
`;
const FS_GRID=G_NOISE+G_D+G_GRIDL+G_ROADBARE+`in vec3 vP,vN;in vec2 vU;flat in int vK;flat in float vM;in vec4 vC,vPC;uniform sampler2D uAd,uPl,uSc;uniform vec3 uZg;uniform float uT,uSec,uPass,uGo,uPit,uFl;uniform vec3 uEye;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+G_CUP+G_ADRUN+G_RSTAND+`float hs(vec2 p){return h12(ivec2(floor(p)));}float fw(float x){return max(fwidth(x),1e-5);}
float ln(float x,float hw){float w=fw(x);return clamp((hw-abs(x))/w+.5,0.,1.)*min(1.,hw*2./w);}
float bx(vec2 p,vec2 c,vec2 h){vec2 q=abs(p-c)-h;return clamp(.5-q.x/fw(p.x),0.,1.)*clamp(.5-q.y/fw(p.y),0.,1.);}
float bd(float v,float a,float b){float w=fw(v);return smoothstep(a-w,a+w,v)-smoothstep(b-w,b+w,v);}
// seven strokes: digits painted on the road
float digit(vec2 p,int n){int m=n==0?119:n==1?36:n==2?93:n==3?109:n==4?46:n==5?107:n==6?123:n==7?37:n==8?127:111;float s=0.;for(int i=0;i<7;i++)if((m>>i&1)==1){vec2 c=i==0?vec2(0.,1.):i==1?vec2(-.5,.5):i==2?vec2(.5,.5):i==3?vec2(0.):i==4?vec2(-.5,-.5):i==5?vec2(.5,-.5):vec2(0.,-1.);bool h=i==0||i==3||i==6;s=max(s,bx(p,c,h?vec2(.6,.11):vec2(.11,.6)));}return s;}
vec4 pl(float z,int r){float x=clamp((z-uZg.x)/uZg.y,0.,uZg.z-1.001);int i=int(x);return mix(texelFetch(uPl,ivec2(i,r),0),texelFetch(uPl,ivec2(i+1,r),0),fract(x));}
void main(){int k=vK;vec3 n=normalize(vN),c=vec3(90.),em=vec3(0.),v3=normalize(uEye-vP);float a=1.,u=vU.x,v=vU.y,sh=1.;if(dot(n,v3)<0.&&(k==4||k==5||k==17))n=-n;float E=masts(vP,n),z=vC.w,amb=.34;
 if(k==0){// the road: the asphalt of the night track, grid boxes, start line, rubber
  float x=vP.x,w=-vP.z,wz=uZC-vP.z;c=rkBare(x,w,z);if(uFl>.5)c=rkTone(c);
  float q=w-200.,rub=0.;vec3 wh=rkWhite(x,w);
  for(int r=-1;r<2;r+=2){float X=float(r)*4.;float o=r>0?1.:0.,t=-q-2.2-8.*o,id=floor(t/16.),L=t-id*16.,i=id*2.+o;if(id>=0.&&id<10.){// box i: bar before the nose, two legs, the number behind it, tick at the side
    vec2 p=vec2(x-X,L);float b=bx(p,vec2(0.,.12),vec2(1.45,.10));b=max(b,bx(p,vec2(-1.37,.85),vec2(.08,.75)));b=max(b,bx(p,vec2(1.37,.85),vec2(.08,.75)));
    float nr=i+1.;vec2 d=(p-vec2(0.,9.6))/vec2(.55,-.95);b=max(b,nr>9.5?max(digit((d+vec2(1.15,0.))/vec2(.8,1.),int(nr)/10),digit((d-vec2(1.15,0.))/vec2(.8,1.),int(nr)%10)):digit(d,int(nr)));
    c=mix(c,wh,b*(.72+.28*smoothstep(.25,.5,n2(vec2(x*6.,w*6.)))));c=mix(c,vec3(226.,190.,60.),bx(p,vec2(-1.9*float(r),.9),vec2(.06,.9)));}
   // what the wheels left: old rubber, and the black lines of this start
   float t2=-q-6.8-8.*o;for(int s=-1;s<2;s+=2){float g=abs(x-X-float(s)*.86);float j=mod(t2,16.);rub+=smoothstep(.30,.12,g)*step(q,14.)*(.16+.34*smoothstep(16.,8.,16.-j)*(.6+.4*n2(vec2(w*.8,x*9.))));}}
  c*=1.-clamp(rub,0.,.75);
  {float ch=step(.5,fract(q/1.0))==step(.5,fract(x/1.0))?1.:0.;ch=mix(ch,.5,smoothstep(.25,.7,max(fw(x),fw(q))));c=mix(c,mix(vec3(14.,18.,26.),wh*1.04,ch),bx(vec2(x,q),vec2(0.,.75),vec2(7.,.75))*.95);c=mix(c,wh,bx(vec2(x,q),vec2(0.,-.25),vec2(7.,.16)));}
  // the line on the left runs as it is measured for the track (WAY.paint: angle and width under which the eye in its lane saw it), the one on the right wears off before the first bend
  {vec4 L=pl(wz,0),Q=pl(wz,4);float th=degrees(atan(-Q.w,x-Q.z)),e=clamp(length(vec2(dFdx(th),dFdy(th)))*.75,.05,3.),lo=L.x-L.y*.5,hi=L.x+L.y*.5,ew=clamp(.34*abs(sin(radians(L.x)))*L.y+.45,.28,5.5);
   c=mix(c,wh,smoothstep(lo-ew-e,lo-ew+e,th)-smoothstep(hi+ew-e,hi+ew+e,th));float f=min(e,max((hi-lo)*.4,.05));c=mix(c,mix(rkBlue(x,w),wh,smoothstep(3.,1.2,L.y)*.55),smoothstep(lo-f,lo+f,th)-smoothstep(hi-f,hi+f,th));c=mix(c,wh,bd(x-11.,-.10,.10)*smoothstep(110.,60.,wz));}
  {float seg=fract((wz-37.5)/9.5);c=mix(c,vec3(184.,204.,216.),bd(x+2.44,-.075,.075)*bd(seg,.01,.345)*step(4.,q)*.86);}
  amb=.30;E=.35+.65*E;}
 else if(k==1){// pit lane
  float s=n2(vec2(vP.x*3.,vP.z*.2));c=vec3(100.,116.,128.)*(.88+.16*s+.08*n2(vP.xz*6.));c=mix(c,vec3(206.,221.,234.),bd(vP.x-14.6,-.07,.07)+bd(vP.x-17.6,-.07,.07));float g=fract(-vP.z/6.5);c=mix(c,vec3(206.,190.,90.),bx(vec2(vP.x,g*6.5),vec2(19.3,3.25),vec2(1.3,2.6))*.75);c=mix(c,vec3(100.,116.,128.)*.92,bx(vec2(vP.x,g*6.5),vec2(19.3,3.25),vec2(1.15,2.45)));}
 else if(k==2){c=vec3(112.,139.,160.)*(.84+.22*min(v,1.))*(.92+.14*n2(vec2(u*.12,v*2.)));c=mix(c,c*.72,ln(fract(u/4.)-.5,.004));c=mix(c,vec3(200.,206.,210.),bd(v,.93,1.1)*.4);}   // wall
 else if(k==3){float q=v*3.-.02,f=fract(q),w=fw(q);float gap=smoothstep(.02-w,.06+w,f)*smoothstep(.22+w,.15-w,f),lip=smoothstep(.62,.86,f)*smoothstep(1.03+w,.95-w,f),fa=smoothstep(.45,1.1,w);c=mix(vec3(126.,144.,158.)*(.84+.20*f),vec3(30.,40.,54.),mix(gap,.18,fa)*.93)+vec3(52.,54.,54.)*mix(lip,.30,fa);c*=1.-.4*ln(fract(u/4.)-.5,.012);}
 else if(k==4){// wire fence
  float H=vM,m=v*H,b=ln(fract(m*2.)-.5,.014),p=ln(fract(u/4.)-.5,.011),w=fw(u)+fw(m),d1=ln(fract((u+m)*5.)-.5,.03),d2=ln(fract((u-m)*5.)-.5,.03);a=max(max(b*.75,p),mix(max(d1,d2)*.5,.10,smoothstep(.10,.4,w)));a=max(a,ln(v-.99,.012));c=vec3(150.,166.,182.)*(.8+.3*n2(vec2(u*.2,m)));}
 else if(k==5){// roof of the first stand: white-grey skin on ribs, orange underneath
  float rb=ln(fract(u/11.77)-.5,.008)+.5*ln(fract(u/2.94)-.5,.012);bool up=vN.y<0.?dot(vN,v3)<0.:dot(vN,v3)>0.;if(up){c=mix(vec3(120.,136.,150.),vec3(178.,192.,202.),v)*(.92+.12*n2(vec2(u*.3,v*4.)));c*=1.-.35*rb;E=.55;}else{c=mix(vec3(98.,60.,50.),vec3(214.,112.,50.),smoothstep(.2,.8,n2(vec2(u*.08+3.,v*2.))*.6+.4*(1.-v)))*.965;c*=1.-.22*rb;E=.9;}}
 else if(k==6){c=vec3(20.);em=vec3(.93,1.,1.08)*vM*smoothstep(0.,.10,v)*smoothstep(1.,.90,v);}   // lamp strip
 else if(k==7){// glass front of the pit building: lit rooms behind frames
  vec2 g=vec2(u/3.25,v);vec2 id=floor(g),q=fract(g);float on=.35+.65*hs(id+3.),fr=max(ln(q.x-.5,.0)+bd(q.x,-.1,.025)+bd(q.x,.975,1.1),bd(q.y,-.1,.06)+bd(q.y,.92,1.1));float hd=smoothstep(.5,.35,q.y)*smoothstep(.5,.78,n2(vec2(u*1.6,id.y*7.)));vec3 r=mix(vec3(1.,.74,.44),vec3(.78,.92,1.),step(.6,hs(id+9.)));em=r*on*.55*(.45+.75*smoothstep(.2,.95,q.y))*(1.-.45*bd(q.y,.06,.24)*step(.3,hs(vec2(floor(u*.9),id.y+4.))))*(1.-fr);c=mix(vec3(20.,30.,46.),vec3(150.,164.,176.),fr);}
 else if(k==8){// garages: white bright boxes with shelves, screens and tool chests at the back
  float g=u/6.5,id=floor(g),q=fract(g);float wl=bd(q,.05,.95)*step(v,.86);vec3 t=hs(vec2(id,5.))>.5?vec3(.25,.55,1.):vec3(1.,.42,.25);float sf=n2(vec2(u*2.6,v*5.+id*3.));em=wl*(vec3(.80,.88,.96)*(.42+.40*smoothstep(.0,.8,v))*(.6+.55*sf)+t*.30*bd(v,.60,.70));{vec2 tq=vec2(u*1.3,v/.42);float tc=step(.45,hs(vec2(floor(tq.x),id+7.)))*step(v,.42)*wl,dr=ln(fract(tq.y*5.)-.5,.10)*step(.08,fract(tq.x))*step(fract(tq.x),.92);em=mix(em,t*.10+vec3(.03),tc*.85);em+=tc*dr*vec3(.16);}em+=vec3(1.,1.05,1.1)*wl*bd(v,.80,.84)*.9;c=mix(vec3(170.,180.,188.),mix(vec3(24.,60.,130.),vec3(170.,50.,40.),step(.5,hs(vec2(id,2.)))),step(.86,v)*bd(q,.05,.95));
  // she flies past a garage in less than three pictures (uGo: metres a picture): the eye no longer tells one from the next, they run together into a band of light
  float go=.8*smoothstep(.10,.34,uGo/6.5);em=mix(em,step(v,.86)*(vec3(.72,.79,.86)*(.42+.40*smoothstep(.0,.8,v))*.87*mix(.55,1.,step(.42,v))+vec3(.17,.14,.17)*bd(v,.60,.70))+vec3(.9,.94,1.)*.8*bd(v,.80,.84),go);c=mix(c,mix(vec3(170.,180.,188.),vec3(105.,70.,95.),step(.86,v)),go);em*=uPit;}
 else if(k==9){if(vM>.5&&uFl>.5)discard;/* in the flight the race's name hangs there, kind 27 */float q=u/9.,f=fract(q),id=floor(q);vec3 b=hs(vec2(id,1.))>.62?vec3(212.,120.,54.):hs(vec2(id,2.))>.5?vec3(24.,90.,160.):vec3(206.,212.,218.);vec3 d=b.r+b.b>360.?vec3(24.,70.,130.):vec3(236.,240.,244.);float gl=bx(vec2(f*9.,v),vec2(1.7,.5),vec2(.42,.26))+bd(v,.30,.70)*step(.30,f)*step(f,.86)*step(.34,hs(vec2(f*26.,id)))*bd(fract(f*26.),.12,.86);c=mix(b,d,clamp(gl,0.,1.))*(.9+.14*v);}   // boards with made-up signs
 else if(k==10){c=vec3(196.,206.,214.)*(.9+.14*n2(vP.zy*2.));if(uFl>.5&&vP.x>20.&&vP.y>5.3)c*=mix(1.,.50,smoothstep(1.2,2.1,uGo)*smoothstep(110.,60.,vC.w));/* white tables that rush past */c*=1.-.45*ln(fract(u/1.5)-.5,.012);}   // white steel
 else if(k==11){c=vec3(52.,62.,82.)*(.9+.2*min(v,1.));}   // dark steel
 else if(k==12){float q=fract(v);c=vec3(104.,116.,132.)*(.85+.2*n2(vec2(u*.4,v)));if(uFl>.5&&vP.x<-8.36&&vP.z>uZC+79.){/* the open stand (21d_race_stand.js): the ways in are cut out; old concrete, and as dark as the seats when the rows rush past, or the whole stand is stripes */float q=mod(-vP.z,32.)-9.;if(abs(q)<1.3&&vP.x<-11.60&&vP.x>-14.75&&vP.y>3.0)discard;c*=mix(.72,.66,smoothstep(1.2,2.1,uGo))*(.84+.3*n2(vP.xz*.7));}if(uFl>.5&&vN.y>.5)c=rsConf(c,vP.xz);}   // concrete steps
 else if(k==13){// lamp head: four bars of light towards the road
  float q=abs(fract(v*4.)-.5),w=fw(v*4.),b=mix(smoothstep(.40+w*.4,.28-w*.4,q),.6,smoothstep(.6,1.3,w));if(gl_FrontFacing){/* duller the closer it is, nearly as RLAMP.near has it, but never grey */em=vec3(1.,1.02,1.05)*b*4.6*clamp(pow(max(distance(uEye,vP),1.)/140.,1.3),.24,1.)*smoothstep(0.,.05,u)*smoothstep(1.,.95,u);c=vec3(30.);
   if(uFl>.5){/* the flight: four rows of six round lamps in a dark frame */vec2 g=vec2(u*6.+.5*step(.5,fract(floor(v*4.)*.5)),v*4.),f=fract(g)-.5;float r=length(f),e=max(fw(g.x),fw(g.y)),far=smoothstep(.45,1.1,e),l=mix(smoothstep(.45+e*.5,.45-e*.5,r)*(.45+1.5*exp(-r*r*16.)),.70,far),k=clamp(pow(max(distance(uEye,vP),1.)/140.,1.3),.13+.21*smoothstep(12.,50.,distance(uEye,vP)),1.);l*=mix(1.,.16,smoothstep(60.,18.,distance(uEye,vP))*smoothstep(-.12,.10,v3.y))*(.55+.45*smoothstep(.98,.55,f.y+.5));/* from above one looks past the visors */em=vec3(1.,1.01,1.02)*4.0*k*(l+.04)*(1.-.45*smoothstep(.55,1.,max(abs(u-.5),abs(v-.5))*2.));c=vec3(34.,40.,52.);}}else{c=vec3(60.,70.,88.);E=.1;}}
 else if(k==14){// start lights: five columns, the two lower lamps of each burn red one after the other, then all go out
  vec2 q=vec2(u,v)*2.-1.;float r=length(q),on=uSec<0.?smoothstep(0.,.06,uSec+5.6-vM):0.;c=vec3(24.,20.,24.);float w=fw(r);em=vec3(1.,.045,.012)*on*(smoothstep(.86+w,.80-w,r)*5.+.0);c=mix(c,vec3(8.,8.,10.),smoothstep(.95,.85,r));}
 else if(k==15){c=vec3(66.,84.,108.)*(.8+.3*min(v,1.));c+=vec3(30.)*step(.5,fract(u/2.))*.3;}   // terrace
 else if(k==16){float r=n2(vP.xz*3.);c=vec3(96.,106.,118.)*(.85+.2*r);c*=1.-.3*ln(fract(vP.z/6.5)-.5,.01);}   // flat roof
 else if(k==17){// flag: colour by number, creased
  float h=vM;c=h<1.?mix(vec3(212.,44.,40.),vec3(240.),step(.5,v)):h<2.?mix(vec3(30.,90.,190.),vec3(245.,205.,40.),step(.33,abs(v-.5)*2.)):h<3.?vec3(30.,150.,90.):h<4.?mix(vec3(240.),vec3(24.),step(.5,fract(u*3.))==step(.5,fract(v*2.))?1.:0.):h<5.?vec3(236.,130.,40.):vec3(230.,190.,30.);c*=.72+.4*sin(u*7.-uT*9.+vP.z)*.5+.2;}
 else if(k==18){// screen: a picture of the race, seen from afar
  vec2 g=vec2(u,v);float f=n2(g*vec2(4.,3.)+vec2(uT*.7,0.));em=mix(vec3(.10,.30,.55),vec3(1.1,.45,.25),smoothstep(.45,.62,f))*(.55+.6*n2(g*vec2(9.,14.)+uT))*bx(g,vec2(.5),vec2(.48,.46))+vec3(.9)*bd(v,.08,.14)*step(.3,hs(vec2(u*24.,3.)))*step(u,.6)*step(.05,u);c=vec3(14.);if(uFl>.5)em=pow(texture(uSc,vec2(u,1.-v)).rgb,vec3(2.2))*1.25;/* 39d_race_screen.js */
  if(uSec<.35){float i=floor(u*5.),r=length(vec2(fract(u*5.)-.5,(v-.5)*2.9)),w=fw(r),on=uSec<0.?smoothstep(0.,.06,uSec+5.6-i):0.;em=vec3(.012,.014,.022)+smoothstep(.40+w,.40-w,r)*mix(vec3(.035,.03,.035),vec3(3.2,.10,.04)*(1.1-r),on);}}
 else if(k==27){if(uFl<.5)discard;c=cup(u,v,vM)*255.*.95;E=.9;}   // the sign over the road (cupTex, 35_track.js)
 else if(k==19){// boards of the track (35_track.js, 35): vM: which side, which name
  float run=floor(u/48.),row=mod(run*5.+floor(vM*.5),6.),t=fract(u/9.),nr=6.,dy=.16,jo=.94;if(vM<0.)t=1.-t;if(uFl>.5){vec2 s=adSay(u,vM);t=s.x;row=s.y;nr=36.;dy=1./36.;jo=.996;}vec2 g=vec2(dFdx(u/9.)*(vM<0.?-1.:1.),dFdx(v)*dy),h=vec2(dFdy(u/9.)*(vM<0.?-1.:1.),dFdy(v)*dy);c=textureGrad(uAd,vec2(t,(row+1.-v)/nr),g,h).rgb*255.*.9;c=mix(c,vec3(20.,24.,34.),step(jo,abs(t-.5)*2.));c=adRun(c,t,(row+1.-v)/nr,v,uFl>.5?smoothstep(36.,13.,vC.w):smoothstep(44.,16.,vC.w),g,h);E=.9;}
 else if(k==20){// under the cars: shade, and the red of the rain light on the road behind
  vec2 q=abs(vec2(u,v))-vec2(.72,2.4);float d=length(max(q,0.))+min(max(q.x,q.y),0.);a=smoothstep(.45,-.2,d)*.86;c=vec3(8.,12.,20.);E=.3;}
 else if(k==21){// running light along the foot of a stand
  float q=u*.11-uT*.35,w=smoothstep(.05,.6,sin(q*6.283)*.5+.5);vec3 b=mix(vec3(.05,.42,1.),vec3(1.,.36,.06),step(.5,fract(u/96.)));c=vec3(10.);em=mix(b,vec3(.9,1.,1.1),w*w*.55)*(.55+1.1*w)*smoothstep(0.,.3,v)*smoothstep(1.,.7,v);}
 else if(k==22){c=mix(vec3(150.,160.,170.)*(.86+.2*n2(vP.xz*3.)),vec3(222.,184.,50.),step(.5,vN.y)*smoothstep(.22,.16,v));if(vN.y>.5)c=rsConf(c,vP.xz+vec2(0.,vM));else c*=.55;}   // stairs of the stand (21d_race_stand.js)
 else if(k==23)c=rsCloth(vec2(u,v),vM);
 else if(k==24||k==26){// roof of the open stand and its ribs (21d_race_stand.js). A piece of it goes by in two or three pictures: close to the eye pieces, ribs and the lamps under them keep only a soft difference, or the roof would flicker
  float nr=smoothstep(1.2,2.1,uGo)*smoothstep(95.,45.,vC.w);vec3 even=vec3(112.,126.,152.)*(.90+.20*n2(vec2(vP.x*.8,vP.z*.05)));if(k==24){vec2 q=(vec2(u,v)-vec2(.5,.62))*vec2(3.6,3.);c=mix(rsRoof(vec2(u,v),vM),even,.50*nr);em=vec3(1.,.80,.56)*mix(.022+.15*exp(-dot(q,q)),.024+.050*exp(-dot(q,q)*.7),nr);}else c=mix(vec3(176.,186.,196.),even*1.12,.70*nr);}
 else if(k==25){vec4 q=rsWay(vec2(u,v),vM);c=q.rgb;em=vec3(1.,.72,.42)*q.a;}
 if(uFl>.5&&vP.x<-8.36&&vP.z>uZC+79.&&k!=18&&k!=13&&k!=11&&vN.y>-.1)E*=rsPool(vP.z,uZC);
 if(uPass<.5&&a<.99&&k!=4)a=1.;vec3 L=D(c.r,c.g,c.b)*(amb+(1.-amb)*min(E,1.7))+em;if(uSec<0.&&vP.z>uZC+75.){vec3 q=vec3(2.,7.,uZC+75.6)-vP;float d=dot(q,q);L+=D(c.r,c.g,c.b)*vec3(1.,.05,.02)*clamp(uSec+5.6,0.,5.)*26.*max(dot(vN,q)/sqrt(d),0.)*clamp(-normalize(q).z*1.6,0.,1.)/(d+40.);}if(k!=13&&k!=14&&k!=6)L=airOf(L,z);vec2 vel=(vC.xy/vC.w-vPC.xy/vPC.w)*.5;oC=vec4(toTrack(L)*a,a);oV=vec4(clamp(vel,-1.,1.)*a,z*a,a);}`;
// ---- the seats of the stands: one small folding seat each, thousands of times
const VS_GCROWD=`#version 300 es
layout(location=0)in vec4 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iP;layout(location=3)in vec4 iC;uniform mat4 uVP,uPVP;uniform vec3 uOff,uPOff;uniform float uT,uJoy,uFl;out vec3 vN,vP;flat out vec4 vC0;flat out float vPart;out float vH,vLy;out vec4 vC,vPC;
// aP.w: part 0 body, 1 head, 2 left arm, 3 right arm, 4 legs. iP: place and turn, iC: colour, share of joy
bool up();vec3 at(float t){vec3 p=aP.xyz;if(up())p=vec3(p.x,.42+(p.z+.10)*.92,-.07+(p.y-.40));float h=iC.w,j=0.*uJoy,b=max(sin(t*(9.+4.*fract(h*7.))+h*40.),0.);
 if(aP.w>1.5&&aP.w<3.5){float s=aP.w<2.5?-1.:1.,up=j*step(.25,fract(h*13.+s*.3)),a=up*(2.65+.35*sin(t*11.+h*50.+s));p.y-=1.32;float c=cos(a),q=sin(a);p=vec3(p.x+s*up*.10*-p.y,p.y*c-p.z*q,p.y*q+p.z*c);p.z=-p.z*sign(1.);p.y+=1.32;}
 p.y+=j*.10*b;float c=cos(iP.w),q=sin(iP.w);return vec3(c*p.x+q*p.z,p.y,-q*p.x+c*p.z)+iP.xyz;}
bool up(){return uFl>.5&&aP.w>.1&&aP.w<.4&&fract(iC.w*17.3)<.74;}   // the flight: the pan of an empty seat is folded up
void main(){vec3 w=at(uT);float c=cos(iP.w),q=sin(iP.w);vec3 m=up()?vec3(aN.x,aN.z,aN.y):aN;vN=vec3(c*m.x+q*m.z,m.y,-q*m.x+c*m.z);vP=w;vC0=iC;vPart=aP.w;vLy=aP.y;vH=clamp((aP.y-1.44)/.26,0.,1.);vC=uVP*vec4(w+uOff,1.);vPC=uPVP*vec4(w+uPOff,1.);gl_Position=vC;}`;
const FS_GCROWD=G_NOISE+G_D+G_GRIDL+G_RSTAND+`in vec3 vN,vP;flat in vec4 vC0;flat in float vPart;in float vH,vLy;in vec4 vC,vPC;uniform vec3 uScr;uniform float uT,uGo,uFl;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 n=normalize(vN),sk=mix(vec3(214.,164.,138.),vec3(112.,74.,58.),fract(vC0.w*5.3)),c=vPart<.5?vC0.rgb*255.*(.86+.2*fract(vC0.w*9.1)):vec3(40.,48.,66.);if(false)c=vPart<.5?vC0.rgb*255.:vPart<1.5?(n.y>.35||vH>.55?mix(mix(vec3(34.,24.,22.),vec3(150.,112.,70.),step(.72,fract(vC0.w*31.))),mix(vec3(214.,216.,220.),vC0.rgb*220.,step(.5,fract(vC0.w*7.))),step(.62,fract(vC0.w*17.))):sk):vPart<3.5?mix(sk,vC0.rgb*255.,.45):vec3(34.,42.,64.);
 // rushing past close by (uGo: metres a picture) the rows keep their colours, but pale and dark ones come to the same brightness: otherwise the whole stand flashes
 {float g=dot(c,vec3(.2126,.7152,.0722)),go=smoothstep(1.2,2.1,uGo)*smoothstep(75.,40.,vC.w);c=mix(c,vec3(g),.38*go);c*=mix(1.,clamp(88./max(g,1.),.45,1.45),.92*go);}
 float E=masts(vP,n);if(uFl>.5&&vP.x<-8.36&&vP.z>uZC+79.)E*=rsPool(vP.z,uZC);vec3 L=D(c.r,c.g,c.b)*(.26+.60*min(E,1.5))*(vPart>3.5?.7:.62+.38*smoothstep(.40,.80,vLy))+D(c.r,c.g,c.b)*.12*max(n.y,0.);
 // the big screen's picture lights the seats before it; its colour drifts slowly with what it shows
 {vec3 d=vP-uScr;float k=smoothstep(0.,5.,d.z)/(1.+dot(d,d)/260.);L+=(D(c.r,c.g,c.b)+.015)*mix(vec3(.35,.60,1.35),vec3(1.35,.70,.35),.5+.3*sin(uT*.9)+.2*sin(uT*1.7+1.))*k*2.4*(uFl>.5?1.-.72*smoothstep(1.2,2.1,uGo):1.);}
 L=airOf(L,vC.w);oC=vec4(toTrack(L),1.);oV=vec4(clamp((vC.xy/vC.w-vPC.xy/vPC.w)*.5,-1.,1.),vC.w,1.);}`;
// ---- the cars of the grid: the mesh of the race car in other colours, coarser copies further off
const VS_GCAR=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=4)in vec4 aT;uniform mat4 uVPo,uM,uPM,uPVPo;uniform float uSquat;out vec3 vP,vR,vRN;flat out int vM;out vec3 vA;out vec4 vT,vC,vPC;
void main(){vR=aP;vRN=aN;vM=int(aA.x+.5)-50;vA=aA.yzw;vT=aT;vec3 q=aP;/* no driver: the helmet's points make a dark closed canopy */if(vM==23){q=vec3(q.x*2.15,.595+(q.y-.608)*.86,-2.62+(q.z+2.507)*3.0);vRN=normalize(aN/vec3(2.15,.86,3.0));}else if(vM==11)q.y=min(q.y,.60); if(vM!=12&&vM!=13&&vM!=20)q.y+=-uSquat*(.012*(q.z+1.8))*smoothstep(.0,.4,q.y);vec4 w=uM*vec4(q,1.);vP=w.xyz;vC=uVPo*w;vPC=uPVPo*(uPM*vec4(q,1.));gl_Position=vC;}`;
const FS_GCAR=G_NOISE+G_D+G_GRIDL+`in vec3 vP,vR,vRN;flat in int vM;in vec3 vA;in vec4 vT,vC,vPC;uniform vec3 uAl[27],uTeam[3],uDc[15],uEyeC;uniform vec4 uPr[27],uDr[5];uniform sampler2D uDec;uniform vec2 uRowX;uniform float uLampI,uSpin,uNo;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+G_LIV+`vec3 decal(vec3 p,float s,vec3 dx,vec3 dy){vec3 r=vec3(0.);for(int i=0;i<5;i++){vec3 c=p-uDc[i*3],U=uDc[i*3+1],Q=uDc[i*3+2];vec2 q=vec2(dot(c,U)*s,-dot(c,Q)),k=uDr[i].zw;if(max(abs(q.x),abs(q.y))<.5)r=max(r,textureGrad(uDec,uDr[i].xy+(q+.5)*k,vec2(dot(dx,U)*s,-dot(dx,Q))*k,vec2(dot(dy,U)*s,-dot(dy,Q))*k).rgb);}return r;}
vec3 gp,gm;float vis(vec3 d){return dot(d*d,mix(gm,gp,step(0.,d)));}
void main(){int m=vM;vec3 n=normalize(vRN),v=normalize(uEyeC-vR);if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),.03);vec3 al=uAl[m],em=vec3(0.);vec4 pr=uPr[m];float ro=pr.x,f0=pr.y,coat=pr.z;
 vec4 bT=clamp(vT,0.,1.);vec3 bA=clamp(vA,0.,1.);vec3 Tp=vec3(bT.x,bA.y,bT.z),Tm=vec3(bT.y,bA.z,bT.w);Tp*=Tp*.5;Tm*=Tm*.5;float E=(exp2(bA.x*9.3242)-1.)/16.;{vec3 q=n*n,c=.75*n-.25*q*n,w=(1.+q)*.25;gp=clamp(Tp/max(w*(.5+c),.014),0.,1.);gm=clamp(Tm/max(w*(.5-c),.014),0.,1.);}
 vec3 dx=dFdx(vR),dy=dFdy(vR);
 if(uLv.z>.5){if(m==0&&uLv.x<-.5){float s=sign(vR.x);vec3 mx=vec3(s,1.,1.),k=decal(vR*mx,s,dx*mx,dy*mx);al=mix(al,uAl[24],k.r);al=mix(al,vec3(.86,.29,.012),k.g);}if(m<6){al=livery(m,vR,n,al,dx,dy);coat=max(coat,.35);f0=.05;}else if(uLv.x>-.5)al=lvRim(m,al);}   // the flight: 21a_race_livery.js
 else if(m<6){float t=m==5?1.:0.;// second colour: nose tip, a band along the flank, the wings
  float fl=smoothstep(.012,-.012,abs(vR.y-.42-.10*(vR.z+1.4))-.055-.02*sin(uNo))*step(abs(vR.z+1.2),1.3)*step(.35,abs(vR.x));t=max(t,fl);t=max(t,smoothstep(-4.62,-4.70,vR.z));t=max(t,smoothstep(.05,.08,vR.y-.72-.25*fract(uNo*.37))*smoothstep(-.9,-.86,vR.z)*step(vR.z,.1));al=mix(al*0.+uTeam[0],uTeam[1],t);if(m==1||m==4)al*=.5;
  if(m==0){float s=sign(vR.x);vec3 mx=vec3(s,1.,1.),k=decal(vR*mx,s,dx*mx,dy*mx);al=mix(al,uTeam[1],k.r);al=mix(al,uTeam[1]*.8+.05,k.g);al=mix(al,uTeam[0]*.4,k.b);}coat=max(coat,.35);f0=.05;}
 if(m==23){al=vec3(.006,.008,.014);coat=.25;if(uLv.z>.5&&uLv.x>-.5){vec4 k=lvCap(vR,length(dx)+length(dy));al=mix(al,k.rgb,k.a);}}if(m==13)al=uNo<7.?vec3(.62,.02,.02):uNo<14.?vec3(.8,.6,.02):vec3(.75);
 float am=.10*Tp.y+.0;vec3 col=al*(vec3(.030,.040,.058)*2.*(Tp.x+Tm.x+Tp.z+Tm.z+Tm.y*.8)+vec3(.05,.07,.10)*Tp.y);vec3 R=reflect(-v,n),sp=vec3(0.),Lw=vec3(.60,.66,.74);float a=ro*ro+.02,ad=.05;
 for(int i=0;i<2;i++){vec3 q=vec3((i==0?uRowX.x:uRowX.y)-vR.x,13.2-vR.y,0.);float dd=dot(q,q),k=dot(q,R);vec3 d=q/sqrt(dd);col+=al*Lw*2.1*max(dot(n,d),0.)*vis(d)*170./dd;
  float tz=k>0.?clamp(dd*R.z/k,-90.,90.):sign(R.z)*90.;vec3 L=normalize(q+vec3(0.,0.,tz));float nl=dot(n,L);if(nl>0.){vec3 h=normalize(L+v);float nh=dot(n,h),fr=pow(max(1.-dot(v,h),0.),5.),e=(nh*nh-1.)/(nh*nh);sp+=Lw*7.*sqrt(dd/(dd+tz*tz))*vis(L)*nl*((f0+(1.-f0)*fr*(1.-ro))*exp(e/(a*a))/(a*4.)+coat*(.05+.9*fr)*exp(e/(ad*ad))*2.2);}}
 {float fr=pow(1.-nv,5.);vec3 e=mix(D(84.,100.,114.),mix(D(96.,126.,152.),D(6.,12.,26.),smoothstep(0.,.5,R.y)),smoothstep(-.1,.1,R.y));sp+=e*(f0+(1.-ro)*fr*.7+coat*(.04+.6*fr))*vis(R);}
 col+=sp;col+=al*vec3(1.2,.12,.018)*E*uLampI/9.*1.6;
 if(m==21)em=(vec3(1.,.16,.012)*.55+vec3(1.,.60,.12)*step(.5,fract(vR.x*17.+.5))*step(.4,fract(vR.y*19.)))*uLampI;if(m==22)em=vec3(1.,.14,.02)*uLampI*.6;
 col=airOf(min(col,vec3(12.))+em,vC.w);oC=vec4(max(col,0.),1.);oV=vec4(clamp((vC.xy/vC.w-vPC.xy/vPC.w)*.5,-1.,1.),vC.w,1.);}`;
// glow of lamps, flashes: additive; aC: place, size | aE: colour, kind (0 soft glow, 1 star of a flash)
const VS_GSHINE=`#version 300 es
layout(location=0)in vec4 aC;layout(location=1)in vec4 aE;uniform mat4 uVP;uniform vec3 uOff;uniform float uAsp,uF,uHard;uniform sampler2D uDep;uniform vec3 uEye;out vec2 vQ;flat out vec4 vE;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vE=aE;vec4 c=uVP*vec4(aC.xyz+uOff,1.);if(c.w<.4){gl_Position=vec4(2.,2.,0.,1.);return;}
 // hidden when something nearer stands before its middle
 float s=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):vec2(i<3?float(i)*2.-3.:0.,i>2?float(i)*2.-7.:0.)*.12*aC.w*uF/c.w;float d=textureLod(uDep,(c.xy/c.w+o)*.5+.5,0.).z;s+=d>c.w-1.2||d==0.?.2:0.;}if(uHard>.5){vec3 d=uEye-aC.xyz;vec4 q4=uVP*vec4(aC.xyz+uOff+normalize(d)*min(1.5,length(d)*.3),1.);gl_Position=vec4((c.xy/c.w+q*aC.w*uF/c.w/vec2(uAsp,1.))*q4.w,q4.zw);return;}vE.rgb*=s;gl_Position=s<=0.?vec4(2.,2.,0.,1.):vec4(c.xy/c.w+q*aC.w*uF/c.w/vec2(uAsp,1.),0.,1.);}`;
const FS_GSHINE=`in vec2 vQ;flat in vec4 vE;layout(location=0)out vec4 o;layout(location=1)out vec4 o1;void main(){float d=length(vQ);if(d>1.)discard;float k=vE.a>1.5?(1.-d)*(1.+d)*(1.+d):/* 2: mist, without a bright middle */vE.a<.5?(.010/(d*d+.010)+.20*exp(-d*4.))*(1.-d)*(1.-d):exp(-d*9.)+.9*(exp(-abs(vQ.x)*60.)+exp(-abs(vQ.y)*60.))*exp(-d*5.);o=vec4(vE.rgb*k*(1.-d),0.);o1=vec4(0.);}`;
// coarser copy of a mesh: corners within one cell that belong to the same part and look the same way become one
function gridLod(d,ix,cell){const st=17,n=d.length/st,key=new Map(),to=new Uint32Array(n),o=[],cn=[];for(let i=0;i<n;i++){const p=i*st,nx=d[p+3],ny=d[p+4],nz=d[p+5],a=abs(nx)>abs(ny)?(abs(nx)>abs(nz)?nx>0?0:1:nz>0?4:5):abs(ny)>abs(nz)?ny>0?2:3:nz>0?4:5,k=Math.round(d[p]/cell+500)*4e6+Math.round(d[p+1]/cell+200)*4e3+Math.round(d[p+2]/cell+900)+'/'+d[p+6]+'/'+a;let q=key.get(k);if(q===undefined){q=cn.length;key.set(k,q);cn.push(0);for(let c=0;c<st;c++)o.push(0);}cn[q]++;for(let c=0;c<st;c++)o[q*st+c]+=d[p+c];to[i]=q;}
 for(let q=0;q<cn.length;q++){for(let c=0;c<st;c++)o[q*st+c]/=cn[q];const l=Math.hypot(o[q*st+3],o[q*st+4],o[q*st+5])||1;for(let c=3;c<6;c++)o[q*st+c]/=l;}
 const f=[],seen=new Set();for(let i=0;i<ix.length;i+=3){const a=to[ix[i]],b=to[ix[i+1]],c=to[ix[i+2]];if(a===b||b===c||a===c)continue;const s=[a,b,c].sort((x,y)=>x-y).join();if(seen.has(s))continue;seen.add(s);f.push(a,b,c);}return new Mesh(new Float32Array(o),[3,3,4,2,4,1],new Uint32Array(f));}
Object.assign(GRID,{
 init(){if(this.ready)return;this.ready=1;const R=GRID,LX=R.LX,RX=R.RX,ZC=R.ZC,LN=R.LINE,Z0=ZC+80,Z1=ZC-96.5,ZB=LN+212,ZE=LN-420,HM=R.HM;
  this.pr=new Prog('grid',FS_GRID,VS_GRID);this.pp=new Prog('gcrowd',FS_GCROWD,VS_GCROWD);this.pc=new Prog('gcar',FS_GCAR,VS_GCAR);this.pg=new Prog('glow',FS_GSHINE,VS_GSHINE);
  const A=new GridGeo(),B=new GridGeo(),BB=B,F=new GridGeo(),Fa=new GridGeo(),ppl=[],glow=[],rd=rng(4711);   // A: also in the world of the track, B: only here, F: wires (A), Fa: wires (B)
  this.flashes=[];   // nobody takes pictures any more
  const COL=[[.70,.27,.20],[.74,.45,.26],[.24,.36,.58],[.78,.80,.83],[.78,.68,.36],[.26,.48,.50],[.25,.28,.36],[.62,.36,.46],[.32,.46,.36],[.55,.61,.69]],who=(x,y,z,turn,home)=>{const h=rd(),c=typeof home==='number'?COL[home]:home;if(h>=.38)rd();const k=(.92+.12*rd())*(h>.985?.62:1);ppl.push(x,y,z,turn+(rd()-.5)*0,min(1,c[0]*k),min(1,c[1]*k),min(1,c[2]*k),rd());},
   // the empty seats are laid out as one picture: long waves of blue, white and orange that sweep over the whole stand, row by row
   SEA=[[.05,.17,.36],[.06,.34,.55],[.80,.83,.86],[.86,.36,.08],[.03,.09,.20]],hue=(row,z,n)=>{const a=row-(.5+.34*sin(z*.047+.6)+.10*sin(z*.113))*n,b=row-(.5+.34*sin(z*.047+1.5)+.08*sin(z*.09+2.))*n;return SEA[abs(a)<n*.055?2:a>0&&a<n*.24?3:abs(b)<n*.045?2:a>0?1:row<n*.12?4:0];};
  // the road, its run-off, the pit lane
  for(let z=420;z>-1160;z-=40){const w=max(-1160,z-40);B.rect([[LX,.03,z],[RX,.03,z],[RX,.03,w],[LX,.03,w]],0,0,RX-LX,z-w);}
  const PX=21,PB=LN+190,PE=ZC-78;
  // ---- left: rails, wire fence, the roofed stand of the track and before it the open stand along the grid
  const ZJ=ZC+18,TX=z=>z>ZC?LX:WAY.at(WAY.LX,ZC-z),low=z=>sstep(ZJ,ZC+2,z),TT=z=>mix(.80,WAY.at(WAY.LT,max(0,ZC-z)),low(z)),TF=z=>mix(3.3,WAY.at(WAY.LF,max(0,ZC-z)),low(z));   // towards the track the fence comes down to the height it has there, and goes on in both worlds with its posts
  B.band([LX,0],[LX,.80],ZB,ZJ,3,0,16);B.band([LX-.02,.80],[LX-.30,.80],ZB,ZJ,11,0,16);Fa.band([LX-.12,.80],[LX-.12,3.3],ZB,ZJ,4,2.5,16);Fa.band([LX-.12,3.3],[LX+.55,3.9],ZB,ZJ,4,.9,16);for(let z=ZB;z>ZJ;z-=4)B.bar([LX-.16,0,z],[LX-.16,3.3,z],.05,11);
  B.band(z=>[TX(z),0],z=>[TX(z),TT(z)],ZJ,ZE,3,0,6);B.band(z=>[TX(z)-.02,TT(z)],z=>[TX(z)-.30,TT(z)],ZJ,ZE,11,0,6);Fa.band(z=>[TX(z)-.12,TT(z)],z=>[TX(z)-.12,TF(z)],ZJ,ZE,4,1.6,6);for(let z=ZJ;z>ZC-330;z-=4)A.bar([TX(z)-.16,0,z],[TX(z)-.16,TF(z)+.05,z],.05,11);
  for(let i=0;i<5;i++){const w=37+i*74,x=WAY.at(WAY.LX,w)-1.3,z=ZC-w,c=i&1?1:0;B.bar([x,0,z],[x,2.6,z],.03,10);for(let k=0;k<4;k++){const u0=k/4,u1=(k+1)/4,q=u=>.10*sin(u*7+w)*u;B.quad([[x+.05+.75*u0,2.08+q(u0),z],[x+.05+.75*u1,2.08+q(u1),z],[x+.05+.75*u1,2.52+q(u1),z],[x+.05+.75*u0,2.52+q(u0),z]],[[u0,0],[u1,0],[u1,1],[u0,1]],17,c?5:2);}}   // the flags of the track
  const st=(G,za,zb)=>{// the stand of the track: wall, steps, back wall, roof, strips of light
    A.band([-8.3,0],[-8.3,1.89],za,zb,2,0,20);A.band([-8.3,1.89],[-13,1.89-.2],za,zb,12,0,20);const N=6;for(let i=0;i<N;i++){const x0=-8.5-i*.75,y=1.75+i*.52;A.band([x0,y-.52],[x0,y],za,zb,12,0,40);A.band([x0,y],[x0-.75,y],za,zb,12,0,40);for(let z=za-.5;z>zb+.4;z-=.54)if(((-z)%13+13)%13>1.1&&rd()<.95)who(x0-.42,y,z,PI/2,hue(i,z,N));}A.band([-8.27,1.80],[-8.27,1.89],za,zb,21,0,20);for(let z=za-.5;z>zb+.4;z-=.54)if(((-z)%13+13)%13<.54)for(let i=1;i<N;i+=2)glow.push([-8.5-i*.75-.4,1.75+i*.52+.12,z,.55,.30,.21,.10,0,1]);
    A.band([-13.2,0],[-13.2,7.33],za,zb,11,0,20);A.band([-13.3,7.33],[-13.3,0],za,zb,2,0,20);A.band([-13.3,7.33],[-8.75,9.69],za,zb,5,0,11.77);A.band([-8.75,9.69],[-8.75,9.45],za,zb,10,0,20);
    for(const z of[za,zb]){const p=[[-8.3,0,z],[-13.3,0,z],[-13.3,7.33,z],[-8.3,1.89,z]];A.rect(z===za?[p[1],p[0],p[3],p[2]]:p,2,0,5,4);}
    RLAMP.roof(A,glow,ZC,za,zb);/* 42g */};
  st(null,Z0,Z1);
  {const za=ZB-4,zb=Z0+1.5,N=19;B.band([-8.3,0],[-8.3,1.89],za,zb,9,0,18);for(let i=0;i<N;i++){const x0=-8.5-i*.78,y=1.5+i*.47;B.band([x0,y-.47],[x0,y],za,zb,12,0,40);B.band([x0,y],[x0-.78,y],za,zb,12,0,40);for(let z=za-.5;z>zb+.4;z-=.56){const q=((-z)%16+16)%16;if(q<1.3){continue;}if(rd()<.93)who(x0-.44,y,z,PI/2,hue(i,z,N));}}B.band([-8.27,1.76],[-8.27,1.89],za,zb,21,0,18);for(let z=za-.5;z>zb+.4;z-=.56)if(((-z)%16+16)%16<.56)for(let i=1;i<N;i+=3)glow.push([-8.5-i*.78-.4,1.5+i*.47+.12,z,.6,.34,.24,.11]);
   const xb=-8.5-N*.78,yb=1.5+(N-1)*.47;B.band([xb,yb+1.1],[xb,0],za,zb,2,0,20);B.band([xb+.05,yb],[xb+.05,yb+1.1],za,zb,10,0,20);for(const z of[za,zb]){const p=[[-8.3,0,z],[xb,0,z],[xb,yb,z],[-8.3,1.5,z]];B.rect(z===za?[p[1],p[0],p[3],p[2]]:p,2,0,15,6);}
   for(let z=za-5;z>zb;z-=13){const h=yb+5.5;B.bar([xb-.1,0,z],[xb-.1,h,z],.06,10);const id=floor(rd()*5);for(let k=0;k<4;k++){const u0=k/4,u1=(k+1)/4,w=u=>.22*sin(u*6+z)*u;B.quad([[xb-.1+w(u0),h-1.5,z-u0*2.4],[xb-.1+w(u1),h-1.5,z-u1*2.4],[xb-.1+w(u1),h-.1,z-u1*2.4],[xb-.1+w(u0),h-.1,z-u0*2.4]],[[u0,0],[u1,0],[u1,1],[u0,1]],17,id);}}
   // big screen over the end of the stand, turned to the grid
   this.stz=[za,zb];const s=zb+3;B.box([xb-9,8,s-.6],[xb+3.4,15.4,s],11,0,'f');B.rect([[xb-9,8,s],[xb+3.4,8,s],[xb+3.4,15.4,s],[xb-9,15.4,s]],11,0,1,1);B.quad([[xb-8.7,8.3,s+.03],[xb+3.1,8.3,s+.03],[xb+3.1,15.1,s+.03],[xb-8.7,15.1,s+.03]],[[0,0],[1,0],[1,1],[0,1]],18);this.scr=glow.push([xb-2.8,11.85,s+1.2,13,.10,.09,.15])-1;B.bar([xb-6,0,s-.3],[xb-6,8,s-.3],.22,11);B.bar([xb+.5,0,s-.3],[xb+.5,8,s-.3],.22,11);}
  // ---- right: pit wall with boards and wire, pit lane, building with garages, glass and a terrace with tables and candles
  // the wall ends 125 m down the straight in both worlds; from there on it is the rail of the track (35_track.js), and what stands on here only keeps behind it
  const ZT=ZC-125,BX=d=>z=>[(z>=ZT?RX:max(RX,WAY.at(WAY.RX,ZC-z)+.30))+d,0],up=(d,y)=>z=>[BX(d)(z)[0],y];for(const[G,W,a,b]of[[B,Fa,ZB,ZC+20],[A,F,ZC+20,ZT],[B,Fa,ZT-.01,ZE]]){G.band(up(.3,1.15),up(0,1.15),a,b,2,0,20);G.band(up(0,0),up(0,1.15),a,b,2,0,20);if(b>=ZT)G.band([RX-.02,.22],[RX-.02,.98],min(a,LN+150),b,9,0,18);if(b>=ZT)W.band([RX+.15,1.15],[RX+.15,3.6],a,b,4,2.4,16);for(let z=a;z>max(b,ZT);z-=4)G.bar([RX+.2,.5,z],[RX+.2,3.6,z],.05,11);}
  A.rect([[RX,.02,PB+16],[PX,.02,PB+16],[PX,.02,PE-16],[RX,.02,PE-16]],1,0,9,300);A.band([RX+.3,0],[RX+.3,1.15],PB,PE,2,0,20);
  A.band([PX,0],[PX,4.3],PB,PE,8,0,26);A.band([PX,4.3],[PX-.0,5.0],PB,PE,9,0,18);A.band([PX-1.6,5],[PX,5],PB,PE,10,0,26);A.band([PX-1.6,5],[PX-1.6,5.25],PB,PE,10,0,26);A.band([PX,5.25],[PX-1.6,5.25],PB,PE,15,0,26);F.band([PX-1.55,5.25],[PX-1.55,6.2],PB,PE,4,1,26);
  A.band([PX,5.25],[PX,8.6],PB,PE,7,0,26);A.band([PX-.8,8.6],[PX-.8,9.1],PB,PE,10,0,26);A.band([PX,8.6],[PX-.8,8.6],PB,PE,11,0,26);A.band([PX+12,9.1],[PX-.8,9.1],PB,PE,16,0,26);A.band([PX+12,9.1],[PX+12,0],PB,PE,2,0,26);F.band([PX-.75,9.1],[PX-.75,10.1],PB,PE,4,1,26);
  A.rect([[PX,0,PB],[PX+12,0,PB],[PX+12,9.1,PB],[PX,9.1,PB]],2,0,12,3);A.rect([[PX+12,0,PE],[PX,0,PE],[PX,9.1,PE],[PX+12,9.1,PE]],2,0,12,3);
  // sun roof over a part of the terrace, lamps under it
  for(let z=PB-8;z>PE+16;z-=39){A.band([PX+1.5,12.2],[PX+10,12.7],z,z-22,10,0,22);A.band([PX+10,12.6],[PX+1.5,12.1],z,z-22,11,0,22);for(const e of[-1,-11,-21])for(const x of[PX+2,PX+9.5])A.bar([x,9.1,z+e],[x,12.3,z+e],.07,10);for(const e of[-5,-11,-17]){A.quad([[PX+4,12.05,z+e-1.5],[PX+4,12.05,z+e+1.5],[PX+3.7,12.0,z+e+1.5],[PX+3.7,12.0,z+e-1.5]],[[0,0],[1,0],[1,1],[0,1]],6,2.2);glow.push([PX+3.8,11.9,z+e,2,.30,.24,.16,0,1]);}for(let i=0;i<3;i++)A.box([PX+5+rd()*3,9.1,z-3-i*6-1],[PX+5.8+rd()*2.5,10.1,z-3-i*6],10);}
  for(let z=PB-1.5,i=0;z>PE+1.5;z-=3.1,i++){const x=PX+.35+(i%3)*.9;A.box([x,9.1,z-.5],[x+.9,9.82,z+.5],10);A.box([x+.41,9.82,z-.04],[x+.49,9.96,z+.04],6,1.6);for(const s of[-1,1])ppl.push(x+.45,9.1,z+s*.85,s>0?PI:0,.86,.84,.80,rd());glow.push([x+.45,10.0,z,1.1,.62,.36,.14,0,1]);if(i%4===0){A.box([PX-1.45,5.25,z-1],[PX-1.0,5.75,z+1],10);glow.push([PX-1.2,5.95,z,1.5,.30,.24,.14,0,1]);}}
  // the desks on the pit wall with their stools
  for(let z=PB-10;z>LN-10;z-=13){A.box([RX+.5,0,z-3.4],[RX+1.5,1.1,z],10);A.box([RX+.4,2.4,z-3.4],[RX+2,2.5,z],10);for(const e of[-.1,-3.3])A.bar([RX+1.9,0,z+e],[RX+1.9,2.4,z+e],.04,11);const h=floor(rd()*8);for(let k=0;k<4;k++)who(RX+1.75,.1,z-.5-k*.8,-PI/2,h);A.quad([[RX+.48,1.2,z-.2],[RX+.48,1.2,z-3.2],[RX+.62,1.9,z-3.2],[RX+.62,1.9,z-.2]],[[0,0],[1,0],[1,1],[0,1]],18);}
  // tyre stacks and trolleys before the garages
  for(let z=PB-4;z>PE;z-=6.5){if(rd()<.7)A.box([PX-1.1,0,z-.75],[PX-.35,.4+.4*floor(rd()*3),z],11);if(rd()<.4)A.box([PX-2.2,0,z-3],[PX-1.3,.95,z-1.9],10);}
  // ---- gantry over the line: white frame, board to the grid
  {const z=LN+.4,y=8.2,X0=-9.0,X1=13.2;for(const x of[X0,X1]){for(const[a,b]of[[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]])A.bar([x+a,0,z-.8+b],[x+a,y+1.6,z-.8+b],.07,11);for(let q=0;q<6;q++){A.bar([x-.45,q*1.5+.3,z-.35],[x+.45,q*1.5+1.7,z-.35],.035,11);A.bar([x+.45,q*1.5+.3,z-1.25],[x+.45,q*1.5+1.7,z-.35],.035,11);A.bar([x-.45,q*1.5+.3,z-1.25],[x-.45,q*1.5+1.7,z-.35],.035,11);}}
   for(const[yy,zz]of[[y,z-.3],[y,z-1.3],[y+1.6,z-.3],[y+1.6,z-1.3]])A.bar([X0,yy,zz],[X1,yy,zz],.08,11);const n=15;for(let i=0;i<n;i++){const a=mix(X0,X1,i/n),b=mix(X0,X1,(i+1)/n),f=i&1;for(const zz of[z-.3,z-1.3])A.bar([a,f?y:y+1.6,zz],[b,f?y+1.6:y,zz],.045,11);A.bar([a,y+1.6,z-.3],[b,y+1.6,z-1.3],.04,11);A.bar([a,y,z-.3],[a,y,z-1.3],.04,11);}
   A.band([RX,0],[RX,0],z,z,2);A.quad([[-6.9,y+.02,z-.15],[10.9,y+.02,z-.15],[10.9,y+1.58,z-.15],[-6.9,y+1.58,z-.15]],[[0,0],[1,0],[1,1],[0,1]],27,17.8/1.56);A.quad([[-6.9,y+.02,z-.15],[-2.6,y+.02,z-.15],[-2.6,y+1.5,z-.15],[-6.9,y+1.5,z-.15]],[[-9,0],[-4.7,0],[-4.7,1],[-9,1]],9,1);A.quad([[6.6,y+.02,z-.15],[10.9,y+.02,z-.15],[10.9,y+1.5,z-.15],[6.6,y+1.5,z-.15]],[[-27,0],[-22.7,0],[-22.7,1],[-27,1]],9,1);
   this.pods=[];/* no start lights: she meets the race when it has long begun, and five black boxes right before the eye would darken a quarter of the picture at once */}
  // two bridges of steel over the road farther on: boards towards the start, lamps under them, on both sides a ladder (they stand in both worlds)
  [[74,8.6,0],[168,8.9,5]].forEach(([w,y,nr])=>{const z=ZC-w,X0=WAY.at(WAY.LX,w)-.75,X1=WAY.at(WAY.RX,w)+.75,n=16;
   for(const x of[X0,X1]){for(const[a,b]of[[-.32,-.55],[.32,-.55],[.32,.55],[-.32,.55]])A.bar([x+a,0,z+b],[x+a,y+1.5,z+b],.065,10);for(let q=0;q<7;q++){const y0=.3+q*1.4;A.bar([x-.32,y0,z+.55],[x+.32,y0+1.4,z+.55],.032,10);A.bar([x+.32,y0,z-.55],[x+.32,y0+1.4,z+.55],.032,10);A.bar([x-.32,y0+1.4,z-.55],[x-.32,y0,z+.55],.032,10);A.bar([x-.32,y0,z+.55],[x+.32,y0,z+.55],.032,10);}A.box([x-.6,0,z-.85],[x+.6,.55,z+.85],10);}
   for(const yy of[y,y+1.5])for(const e of[-.55,.55])A.bar([X0,yy,z+e],[X1,yy,z+e],.075,10);
   for(let i=0;i<n;i++){const a=mix(X0,X1,i/n),b=mix(X0,X1,(i+1)/n),f=i&1;for(const e of[-.55,.55])A.bar([a,f?y:y+1.5,z+e],[b,f?y+1.5:y,z+e],.04,10);A.bar([a,y,z-.55],[b,y,z+.55],.035,10);A.bar([a,y+1.5,z-.55],[a,y+1.5,z+.55],.035,10);}
   for(let i=0;i<4;i++){const a=mix(X0+1.2,X1-1.2,i/4)+.25,b=mix(X0+1.2,X1-1.2,(i+1)/4)-.25,k=nr+i*2+1;if(!i){const c=X0+1.2,d=X1-1.2;A.quad([[c,y-.02,z+.66],[d,y-.02,z+.66],[d,y+1.52,z+.66],[c,y+1.52,z+.66]],[[0,0],[1,0],[1,1],[0,1]],27,(d-c)/1.54);}A.quad([[a,y+.05,z+.66],[b,y+.05,z+.66],[b,y+1.45,z+.66],[a,y+1.45,z+.66]],[[k*9+.2,0],[k*9+8.8,0],[k*9+8.8,1],[k*9+.2,1]],9,1);A.box([a,y,z+.58],[b,y+1.5,z+.64],11);
    const m=(a+b)/2;A.box([m-.75,y-.16,z-.12],[m+.75,y-.04,z+.12],11);A.quad([[m-.7,y-.17,z+.1],[m+.7,y-.17,z+.1],[m+.7,y-.17,z-.1],[m-.7,y-.17,z-.1]],[[0,0],[1,0],[1,1],[0,1]],6,2.4);glow.push([m,y-.25,z,1.7,.34,.42,.52,0,1]);}});
  // small platforms beside the rails, each with a flag that flies by itself
  for(const s of[-1,1])for(let z=LN+176;z>ZE;z-=46){if(s<0&&z<ZC+20)break;const x=s<0?LX-.35:RX+.45;{const y0=s<0?.9:.55,id=[2,1,4,0,3][((z/46|0)%5+5)%5],xx=x+s*.1;B.bar([xx,y0,z-.5],[xx,y0+2.9,z-.5],.05,10);for(let k=0;k<4;k++){const u0=k/4,u1=(k+1)/4,w=u=>.20*sin(u*6+z)*u;B.quad([[xx+w(u0),y0+1.9,z-.5-u0*1.5],[xx+w(u1),y0+1.9,z-.5-u1*1.5],[xx+w(u1),y0+2.85,z-.5-u1*1.5],[xx+w(u0),y0+2.85,z-.5-u0*1.5]],[[u0,0],[u1,0],[u1,1],[u0,1]],17,id);}}B.box([x-.5+s*.2,0,z-1.6],[x+.5+s*.2,s<0?.9:.55,z+.6],10);}
  // ---- masts: where the track has them, and on in the same step
  this.lamps=[];for(const[s,arr,XW]of[[-1,MASTL,WAY.ML],[1,MASTR,WAY.MR]]){const zs=arr.map(q=>q*NU);while(zs[0]>ZC-ZB)zs.unshift(zs[0]-38);for(const q of zs){const z=ZC-q;if(z<ZE)break;const x=s<0?(q<96?R.ML:WAY.at(XW,q)):(q<78?R.MR:WAY.at(XW,q)),both=q<arr[0]*NU-1&&q>-30,B=both?A:BB,g8=both?1:0;   // the first masts are not among those of the track: they stand in both worlds
    B.bar([x,0,z],[x,HM-.3,z],.13,11);B.box([x-.3,0,z-.3],[x+.3,1.1,z+.3],10);const hw=.90*-s;const y=HM;   // the head looks across the road and against her flight
    const c=[x,y,z],r=V.norm([.62,0,s*.78]),u=V.norm([-s*.30,.82,.42]),p=(i,j)=>V.add(c,V.add(V.mul(r,i*1.05),V.mul(u,j*.72)));let P=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)];const nn=V.cross(V.sub(P[1],P[0]),V.sub(P[3],P[0]));if(nn[1]>0)P=[P[1],P[0],P[3],P[2]];B.quad(P,[[0,0],[1,0],[1,1],[0,1]],13);B.bar([x,HM-1,z],[x,HM+.6,z],.09,11);
    this.lamps.push([x,y,z]);glow.push([x,y,z,8.5,.50,.78,1.1,0,g8],[x,y,z,1.9,1.1,1.3,1.5,0,g8]);}}
  // what the track has further on stands here too, at the same places (35_track.js): boards along the foot of the barriers, the row of flood lights on the right
  for(let i=0;i<4;i++)for(const[s,a,b,h,m]of[[-1,i*96+4,i*96+58,.72,2*(i%3)+1],[1,i*96+40,i*96+94,.80,-(2*((i+1)%3)+1)]])for(let u=a;u<b;u+=9){const w=min(b,u+9),X=z=>s<0?WAY.at(WAY.LX,z)+.12:(z<78?RX-.12:WAY.at(WAY.RX,z)-.12);BB.quad([[X(u),.06,ZC-u],[X(w),.06,ZC-w],[X(w),h,ZC-w],[X(u),h,ZC-u]],[[u,0],[w,0],[w,1],[u,1]],19,m+(m<0?-1:1)*(a%96)/100);}
  for(let i=6;i<30;i+=RLAMP.EVERY){const z=ZC-i*14.4-7,x=40,y=10.9;A.bar([x,-1.7,z],[x,y,z],.2,11);for(const[a,b,c,d]of[[-1.45,1.15,-.34,.02],[-.95,1.5,.14,.48]])A.quad([[x+a,y+c,z+.1],[x+b,y+c,z+.1],[x+b,y+d,z+.1],[x+a,y+d,z+.1]],[[0,0],[1,0],[1,1],[0,1]],6,2.6);glow.push([x,y+.2,z,5.5,.16,.26,.36,0,1]);}
  this.A=A.mesh();this.B=B.mesh();this.F=F.v.length?F.mesh():null;this.Fa=Fa.mesh();this.glow=glow;
  // one seat: back, pan, foot
  const g=[],pb=(x0,x1,y0,y1,z0,z1,w)=>{const q=(a,b,c,d,n)=>{for(const p of[a,b,c,a,c,d])g.push(...p,w,...n);},c=(x,y,z)=>[x?x1:x0,y?y1:y0,z?z1:z0];q(c(0,0,1),c(1,0,1),c(1,1,1),c(0,1,1),[0,0,1]);q(c(1,0,0),c(0,0,0),c(0,1,0),c(1,1,0),[0,0,-1]);q(c(1,0,1),c(1,0,0),c(1,1,0),c(1,1,1),[1,0,0]);q(c(0,0,0),c(0,0,1),c(0,1,1),c(0,1,0),[-1,0,0]);q(c(0,1,1),c(1,1,1),c(1,1,0),c(0,1,0),[0,1,0]);};
  pb(-.23,.23,.44,.86,-.13,-.08,0);pb(-.22,.22,.40,.46,-.10,.30,.25);pb(-.03,.03,0,.42,-.08,.02,4);pb(-.25,-.23,.52,.62,-.10,.22,4);pb(.23,.25,.52,.62,-.10,.22,4);
  // in groups along the road, so that those out of sight cost nothing
  if(JOURNEY)for(let i=ppl.length-8;i>=0;i-=8)if(ppl[i]<-8.6&&ppl[i+2]<this.stz[0]&&ppl[i+2]>this.stz[1]&&RSTAND.in(ppl[i],ppl[i+2]))ppl.splice(i,8);
  this.crowd=[];const N=ppl.length/8,G={};for(let i=0;i<N;i++){const z=ppl[i*8+2];(G[floor(z/40)]||=[]).push(i);}
  for(const k in G){const L=G[k],D=[];for(const i of L)D.push(...ppl.slice(i*8,i*8+8));this.crowd.push({z0:k*40,z1:k*40+40,m:new Mesh(new Float32Array(g),[4,3],null,D,[4,4])});}
  // cars
  {const g=hsMesh('car.bin'),ns=g.head.sym;let nv=0;for(let i=0;i<ns;i++)nv=max(nv,g.idx[i]+1);const M_=g.n+nv,s=17,d=new Float32Array(M_*s),ix=new Uint32Array(g.idx.length+ns),q=g.att,put=(o,i,k)=>{d[o]=g.pos[i*3]*k;d[o+1]=g.pos[i*3+1];d[o+2]=g.pos[i*3+2];d[o+3]=g.nrm[i*3]*k;d[o+4]=g.nrm[i*3+1];d[o+5]=g.nrm[i*3+2];d[o+6]=q[7][i]+50;d[o+7]=q[6][i]/254;d[o+8]=q[2][i]/252;d[o+9]=q[3][i]/252;const a=k>0?0:1;d[o+12]=q[a][i]/252;d[o+13]=q[1-a][i]/252;d[o+14]=q[4][i]/252;d[o+15]=q[5][i]/252;};
   for(let i=0;i<g.n;i++)put(i*s,i,1);for(let i=0;i<nv;i++)put((g.n+i)*s,i,-1);ix.set(g.idx);for(let i=0;i<ns;i+=3){ix[g.idx.length+i]=g.idx[i]+g.n;ix[g.idx.length+i+1]=g.idx[i+2]+g.n;ix[g.idx.length+i+2]=g.idx[i+1]+g.n;}
   this.lod=[CAR,gridLod(d,ix,.022),gridLod(d,ix,.055),gridLod(d,ix,.13)];}
  this.gb=gl.createBuffer();this.gv=gl.createVertexArray();gl.bindVertexArray(this.gv);gl.bindBuffer(gl.ARRAY_BUFFER,this.gb);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);
  this.shq=(()=>{const g=new GridGeo();g.quad([[-1.6,.045,1.9],[1.6,.045,1.9],[1.6,.045,-6.2],[-1.6,.045,-6.2]],[[-1.6,3.52],[1.6,3.52],[1.6,-4.58],[-1.6,-4.58]],20);return g.mesh();})();},
 // light of the air and place: o {hz: share of haze, hzC: its colour, off, poff: shift of the city into the world being drawn (now, half a picture before), city: 1 = everything, 0 = only what the track lacks}
 uni(cc,pc,t,sec,o={}){return{uCup:JOURNEY?SCENES.F.cup:POST.black,uFl:JOURNEY?1:0,uSc:POST.black,uAd:JOURNEY?this.adJ||=SCENES.F.adJ||adSayTex():this.ad||=SCENES.F.ad||adTex(),uVP:cc.vp,uPVP:pc.vp,uOff:o.off||[0,0,0],uPOff:o.poff||o.off||[0,0,0],uEye:V.sub(cc.pos,o.off||[0,0,0]),uT:t,uSec:sec,uGo:o.go||0,uPit:JOURNEY?.55:1/* so bright that every post before them was a flash */,uHz:o.hz??.55,uHzC:o.hzC||this.HZC,uZC:this.ZC,uTk:o.city===0?1:0,uTr:o.city===0?this.tr():POST.black,uPl:SCENES.F.paint||(this.pnt||=WAY.paint()),uZg:[WAY.Z0,WAY.ST,WAY.N],uAsp:ASP,uF:cc.F};},
 seen(cc,off,x0,x1,z0,z1,y1=16){let n=[0,0,0,0,0];for(const x of[x0,x1])for(const y of[0,y1])for(const z of[z0,z1]){const p=[x+off[0],y+off[1],z+off[2]],m=cc.vp,X=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],Y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(X<-w)n[0]++;if(X>w)n[1]++;if(Y<-w)n[2]++;if(Y>w)n[3]++;if(w<.05)n[4]++;}return!n.includes(8);},
 // draws into the bound target with depth: colour, movement + distance
 draw(cc,pc,t,sec,psec,o={}){this.init();const U=this.uni(cc,pc,t,sec,o),city=o.city??1,off=U.uOff;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  if(city)this.cars(cc,pc,t,sec,psec,U);
  this.pr.use({...U,uPass:0});this.A.draw();if(city)this.B.draw();if(city&&JOURNEY&&this.seen(cc,off,-26,-8,this.stz[1],this.stz[0]))(this.J||=RSTAND.mesh(...this.stz)).draw();
  this.pp.use({...U,uJoy:o.joy??1,uScr:[-26.1,JOURNEY?-1e4:11.85/* no board, no light of it on the seats */,this.ZC+84.5]});for(const g of this.crowd)if(this.seen(cc,off,-26,34,g.z0,g.z1))g.m.draw();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.pr.use({...U,uPass:1});if(city){for(let i=0;i<20;i++){const c=this.car(i,sec),p=this.car(i,psec);if(JOURNEY&&this.ZC-c[1]<RUN.from(this.F0+sec*30+425)||!this.seen(cc,off,c[0]-2,c[0]+2,c[1]-7,c[1]+2,1))continue;/* no shadow without its car */this.pr.use({uOff:[off[0]+c[0],off[1],off[2]+c[1]],uPOff:[U.uPOff[0]+p[0],U.uPOff[1],U.uPOff[2]+p[1]]});this.shq.draw();}this.pr.use({uOff:U.uOff,uPOff:U.uPOff});this.Fa.draw();}
  this.F.draw();
  gl.depthMask(true);gl.disable(gl.BLEND);},
 cars(cc,pc,t,sec,psec,U){const off=U.uOff,C=CAR;const al=C.al.slice();for(let i=0;i<20;i++){const c=this.car(i,sec),p=this.car(i,psec);if(!this.seen(cc,off,c[0]-1.5,c[0]+1.5,c[1]-6,c[1]+1.5,1.3))continue;const m=M.mul(M.tr(c[0]+off[0],off[1]+.03,c[1]+off[2]),M.ry(-c[2])),pm=M.mul(M.tr(p[0]+U.uPOff[0],U.uPOff[1]+.03,p[1]+U.uPOff[2]),M.ry(-p[2])),e=M.pt(M.invRigid(m),cc.pos),d=Math.hypot(e[0],e[1],e[2]+2),px=H*cc.F/2/d,l=px>150?0:px>60?1:px>22?2:3,T=GRIDT[GRIDCAR(i)],lv=RLIV.on()?RLIV.grid[i]:-1,q=sec-this.react(i);
   this.pc.use({uVPo:cc.vp,uPVPo:pc.vp,uM:m,uPM:pm,uEyeC:e,uAl:al,uPr:C.pr,uDec:C.dec,uDc:C.pj,uDr:C.pr5,...(lv<0?{uLv:[0,0,0],uTeam:[...D(...T[0]),...D(...T[1]),...D(...T[2])]}:RLIV.uni(lv)),uRowX:[this.ML-c[0],this.MR-c[0]],uLampI:9,uNo:lv<0?i:lv,uSquat:q<=0?0:sstep(0,.25,q)*exp(-q/5),uHz:U.uHz,uHzC:U.uHzC,uZC:this.ZC});this.lod[l].draw();}},
 // glow of the lamps, of the start lights and rain lights, camera flashes: added over the finished light, dep: movement + distance of the drawn scene
 shine(rt,cc,t,sec,o={},dep){const off=o.off||[0,0,0],city=o.city??1,a=[];for(const g of this.glow)if((city||g[8])&&!(JOURNEY&&g===this.glow[this.scr])){/* heads of the masts: RLAMP.near, 42g_race_lamps.js */const d=g[1]===this.HM?Math.hypot(g[0]+off[0]-cc.pos[0],g[1]+off[1]-cc.pos[1],g[2]+off[2]-cc.pos[2]):0,k=d?JOURNEY?max(g[3]>5?mix(.30,.95,sstep(16,75,d)):.5,RLAMP.near(d)):RLAMP.near(d):1;a.push(g[0],g[1],g[2],/* close by the glow keeps its size in the picture */d&&JOURNEY?min(g[3],2.8+.14*d):g[3],g[4]*k,g[5]*k,g[6]*k,0);}
  if(sec<0)for(const[p,i]of this.pods){const k=sstep(0,.06,sec+5.6-i);if(k>0){const q=Math.hypot(p[0]+off[0]-cc.pos[0],p[1]+off[1]-cc.pos[1],p[2]+off[2]-cc.pos[2]);a.push(p[0],p[1],p[2]+.1,1.5+.030*q,3.4*k,.16*k,.05*k,0);}}
  if(city&&typeof RUN==='undefined')for(let i=0;i<20;i++){const c=this.car(i,sec);a.push(c[0],.50,c[1]+.95,1.3,1.5,.12,.02,0);
   // unburnt fuel goes off in the exhaust as they pull away: a short flame, orange with a blue root, three or four times a car
   if(JX||JOURNEY){const q=sec-this.react(i);if(q>0&&q<4)for(let b=0;b<5;b++){const e=q-(.03+b*.52+.34*hash1(i*5.7+b*3.1));if(e<=0||e>.34||hash1(i*2.9+b*7.3)<.25)continue;const k=sstep(0,.035,e)*exp(-9*e)*(.7+.6*hash1(i+b*1.7)),l=.30+1.5*e;for(let j=0;j<4;j++){const u=j/3,x=c[0]+Math.sin(c[2])*(l*u+.4),z=c[1]+.46+l*u;a.push(x,.60+.10*u*e*6,z,(.13+.20*u)*(1+2.5*e),k*(j?4.6:1.4),k*(j?1.75-.30*j:1.5),k*(j?.42-.12*j:3.4),0);}a.push(c[0],.62,c[1]+.7,1.5,.95*k,.36*k,.08*k,0);}}}
  const f=t*30;for(let i=0;i<this.flashes.length;i++){const p=this.flashes[i],T=26+60*hash1(i*2.3);let q=((f+T*hash1(i*4.1))%T+T)%T;const g=sec*30-1-13*hash1(i*5.3);if(city&&g>=0&&g<2.2&&hash1(i*8.9)<.75)q=g;if(q<4.5){const k=sstep(-.2,1.4,q)*exp(-.8*max(q-1.4,0));a.push(p[0],p[1]+1.55,p[2],1.5,2.6*k,2.8*k,3.2*k,1);}}
  // shortly before the change the lamps ahead get the stars they have on the track
  const kl=city&&!rt?clamp(o.star||0):0;if(kl>0)for(const p of this.rows||=[...this.lamps,...[[MASTL,WAY.ML],[MASTR,WAY.MR]].flatMap(([m,X])=>m.map(q=>q*NU).filter(q=>this.ZC-q<this.LINE-420&&q<640).map(q=>[WAY.at(X,q),this.HM,this.ZC-q]))]){const z=cc.pos[2]-off[2]-p[2];if(z<6||z>560)continue;const s=clamp(.20*Math.pow(42/z,.65),.03,.30),h=.185*Math.pow(40/max(z,14),.4),e=kl*max(clamp(1.5-z/220,0,1),.16*sstep(560,420,z));a.push(p[0],p[1]+.2,p[2],s*z/cc.F,1.5*e,2.0*e,2.5*e,1, p[0],p[1],p[2],h*z/cc.F,.23*kl*exp(-max(z-55,0)/115),.46*kl*exp(-max(z-55,0)/115),.70*kl*exp(-max(z-55,0)/115),0);}
  if(rt){rt.bind();gl.disable(gl.DEPTH_TEST);}blendAdd();this.pg.use({uHard:rt?0:1,uEye:V.sub(cc.pos,off),uVP:cc.vp,uOff:off,uAsp:ASP,uF:cc.F,uDep:dep||POST.black});gl.bindVertexArray(this.gv);gl.bindBuffer(gl.ARRAY_BUFFER,this.gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/8);gl.disable(gl.BLEND);gl.bindVertexArray(null);}});

// the part of the city
if(typeof CITY!=='undefined')CITY.part.grid={init(){GRID.init();},opt:()=>({off:[0,GRID.Y,0]}),
 up:X=>CUP.on||X.f>4811.5,   // she climbs away from the race: the straight as it is seen from the air (39d_race_straight.js)
 draw(X){if(X.pass!=='main')return;if(this.up(X)){GRID.sp=GRID.lay=null;return RSTR.draw(X);}const s=GRID.sec(X.f);GRID.ahead(X);GRID.draw(X.cam,X.pcam,X.t,s,s-.55/30,{...this.opt(),go:X.f<4811.5?V.len(V.sub(CITY.cam(X.f).pos,CITY.cam(X.f-1).pos))*sstep(4811,4793,X.f):0,joy:1+sstep(-.3,.8,s)});if(GRID.lay)GRID.lay(1);},
 // sprites leave movement and distance of what lies under them as they are
 glow(X){if(X.pass!=='main')return;if(this.up(X))return RSTR.glow(X);GRID.shine(null,X.cam,X.t,GRID.sec(X.f),{...this.opt(),star:0});RUN.glow(X.cam,X.w+425,X.t);}};
// ---- the world of the track in the journey: the same stand, pits and gantry stand at its beginning, and the lit city, its hills and mountains are its horizon
const FS_FHOR=G_NOISE+`in vec2 uv;uniform sampler2D uHor,uHd,uHn,uWp;uniform vec4 uHr,uHs;uniform mat4 uCamM,uVP,uPVP;uniform sampler2D uTr;uniform float uF,uAsp,uK,uDusk;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));if(d.y<-.002)discard;/* how far the town has passed: 39k_race_town.js */vec2 sl=vec2(d.x/-d.z,d.y/-d.z)+texture(uWp,uv).xy,t=sl/uHr.xy*.5+vec2(.5,uHr.z);t=clamp(t,.001,.999);vec3 c=texture(uHor,t).rgb;{vec2 n=sl/uHs.xy*.5+vec2(.5,uHs.z),e=abs(n-.5);if(max(e.x,e.y)<.5&&d.z<0.)c=mix(c,textureLod(uHn,n,0.).rgb,smoothstep(.499,.44,max(e.x,e.y)));}float dz=texture(uHd,t).z,dm=dz;vec2 px=1.2/vec2(textureSize(uHd,0));for(int i=0;i<4;i++)dm=max(dm,texture(uHd,t+(i==0?vec2(px.x,0.):i==1?vec2(-px.x,0.):i==2?vec2(0.,px.y):vec2(0.,-px.y))).z);
 // along the ridge a pixel is half mountain, half evening sky: what the evening gives to it goes out as well
 float sk=smoothstep(4900.,5700.,dz),ed=smoothstep(4900.,5700.,dm)-sk;c=mix(c,min(c,vec3(.030,.045,.085)),clamp(ed,0.,1.)*(1.-uDusk));
 // the light of the city in the light of the track: the finished picture has the same colour on both sides
 {vec3 u=pow(clamp(c/20.,0.,1.),vec3(1./3.));c=vec3(texture(uTr,vec2(u.r,.5)).r,texture(uTr,vec2(u.g,.5)).g,texture(uTr,vec2(u.b,.5)).b);}
 // night comes over the city while the cars run: the red of the evening sinks slowly (uDusk 1 = as she saw it from the city)
 float h=max(d.y,0.);vec3 ni=mix(vec3(.020,.036,.085),vec3(.003,.007,.022),smoothstep(.02,.42,h));c=mix(c,mix(ni+c*.10*exp(-h*7.),c,uDusk*smoothstep(.98,.72,(d.y/-d.z)/uHr.y*.5+uHr.z)),sk);
 // the masts of the track light the air over it
 vec4 a=uVP*vec4(d,0.),b=uPVP*vec4(d,0.),v0=uVP*vec4(0.,0.,-1.,0.);vec2 q=(a.xy/a.w-v0.xy/v0.w)*vec2(uAsp,1.);float r=length(q);c=c*mix(uK,1.,sk)+(1.-uDusk*.85)*vec3(.030,.062,.105)*exp(-r/.24)*(1.+.3*exp(-abs(q.y)*9.));oC=vec4(c,1.);oV=vec4((a.xy/a.w-b.xy/b.w)*.5,1e4,1.);}`;
// the real city behind the track: all of it above the horizon, below it from where the ground of the track has become a thin line
const FS_FFAR=`in vec2 uv;uniform sampler2D uC,uV,uTr;uniform mat4 uCamM;uniform vec2 uFr;uniform float uF,uAsp,uH,uK,uIn;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));float a=d.y>-.002?1.:smoothstep(uFr.x,uFr.y,uH/-d.y);a*=uIn;if(a<=0.)discard;
 vec3 u=pow(clamp(texture(uC,uv).rgb/20.,0.,1.),vec3(1./3.));vec3 c=vec3(texture(uTr,vec2(u.r,.5)).r,texture(uTr,vec2(u.g,.5)).g,texture(uTr,vec2(u.b,.5)).b);vec4 v=texture(uV,uv);c*=mix(uK,1.,smoothstep(4900.,5700.,v.z));oC=vec4(c*a,a);oV=vec4(v.xyz*a,a);}`;
Object.assign(GRID,{
 // two pictures of the city from the very place in it where she comes onto the track (EYE), once: a wide one, and a narrow one as sharp as the screen for what lies ahead. Nothing in it moves at the change
 EYE:[-1.905,3.93,-275],
 horizon(){if(this.hor)return this.hor;const S=journeyScene('E'),keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;
  // Keep the lens and 8:3 aspect fixed for both views of the race horizon.
  const width=min(CITY.probeWidth||3200,3200);
  const bake=(w,h,F,y)=>{const A=w/h,rt=new RT(w,h,2,{depth:true,ms:CITY.probeWidth?0:4}),cam=mkCam(M.id(),this.EYE,F,1,9000);
   // lens moved up: a part of the picture lies below the horizon
   const P=M.persp(F,A,1,9000);P[9]=y*2-1;cam.vp=M.mul(P,cam.view);cam.asp=A;cam.shy=P[9];const o=CITY.order;CITY.order=o.filter(k=>k!=='grid'&&k!=='life');this.baking=1;/* the houses as fine as when she flies among them */try{rt.bind([0,0,0,1]);S.world(CITY.B-21,cam,cam,'pano',POST.black);}finally{CITY.order=o;this.baking=0;}rt.resolve();gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);
   return{tex:rt.tex[0],dep:rt.tex[1],r:[A/F,1/F,.5-(y*2-1)*.5,0]};},a=bake(width,width*3/8,1.15,.62),b=bake(width,width*3/8,2.5,.62);[CAMX,CAMO,SWING]=keep;
  return this.hor={tr:this.tr(),tex:a.tex,dep:a.dep,r:a.r,n:b};},
 // table: light of the city -> light of the track that looks the same when each has gone through the grading of its own scene
 gradeMap(back){const T=(k,f,g)=>{gradeInv({...GRADE0,...g,tone:toneAt(f,k)},this.t0||=tex2D(256,1,gl.RGBA16F));return gradeInv.last.slice();},E=T('E',4800,GRID.gE),F=T('F',790,GRID.gF),[a,b]=back?[F,E]:[E,F],n=512,o=new Float32Array(n*4);
  for(let c=0;c<3;c++){let q=0;for(let i=0;i<n;i++){const v=gradeInv.v((i+.5)/n);while(q<254&&a[(q+1)*4+c]<v)q++;const u=clamp((v-a[q*4+c])/max(1e-6,a[(q+1)*4+c]-a[q*4+c]));o[i*4+c]=mix(b[q*4+c],b[(q+1)*4+c],u);}}
  /* above the light at which the picture is white anyway the tables would run away, each colour elsewhere: there both go on evenly, and the one undoes the other */for(let i=0;i<n*4;i++)if(i%4<3){const v=gradeInv.v(((i>>2)+.5)/n);if(v>.5)o[i]=back?max(o[i],v/1.6):min(o[i],v*1.6);}const t=tex2D(n,1,gl.RGBA16F);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,o);t.tab=o;return t;},
 // light of the city -> light of the track, and k of the way back (1: all of it) with the table that undoes it: the road is worked on in the light of the city at first, and slowly in that of the track (41c_race_road.js)
 tr(){return this.horizonTr||=this.gradeMap();},
 way(k){const T=(this.back||=this.gradeMap(1)).tab,n=512,A=new Float32Array(n*4),B=new Float32Array(n*4),v=i=>gradeInv.v((i+.5)/n);for(let c=0;c<3;c++){let l=0;for(let i=0;i<n;i++)l=A[i*4+c]=max(l+1e-9*(i+1),mix(v(i),T[i*4+c],k));let q=0;for(let i=0;i<n;i++){const x=v(i);while(q<n-2&&A[(q+1)*4+c]<x)q++;const a=A[q*4+c],b=A[(q+1)*4+c],u=clamp((x-a)/max(1e-9,b-a));B[i*4+c]=mix(v(q),v(q+1),u);}}
  return[A,B].map((D,j)=>{const t=(this.wt||=[])[j]||=tex2D(n,1,gl.RGBA16F);gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,D);return t;});},
 gE:{bloom:.085,th:1.05,vig:.22,con:.03,sat:1.0},gF:{bloom:.060,th:1.0,vig:.22,con:.10,sat:1.06,gain:[.93,.966,.966],lift:[-.055,-.064,-.043],gamma:[1.22,1.20,1.19]},
 ground(){return[0,0,-this.ZC];},
 // what the track has farther on (its next stands, the city lamps at the end of the straight) stands behind the grid in the city as well, built by the track itself, and so do the stars and the haze of its lamps
 // before a target is bound (39_city.js, frame): the world of the track and the table of its light must be ready
 on(f){return f>=4560&&f<4811.5&&!CUP.on&&!(JX&&JX.peek);},ready4(f){if(this.on(max(f,CSHORT.w(f)>4390?4560:0))){/* the running cars are seen as soon as she is out of the street (39dz_short_city.js): there before that */journeyScene('F');this.ti||=this.back||=this.gradeMap(1);}},
 ahead(X){this.sp=this.lay=null;if(!this.on(X.f)||!this.ti)return;const F=SCENES.F,T=M.tr(0,this.Y,this.ZC),vp=M.mul(X.cam.vp,T),pvp=M.mul(X.pcam.vp,T),S=clamp(this.ZC-X.cam.pos[2],-80,0),A={...F.rig(784),S,lane:0,cc:{...X.cam,vp}};const G=F.build(784,A,A),o=G.o.slice(0,G.cut*10);for(let i=G.cut*10;i<G.o.length;i+=60){const k=G.o[i+8];if(k===16||k===27||k===34||G.o[i]>9&&G.o[i+2]<-86&&(k===0||k===1||k===6||k===22))for(let j=0;j<60;j++)o.push(G.o[i+j]);}
  const q=this.pa||=new Prog('nqc',FS_NQ.replace(/oC=vec4\(L\*a\+(.*?),a\);oV/,(m,e)=>`vec3 u_=pow(clamp((L*a+${e})/max(a,1e-4)/20.,0.,1.),vec3(1./3.));oC=vec4(vec3(texture(uTi,vec2(u_.r,.5)).r,texture(uTi,vec2(u_.g,.5)).g,texture(uTi,vec2(u_.b,.5)).b)*a,a);oV`).replace('uniform float uT,','uniform sampler2D uTi;uniform float uT,'),VS_NQ.replace('uniform mat4','uniform float uNear;uniform mat4').replace('gl_Position=vC;','gl_Position=vC;if(uNear>0.&&vC.w>uNear)gl_Position.z=(1.-2.*.12/uNear)*vC.w;'));
  // first what lies behind the grid, over all of the city that is farther than its first gantry; then (front 1) lamp heads, masts, walls of tyres and the higher barrier on the right among the things of the grid
  this.lay=front=>{gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);q.use({uVP:vp,uPVP:pvp,uT:X.t,uJ:1,uLeft:0,uAr:JOURNEY?1:0,uAd:JOURNEY?F.adJ:F.ad,uTi:this.ti,uNear:front?0:90+max(0,X.cam.pos[2]-this.ZC)});gl.bindVertexArray(F.va);gl.bindBuffer(gl.ARRAY_BUFFER,F.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);if(front){gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,G.cut,o.length/10-G.cut);}else gl.drawArrays(gl.TRIANGLES,0,G.cut);gl.disable(gl.BLEND);gl.depthMask(true);};this.lay(0);
  this.sp=G.sp;},
 // they come up slowly while she comes down to the road
 stars(rt,f){SCRAPS.city(rt,f);const k=sstep(4735,4806,f),a=this.on(f)?this.sp:null;if(!a||k<=0||!a.length)return;const F=SCENES.F;rt.bind();gl.disable(gl.DEPTH_TEST);blendAdd();F.ps.use({uAsp:ASP});gl.bindVertexArray(F.sv);gl.bindBuffer(gl.ARRAY_BUFFER,F.sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a.map((v,i)=>i%12>7&&i%12<11?v*k:v)),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/12);gl.disable(gl.BLEND);},
 // the climb at the end of the race: the city itself behind the track, seen from the place in it that glides from that of the one wide picture to that of the last leg
 // how far the lamps and walls of the track have given way to those of the city
 up(){return JX&&JX.seen&&JX.seen.find(q=>q.L.type==='climb'&&q.x<0);},
 left(){const l=this.up();return l?sstep(-46,-20,l.x)+sstep(-26,-4,l.x):0;},
 X0:-56,
 farAt(cc,x){/* the first picture of the last leg stands at x=.5 */const u=clamp((x-this.X0)/(.5-this.X0),0,1.2),e=CUP.eye0,h=cc.pos[1];const v=sstep(this.X0,-37,x)*exp(-h/14);return[mix(this.EYE[0]+32*v,e[0],sstep(0,1,u)),this.Y+h+11.2*v-.8*sstep(-40,.5,x),this.EYE[2]-(x<this.X0?TOWNGO.s(x):TOWNGO.on(u,this.EYE[2]-e[2],.5-this.X0))];},
 far(cc,pc){const l=!(JX&&JX.peek)&&this.up();if(!l||l.x<this.X0)return 0;const E=SCENES.E,x=l.x,f=CUP.a+x-.5,keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const mk=(c,x)=>mkCam([...c.w.slice(0,12),0,0,0,1],this.farAt(c,x),c.F,.12,9000),cam=mk(cc,x),pcam=mk(pc,x-.5);[CAMX,CAMO,SWING]=keep;
  const o=CITY.order;CITY.order=o.filter(k=>k!=='life'&&(k!=='street'||x>-42));/* the palms of the avenue would stand up before the houses at once while she is still low */CUP.on=1;try{E.targets();E.mr.bind([0,0,0,1]);E.world(f,E.mirror(cam),E.mirror(pcam),'mirror');E.rt.bind([0,0,0,1]);E.world(f,cam,pcam,'main',E.mr.tex[0]);}finally{CITY.order=o;CUP.on=0;}E.rt.resolve();
  this.horizon();const P=POST;P.env.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  fsq(this.pf||=new Prog('ffar',FS_FFAR),{uC:E.rt.tex[0],uV:E.rt.tex[1],uTr:this.hor.tr,uCamM:cc.w,uF:cc.F,uAsp:ASP,uIn:this.farK??1,uH:cc.pos[1],uFr:[mix(150,90,sstep(-24,-8,x)),mix(330,250,sstep(-24,-8,x))],uK:mix(.62,1,sstep(this.X0,-16,x))/* the city was dimmed while the race went on; its lights come up again as she climbs */});gl.disable(gl.BLEND);return 1;},
 // behind everything of the track: sky and city
 sky(cc,pc,f){if(this.far(cc,pc))return;const q=this.horizon();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(this.ph||=new Prog('fhor',FS_FHOR),{...camU(cc,pc,0),uHor:q.tex,uHd:q.dep,uHr:q.r,uHn:q.n.tex,uHs:q.n.r,uWp:this.wp=TOWNGO.map(cc,pc,f),uTr:q.tr,uK:mix(1,.62,sstep(784,1010,f)),uDusk:1});},
 // what the city and the track have in common, from the lane and the place of picture A (B: half a picture before)
 track(cc,pc,A,B,t){if(A.S>330)return;gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);const s=this.secF(A.f);this.draw(cc,pc,t,s,s-1/60,{city:0,off:[-A.lane,0,-this.ZC+0],poff:[-B.lane,0,-this.ZC]});},
 secF(f){return(LINKS[LEGS.findIndex(l=>l.k==='E')].hold+CITY.B-this.F0+f-784)/30;},
 trackGlow(rt,cc,A,t,dep,pc,B){if(pc)SCRAPS.draw(rt,cc,pc,[-A.lane,0,-this.ZC],[-B.lane,0,-this.ZC],this.secF(A.f),.5,dep,.62);if(A.S>330)return;this.shine(rt,cc,t,9,{city:0,off:[-A.lane,0,-this.ZC]},dep);}});
