// ---------- the city by the sea: the night sky of the whole end of the flight, one and the same over the city, the race and the bay ----------
// Clouds are bodies: a ray goes through three heights of them (low rags over the town, heaps and rolls in the middle, ice fibres high up) and collects what the moon behind them, the town under them
// and the last light in the west throw on them. They are drawn at a half or a third of the size of the picture (about 640 wide; the fine edges come at full size, torn) and laid over the sky, the moon and the stars, which are as sharp as the picture.
// Everything is a function of the picture's number: the clock of the sky (CSKY.clock) runs on through city, race and bay.
const CSKY={R:.085,wo:[.13,.37,.75,.40],   // R: radius of the moon (radians)
 late:279,            // pictures of the race between the city's last picture (4811) and the first one of the climb (4812)
 clock(X){return(X.f+(X.race||X.f<=4811.5&&!CUP.on?0:this.late))/FPS;},
 // the heavens: the real ones, turned so that the milky way climbs out of the end of the ridge (6 degrees left of the street, SL the longitude of the galaxy that stands there) and leans over towards the sea.
 // A and U: its direction at the horizon and a quarter of a circle farther up, N its pole; dir(): right ascension (hours) and declination (degrees) -> direction in the city (x east, y up, z south)
 SL:-20,...(()=>{const a=-6*PI/180,i=57*PI/180,A=[Math.sin(a),0,-Math.cos(a)],U=[Math.cos(a)*Math.cos(i),Math.sin(i),Math.sin(a)*Math.cos(i)];return{A,U,N:V.cross(A,U)};})(),
 gal(l,b){const s=rad(l-this.SL),c=cos(rad(b));return V.add(V.add(V.mul(this.A,c*cos(s)),V.mul(this.U,c*sin(s))),V.mul(this.N,sin(rad(b))));},
 dir(ra,dec){const x=rad(ra*15-192.859),d=rad(dec),g=rad(27.128),b=Math.asin(sin(d)*sin(g)+cos(d)*cos(g)*cos(x)),l=122.932-Math.atan2(cos(d)*sin(x),sin(d)*cos(g)-cos(d)*sin(g)*cos(x))*180/PI;return this.gal(l,b*180/PI);},
 // the moon stays round in every lens: a circle in the plane of the picture round the place where its middle is seen: [x, y, 1/radius, 1], and which way is up there. For a round-about picture (shy) it is measured in angles: [0, 0, 1/R, 0]
 disc(cam,shy){const w=cam.w,m=CITY.moon,t=[0,4,8].map(k=>m[0]*w[k]+m[1]*w[k+1]+m[2]*w[k+2]),c=-t[2];if(shy||c<.3)return{uMd:[0,0,1/this.R,0],uMt:[0,1]};const u=[w[1]*c+t[0]*w[9],w[5]*c+t[1]*w[9]],l=Math.hypot(...u)||1;return{uMd:[t[0]/c,t[1]/c,c**1.3/this.R,1],uMt:[u[0]/l,u[1]/l]};}};
Object.assign(CSKY,{at:(az,el)=>[sin(rad(az))*cos(rad(el)),sin(rad(el)),-cos(rad(az))*cos(rad(el))],
 // shooting stars: [picture of the sky, pictures it lasts, from (azimuth, height), to, light]
 METEOR:[[4226,7,[50,45],[-27,35],1.0],[4664,7,[20,23],[60,7],.9]],   // six pictures long: it is there and gone
 fall(k){for(const[a,n,p,q,l]of this.METEOR){const u=(k-a)/n;if(u<=0||u>=1)continue;const m=t=>V.norm(V.add(this.at(...p),V.mul(V.sub(this.at(...q),this.at(...p)),t)));const e=1-(1-u)**1.25;return{uSa:[...m(max(0,e-.42)*.98),l*sstep(0,.22,u)*(1-sstep(.70,1,u))],uSb:[...m(e),.0011]};}return{uSa:[0,0,0,0],uSb:[0,0,0,0]};},
 // where the next town (behind the cape) and the far coast stand from here: azimuths, half the width of the coast
 coast(e){const z=(x,y)=>Math.atan2(x-e[0],e[2]-y);return{uFc:[z(2600,-9500),z(7300,-11600),.16,0]};}});
const G_NSKY=`uniform mat4 uCamM;uniform float uShy,uF,uAsp,uSk;uniform vec3 uMoon;uniform highp sampler3D uNoise;
vec3 skyRay(vec2 uv){return normalize(mat3(uCamM)*vec3((uv.x*2.-1.)*uAsp/uF,(uv.y*2.-1.+uShy)/uF,-1.));}
uniform vec4 uMd;uniform vec2 uMt;
// where a point of the picture lies on the moon: xy in its radii (y up), z how far from its middle
vec3 moonAt(vec2 uv,vec3 d){float a=acos(clamp(dot(d,uMoon),-1.,1.))*uMd.z;vec2 q;
 if(uMd.w>.5){q=(vec2((uv.x*2.-1.)*uAsp/uF,(uv.y*2.-1.+uShy)/uF)-uMd.xy)*uMd.z;q=vec2(q.x*uMt.y-q.y*uMt.x,dot(q,uMt));float l=length(q);a*=1./(uMd.z*${CSKY.R.toFixed(4)});a=mix(l,a,smoothstep(3.,9.,a));}
 else{vec3 r=normalize(cross(uMoon,vec3(0.,1.,0.)));q=vec2(dot(d,r),dot(d,cross(r,uMoon)))*uMd.z;if(dot(d,uMoon)<0.)q=vec2(99.);}
 return vec3(q,a);}
const vec3 WEST=vec3(-.9565,.06,-.2870);   // where the last light stands
`;
// ---- the weather: a map of 48 x 48 km that repeats: where the low rags lie (r), where the heaps with their rolls (g), and how far the shapes are pushed about (b, a)
const FS_NWX=G_NOISE+`in vec2 uv;out vec4 o;
float ph(ivec2 p,int m,int s){p=((p%m)+m)%m;return h12(p+ivec2(s*977,s*331));}
float pn(vec2 x,int m,int s){vec2 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);ivec2 p=ivec2(i);return mix(mix(ph(p,m,s),ph(p+ivec2(1,0),m,s),f.x),mix(ph(p+ivec2(0,1),m,s),ph(p+ivec2(1,1),m,s),f.x),f.y);}
float pf(vec2 u,int m,int s,int n){float a=.5,t=0.,w=0.;for(int i=0;i<n;i++){t+=a*pn(u*float(m),m,s+i*7);w+=a;a*=.55;m*=2;}return t/w;}
void main(){vec2 w=vec2(pf(uv,6,1,3),pf(uv,6,2,3))-.5,u=uv+w*.09;float r=pf(u*1.,9,3,5),g=pf(u,5,4,5);
 // rolls: the heaps stand in long rows across the wind, here and there
 float ro=.5+.5*sin(6.2831853*(uv.x*22.+uv.y*17.)+9.*pf(uv,8,9,3)),k=smoothstep(.45,.62,pf(uv,5,12,2));g+=(ro-.55)*.10*k;
 o=vec4(r,g,pf(uv,14,20,3),pf(uv,14,30,3));}`;
