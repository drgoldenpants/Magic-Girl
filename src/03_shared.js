// ---------- shared GPU resources: tiling noise volume, panorama baker, display-referred colour helper ----------
// D(r,g,b): scene-linear value that the filmic curve maps back to the given 8-bit display colour.
const invTM=y=>{y=min(y,.985);const a=2.43*y-2.51,b=.59*y-.03,c=.14*y;return(-b-sqrt(max(0,b*b-4*a*c)))/(2*a);};
const D=(r,g,b,k=1)=>[r,g,b].map(v=>k*invTM(Math.pow(v/255,2.2)));
let NOISE3;
const FS_VOL=`in vec2 uv;out vec4 o;uniform float uZ,uN;
float hh(ivec3 p,int m){p=((p%m)+m)%m;uint n=uint(p.x)*1597334673u^uint(p.y+m*7)*3812015801u^uint(p.z+m*13)*2798796415u;n=(n^(n>>15))*2246822519u;return float((n^(n>>13))>>8)*5.9604645e-8;}
float vn(vec3 x,int m){vec3 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);ivec3 p=ivec3(i);
return mix(mix(mix(hh(p,m),hh(p+ivec3(1,0,0),m),f.x),mix(hh(p+ivec3(0,1,0),m),hh(p+ivec3(1,1,0),m),f.x),f.y),mix(mix(hh(p+ivec3(0,0,1),m),hh(p+ivec3(1,0,1),m),f.x),mix(hh(p+ivec3(0,1,1),m),hh(p+ivec3(1,1,1),m),f.x),f.y),f.z);}
float wo(vec3 x,int m){ivec3 p=ivec3(floor(x));vec3 f=fract(x);float a=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec3 q=p+ivec3(i,j,k);vec3 r=vec3(i,j,k)+vec3(hh(q,m),hh(q+ivec3(m*31+1,2,5),m+0),hh(q.zxy+ivec3(3,m*17+7,1),m))-f;a=min(a,dot(r,r));}return 1.-min(1.,sqrt(a));}
void main(){vec3 p=vec3(uv,uZ);float w1=wo(p*4.,4)*.625+wo(p*8.,8)*.25+wo(p*16.,16)*.125,w2=wo(p*12.,12)*.6+wo(p*24.,24)*.4;
 float v=vn(p*4.,4)*.5+vn(p*8.,8)*.27+vn(p*16.,16)*.14+vn(p*32.,32)*.09,v2=vn(p*20.,20)*.6+vn(p*40.,40)*.4;o=vec4(w1,w2,v,v2);}`;
function initShared(){const n=QUAL<1?64:96;NOISE3=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,NOISE3);gl.texStorage3D(gl.TEXTURE_3D,Math.floor(Math.log2(n))+1,gl.RGBA8,n,n,n);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,n,n);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const pr=new Prog('vol',FS_VOL);
 for(let z=0;z<n;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,NOISE3,0,z);fsq(pr,{uZ:(z+.5)/n});}
 gl.bindTexture(gl.TEXTURE_3D,NOISE3);gl.generateMipmap(gl.TEXTURE_3D);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(const a of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,a,gl.REPEAT);}
// Renders a panorama in horizontal strips so slow GPUs never hit a watchdog.
function bakePano(prog,w,h,range,uni,strips=24){const rt=new RT(w,h,1,{mips:true});rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.enable(gl.SCISSOR_TEST);const s=Math.ceil(h/strips);
 for(let y=0;y<h;y+=s){gl.scissor(0,y,w,s);fsq(prog,{...uni,uPanoR:range,uNoise:NOISE3});gl.flush();}gl.disable(gl.SCISSOR_TEST);gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return{tex:rt.tex[0],range};}
