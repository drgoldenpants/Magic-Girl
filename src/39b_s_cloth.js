// ---------- the city: cloth that hangs on lines (washing, pennants, banners). It hangs in folds, has hems, seams and patterns and stirs in the wind ----------
// One mesh for all of it, laid out once. The shape of a piece (shirt, trousers, sock ...) is cut out of its rectangle in the fragment shader,
// its edge and its patterns go over to their mean where they are finer than the pixels. What moves is a pure function of the time.
const CCLOTH=(()=>{
const NX=8,NY=10;
// shapes: 0 sheet or towel, 1 shirt, 2 trousers, 3 sock, 4 pennant, 5 banner with a pointed foot, 6 dress
// patterns: 0 plain, 1 stripes across, 2 stripes down, 3 checks, 4 dots, 5 a border band, 6 an emblem (banners)
const make=()=>({v:[],I:[],n:0});
// a piece between the two upper corners a and b, h metres down
const piece=(g,a,b,h,shape,col,col2,pat,seed)=>{const o=g.v.length/14,w=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const s=i/NX,t=j/NY;g.v.push(a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s, s*w,t*h,w,h, col[0],col[1],col[2], shape*8+pat,seed,(b[0]-a[0])/w,(b[2]-a[2])/w);}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const q=o+j*(NX+1)+i;g.I.push(q,q+1,q+NX+2,q,q+NX+2,q+NX+1);}
 g.col2=g.col2||[];for(let k=0;k<(NX+1)*(NY+1);k++)g.col2.push(col2[0],col2[1],col2[2]);};
const VS=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aU;layout(location=2)in vec3 aC;layout(location=3)in vec4 aK;layout(location=4)in vec3 aC2;
out vec3 vP,vN;out vec4 vU,vA,vB;flat out vec3 vC,vC2;flat out vec2 vK;out float vFold;
// where the cloth is, u metres along and v metres down
vec3 hang(float u,float v,float t,out float fold){float w=aU.z,h=aU.w,sd=aK.y,low=smoothstep(0.,.55,v),amp=min(.085,.035+.03*w);vec3 along=vec3(aK.z,0.,aK.w),nr=vec3(-aK.w,0.,aK.z);
 float f=.55*sin(u*(7.5+2.*fract(sd*.37))/max(.6,sqrt(w))+sd+v*.9)+.45*sin(u*15.3+sd*2.7-v*1.7)*.6;fold=f*(.35+.65*low);
 float wind=sin(t*1.7+sd+u*1.3+aP.x*.4)*.7+sin(t*3.3+sd*1.9+u*2.9)*.3;
 vec3 p=aP+along*(u-aU.x);p.y-=v;
 // the line sags a little between the pegs, the sides of the cloth draw in towards the foot
 float s=u/max(w,.01);p.y-=.045*w*sin(s*3.14159)*(1.-smoothstep(0.,.5,v))*.6;p+=along*(.5-s)*low*.07*w*(.5+.5*sin(v*2.3+sd));
 p+=nr*(amp*fold*(1.+low)+wind*.11*v*v/(v+.5));p.y+=abs(wind)*.025*v;return p;}