// ---- the clouds: light that comes from them (rgb) and how much of the sky behind them is still seen (a)
const FS_NCLOUD=()=>CITYFS.replace('layout(location=1)out vec4 vel;','').replace('vec2 velo(','vec2 velo_(')+G_NSKY+`in vec2 uv;uniform sampler2D uWx;uniform float uCp;uniform vec4 uWo;uniform highp sampler2D uDz;uniform float uOpen,uPan;uniform vec4 uDrw;/* they are drawn into the hole: direction to it, how much */layout(location=1)out vec4 oD;   // oD: how far away the two near heights of cloud are (km, times their share), and their share
const float RE=6.371e6;
// how far it is to a height of H metres over the eye, along a ray that rises by s, over the round earth
float reach(float H,float s){return 2.*H/(s+sqrt(s*s+2.*H/RE));}
// light of the town on the undersides: strongest over its middle, spread along the coast
float town(vec2 p){vec2 q=(p-vec2(-330.,120.))/vec2(1700.,2600.);return 1./(1.+dot(q,q)*1.6);}
// how much denser than nothing it is at p (below 0: outside, the more the farther): the low rags (950 to 1400 m) and the heaps (2600 to 3500 m). lod: how coarse the noise is read, fine: share of the torn edges
float rags(vec3 p,float lod,float fine){float h=(p.y-950.)/450.;vec2 w=p.xz+vec2(26.,17.)*uSk;vec4 W=textureLod(uWx,w/48000.+uWo.xy,max(lod-1.5,0.));float ri=(p.x+1450.)/800.;float cv=smoothstep(.48,.70,W.r+.23*exp(-ri*ri)*smoothstep(3800.,1500.,abs(p.z+400.)));if(cv<=0.)return -.25;
 w+=(W.ba-.5)*1500.;vec3 q=vec3((w.x*.84+w.y*.54)*.55+h*240.,p.y*1.7-uSk*8.,(w.y*.84-w.x*.54)*1.5)/3300.;vec4 n=textureLod(uNoise,q,max(lod,0.));float s=n.b*.62+n.r*.16+n.a*.22,d=s-mix(.74,.46,cv)-.12*h-.16*smoothstep(.30,0.,h);
 if(d>-.12&&fine>0.){vec4 m=textureLod(uNoise,q*vec3(3.1,3.9,3.9)+vec3(0.,uSk*.006,.31),max(lod+1.7,0.)),m2=textureLod(uNoise,q*vec3(8.3,9.,9.9)+vec3(.3,uSk*.010,.7),max(lod+3.,0.));float e=1.-.45*smoothstep(.02,.30,d);d-=(((1.-m.b)*.62+(1.-m.r)*.38-.48)*.52+((1.-m2.b)*.6+(1.-m2.r)*.4-.48)*.28)*e*fine;}
 return d;}
float heaps(vec3 p,float lod,float fine){float h=(p.y-2600.)/900.;vec2 w=p.xz+vec2(31.,-19.)*uSk;vec4 W=textureLod(uWx,w/48000.+uWo.zw,max(lod-1.,0.));float cv=smoothstep(.41,.62,W.g);if(cv<=0.)return -.25;
 w+=(W.ba-.5)*2600.;vec3 q=vec3(w.x*.86+h*210.,p.y*1.35-uSk*6.,w.y*.98-h*130.)/4600.;vec4 n=textureLod(uNoise,q,max(lod,0.));float s=n.r*.38+n.b*.44+n.a*.18,d=s-mix(.76,.425,cv)-.20*h*h-.18*smoothstep(.20,0.,h);
 if(d>-.12&&fine>0.){vec4 m=textureLod(uNoise,q*3.3+vec3(.17,uSk*.005,.4),max(lod+1.55,0.)),m2=textureLod(uNoise,q*9.1+vec3(.6,uSk*.008,.1),max(lod+3.,0.));float e=1.-.55*smoothstep(.02,.30,d);d-=(((1.-m.r)*.5+(1.-m.b)*.5-.46)*.58+((1.-m2.r)*.6+(1.-m2.b)*.4-.48)*.38)*e*fine;}
 return d;}
// towers of cumulus over the open sea, 44 km away: how dense at (km along the coast of the sky, km up)
float tower(vec2 p,float lod){float g=n2(vec2(p.x*.055+2.3,.5)),top=1.2+6.2*smoothstep(.36,.80,g)+2.0*(n2(vec2(p.x*.23,3.5))-.5);vec3 q=vec3(p.x/25.,p.y/21.,.31+uSk*.0016);float b=textureLod(uNoise,q,lod).r*.70+textureLod(uNoise,q*3.1+.4,lod+1.3).r*.30;
 return min((top-p.y)*.34,.42)+(b-.47)*1.9;}
float cloudy(int k,vec3 p,float lod,float fine){return k==0?rags(p,lod,fine):heaps(p,lod,fine);}
void main(){vec3 d=skyRay(uv);if(uPan>.5){vec2 a=vec2((uv.x-.5)*6.2831853,uv.y*1.5707963);d=vec3(sin(a.x)*cos(a.y),sin(a.y),-cos(a.x)*cos(a.y));}vec3 d0_=d;if(uDrw.w>0.){vec3 z=uDrw.xyz;float q=acos(clamp(dot(d,z),-1.,1.)),k=uDrw.w*exp(-q/.60),a=1.9*k;vec3 r=d-z*dot(d,z);if(dot(r,r)>1e-8){r=normalize(r);r=r*cos(a)+cross(z,r)*sin(a);q*=1.+.75*k;d=z*cos(q)+r*sin(q);}}float s=d.y;vec3 L=vec3(0.);float T=1.;vec2 D2=vec2(0.);
 // where houses and hills cover the sky far around, no ray is sent
 if(uOpen>.5){int k_=int(uOpen);ivec2 q=ivec2(gl_FragCoord.xy)*k_,z=textureSize(uDz,0)-1;bool op=false;for(int i=0;i<25&&!op;i++)op=texelFetch(uDz,clamp(q+(ivec2(i%5,i/5)-2)*k_,ivec2(0),z),0).r>=1.;if(!op){o=vec4(0.,0.,0.,1.);oD=vec4(0.,0.,0.,1.);return;}}

 if(s>-.012){vec3 M=uMoon;float far=moonAt(uv,d0_).z,we=dot(normalize(d.xz+1e-5),normalize(WEST.xz))*.5+.5;we*=we;vec3 sky=csky(d0_),amb=mix(D(40.,48.,92.),D(70.,56.,98.),we);
  // light of the moon forwards through a thin cloud: strong close to it, a little everywhere
  float ph=.62*exp(-max(far-.9,0.)*.55)+.20*exp(-max(far-.9,0.)*.16)+.055;vec3 mc=D(214.,216.,232.);
  vec3 rose=mix(D(236.,112.,104.),D(206.,104.,140.),smoothstep(.08,.40,s))*.95;
  float we_=we*smoothstep(.70,.10,s);   // the last light of the west: where it does not reach, nothing is asked about it
  for(int k=0;k<2;k++){if(T<.02)break;float B=k==0?950.:2600.,H=k==0?450.:900.,S=k==0?3300.:4600.;float t0=reach(B-uEye.y,s),t1=reach(B+H-uEye.y,s);t1=min(t1,t0+(k==0?9000.:17000.));if(t0>(k==0?60000.:110000.))continue;
   float Nf=clamp((t1-t0)/(k==0?95.:155.),k==0?12.:14.,k==0?48.:64.),dt=(t1-t0)/Nf,lod=log2(max(t0*uCp*1.35,dt*.48)/(S/96.)),fine=1.-smoothstep(1.6,3.6,lod),hz=1.-exp(-t0/(k==0?20000.:40000.)),ex=k==0?.030:.034,dl=k==0?110.:190.;
   vec3 A=vec3(0.);float Q=1.,s0=-.25,en=0.;
   for(int i=0;i<80;i++){if(en>=Nf)break;float be=en;en=min(en+(s0<-.19?2.:1.),Nf);float wi=en-be,t=t0+en*dt;vec3 p=uEye+d*t;p.y+=t*t/(2.*RE);float s1=en>=Nf?-.25:cloudy(k,p,lod,fine),lo=min(s0,s1),hi=max(s0,s1);float a=hi<=0.?0.:lo>=0.?(lo+hi)*.5:.5*hi*hi/(hi-lo);s0=s1;   // the share between two samples that lies inside the cloud, exactly: no bands
    if(a<=.0005)continue;t-=.5*wi*dt;p=uEye+d*t;p.y+=t*t/(2.*RE);float h=(p.y-B)/H,q=exp(-a*ex*dt*wi);
    // towards the moon and towards the west: how much cloud lies between
    float m1=max(cloudy(k,p+M*dl*1.5,lod,0.),0.),w1=we_>.004?max(cloudy(k,p+WEST*dl,lod,0.),0.):0.;
    float tm=(a+m1*1.6)*dl*.9*ex,tw=(a+w1*1.4)*dl*1.2*ex,td=a*ex*h*H*.7;
    vec3 c=amb*(k==0?(.45+.55*h)*(.55+.45*exp(-a*9.)):(.92+.40*h)*(.76+.24*exp(-a*9.)));   // the heaps scatter light deep inside: their shade is never black
    c+=mc*ph*(exp(-tm*1.2)+.16*exp(-tm*.30));
    c+=rose*we_*(k==0?.22:.60)*exp(-tw*1.5);
    c+=vec3(1.05,.50,.33)*town(p.xz)*(k==0?.62:.30)*exp(-td)*(1.-.5*h);
    A+=Q*(1.-q)*c;D2+=T*Q*(1.-q)*vec2(t*.001,1.);Q*=q;if(Q<.025)break;}
   A+=mc*(.80*exp(-max(far-.8,0.)*.75)+.16*exp(-max(far-.8,0.)*.22))*Q*(1.-Q)*.75;   // silver edges round the moon
   // A pale edge, then blue-violet in the folds. Work on the two actual
   // cloud layers so the same rim is reflected in glass and harbour water.
   float border=smoothstep(.14,.44,Q)*(1.-smoothstep(.65,.93,Q));
   A*=mix(vec3(.84,.97,1.13),vec3(1.04,1.06,1.),smoothstep(.17,.64,Q));
   A+=vec3(.55,.77,1.)*(.009+.055*ph)*border;
   A=mix(A,sky*(1.-Q),hz);L+=T*A;T*=Q;}}
  // ice fibres, nine kilometres up: thin, long, combed by the wind
  {float t=reach(9000.-uEye.y,s);vec2 p=(uEye.xz+d.xz*t)/1000.+vec2(.052,.020)*uSk;vec2 q=vec2(p.x*.90+p.y*.44,p.y*.90-p.x*.44);float px=t*uCp/1000.;
   float wv=n2(q*vec2(.045,.09)+uSk*.004),pa=smoothstep(.46,.78,n2(q*vec2(.030,.052)+vec2(4.4,9.1))*.65+wv*.35);
   if(pa>0.){q.y+=(wv-.5)*9.+(n2(q*vec2(.16,.31)+3.)-.5)*2.4;float f=0.,am=.5,fr=.42;for(int i=0;i<6;i++){float w=1.-smoothstep(.22,.8,px*fr*2.);f+=am*mix(.5,n2(vec2(q.x*fr*.11+float(i)*7.,q.y*fr+uSk*.01*float(i))),w);am*=.68;fr*=2.05;}f/=1.41;
    float a=pa*smoothstep(.42,.74,f)*.46*smoothstep(.0,.10,s);vec3 c=mix(D(76.,86.,140.),D(196.,116.,142.),we*smoothstep(.75,.12,s))*.80+mc*(ph*.42+.050*smoothstep(4.25,4.6,far)*exp(-max(far-4.6,0.)*1.5));L+=T*a*mix(c,sky,1.-exp(-t/160000.));T*=1.-a;}}
  // over the sea at the edge of the world stand towers of cloud: their heads silver where the moon looks over them, their feet lost in the haze
  if(s<.20&&T>.03){float az=atan(d.x,-d.z),sea=smoothstep(.10,.42,az)*smoothstep(2.9,2.4,az);if(sea>0.){vec2 p=vec2(az,s)*44.;p.y+=.25;float lod=max(log2(uCp*44./(25./96.)),0.),a=tower(p,lod)-1.2*(1.-sea);
    if(a>0.){float am=atan(M.x,-M.z);vec2 m=vec2(am,M.y)*44.-p;float ml=length(m);m/=ml;float li=clamp((a-tower(p+m*.55,lod))*1.5+.10,0.,1.),lt2=clamp((a-tower(p+vec2(-.5,.12),lod))*1.4,0.,1.),a2=smoothstep(0.,.16,a)*smoothstep(.2,1.3,p.y);
     vec3 c=D(54.,62.,112.)*(.70+.75*smoothstep(.5,5.5,p.y))+mc*li*(.17+.42*exp(-ml/10.))+D(196.,112.,132.)*lt2*.42*smoothstep(1.3,.3,az);c=mix(c,sky,.16+.76*exp(-max(p.y-.4,0.)*.75));L+=T*a2*c;T*=1.-a2;}}}
  float up=smoothstep(-.012,.012,s);L*=up;T=mix(1.,T,up);}
 o=vec4(L,T);oD=vec4(D2,0.,1.);}`;