const rad=d=>d*PI/180, azel=(az,el)=>[sin(rad(az))*cos(rad(el)),sin(rad(el)),-cos(rad(az))*cos(rad(el))];
// Cumulus: smooth union of puffs, displaced by billowy Worley noise. Shape comes from the noise, shading mostly from
// the smooth volume underneath, which gives broad soft forms with crisp lit rims instead of an even popcorn texture.
const G_CUM=`uniform sampler3D uNoise;uniform vec4 uPuff[64];uniform int uNP;uniform float uPN,uPSoft;
vec4 pa[30];int na=0;float pr=1.,dpt=0.;
void pick(vec3 d,float m){na=0;dpt=-9.;for(int i=0;i<uNP;i++){vec3 c=uPuff[i].xyz;float t=max(dot(c,d),0.);vec3 q=c-d*t;float r=uPuff[i].w+m;if(dot(q,q)<r*r&&na<30)pa[na++]=uPuff[i];float e=uPuff[i].w-length(q),h=max(.35-abs(dpt-e),0.)/.35;dpt=max(dpt,e)+h*h*.0875;}}
float puffs(vec3 p){float d=1e3;for(int i=0;i<na;i++){vec4 s=pa[i];float e=length(p-s.xyz)-s.w;if(e<d)pr=s.w;float h=max(uPSoft-abs(d-e),0.)/uPSoft;d=min(d,e)-h*h*uPSoft*.25;}return d;}
float bill(vec3 p,float lod){vec4 a=textureLod(uNoise,p*uPN+.13,lod);return(a.r-.47)*1.05+(a.b-.5)*.42;}
float bilf(vec3 p){vec3 q=p*uPN;vec4 b=textureLod(uNoise,q*2.45+.3,0.),c=textureLod(uNoise,q*6.3+.71,0.);return(b.r-.47)*.42+(c.r-.47)*.19+(c.g-.5)*.08;}
// d ray, Lp position of the key light, Ls its bias, SH/SL/LI shaded, low and lit display colours, RM rim light, y0 height where bases dissolve, bk 1 = lit from behind
vec4 cumulus(vec3 d,vec3 Lp,vec3 Ls,vec3 SH,vec3 SL,vec3 LI,vec3 RM,float y0,float bk){pick(d,1.15);if(na==0)return vec4(0.);float dep=dpt;
 float near=1e3;for(int i=0;i<na;i++){vec3 c=pa[i].xyz;near=min(near,dot(c,d)-pa[i].w-.8);}
 float t=max(4.,near),T=1.;vec3 acc=vec3(0.);
 for(int i=0;i<190&&t<17.&&T>.01;i++){vec3 p=d*t;float b=puffs(p),am=clamp(pr*1.55,.30,1.);if(b>.62){t+=max(.06,(b-.55)*.85);continue;}
  float r1=bill(p,0.),s=r1*.62*am-b;if(s<-.34){t+=.09;continue;}float r2=bilf(p);s+=r2*1.0*am;
  if(s<-.05){t+=max(.03,-s*.35);continue;}
  float wisp=smoothstep(.52,.75,textureLod(uNoise,p*uPN*.55+.4,0.).b);float ds=smoothstep(-.03,mix(.05,.34,wisp),s)*smoothstep(y0-.35,y0+.30,p.y+.35*r1);float st=.034;
  if(ds>.004){vec2 e=vec2(.24,0.);vec3 n0=vec3(puffs(p+e.xyy)-puffs(p-e.xyy),puffs(p+e.yxy)-puffs(p-e.yxy),puffs(p+e.yyx)-puffs(p-e.yyx));n0=normalize(n0+1e-5);
   e.x=.075;vec3 g=vec3(bill(p+e.xyy,1.)-bill(p-e.xyy,1.),bill(p+e.yxy,1.)-bill(p-e.yxy,1.),bill(p+e.yyx,1.)-bill(p-e.yyx,1.))/.15;vec3 n1=normalize(n0-g*.42);
   e.x=.03;float f0=bilf(p);vec3 g2=vec3(bilf(p+e.xyy)-f0,bilf(p+e.yxy)-f0,bilf(p+e.yyx)-f0)/.03;vec3 n2=normalize(n1-g2*.16);
   vec3 L=normalize(normalize(Lp-p)+Ls);float k=mix(.42,.62,bk)*dot(n0,L)+mix(.36,.27,bk)*dot(n1,L)+mix(.30,.20,bk)*dot(n2,L);
   float oc=0.;for(int q=0;q<4;q++){float h=.22+.30*float(q)+.10*float(q*q);vec3 x=p+L*h;oc+=smoothstep(.12,-.40,puffs(x)-bill(x,1.)*.45)*(.40+.25*float(q));}
   float ao=smoothstep(-.40,.26,r1+r2*.8),lit,rim=0.;vec3 c;
   if(bk>.5){ // light comes through from behind: bright where the cloud is thin, smooth and shaded in the middle
    vec3 Ld=normalize(Lp-p),Lf=normalize(vec3(Ld.xy,.30));float sd=smoothstep(-.85,.75,dot(normalize(n0.xy+n1.xy*.5+1e-4),normalize(Ld.xy+1e-4)));
    float th=exp(-max(0.,dep+.22*r1+.30*r2)*7.5)*(.34+.66*sd),kf=smoothstep(.05,.95,.45*dot(n0,Lf)+.40*dot(n1,Lf)+.25*dot(n2,Lf));
    lit=clamp(th*1.10+kf*.34*exp(-oc*.55)*(.60+.40*ao),0.,1.);rim=th*th*sd;c=mix(mix(SL,SH,smoothstep(-.8,.7,n1.y+.35*(p.y-y0-1.)))*(.93+.07*ao+.05*k),LI,lit);}
   else{lit=smoothstep(-.35,.80,k)*(.25+.75*exp(-oc*.85))*(.45+.55*ao);c=mix(mix(SL,SH,smoothstep(-.7,.7,n1.y+.5*(p.y-y0-1.)))*(.84+.16*ao),LI,lit);rim=smoothstep(-.10,.30,puffs(p+normalize(Lp-p)*.34)-r1*.4)*smoothstep(-.9,.4,k)*(.35+.65*ao);}
   c=D(c.r,c.g,c.b)+RM*rim;
   float a=1.-exp(-ds*30.*st);acc+=T*a*c;T*=1.-a;}t+=st;}
 return vec4(acc,1.-T);}
`;
function puffList(list,dist){const o=new Float32Array(256);list.forEach((q,i)=>{const[az,el,r,dd]=q,d=dist*(dd||1),a=rad(az);o[i*4]=sin(a)*d;o[i*4+1]=Math.tan(rad(el))*d;o[i*4+2]=-cos(a)*d;o[i*4+3]=Math.tan(rad(r))*d;});return{uPuff:o,uNP:list.length};}