void main(){float f,f1,f2;vec3 p=hang(aU.x,aU.y,uT,f);vec3 pu=hang(aU.x+.04,aU.y,uT,f1),pv=hang(aU.x,aU.y+.04,uT,f2);
 vN=cross(pv-p,pu-p);vP=p;vU=aU;vC=aC;vC2=aC2;vK=aK.xy;vFold=f;vA=uVP*vec4(p,1.);vB=uPVP*vec4(hang(aU.x,aU.y,uT-.012,f1),1.);gl_Position=vA;}`;
const FS=`in vec3 vP,vN;in vec4 vU,vA,vB;flat in vec3 vC,vC2;flat in vec2 vK;in float vFold;
// share of the stripes [0,d) of period p under a pixel w wide
float stp(float x,float p,float d,float w){float q=x/p,k=d/p,v=(floor(q+w/p)*k+min(fract(q+w/p),k)-floor(q-w/p)*k-min(fract(q-w/p),k))*p/(2.*w);return mix(v,k,clamp(w*2.5/p,0.,1.));}
float box2(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){int code=int(vK.x+.5),shape=code/8,pat=code-shape*8;float u=vU.x,v=vU.y,w=vU.z,h=vU.w,x=u-w*.5,sd=vK.y,d;
 if(shape==1){float side=abs(x);d=max(side-mix(w*.5,w*.27,step(.34*h+(w*.5-side)*.35,v)),max(-v,v-h));d=max(d,.105*w-length(vec2(x,v+.02)));}
 else if(shape==2){d=max(abs(x)-w*(.5-.07*v/h),max(-v,v-h));d=max(d,-max(abs(x)-max(0.,v-.3*h)*.12,.3*h-v));}
 else if(shape==3){d=min(box2(vec2(x+w*.18,v-h*.42),vec2(w*.27,h*.42)),box2(vec2(x-w*.04,v-h*.83),vec2(w*.40,h*.17))-.02);d=max(d,-v);}
 else if(shape==4){d=max((abs(x)-w*.5*(1.-v/h))*.93,-v);}
 else if(shape==5){d=max(max(abs(x)-w*.5,-v),(v-h+abs(x)*.75)*.8);}
 else if(shape==6){d=max(abs(x)-mix(w*.22,w*.5,smoothstep(.1,1.,v/h)),max(-v,v-h));d=max(d,.10*w-length(vec2(x,v+.02)));d=max(d,-(length(vec2(abs(x)-w*.34,v-.02))-.12*w));}
 else d=max(abs(x)-w*.5,max(-v,v-h+.025*sin(u*8.+sd)));
 float fw=max(fwidth(u),fwidth(v))+1e-4,cov=clamp(.5-d/(fw*1.3),0.,1.);if(cov<.02)discard;
 vec3 al=vC,c2=vC2;
 if(pat==1)al=mix(al,c2,stp(v+sd,.17,.075,fw));
 else if(pat==2)al=mix(al,c2,stp(u+sd*.1,.13,.055,fw));
 else if(pat==3)al=mix(al,c2,.5*(stp(u,.18,.09,fw)+stp(v,.18,.09,fw)));
 else if(pat==4){vec2 q=vec2(u,v)/.15;q.x+=.5*mod(floor(q.y),2.);float r=length(fract(q)-.5),dot_=1.-smoothstep(.20-fw*6.,.20+fw*6.,r);al=mix(al,c2,mix(dot_,.126,clamp(fw*14.,0.,1.)));}
 else if(pat==5)al=mix(al,c2,smoothstep(h*.74-fw,h*.74+fw,v)*(1.-smoothstep(h*.86-fw,h*.86+fw,v))+(1.-smoothstep(.10-fw,.10+fw,abs(v-h*.16))));
 else if(pat==6){vec2 q=vec2(x,v-h*.36)/w;float aw=fw/w*1.5,kind=fract(sd*.137);float e=length(q),ring=1.-smoothstep(.028-aw,.028+aw,abs(e-.25));
   float m=kind<.33?1.-smoothstep(.13-aw,.13+aw,abs(q.x)+abs(q.y)*.8):kind<.66?1.-smoothstep(.12-aw,.12+aw,e):1.-smoothstep(.0,aw*2.,e-.15*(.62+.38*cos(atan(q.y,q.x)*6.)));
   float bars=(1.-smoothstep(.02-aw,.02+aw,abs(abs(v-h*.70)/w-.05)))*step(abs(x),w*.34);al=mix(al,c2,clamp(ring+m+bars,0.,1.));
   al=mix(al,c2,1.-smoothstep(.022-aw,.022+aw,abs(abs(x)/w-.41)));}
 // hems, stitching, seams, buttons
 float near=1.-smoothstep(.006,.022,fw),hem=(1.-smoothstep(.035,.035+fw*2.,-d))*(1.-smoothstep(.02,.06,fw));
 al*=1.-.16*hem;al*=1.-.3*near*(1.-smoothstep(.0,fw*1.5,abs(-d-.028)))*step(.5,fract((u+v)*28.));
 if(shape==1){al*=1.-.22*near*(1.-smoothstep(0.,fw*1.5,abs(x)));al=mix(al,c2,near*(1.-smoothstep(.014,.014+fw,length(vec2(x-.025,mod(v,.15)-.07))))*step(.16*w,v));}
 if(shape==0)al*=1.-.14*(1.-smoothstep(0.,fw*2.5,abs(v-.07)))*(1.-smoothstep(.01,.05,fw));
 // the weave
 al*=1.+.09*(n2(vec2(u,v)*70.)-.5)*near+.10*(n2(vec2(u*9.+sd,v*4.))-.5);
 vec3 n=normalize(vN),view=normalize(uEye-vP);if(dot(n,view)<0.)n=-n;vec4 m=cmap(vP.xz);float hg=vP.y-m.x;
 vec3 warm=(lampsAt(vP.xz)*.9+vec3(.16,.10,.045)),lamp=normalize(vec3(sin(sd)*.6,-.85,cos(sd)*.6));
 vec3 li=clight(n,m.w*.26,hg)*1.05+warm*(.12+.55*max(0.,dot(n,lamp)))*exp(-max(hg-4.,0.)*.07)+vec3(.06,.065,.09);
 // light through thin cloth, shade in the troughs of the folds
 li+=step(500.,sd)*vec3(1.,.76,.50)*(.36+.10*n.x*n.x);   // on a balcony: the light walls and the rooms behind it
 li+=warm*.20*max(0.,dot(-n,lamp));li*=.82+.22*clamp(vFold+.4,0.,1.);
 vec3 c=al*li;c+=al*warm*.16*pow(1.-max(dot(n,view),0.),3.);
 o=vec4(cair(c,vP),cov);vel=velo(vA,vB);}`;
class Cloth{constructor(g){const v=new Float32Array(g.v.length/14*17);for(let i=0,n=g.v.length/14;i<n;i++){v.set(g.v.slice(i*14,i*14+14),i*17);v.set(g.col2.slice(i*3,i*3+3),i*17+14);}
  this.m=new Mesh(v,[3,4,3,4,3],g.I);this.p=CCLOTH.pr||(CCLOTH.pr=new Prog('cstr_cloth',CITYFS+CLITE.GLSL+FS,CITYVS+VS));}
 draw(X){this.p.use(X.u);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);this.m.draw();gl.colorMask(true,true,true,true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);}}
return{make,piece,Cloth,pr:null};})();