// ---- the moon's face, baked once: the near side as it is seen from the north, its north up. Seas, craters and bright rays; the light stands a little to the west of us, so the other edge sinks into shadow
const FS_NMOON=()=>{const v=(b,l)=>{const p=b*PI/180,q=l*PI/180;return[Math.cos(p)*Math.sin(q),Math.sin(p),Math.cos(p)*Math.cos(q)];},f=x=>x.toFixed(4),
  seas=[[33,-16,17,1],[28,17,10.5,1.05],[9,28,12,1.05],[3,37,9,1],[17,59,7.4,1.05],[-6,51,10,.9],[-14,53,5,.8],[-15,35,5.4,.85],[-21,-15,10,.85],[-17,-24,7,.85],[-24,-39,6.4,1],[-10,-23,8,.9],[30,-52,12,.9],[16,-57,13,.95],[3,-50,12,.95],[-8,-46,9,.85],[7,-31,8,.8],[57,-34,6,.75],[58,-14,6,.75],[57,6,6,.75],[54,24,6,.7],[13,4,4.6,.8],[2,0,4,.6],[54,-57,6,.7],[13,84,6,.6],[-1,86,6,.6],[38,30,4,.5],[-45,86,8,.4]],
  rays=[[-43,-11,1.,1.5,.055],[10,-20,.62,.42,.060],[8,-38,.55,.30,.030],[24,-47,.60,.28,.026],[16,47,.55,.22,.020],[-9,61,.45,.30,.070],[-8,31,.0,.2,.050],[-22,-68,.5,.26,.03],[36,-73,.4,.25,.03],[46,39,.42,.24,.036],[-32,49,.45,.3,.03],[22,-9,.0,.2,.04]];
 return G_NOISE+`in vec2 uv;out vec4 o;
const vec4 SE[${seas.length}]=vec4[](${seas.map(q=>`vec4(${v(q[0],q[1]).map(f)},${f(q[2]*PI/180)})`)});const float SW[${seas.length}]=float[](${seas.map(q=>f(q[3]))});
const vec4 RA[${rays.length}]=vec4[](${rays.map(q=>`vec4(${v(q[0],q[1]).map(f)},${f(q[2])})`)});const vec2 RB[${rays.length}]=vec2[](${rays.map(q=>`vec2(${f(q[3])},${f(q[4])})`)});
float n3v(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec3 c=ivec3(i)+64;float a=mix(mix(mix(h13(c),h13(c+ivec3(1,0,0)),f.x),mix(h13(c+ivec3(0,1,0)),h13(c+ivec3(1,1,0)),f.x),f.y),mix(mix(h13(c+ivec3(0,0,1)),h13(c+ivec3(1,0,1)),f.x),mix(h13(c+ivec3(0,1,1)),h13(c+ivec3(1,1,1)),f.x),f.y),f.z);return a;}
float f3(vec3 p,int n){float a=.5,s=0.,w=0.;for(int i=0;i<n;i++){s+=a*n3v(p);w+=a;a*=.55;p=p*2.07+3.1;}return s/w;}
// round bowls with a rim: slope of the ground (xyz) and brightness (w)
vec4 bowls(vec3 v,float n,float big){ivec3 i=ivec3(floor(v*n));vec4 r=vec4(0.);for(int k=0;k<27;k++){ivec3 c=i+ivec3(k%3,k/3%3,k/9)-1;float a=h13(c+ivec3(64)),b=h13(c+ivec3(164,64,64)),e=h13(c+ivec3(64,264,64)),g=h13(c+ivec3(64,64,364));vec3 q=(vec3(c)+vec3(a,b,e))/n;float l=length(q);if(abs(l-1.)>.45/n)continue;q/=l;float R=(.10+.34*g*g)*big/n;vec3 t=v-q;float x=length(t)/R;if(x>2.2)continue;
  float dh=x<1.?2.2*x:-3.2*exp(-(x-1.)*3.6);r.xyz+=t/max(length(t),1e-4)*dh;r.w+=(x<1.?-.10*(1.-x*x):0.)+.26*exp(-(x-1.)*(x-1.)*14.)+.09*exp(-x*1.6)*step(.72,a);}return r;}
void main(){vec2 p=(uv*2.-1.)*1.04;float r=length(p),z2=1.-r*r;vec3 v=vec3(p,sqrt(max(z2,0.)));if(z2<=0.)v=normalize(vec3(p,.02));
 vec3 w=v+(vec3(f3(v*3.4,5),f3(v*3.4+11.,5),f3(v*3.4+23.,5))-.5)*.30+(vec3(f3(v*17.,3),f3(v*17.+11.,3),f3(v*17.+23.,3))-.5)*.05;float m=0.;for(int i=0;i<${seas.length};i++){float a=acos(clamp(dot(normalize(w),SE[i].xyz),-1.,1.))/SE[i].w;float k=smoothstep(1.32,.62,a)*SW[i];m=1.-(1.-m)*(1.-k*.92);}m*=.72+.56*f3(v*7.+31.,4);
 float nl=f3(v*9.+5.,5),ns=f3(v*26.+1.,4);float al=mix(.90+.34*(nl-.5)+.24*(ns-.5),.53+.24*(nl-.5)+.12*(ns-.5),clamp(m,0.,1.));
 vec4 b1=bowls(v,5.,.8),b2=bowls(v,11.,.95),b3=bowls(v,23.,1.);float hi=1.-.72*clamp(m,0.,1.);vec3 sl=(b1.xyz*.55*hi+b2.xyz*.50*hi+b3.xyz*.36*mix(1.,hi,.7));al*=1.+(b1.w*.5*hi+b2.w*.55*hi+b3.w*.5);
 for(int i=0;i<${rays.length};i++){vec3 c=RA[i].xyz;float a=acos(clamp(dot(v,c),-1.,1.)),R=RB[i].y;vec3 e=normalize(cross(vec3(0.,1.,0.),c)),g=cross(c,e);float an=atan(dot(v,g),dot(v,e));
  float st=0.;for(int k=0;k<3;k++){float q=an/6.2831853*(9.+float(k)*8.)+float(i)*7.3;float x=fract(q),id=floor(q);int n9=9+k*8;float j=h12(ivec2(int(mod(id,float(n9))),i*5+k));st+=pow(max(1.-abs(x-.5)*2.*(1.2+j),0.),2.)*step(.35,j)*smoothstep(RB[i].x*(.35+j),0.,a)*(.6+.8*n3v(v*40.));}
  float al2=RA[i].w*(st*.30*smoothstep(R*.9,R*1.5,a)+.42*exp(-pow(max(a/R-1.,0.)*.95,1.3))*smoothstep(R*.55,R*.9,a));al=mix(al,1.16,clamp(al2,0.,.85));
  float x=a/R;if(x<2.){al*=1.-.12*smoothstep(1.,.6,x);sl+=(v-c)/max(a,1e-3)*(x<1.?1.3*x:-1.6*exp(-(x-1.)*4.));}}
 for(int i=0;i<2;i++){vec3 c=i==0?vec3(${v(52,-9).map(f)}):vec3(${v(-5,-68).map(f)});float a=acos(clamp(dot(v,c),-1.,1.));al=mix(al,.42,smoothstep(.034,.026,a)*.9);}
 vec3 L=normalize(vec3(-.27,.10,1.)),n=normalize(v-(sl-v*dot(sl,v))*.17);float mu=max(dot(n,L),0.),me=max(dot(v,L),0.);
 float sh=mix(mu/(mu+max(v.z,.05))*2.,mu,.45);sh=min(sh,1.2)*smoothstep(.0,.30,me);
 // Two ivory washes on the moon's face, a thinner one over the seas.
 float plains=.54+.225*smoothstep(.56,.65,al)+.18*smoothstep(.81,.91,al);
 al=mix(al,plains,.64);
 o=vec4(vec3(al*sh),1.);o.g=al;o.b=me;}`;};
