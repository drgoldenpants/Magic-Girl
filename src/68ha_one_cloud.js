// ---------- the climb, 2941-3214: the storm cloud as ONE body, from its ragged base over the storm sea to its bright top (68h_climb.js flies through it) ----------
// Below stands the very base of the storm as the flight before sees it (adeep of 68h, in the axes of the storm: uOff). Over it her way leads up a cleft in the cloud: heaps on heaps stand on both sides, here and there the cleft is shut and she
// goes straight through a wall. Its width by height is uRk. The heaps are looked up by place and lit by place: from above, the more the higher they stand, under the top by the sun ahead. Shafts of light and shade lie across the mist between them.
// The top ends before her: a front (uEx: place and direction of the way out) that is torn open round her way, with shoulders on both sides that reach further ahead and higher than she flies.
const FS_ONECLOUD=G_ASCENT+`in vec2 uv;uniform vec3 uHaz,uSunC_,uOff,uBt,uKey;uniform vec4 uEx;uniform float uRk[32],uSea,uHzL,uGo,uVk;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// ---- the base: that of the storm, without its top
float obase(vec3 p,float w){vec3 q=ARM*(p+vec3(uDr,0.,uDr*.4));vec4 a=ab(q+vec3(37.,0.,91.),760.),b=ab(q.yzx+13.,230.);float y=p.y+uOff.y,in1=-.22+a.a*3.8+a.g*1.0+b.r*2.3+b.a*3.2,u1=y-uBt.x-a.a*34.-b.a*22.,d=min(u1*.055,max(in1,1.-u1*.045));
 float g=1.-smoothstep(0.,38.,abs(y-uBt.x+24.));if(g>0.){vec4 r=ab((p+vec3(uDr*2.,0.,uDr)).zyx*vec3(.62,1.5,.26)+13.,230.);d=max(d,-1.35+g*1.25+r.a*3.4+r.g*1.5+a.a*1.3);}
 float r2=adist(p+uOff)*(1.+(2.2*b.g+1.6*a.b)*(1.-.85*smoothstep(9.,24.,w)));d-=.62*exp(-max(r2,0.)/3000.);
 afo=b.r*1.0+a.r*.5+b.a*.5;if(d<-.9||d>1.8)return d;
 vec4 c=ab(q.zxy,84.),e=ab(q+c.a*6.,27.);float k1=smoothstep(60.,22.,w),k2=smoothstep(28.,8.,w),k3=smoothstep(9.,2.5,w);afo+=c.r*k1+c.g*.7*k2;d+=(c.r*1.0+c.a*1.3)*k1+(c.g*.5+c.b*.25)*k2+(e.r*.22+e.a*.42)*k3;return d;}
// ---- the body above it: how deep a place lies in the cloud, in units, below 0 in the open. f: size of the finest thing worth looking up there
float fold=.5,open_=0.;
float shut(float y){float u=clamp((y-uWy.x)/(uWy.y*15.),0.,1.)*30.999;int i=int(u);float f=fract(u);return mix(uRk[i],uRk[i+1],f*f*(3.-2.*f));}
float obody(vec3 p,float f){vec3 q=ARM*p;vec4 A=ab(q+vec3(211.,17.,5.),560.),B=ab(q.yzx+vec3(0.,31.,7.),188.);
 float u=clamp((p.y-uWy.x)/uWy.y,0.,14.999);int i=int(u);vec2 w=p.xz-mix(uWp[i],uWp[i+1],fract(u))+24.*vec2(sin(p.y*.041+1.),cos(p.y*.029))*smoothstep(uBt.y+10.,uBt.y-70.,p.y),h=vec2(dot(w,uEx.zw),dot(w,vec2(-uEx.w,uEx.z)));float r=length(h*vec2(.80,1.));
 float o1=smoothstep(26.,12.,f),o2=smoothstep(12.,5.,f),l=B.r*70.+B.g*44.*o1+B.b*22.*o2,d=r-shut(p.y)+(A.r*80.+A.a*170.)*smoothstep(6.,80.,r);l*=mix(.55,1.,smoothstep(4.,50.,r));
 fold=.5+B.r*.95+(B.g*.75*o1+B.b*.6*o2);
 // the top and the front she comes out of
 vec2 e=p.xz-uEx.xy;float s=dot(e,uEx.zw),v=dot(e,vec2(-uEx.w,uEx.z)),vr=v+4.+95.*A.a+46.*B.a+12.*sin(p.y*.07),sh=smoothstep(12.,48.,abs(vr)),fr=mix(-6.,54.,sh)-28.*smoothstep(90.,240.,abs(v))-s+max(-45.-p.y,0.)*1.5,tp=uBt.y+mix(-4.,vr<0.?66.:44.,sh*smoothstep(-160.,10.,s))-10.*smoothstep(110.,260.,abs(v))-p.y;
 float en=min(fr,tp);open_=en;d=min(d,en+8.);d+=l*mix(1.,.62,smoothstep(60.,10.,en));
 if(f<5.&&d>-14.&&d<20.){vec4 C=ab(q.zxy+B.a*9.,30.);float k=smoothstep(5.,2.2,f),k2=smoothstep(2.6,1.,f);d+=C.r*17.*k+(C.g*8.+C.b*3.6)*k2;fold+=(C.r*.85*k+C.g*.7*k2+C.b*.4*k2);}
 return d;}
// broad shafts: light and shade that came down between the heaps above, fixed in the cloud
float shaft(vec3 p){vec2 q=p.xz-uKey.xz*(p.y/uKey.y);return clamp(.95+2.6*ab(vec3(q,41.)*vec3(1.,1.6,1.),330.).a+1.7*ab(vec3(q.y,q.x,9.),108.).a,.25,1.9);}
void main(){vec3 d=camRay(uv);ivec2 g=ivec2(gl_FragCoord.xy)&3;int bi=((g.x^g.y)&1)*8+(g.y&1)*4+(((g.x^g.y)>>1)&1)*2+((g.y>>1)&1);float j=(float(bi)+.5)/16.;
 float t1=9000.;if(d.y<-.001)t1=min(t1,(uEye.y-uSea)/-d.y);float mu=max(dot(d,uSunD),0.),lo=uBt.x-4.,hi=uBt.x+30.,ins=smoothstep(uBt.x-10.,uBt.x+60.,uEye.y);
 float t=1.5,T=1.,Dn=0.,Dw=0.,li=-1.,w=t*.085+1.4,esc=0.;vec3 C=vec3(0.),L=vec3(0.);t+=mix(w,1.5,ins)*j;
 for(int i=0;i<230;i++){if(t>t1||T<.010)break;vec3 p=uEye+d*t;
  if(p.y<uBt.x-75.){float s=d.y>0.?(uBt.x-75.-p.y)/d.y:1e6;t+=max(t*.085+1.4,s*.96);continue;}
  float up=smoothstep(lo,hi,p.y),n=0.,st=1e3;vec3 S=vec3(0.);float lw=0.;
  if(up<1.){// ---- the storm's own base
   w=t*.085+1.4;float so=smoothstep(50.,190.,t)*(1.-ins),q=obase(p-uOff,w*(1.+1.7*so)),n0=adens(q)*mix(mix(.22,.05,ins),1.,smoothstep(4.,mix(55.,95.,ins),t))*(1.-up);st=min(st,q<-.7?w*1.4:w);
   if(n0>.0004){float fo=smoothstep(-.34,.32,afo),a1=adens(obase(p+vec3(0.,13.,0.)-uOff,13.)),a2=adens(obase(p+vec3(0.,48.,0.)-uOff,44.)),b1=adens(obase(p-vec3(0.,16.,0.)-uOff,16.)),ou=mix(a1*18.+a2*40.,1.1,.72*so);
    S+=n0*airL(p.y)*(.50+1.15*exp(-ou*.55)+.12*exp(-b1*30.)*(1.-.8*so))*mix(mix(.46,1.46,fo),.98,.45*so)*mix(1.,shaft(p),.5*ins);n+=n0;}}
  if(up>0.){// ---- the body
   float f=.6+t*.012,q=obody(p,f),fo=fold,en=open_,sk=mix(6.5,3.2,smoothstep(uBt.x+40.,uBt.y-60.,p.y)),nr=smoothstep(3.,38.,t);
   if(dot(p.xz-uEx.xy,uEx.zw)-max(-45.-p.y,0.)*1.5>84.||p.y>uBt.y+100.&&d.y>0.){esc=1.;break;}
   st=min(st,q<-2.?clamp(-q*.5,.8+t*.010,10.+t*.05):.8+t*.010+max(q-sk,0.)*.12);
   float dn=.085*smoothstep(-.12*sk,sk,q)*mix(.16,1.,nr);
   // where she goes straight through a wall it is torn and heaped within as well, never an even grey
   float in_=1.;if(q>0.&&t<320.){vec3 k=ARM*p*vec3(1.,.72,1.);vec4 z=ab(k.yzx+17.,82.),y_=ab(k+z.a*20.,30.);float m=z.r*1.3+z.a*1.7+y_.r*.8+y_.a*.8,a=smoothstep(0.,14.,q)*smoothstep(320.,180.,t);dn*=mix(1.,clamp(.20+2.5*m,.015,1.5),a);in_=mix(1.,clamp(.48+3.6*m,.14,1.7),a);}
   // torn wisps between the heaps, drawn out along her way
   if(q>-46.&&q<4.){vec4 z=ab((ARM*p)*vec3(1.,.5,1.)+61.,88.),y_=ab((ARM*p).zxy+z.a*24.,29.);dn+=.034*smoothstep(-46.,-6.,q)*smoothstep(.10,.42,z.a*1.1+z.r*.45+y_.a*.9+y_.r*.35)*smoothstep(4.,24.,t)*smoothstep(-34.,-8.,en);}
   float mi=mix(.0024,.0024,smoothstep(uBt.x,uBt.y,p.y))*smoothstep(-20.,26.,en)*(.35+.65*smoothstep(10.,60.,t));
   if(dn>.0006){if(li<0.||t-li>1.4+t*.02){li=t;vec3 l=uKey;float s1=obody(p+l*6.,max(f,3.)),s2=obody(p+l*18.,max(f*1.5,7.)),s3=obody(p+l*52.,22.);
     float od=clamp(s1/sk,0.,1.)*1.0+clamp(s2/(sk*2.),0.,1.)*1.6+clamp(s3/34.,0.,1.)*1.9,ln=.5*clamp((q-s1)/6.,-1.,1.)+.5*clamp((q-s2)/18.,-1.,1.),fa=smoothstep(-.55,1.05,ln),h=clamp((p.y-uBt.x)/(uBt.y-uBt.x),0.,1.2),fd=smoothstep(.08,.98,fo);
     vec3 a=airL(p.y);float key=(.70*exp(-od*.9)+.30*exp(-od*.25))*mix(.12,1.22,fa)*shaft(p);
     L=a*mix(vec3(.17,.19,.235),vec3(.26,.29,.40),h)*mix(.45,1.45,fd)*1.25+a*mix(vec3(2.5,2.62,2.8),vec3(2.35,2.24,2.10),h)*key*mix(.30,1.25,fd);
     // the sun behind the cloud under its top: thin rims glow, the more towards it
     float s=smoothstep(.42,1.,h);L+=s*(uSunC_*vec3(1.,.95,1.)*(.05+.35*pow(mu,3.))+vec3(1.10,.78,.68)*(.25*pow(mu,5.)+.9*pow(mu,14.)))*exp(-od*.55)*mix(.5,1.15,fd);
     // out in the open the shaded side takes the violet blue of the sky
     float ot=max(smoothstep(12.,-12.,en),.5*smoothstep(-60.,5.,p.y));L=mix(L,mix(vec3(.12,.135,.34),vec3(1.0,.79,.71),clamp(key*1.05*mix(.30,1.2,fd)+.12*fd,0.,1.12)),ot*.85);
     for(int k=0;k<3;k++)if(uFl[k].w>.002){vec3 r=p-uFl[k].xyz;float f_=length(r);L+=uFlC*uFl[k].w*(exp(-f_/46.)+.14*exp(-f_/150.))*mix(.3,1.5,fd)*(.35+.65*exp(-od*.6));}}
    S+=dn*up*L*in_;n+=dn*up;}
   if(mi>0.){float h=clamp((p.y-uBt.x)/(uBt.y-uBt.x),0.,1.2);vec3 a=airL(p.y)*mix(.95,1.25,h)*shaft(p)+smoothstep(.45,1.,h)*(uSunC_*vec3(1.,.95,1.)*(.03+.28*pow(mu,4.))+vec3(1.10,.78,.68)*(.20*pow(mu,6.)+.75*pow(mu,20.)));for(int k=0;k<3;k++)if(uFl[k].w>.002){float f_=length(p-uFl[k].xyz);a+=uFlC*uFl[k].w*.5*exp(-f_/70.);}S+=mi*up*a;n+=mi*up;}}
  if(n>1e-5){float al=1.-exp(-n*st),hz=(1.-exp(-t/uHzL))*(1.-ins);vec3 c=S/n;C+=T*al*mix(c,uHaz,hz);Dn+=T*al*t;Dw+=T*al;T*=1.-al;}
  t+=st;}
 // what is left of a ray inside: the mist far off. What came out of the top or the front sees the sky (before uGo: the same light as the mist)
 float in_=smoothstep(uBt.x-10.,uBt.x+40.,uEye.y);if(d.y<0.&&uEye.y<uBt.x+40.)in_*=smoothstep(uBt.x-10.,uBt.x+40.,uEye.y);
 float k=esc>.5?1.-uGo:in_;if(k>0.){float y=min(uEye.y+d.y*260.,uBt.y),h=clamp((y-uBt.x)/(uBt.y-uBt.x),0.,1.);vec3 a=airL(y)*mix(.95,1.25,h)+smoothstep(.45,1.,h)*(uSunC_*vec3(1.,.95,1.)*(.03+.28*pow(mu,4.))+vec3(1.10,.78,.68)*(.20*pow(mu,6.)+.75*pow(mu,20.)));C+=T*k*a;Dn+=T*k*300.;Dw+=T*k;T*=1.-k;}
 float A=1.-smoothstep(.010,1.,T);oC=vec4(C*(A/max(1.-T,1e-4)),A);float D=Dw>1e-4?Dn/Dw:600.;oV=vec4(velOf(uEye+d*D,vec3(0.))*uVk*A,D*A,A);}`;