// ---- the milky way, baked once as a strip along its middle: 0 to 120 degrees from the horizon up (x), 35 degrees to both sides (y). Star clouds, the bulge at the middle of the galaxy, lanes of dust, dust of stars
const FS_NWAY=()=>G_NOISE+`in vec2 uv;out vec4 o;
float fb(vec2 p,int n){float a=.5,s=0.,w=0.;for(int i=0;i<n;i++){s+=a*n2(p);w+=a;a*=.56;p=mat2(1.62,1.18,-1.18,1.62)*p+3.7;}return s/w;}
float rg(vec2 p,int n){float a=.5,s=0.,w=0.;for(int i=0;i<n;i++){float x=1.-abs(n2(p)*2.-1.);s+=a*x*x;w+=a;a*=.55;p=mat2(1.62,1.18,-1.18,1.62)*p+7.1;}return s/w;}
float gs(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return exp(-dot(p,p));}
void main(){float l=uv.x*130.-10.+(${CSKY.SL.toFixed(1)}),b=(uv.y-.5)*70.;vec2 p=vec2(l,b),q=p+(vec2(fb(p*.11,4),fb(p*.11+9.,4))-.5)*7.;
 float wd=mix(6.2,9.,smoothstep(40.,8.,abs(l))),dk=exp(-pow(abs(q.y+.8)/wd,1.35)),br=mix(.42,1.,exp(-l*l/1500.))+.40*gs(vec2(l,0.),vec2(76.,0.),vec2(15.,1.));
 float bu=gs(q,vec2(1.,-2.),vec2(12.,8.5)),cl=.9*gs(q,vec2(3.,-4.),vec2(5.,3.2))+.8*gs(q,vec2(12.6,-1.6),vec2(2.2,1.5))+1.0*gs(q,vec2(27.,-2.8),vec2(5.,3.))+.7*gs(q,vec2(70.,2.),vec2(9.,4.))+.4*gs(q,vec2(43.,-4.),vec2(8.,3.));
 float s=(dk*br*.62+bu*.72+cl*.42)*(.55+.9*fb(p*.23+4.,5));
 // dust: a lane along the middle that forks towards the north side, torn into threads
 float ce=1.4+2.0*sin(l*.075+.6)+1.6*(fb(vec2(l*.14,3.),3)-.5)*2.,ln=exp(-pow(abs(q.y-ce)/3.0,1.8)),fk=exp(-pow(abs(q.y-ce-4.6-l*.03)/3.2,2.))*smoothstep(55.,8.,abs(l-2.)),th=rg(q*vec2(.115,.15)+2.,3),dn=fb(q*.33+17.,4);
 float ta=(ln*1.7+fk*1.05)*smoothstep(.16,.86,dn*.84+th*.30)*2.0+exp(-pow(abs(q.y-1.)/9.,2.))*smoothstep(.50,.98,th)*.40;
 float dim=exp(-ta*.62);vec3 c=mix(vec3(.70,.80,1.08),vec3(1.08,.93,.78),clamp(bu*1.1+.35*cl,0.,1.))*s*dim;c+=vec3(.20,.085,.060)*s*(1.-dim)*.34;   // the edges of the dust glow brown
 // glowing gas: small rose spots
 c+=vec3(1.,.30,.46)*(gs(p,vec2(6.,-1.3),vec2(.9,.6))+.7*gs(p,vec2(15.1,-.7),vec2(.55,.5))+.6*gs(p,vec2(17.,.8),vec2(.6,.6))+.6*gs(p,vec2(85.,-1.),vec2(1.3,1.1))+.35*gs(p,vec2(78.5,1.),vec2(2.2,1.6))+.4*gs(p,vec2(-7.,.8),vec2(1.,.8)))*.30;
 // the innumerable: fine grains, denser where the band is bright
 float gr=0.;for(int k=0;k<3;k++){float fr=k==0?5.2:k==1?3.1:1.7;vec2 x=p*fr;ivec2 i=ivec2(floor(x))+4096;vec2 f=fract(x);float a=h12(i+k*331),e=h12(i+ivec2(977,0)+k*331),g=h12(i+ivec2(0,653)+k*331);vec2 d=(f-vec2(.25)-.5*vec2(a,e))/fr*11.;gr+=exp(-dot(d,d)*1.5)*step(1.-(.10+.62*clamp(s*dim,0.,1.)),g)*(.35+1.1*pow(h12(i+ivec2(313,771)+k),4.))*(k==0?.55:k==1?.8:1.15);}
 c+=vec3(.92,.96,1.08)*gr*(.10+.34*clamp(s*dim,0.,1.2));
 vec2 e=smoothstep(vec2(0.),vec2(.05,.16),uv)*smoothstep(vec2(0.),vec2(.05,.16),1.-uv);o=vec4(c*e.x*e.y,1.);}`;
// ---- sky, moon and what lies over them
const FS_NSKY=()=>CITYFS+G_NSKY+`in vec2 uv;uniform mat4 uVP,uPVP;uniform sampler2D uCl,uCd,uFace,uWay;uniform float uTear,uPx1;uniform float uJ;uniform vec4 uFc,uSa,uSb;uniform vec3 uGa,uGu,uGn;
// enlarged with a smooth curve (cubic) instead of straight lines: nothing jumps from pixel to pixel
vec4 soft(sampler2D t,vec2 uv){vec2 z=vec2(textureSize(t,0)),p=uv*z-.5,f=fract(p);p=floor(p);vec2 f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,g1=1.-w0-w1,g0=w0+w1,a=(p-.5+w1/g0)/z,b=(p+1.5+w3/g1)/z;
 return g0.y*(g0.x*textureLod(t,a,0.)+g1.x*textureLod(t,vec2(b.x,a.y),0.))+g1.y*(g0.x*textureLod(t,vec2(a.x,b.y),0.)+g1.x*textureLod(t,b,0.));}
// a searchlight from a roof: how near the ray of sight passes to its beam
vec3 beam(vec3 d,vec3 o,float a,float tilt,vec3 col){vec3 b=normalize(vec3(sin(a)*tilt,1.,cos(a)*tilt)),w=uEye-o;float e=dot(d,b),dn=max(1.-e*e,1e-3),s=max((dot(b,w)-e*dot(d,w))/dn,0.),t=max(e*s-dot(d,w),0.);
 float r=length(uEye+d*t-o-b*s),wd=2.2+s*.026;if(s<=0.||r>wd*7.)return vec3(0.);return col*(exp(-r*r/(wd*wd))+.22*exp(-r*r/(wd*wd*8.)))*(.25*exp(-s/90.)+.75*exp(-s/420.))*smoothstep(0.,60.,s)*(.8+.4*n2(vec2(s*.012-uSk*.5,a*9.)));}
// the torn edges of the near clouds: what the coarse steps of the ray cannot see is laid in here, at the size of the picture, with fine noise that is fixed to the cloud: it hangs at the middle height of its layer and
// drifts with it. The low rags take it from the plane they lie in, long and combed; the heaps from the direction in which the place of the cloud is seen from the middle of the town, so that their knobs are round
vec4 torn(vec4 cl,vec3 d){vec2 w=textureLod(uCd,uv,0.).xy;if(w.y<.004||cl.a>.997||d.y<.03)return cl;float lo=smoothstep(2250.,1750.,uEye.y+w.x/w.y*1000.*d.y),n=0.;vec2 z=vec2(uSk*.004,uSk*.007);
 if(lo>0.){float H=1150.-uEye.y,t=2.*H/(d.y+sqrt(d.y*d.y+2.*H/6.371e6)),px=t*uPx1*96./pow(d.y,.75);vec3 p=vec3(uEye.xz+d.xz*t+vec2(26.,17.)*uSk,d.y*t*.5).xzy;vec4 a=textureLod(uNoise,p/2100.+vec3(0.,z.x,.2),max(log2(px/2100.),0.)),b=textureLod(uNoise,p/620.+vec3(.3,z.y,.6),max(log2(px/620.),0.));
  n+=lo*((a.r-.45)*.55+(a.b-.5)*.75+(a.a-.5)*.45+(b.r-.45)*.40+(b.b-.5)*.40+(b.a-.5)*.25);}
 if(lo<1.){float H=2950.-uEye.y,t=2.*H/(d.y+sqrt(d.y*d.y+2.*H/6.371e6));vec3 p=normalize(vec3(uEye.xz+d.xz*t+vec2(31.,-19.)*(uSk-155.)-vec2(-330.,120.),2850.).xzy);float px=uPx1*96.;
  vec4 a=textureLod(uNoise,p/.36+vec3(0.,z.x,.2),max(log2(px/.36),0.)),b=textureLod(uNoise,p/.115+vec3(.3,z.y,.6),max(log2(px/.115),0.));n+=(1.-lo)*((a.r-.52)*1.0+(a.g-.5)*.35+(b.r-.52)*.55+(b.a-.5)*.25)*.9;}
 n*=uTear*smoothstep(.03,.10,d.y);
 float A=1.-cl.a,sh=min(w.y/max(A,1e-3),1.),ta=-log(max(cl.a,.002)),A2=1.-exp(-ta*exp(clamp(n*5.5-.1,-3.,2.)*sh));return vec4(cl.rgb*A2/max(A,1e-3)*(1.+n*.7*sh*A),1.-A2);}
void main(){vec3 d=skyRay(uv),dw=fwidth(d);float h=d.y;vec3 c=csky(d)*mix(1.,.72,smoothstep(.04,.50,h));   // clouds, stars and milky way bring light of their own: the night behind them is that much darker
 vec4 cl=soft(uCl,uv);if(uTear>0.)cl=torn(cl,d);
 vec3 mq=moonAt(uv,d);float far=mq.z;
 if(h>-.01){float clr=smoothstep(.015,.30,h)*(1.-.92*exp(-max(far-1.,0.)*.42))*(1.-.55*pow(max(dot(normalize(d.xz+1e-5),normalize(WEST.xz)),0.),2.)*smoothstep(.5,.1,h));   // how clear the sky is: haze, moon and last light take the stars away
  float gs=degrees(atan(dot(d,uGu),dot(d,uGa))),gb=degrees(asin(clamp(dot(d,uGn),-1.,1.)));vec2 g=vec2((gs+10.)/130.,gb/70.+.5);if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.&&clr>0.){vec3 w=soft(uWay,g).rgb*vec3(.74,.72,.94)*.27;float l=dot(w,vec3(.3,.5,.2));
   // the bright band shines through what hangs in front of it
   {float t=mix(cl.a,1.,.45*smoothstep(.03,.13,l)*clr);cl=vec4(cl.rgb*(1.-t)/max(1.-cl.a,1e-3),t);}c+=w*min(pow(l/.15,.55),1.1)*.88*clr;}
  vec2 mw=fwidth(mq.xy);float on=clamp((1.-length(mq.xy))*1.4/(mw.x+mw.y+1e-4)+.5,0.,1.);if(uMd.w<.5&&dot(d,uMoon)<.5)on=0.;vec3 f=vec3(0.);vec2 q=mat2(.80,-.60,.60,.80)*mq.xy/2.08,qx=dFdx(q),qy=dFdy(q);if(on>0.)f=textureGrad(uFace,q+.5,qx,qy).rgb;
  c+=mix(vec3(1.12,.81,.52),vec3(1.17,1.03,.78),smoothstep(.4,.95,f.g))*(f.r*f.r*.52+f.r*.25)*on;
  c+=D(206.,212.,236.)*(.13*exp(-max(far-1.,0.)*2.4)+.045*exp(-max(far-1.,0.)*.55))*(1.-on*.9*smoothstep(.0,.45,f.b));
  c=c*cl.a+cl.rgb;
  if(uJ>.5){float az=atan(d.x,-d.z),st=smoothstep(.17,.015,h)*smoothstep(-.02,.01,h),fh=fwidth(h);
   // haze lies in layers over the horizon, and the light of the town stands in it; behind the cape shines the next town, and far out lies another coast
   if(st>0.)c*=1.+.26*st*(n2(vec2(az*1.3+3.,h*52.+n2(vec2(az*3.,h*14.))*1.7))-.5);
   float t2=(az+.72)/.62;c+=D(98.,70.,74.)*.30*exp(-max(h,0.)*5.5)*exp(-t2*t2);float t1=(az-uFc.x)/.085;c+=vec3(1.,.58,.34)*.085*exp(-t1*t1)*exp(-abs(h)*34.);
   float w=(az-uFc.y)/uFc.z;if(abs(w)<1.&&h<.05){float top=.0215*(1.-w*w)*(.25+.95*n2(vec2(w*2.6+7.,2.))+.34*n2(vec2(w*8.,5.))+.12*n2(vec2(w*23.,9.)))-.004-.010*w*w*w*w,e=1.5*fh+1e-5;c=mix(c,D(52.,60.,106.),.62*smoothstep(e,-e,h-top));c+=vec3(1.,.62,.36)*.030*(1.-w*w)*exp(-max(h-top,0.)*90.);}
   if(uSa.w>0.){vec3 ab=uSb.xyz-uSa.xyz,r=d-uSa.xyz;float u=clamp(dot(r,ab)/dot(ab,ab),0.,1.),q=u<=0.||u>=1.?length(r-ab*u):abs(dot(d,normalize(cross(uSa.xyz,uSb.xyz)))),px=length(dw)*.70;float wd=max(uSb.w*(.35+.65*u),px);c+=mix(vec3(.62,.80,1.05),vec3(1.05,1.02,.92),u*u)*uSa.w*u*u*exp(-q*q/(wd*wd))*(uSb.w/wd+.35)*cl.a;}}
  if(uJ>.5&&h>0.){vec3 bc=D(206.,210.,232.)*.085;c+=(beam(d,vec3(-260.,40.,-420.),uSk*.23,.55,bc)+beam(d,vec3(-330.,40.,180.),uSk*.19+2.3,.48,bc)+beam(d,vec3(-210.,40.,760.),-uSk*.21+4.1,.6,bc*.8+D(60.,30.,20.)*.2))*(.65+.35*(1.-cl.a));}}
 // where land and sea end below the horizon: far ground through the air, never the sky
 if(uShy==0.){float up=smoothstep(150.,420.,uEye.y);c=mix(c,mix(cair(D(34.,36.,66.),uEye+d*14000.),D(70.,68.,122.)*.85,up),smoothstep(mix(-.015,.012,up),mix(-.07,-.022,up),h));}
 o=vec4(c,1.);vec4 a=uVP*vec4(d,0.),b=uPVP*vec4(d,0.);vel=vec4((a.xy/a.w-b.xy/b.w)*.5,9000.,1.);}`;
// ---- the stars: about 200 of the real bright ones in their places and colours, and thousands of faint ones, denser along the milky way and never even. Each is a soft point of light, wide enough to lie still
// (one is left out: the fainter of the close pair in the tail of the scorpion. Over the farm the two stood exactly one above the other, like a small lamp)
const NSTAR=[[16.490,-26.43,1.06,1.8],[17.560,-37.10,1.62,-.2],[17.622,-43,1.86,.4],[16.006,-22.62,2.29,-.1],[16.836,-34.29,2.29,1.15],[17.708,-39.03,2.39,-.2],[16.091,-19.81,2.56,-.1],[16.598,-28.22,2.82,-.2],[16.353,-25.59,2.9,.1],[15.981,-26.11,2.89,-.2],[17.793,-40.13,3.03,.5],[16.864,-38.05,3.04,-.2],[17.831,-37.04,3.21,1.2],[17.203,-43.24,3.33,.4],[16.910,-42.36,3.62,1.4],
[18.403,-34.38,1.85,0],[18.921,-26.3,2.05,-.2],[19.044,-29.88,2.59,.1],[18.350,-29.83,2.7,1.4],[18.466,-25.42,2.81,1],[19.163,-21.02,2.89,.3],[18.097,-30.42,2.99,1],[18.761,-26.99,3.17,-.1],[19.116,-27.67,3.32,1.2],[18.294,-36.76,3.11,1.5],[18.962,-21.11,3.51,1.2],[19.078,-21.74,3.77,1],[18.229,-21.06,3.86,.2],[19.361,-17.85,3.93,.2],
[17.582,12.56,2.08,.1],[17.173,-15.72,2.43,.1],[16.619,-10.57,2.56,0],[16.239,-3.69,2.74,1.6],[17.725,4.57,2.77,1.2],[16.961,9.38,3.2,1.15],[16.305,-4.69,3.24,1],[17.367,-25,3.27,-.2],[17.984,-9.77,3.34,1],[17.798,2.71,3.75,0],[16.515,1.98,3.82,0],[18.123,9.56,3.73,.1],
[15.738,6.43,2.63,1.2],[18.355,-2.9,3.26,.9],[15.827,-3.43,3.53,0],[17.626,-15.4,3.54,.3],[18.937,4.2,4,.2],[15.77,15.42,3.67,.1],[15.847,4.48,3.71,.1],[15.58,10.54,3.8,.3],[18.587,-8.24,3.85,1.3],[18.786,-4.75,4.2,1.1],
[19.846,8.87,.77,.2],[19.771,10.61,2.72,1.5],[19.922,6.41,3.71,.9],[19.09,13.86,2.99,0],[20.188,-.82,3.23,-.1],[19.425,3.11,3.36,.3],[19.104,-4.88,3.43,-.1],[19.874,1.01,3.9,.6],[18.994,15.07,4.02,1.1],[20.626,14.6,3.63,.4],[20.661,15.91,3.77,0],[20.777,16.12,3.9,.8],[20.724,15.07,4.4,.3],[20.554,11.3,4,-.1],[19.979,19.49,3.47,1.6],[19.79,18.53,3.82,1.3],[19.668,18.01,4.37,.8],[19.684,17.48,4.37,1],
[18.616,38.78,.03,0],[18.835,33.36,3.45,0],[18.982,32.69,3.24,0],[18.908,36.9,4.3,1.6],[18.746,37.61,4.36,.2],[18.739,39.67,4.5,.2],[20.69,45.28,1.25,.1],[20.37,40.26,2.2,.7],[20.77,33.97,2.46,1],[19.75,45.13,2.87,0],[19.512,27.96,3.08,1.1],[21.216,30.23,3.2,1],[21.082,43.93,3.72,1.6],[21.247,38.05,3.72,.4],[19.495,51.73,3.79,.1],[19.285,53.37,3.77,1],[20.227,46.74,3.79,1.3],[19.938,35.08,3.89,1],[20.953,41.17,3.94,0],
[16.504,21.49,2.77,.9],[16.688,31.6,2.81,.6],[17.251,36.81,3.16,1.4],[17.251,24.84,3.14,.1],[17.774,27.72,3.42,.7],[16.715,38.92,3.53,.9],[17.963,29.25,3.7,.9],[16.365,19.15,3.75,.3],[17.658,46.01,3.8,-.2],[18.126,28.76,3.83,0],[17.005,30.93,3.92,0],[17.244,14.39,3.1,1.4],[17.938,37.25,3.86,1.3],[16.329,46.31,3.9,-.1],[15.578,26.71,2.23,0],[15.464,29.11,3.68,.3],[15.712,26.3,3.84,0],[15.549,31.36,4.14,-.1],[15.96,26.88,4.15,1.2],[15.827,26.07,4.6,.8],
[14.261,19.18,-.05,1.2],[14.75,27.07,2.37,1],[13.911,18.4,2.68,.6],[14.535,38.31,3.03,.2],[15.258,33.31,3.47,1],[15.032,40.39,3.5,1],[14.531,30.37,3.58,1.3],[15.283,-9.38,2.61,-.1],[14.848,-16.04,2.75,.1],[15.068,-25.28,3.29,1.7],[21.784,-16.13,2.87,.3],[20.35,-14.78,3.08,.8],[20.301,-12.54,3.57,.9],[21.668,-16.66,3.68,.3],[21.444,-22.41,3.74,1],[21.099,-17.23,4.07,0],[20.768,-25.27,4.1,.4],[20.864,-26.92,4.1,1.6],
[21.526,-5.57,2.91,.8],[22.096,-.32,2.96,1],[22.911,-15.82,3.27,.1],[20.795,-9.5,3.77,0],[22.877,-7.58,3.74,1.6],[22.48,-.02,3.65,.4],[22.361,-1.39,3.84,0],[22.961,-29.62,1.16,.1],[22.137,-46.96,1.74,-.1],[22.711,-46.88,2.1,1.6],[21.899,-37.36,3,-.1],[21.736,9.88,2.39,1.5],[23.079,15.21,2.49,0],[23.063,28.08,2.42,1.7],[.221,15.18,2.84,-.2],[22.717,30.22,2.94,.9],[22.691,10.83,3.4,-.1],[22.17,6.2,3.53,.1],[22.117,25.35,3.76,.4],[22.833,24.6,3.5,.9],[22.775,23.57,3.95,1],[.14,29.09,2.06,-.1],
[17.422,-55.53,2.85,1.5],[17.531,-49.88,2.95,-.2],[14.699,-47.39,2.3,-.2],[14.975,-43.13,2.68,-.2],[15.586,-41.17,2.78,-.2],[15.356,-40.65,3.22,-.2],[14.66,-60.83,-.27,.7],[14.064,-60.37,.61,-.2],[14.111,-36.37,2.06,1],[14.592,-42.16,2.31,-.2],[16.811,-69.03,1.92,1.4],[20.427,-56.74,1.94,-.1],[17.943,51.49,2.23,1.5],[17.507,52.3,2.79,1],[21.31,62.59,2.51,.2],[19.158,-37.9,4.11,0],[19.167,-39.34,4.11,1.2],[19.107,-37.06,4.2,.5],[19.139,-40.5,4.5,1.1]];
// colour of a star from its index (-.3 blue to 1.8 orange)
CSKY.tint=x=>{const t=min(1,max(0,(x+.3)/2.1)),A=[.72,.84,1.12],B=[1.,.98,.97],C=[1.18,.84,.52],m=(a,b,k)=>a.map((q,i)=>q+(b[i]-q)*k);return t<.38?m(A,B,t/.38):m(B,C,(t-.38)/.62);};
// how bright the milky way is at (longitude, latitude): for the number of the faint stars
CSKY.way=(l,b)=>exp(-((abs(b+.8)/(abs(l)<30?11:8))**1.4))*(.45+.55*exp(-l*l/1500));
CSKY.stars=()=>{const v=[];let s=20011;const R=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0;let t=Math.imul(s^s>>>13,3266489917);return((t^t>>>16)>>>0)/4294967296;};
 const put=(d,m,ci)=>{if(d[1]<-.02)return;const f=Math.pow(10,-.4*(m-4)),c=CSKY.tint(ci);v.push(d[0],d[1],d[2],f,c[0],c[1],c[2],m);};
 for(const q of NSTAR)put(CSKY.dir(q[0],q[1]),q[2],q[3]);
 put(CSKY.at(62.5,16.2),.1,.85);   // the evening's planet, over the sea to the right of the moon
 // small loose groups, so that they never lie evenly
 const G=[];for(let i=0;i<420;i++){const z=R()*1.02-.02,a=(R()*230-125)*PI/180,c=sqrt(1-z*z);G.push([sin(a)*c,z,-cos(a)*c,.015+.06*R()]);}
 for(let i=0,n=0;n<15000&&i<90000;i++){let d;if(R()<.34){const g=G[R()*G.length|0],r=g[3];d=V.norm([g[0]+(R()+R()-1)*r,g[1]+(R()+R()-1)*r,g[2]+(R()+R()-1)*r]);}else{const z=R()*1.02-.02,a=(R()*250-130)*PI/180,c=sqrt(max(0,1-z*z));d=[sin(a)*c,z,-cos(a)*c];}
  const b=Math.asin(V.dot(d,CSKY.N))*180/PI,l=Math.atan2(V.dot(d,CSKY.U),V.dot(d,CSKY.A))*180/PI+CSKY.SL,w=CSKY.way(l,b);if(R()>.30+.95*w)continue;n++;put(d,4.1+4.9*Math.pow(R(),.36),R()<.2?.9+.8*R():-.2+.9*R());}
 return new Float32Array(v);};
const VS_NSTAR=()=>`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec4 aD;layout(location=1)in vec4 aC;uniform mat4 uVP;uniform sampler2D uCl;uniform vec2 uRes;uniform vec4 uMd;uniform float uS,uLum;uniform vec3 uMoon;flat out vec3 vC;flat out float vS;flat out vec2 vF;uniform float uFi;
void main(){vF=vec2(0.);vec4 p=uVP*vec4(aD.xyz,0.);vec2 s=p.xy/p.w;float h=aD.y;if(p.w<=0.||max(abs(s.x),abs(s.y))>1.02||h<.005){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;vC=vec3(0.);vS=1.;return;}
 float far=acos(clamp(dot(aD.xyz,uMoon),-1.,1.))/${CSKY.R.toFixed(4)},w=max(dot(normalize(aD.xz),vec2(-.9565,-.2870)),0.);
 float k=exp(-.075/(h+.02))*smoothstep(1.02,1.12,far)*(1.-.90*exp(-max(far-1.,0.)*.42))*(1.-.5*w*w*smoothstep(.5,.1,h));k*=textureLod(uCl,s*.5+.5,0.).a;
 // bright ones are a little wider, all of them at least a pixel and a half: light kept
 float f=aD.w*k*uLum,g=uS*(1.+.30*smoothstep(1.,14.,aD.w)+.45*smoothstep(8.,40.,aD.w))*(1.+.55*smoothstep(.55,1.25,length(s*vec2(1.,.6))));vC=aC.rgb*f/(g*g);vS=g;vF=s*uRes*uFi*dot(s,s)*.125;gl_PointSize=ceil(g*5.6+2.*length(vF))+1.;if(f<.0012){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=vec4(s,1.,1.);}`;
// a light in the world (aP.w 1: a place, 0: a direction): x y z w, how bright, colour
const VS_NLIGHT=()=>`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;uniform mat4 uVP;uniform sampler2D uCl;uniform vec3 uEye;uniform float uS,uFi;uniform vec2 uRes;flat out vec3 vC;flat out float vS;flat out vec2 vF;
void main(){vF=vec2(0.);vec4 p=uVP*aP;vec2 s=p.xy/p.w;if(p.w<=0.||max(abs(s.x),abs(s.y))>1.02){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;vC=vec3(0.);vS=1.;return;}float l=length(aP.xyz-uEye),k=aP.w>.5?exp(-l/9000.)*(3000./max(l,3000.)):textureLod(uCl,s*.5+.5,0.).a;float g=uS*1.15;vC=aC.yzw*aC.x*k*.34/(g*g);vS=g;vF=s*uRes*uFi*dot(s,s)*.125;gl_PointSize=ceil(g*5.6+2.*length(vF))+1.;
 gl_Position=aP.w>.5?vec4(s,p.z/p.w-1e-5,1.):vec4(s,1.,1.);}`;
// the finish of the picture (FS_FINAL, uCA) pulls red inwards and pushes blue outwards towards the edge, which makes a coloured fringe on a point of light: vF (pixels) lays them the other way beforehand
const FS_NSTAR=`flat in vec3 vC;flat in float vS;flat in vec2 vF;layout(location=0)out vec4 o;layout(location=1)out vec4 vel;
void main(){vec2 d=(gl_PointCoord-.5)*(ceil(vS*5.6+2.*length(vF))+1.)/vS,e=vec2(vF.x,-vF.y)/vS,a=d-e,b=d+e;
 // A small four-point glint just on the brightest stars and beacons.
 vec2 q=abs(d);
 float hot=smoothstep(.35,1.1,max(vC.r,vC.b))*smoothstep(.9,1.4,vS);
 float ray=(1.-smoothstep(.01,.50,min(q.x,q.y)))*(1.-smoothstep(.7,2.76,max(q.x*.94,q.y)));
 o=vec4(vC*(exp(-vec3(dot(a,a),dot(d,d),dot(b,b))*.72)+hot*ray*.36),0.);vel=vec4(0.);}`;
// ships: [x, z at the 150th second of the sky, course (degrees), metres a second, lights along the deck, length]; aircraft: [azimuth, height, degrees a second, climb, second at which they stand there, light]
CSKY.SHIPS=[[3300,-6900,96,7,11,260],[5600,-4300,250,6,5,150],[2300,-8300,70,5,3,110],[7200,-3000,10,6,4,140],[4700,-7600,300,4,1,40],[6900,-5600,200,5,1,30],[1750,-5200,120,3,1,24],[8100,-900,330,6,3,120],[3900,-2900,80,3,1,18],[6300,900,20,5,3,120]];
CSKY.PLANES=[[-14,30,.42,.05,140,3.0],[52,26,-.30,-.03,150,2.6],[20,14.5,.26,.02,170,2.2]];
CITY.part.sky={init(){const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT);   // the farm by night may be the first to ask, in the middle of its picture
  this.p=new Prog('csky2',FS_NSKY(),VS_FSQ.replace(/gl_Position=[^;]*;/,m=>m+'gl_Position.z=gl_Position.w;'));this.pc=new Prog('ccloud',FS_NCLOUD());this.rt={};
  const bake=(w,h,fs,mips)=>{const r=new RT(w,h,1,{mips});r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(new Prog('cbake'+w,fs),{});gl.bindTexture(gl.TEXTURE_2D,r.tex[0]);if(mips)gl.generateMipmap(gl.TEXTURE_2D);return r.tex[0];};
  this.face=bake(640,640,FS_NMOON(),true);this.way=bake(1430,770,FS_NWAY(),false);const st=CSKY.stars();this.ns=st.length/8;this.sm=new Mesh(st,[4,4],null);this.ps=new Prog('cstar',FS_NSTAR,VS_NSTAR());
  this.wx=new RT(512,512,1,{mips:true,repeat:true});this.wx.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(new Prog('cweather',FS_NWX),{});gl.bindTexture(gl.TEXTURE_2D,this.wx.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...vp);},
 // how far away everything is that has been drawn into the target fb, as a picture that can be read
 deep(fb,vp){const w=vp[2],h=vp[3];let q=this.dz;if(!q||q.w!==w||q.h!==h){if(q){gl.deleteTexture(q.t);gl.deleteFramebuffer(q.fb);}q=this.dz={w,h,t:tex2D(w,h,gl.DEPTH_COMPONENT24,{nearest:1}),fb:gl.createFramebuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,q.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,q.t,0);}
  const r=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,q.fb);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,this.rt.main.fb);return q.t;},
 // the clouds for this eye, at a part of the size of the target that is bound; what the sky shader needs to tear their edges is put into U (also for the farm by night, 38z_night.js)
 // (how coarse: the water breaks the mirror image up anyway; in fast turns over the city the edges need the finer one to stay calm, from the race on (picture 4812) they do not)
 clouds(X,U){const fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),k=X.pass==='mirror'?6:vp[3]<=800?2:X.f>=4812?4:3,w=Math.ceil(vp[2]/k),h=Math.ceil(vp[3]/k),r=this.rt[X.pass]||=new RT(w,h,2);if(r.w!==w||r.h!==h)r.alloc(w,h);
  r.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(this.pc,{...U,uOpen:X.after?k:0,uDz:X.after?this.deep(fb,vp):this.wx.tex[0],uWx:this.wx.tex[0],uWo:CSKY.wo,uCp:2/(X.cam.F*h),uPan:0,uDrw:HOLE.drawn(X.f,X.cam.pos)});gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(vp[0],vp[1],vp[2],vp[3]);
  Object.assign(U,{uCd:r.tex[1],uTear:X.pass==='mirror'||X.cam.shy?0:1,uPx1:2/(X.cam.F*vp[3]),uFi:X.pass==='main'?GRADE0.ca:0,uRes:[vp[2],vp[3]]});return r.tex[0];},
 // in the picture itself the sky is drawn after everything solid (from glow), only where it is seen
 draw(X){if(X.pass==='main'){CSKY.seen=X.f;CSKY.deep=4000;if(!X.race&&!X.after)return;}gl.depthMask(false);gl.disable(gl.DEPTH_TEST);const U={...X.u,uAsp:X.cam.asp||ASP,uShy:X.cam.shy||0,uMoon:CITY.moon,...CSKY.disc(X.cam,X.cam.shy),uSk:CSKY.clock(X),uJ:JOURNEY?1:0,uGa:CSKY.A,uGu:CSKY.U,uGn:CSKY.N,...CSKY.fall(CSKY.clock(X)*FPS),...CSKY.coast(X.cam.pos)};const cl=this.clouds(X,U);if(X.after){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);}fsq(this.p,{...U,...(X.pass==='mirror'?{uMd:[U.uMd[0],U.uMd[1],U.uMd[2]*CSKY.R/.0145,U.uMd[3]],uSa:[0,0,0,0]}:0),uCl:cl,uFace:this.face,uWay:this.way});
  if(X.pass!=='mirror'&&!X.cam.shy){const vp=gl.getParameter(gl.VIEWPORT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);this.ps.use({...U,uCl:cl,uS:max(.80,.80*vp[3]/1080),uLum:.11,uFi:X.pass==='main'?GRADE0.ca:0,uRes:[vp[2],vp[3]]});this.sm.draw(gl.POINTS);gl.disable(gl.BLEND);}gl.enable(gl.DEPTH_TEST);gl.depthMask(true);},
 // lights a long way off, all of them steady: ships on their way along the horizon, a liner, aircraft high up
 glow(X){if(X.pass==='main'&&!X.race){this.draw({...X,after:1});gl.enable(gl.DEPTH_TEST);gl.depthMask(false);}if(!JOURNEY||X.pass!=='main'&&X.pass!=='glass'||X.cam.shy)return;const t=CSKY.clock(X),v=[],W_=[1.,.66,.34],put=(x,y,z,w,f,c)=>v.push(x,y,z,w,f,...c);
  if(!X.race)for(const[x0,z0,hd,sp,n,l]of CSKY.SHIPS){const a=rad(hd),dx=sin(a),dz=-cos(a),x=x0+dx*sp*(t-150),z=z0+dz*sp*(t-150);for(let i=0;i<n;i++){const u=n>1?i/(n-1)-.5:0,r=hash1(i*12.9+x0);put(x+dx*l*u,(n>3?14+9*(i%3)*(1-abs(u)*1.4):12)+3*r,z+dz*l*u,1,n>3?.34+.5*r:.6,W_);}
   put(x+dx*l*.30,n>3?46:26,z+dz*l*.30,1,1.1,[1.,.90,.74]);put(x+dx*l*.42,12,z+dz*l*.42,1,.55,hd>0&&hd<180?[.25,1.,.55]:[1.,.22,.16]);}
  for(const[az,el,va,ve,t0,f]of CSKY.PLANES){const d=CSKY.at(az+va*(t-t0),el+ve*(t-t0)),e=CSKY.at(az+va*(t-t0)+.10,el+ve*(t-t0)-.03);put(...d,0,f,[1.,.96,.88]);put(...e,0,f*.35,[1.,.30,.22]);}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const q=this.pl||=new Prog('clight0',FS_NSTAR,VS_NLIGHT()),vp=gl.getParameter(gl.VIEWPORT);q.use({...X.u,uCl:this.rt[X.pass].tex[0],uS:max(.80,.80*vp[3]/1080),uFi:X.pass==='main'?GRADE0.ca:0,uRes:[vp[2],vp[3]]});
  if(!this.lv){this.lv=gl.createVertexArray();this.lb=gl.createBuffer();gl.bindVertexArray(this.lv);gl.bindBuffer(gl.ARRAY_BUFFER,this.lb);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);}}
  gl.bindVertexArray(this.lv);gl.bindBuffer(gl.ARRAY_BUFFER,this.lb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,v.length/8);gl.bindVertexArray(null);gl.disable(gl.BLEND);}};
