// ---------- the swirling singularity: a dark middle that bends the light of stars, city and bay round it, a bright disc of dust that turns and falls in; she is drawn into it, bent and stretched along the spiral; the eye is pulled after her, and in the dark the farm by night opens from a point to the whole picture, she flying on in it ----------
// The light is followed through the bent space (one light path for every pixel near the middle; lengths in units of the dark body's radius). Clock, sizes: HOLE (39h_hole.js).
const FS_HOLE=`in vec2 uv;out vec4 o;uniform sampler2D uC,uC1,uC2,uNx,uN1,uN2,uInv;uniform sampler3D uNoi;uniform vec3 uH,uU,uV,uNd,uAx;uniform vec3 uZ;uniform float uLin,uF,uAsp,uRs,uK,uT,uIn,uOutR,uLo,uSh;uniform vec4 uW;uniform float uCi;uniform vec3 uMi;
// uLin: 1: uNx.. are light of the scene that is being drawn, not finished pictures
// uSh: half width of the dark (tangent)
// uW: half width of the way out now, half a picture before, of the whole picture; is there anything of it
const float P2=6.2831853;
vec3 iv(vec3 c){c=clamp(c,0.,1.)*(255./256.)+.5/256.;return vec3(texture(uInv,vec2(c.r,.5)).r,texture(uInv,vec2(c.g,.5)).g,texture(uInv,vec2(c.b,.5)).b);}
vec2 mir(vec2 v){return 1.-abs(1.-mod(v,2.));}
// uMi: where the other end of the singularity stands in the picture of the farm, and the lens of that picture: all its light runs in circles round it. Beyond the edge of that picture a circle runs on as it came, from the place where it leaves the picture:
// both ends of it, q.xy and q.zw, w the share of the second one. t: -1..1 on the picture
vec2 turn_(vec2 q,vec2 c,float g){vec3 d=vec3(q/uMi.z,-1.),z=normalize(vec3(c/uMi.z,-1.));d=d*cos(g)+cross(z,d)*sin(g)+z*dot(z,d)*(1.-cos(g));return d.xy/max(-d.z,.05)*uMi.z;}
vec4 run_(vec2 t,out float w){vec2 as_=vec2(uAsp,1.),c=uMi.xy*as_,p=t*as_-c;w=0.;if(max(abs(t.x),abs(t.y))<=1.)return t.xyxy;
 float r=length(p),R=length((step(vec2(0.),t)*2.-1.)*as_-c),a=atan(p.y,p.x),u=9.,v=9.;if(r>R)r=max(2.*R-r,.1);
 for(int i=0;i<4;i++){int k=i&1;float e=(i<2?1.:-1.)*as_[k]-c[k];if(abs(e)>=r)continue;float f=acos(e/r);for(int j=0;j<2;j++){float g=j>0?f:-f;if(k==1)g=1.5707963-g;vec2 h=c+r*vec2(cos(g),sin(g));if(abs(h[1-k])>as_[1-k]+1e-4)continue;float d=mod(g-a,P2);u=min(u,d);v=min(v,P2-d);}}
 if(u>8.)return clamp(c+p/max(length(p),1e-4)*r,-as_,as_).xyxy/as_.xyxy;
 w=smoothstep(0.,1.,u/max(u+v,1e-5));p=c+p/max(length(p),1e-4)*r;return clamp(vec4(turn_(p,c,-2.*u),turn_(p,c,2.*v)),-as_.xyxy,as_.xyxy)/as_.xyxy;}
vec3 far_(vec2 t,float fp){t=t*.5+.5;return fp<1.8?texture(uNx,t).rgb:fp<9.?mix(texture(uNx,t).rgb,texture(uN1,t).rgb,smoothstep(1.8,4.,fp)):mix(texture(uN1,t).rgb,texture(uN2,t).rgb,smoothstep(9.,20.,fp));}
// lo: how much finer the grain of the dust is than a pixel (steps of the noise's smaller pictures)
vec4 disc(vec3 q,vec3 v){float r=length(q);if(r<1.05||r>uOutR*1.25)return vec4(0.);float a=atan(dot(q,uV),dot(q,uU)),lr=log(r),b=a+1.55*lr-uT*.060;
 // dust in bent streams, all sliding inward: large ones, and fine ones between them
 float n1=textureLod(uNoi,vec3(cos(b)*.31,sin(b)*.31,lr*.22+uT*.0045),0.).r,b2=a+1.95*lr-uT*.080,n2_=textureLod(uNoi,vec3(cos(b2)*.95,sin(b2)*.95,lr*.30+uT*.009+.4),clamp(uLo-log2(r),0.,5.)).r,b3=a+1.7*lr-uT*.095,n3=textureLod(uNoi,vec3(cos(b3)*2.6,sin(b3)*2.6,lr*.5+uT*.016),clamp(uLo+1.4-log2(r),0.,5.)).r;
 float d=smoothstep(.30,.80,n1*.55+n2_*.45)*(.70+.55*smoothstep(.30,.80,n3)),e=pow(3.9/max(r,3.),1.6)*smoothstep(2.7,4.6,r)*smoothstep(uOutR*1.2,uOutR*.35,r);
 vec3 t=normalize(cross(uNd,q));float dp=clamp(1.-.42*dot(t,v)/sqrt(max(r*.35,1.)),.45,1.7);
 vec3 c=mix(vec3(1.,.24,.045),vec3(1.,.50,.16),smoothstep(.12,.55,e*dp));c=mix(c,vec3(1.,.80,.56),smoothstep(.55,1.25,e*dp));
 return vec4(c*(d*d*1.5+.02)*e*dp*dp*1.7,clamp(d*e*1.3,0.,.9));}
float hc_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// what the hole has swallowed of the city hangs on the walls of the throat: towers with rows of lit windows, drawn long and bent with the spiral, their roofs towards the middle. xyz light, w how much of it hides the threads. px: one pixel, in the measure of lr
vec4 wall_(float a,float lr,float px){vec4 s=vec4(0.);/* close to the eye their edges and steps grow soft, or they would end in hard points */float bg=smoothstep(.20,.70,exp(lr));for(int k=0;k<2;k++){float fk=float(k),N=k<1?9.:14.,x=fract((a-1.35*lr+uT*.032+fk*1.7)/6.28318)*N,id=floor(x),q=x-id-.5,z=(lr-uT*(.040-.008*fk))/1.55+hc_(vec2(id,fk+3.)),iz=floor(z),f=z-iz;vec2 I=vec2(id+17.*fk,iz);
  float top=.10+.34*hc_(I+.7),w=.17+.19*hc_(I+1.9),ax=px*N/6.28318,az=px/1.55;w*=mix(f<top+.09?.55:f<top+.17?.80:1.,mix(.45,1.,smoothstep(top,top+.24,f)),bg);float ae=ax+.10*bg,ze=az+.11*bg;/* steps under the roof */
  float m=smoothstep(w+ae,w-ae,abs(q))*smoothstep(top-ze-.004,top+ze+.004,f)*smoothstep(1.,.90,f);
  float nc=4.+floor(5.*hc_(I+2.7)),nr=15.+floor(12.*hc_(I+4.1));vec2 g=vec2((q/(.34+.38*hc_(I+1.9))+.5)*nc,f*nr),ig=floor(g),fg=abs(g-ig-.5);vec2 e=vec2(ax*nc/.5,az*nr*1.6)+vec2(.10,.24);
  float fine=smoothstep(.75,.40,max(e.x,e.y)),win=smoothstep(.30+e.x,.30-e.x,fg.x)*smoothstep(.34+e.y,.34-e.y,fg.y),h1=hc_(ig+I*7.3),on=smoothstep(.42,.60,h1)*(.35+.65*smoothstep(.25,.6,hc_(vec2(ig.y,I.x*5.+I.y))));
  vec3 lc=mix(vec3(1.,.60,.22),vec3(1.,.82,.52),hc_(ig+I*3.1));if(hc_(I+6.6)>.72)lc=vec3(.55,.78,1.);
  vec3 c=vec3(.030,.034,.095)+vec3(.05,.03,.09)*smoothstep(-w,w,q)+lc*mix(.17,win*on*(.25+.95*h1*h1),fine)*(1.-.25*fk);
  c+=vec3(1.,.16,.08)*1.1*exp(-pow((f-top)/(.012+az),2.)-pow(q/(.05+ax),2.));/* the red lamp on the roof */
  m*=.92*(1.-s.w);s.rgb+=c*m;s.w+=m;}return s;}
// the walls of the throat: threads that wind down, a soft glow, pieces of the city. While the eye rushes in they run on past the edge of the dark to the last light of the city
vec3 throat(vec2 q,float py_,out float th){float zf=clamp(uZ.z*20.,0.,1.),r=length(q),lr=log(max(r,1e-4)),a=atan(q.y,q.x),b=a-1.9*lr+uT*.050;
  float n1=textureLod(uNoi,vec3(cos(b)*.6,sin(b)*.6,lr*.20-uT*.014),0.).r,b2=a-2.1*lr+uT*.060,n2_=textureLod(uNoi,vec3(cos(b2)*1.9,sin(b2)*1.9,lr*.34-uT*.022),0.).r,b3=a-2.0*lr+uT*.055,n3=textureLod(uNoi,vec3(cos(b3)*4.6,sin(b3)*4.6,lr*.45-uT*.026),0.).r;
  th=smoothstep(.34,.62,n1*.5+n2_*.5)*(.30+.95*smoothstep(.36,.74,n3));th*=mix(1.-smoothstep(.54,1.02,r/uSh),1.,zf);vec3 tc=mix(mix(vec3(1.,.36,.10),vec3(.55,.30,.95),smoothstep(.46,.60,n1)),vec3(.20,.50,1.),smoothstep(.52,.68,n2_)*.8);vec3 c=(mix(tc,vec3(1.,.72,.42),smoothstep(.5,1.2,th))*(th*1.5+.045*(.5+n3)*mix(1.-smoothstep(.45,1.02,r/uSh),1.,zf))*(.7+.3*smoothstep(1.4,.2,r))+/* the throat itself glows softly, or the picture would sink into black between the two worlds */vec3(.30,.27,.80)*(.19+.09*smoothstep(.25,.75,n1*.6+n2_*.4)*mix(1.-smoothstep(.75,1.,r/uSh),1.,zf))*mix(1.-smoothstep(.80,1.02,r/uSh),1.,zf))*uW.w*smoothstep(0.,.05,r);
  if(uCi>0.){vec4 ct=wall_(a,lr,py_/max(r,1e-3))*uCi*uW.w*mix(smoothstep(1.,.80,r/uSh),1.,zf);c=c*(1.-ct.w)+ct.rgb;}
  return c;}
void main(){float py_=abs(dFdy(uv.y))*2./uF;vec2 s=(uv*2.-1.)*vec2(uAsp,1.)/uF;vec3 d=normalize(vec3(s,-1.)),v=d,sum=vec3(0.);float T=1.,rm=99.,fell=uIn;vec2 at_=uv;
 if(uIn<.5){vec3 w=-uH/uRs;float R0=26.,tc=-dot(w,d),b2=dot(w,w)-tc*tc,w1=length(w);
  if(b2<R0*R0&&(tc>0.||w1<R0)){vec3 p=w+d*max(0.,tc-sqrt(max(R0*R0-b2,0.)));vec3 L=cross(p,v);float h2=dot(L,L),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   for(int i=0;i<78;i++){float r=length(p);rm=min(rm,r);if(r<1.02){fell=1.;break;}if(r>R0*1.001&&dot(p,v)>0.)break;float dt=clamp(.13*(r-.55),.03,3.);v+=p*(-1.5*h2/pow(r,5.)*smoothstep(R0,R0*.7,r))*dt;vec3 q=p+v*dt;float a=dot(p,uNd),b=dot(q,uNd);
    if(a*b<0.){vec4 e=disc(mix(p,q,a/(a-b)),v)*(dot(p,p)<9.&&dot(p,v)>0.?0.:1.)*smoothstep(1.55,2.3,rm);sum+=T*e.rgb*uK;T*=1.-e.a*uK;if(T<.02)break;}p=q;if(i==77&&length(p)<3.)fell=1.;}
   v=normalize(v);}
  if(v.z<-.03){at_=v.xy/-v.z*uF/vec2(uAsp,1.)*.5+.5;}else at_=vec2(.5)+normalize(v.xy+1e-5)*1.4;}
 vec3 c;/* how many pixels of the city lie on one pixel here */vec2 ts_=vec2(textureSize(uC,0)),fa_=dFdx(at_)*ts_,fb_=dFdy(at_)*ts_;float fo=sqrt(max(dot(fa_,fa_),dot(fb_,fb_))),w1=smoothstep(1.5,4.,fo),w2=smoothstep(5.,14.,fo);
 /* what stands exactly behind the middle is drawn out to a whole ring: there nothing gets much brighter than the mean of its surroundings, or every small lamp that passes would blink as a thin white ring */float nb=0.;vec3 cm=vec3(0.);if(uZ.x!=0.){nb=smoothstep(.085,.030,length((at_-uZ.xy)*vec2(uAsp,1.)));if(nb>0.){for(int i=0;i<18;i++){float fi=float(i),a=fi*2.39996,r=.115*sqrt((fi+.5)/18.);vec3 m_=texture(uC2,mir(uZ.xy+vec2(cos(a),sin(a))*r/vec2(uAsp,1.))).rgb;cm+=m_*min(1.,1.1/max(max(m_.r,max(m_.g,m_.b)),1e-3));/* the light is held, its colour stays */}cm/=18.;}}
 if(fell<.5){/* light that has gone nearly round it is lost: a soft edge of the dark */c=vec3(0.);/* the bent world rushes past: its light is drawn out along the way of the eye and the turning of the dust */if(uZ.z>.002){vec2 as_=vec2(uAsp,1.),zd=(at_-uZ.xy)*as_;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));/* as many steps as the way has pixels, or lamps would stand in rows of dashes *//* the second image between ring and dark is drawn round further, or the slope of the mountain would end in it with a straight cut */float tw_=1.+4.*smoothstep(8.,3.,rm);float px=length(zd)*uZ.z*sqrt(1.+2.4*tw_*tw_)*float(textureSize(uC,0).y),ns=clamp(ceil(px),8.,240.);int in_=int(ns);float sw_=0.,so_=clamp((tw_-1.)*.5,0.,1.);for(int i=0;i<in_;i++){float t=((float(i)+j)/ns-.5)*uZ.z,a=1.55*t*tw_;vec2 q=zd*(1.-t);q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));vec2 g=mir(uZ.xy+q/as_);vec3 e=min(texture(uC,g).rgb,vec3(9.));/* near the rim from a smaller picture, or single lamps would sparkle */if(w1>0.)e=mix(e,mix(texture(uC1,g).rgb,texture(uC2,g).rgb,w2),w1);if(nb>0.){e=mix(e,texture(uC2,g).rgb,nb*.8);float le=dot(e,vec3(.3,.5,.2)),lc=max(dot(cm,vec3(.3,.5,.2)),1e-3);e=mix(e,cm*(min(le,1.06*lc)/lc),nb*.88);}/* soft ends, or a lamp becomes a hard piece of a ring */float x_=2.*(float(i)+j)/ns-1.,wt=mix(1.-smoothstep(.62,1.,abs(x_)),(1.-x_*x_)*(1.-x_*x_),so_);e=mix(e,e/(1.+.45*max(e.r,max(e.g,e.b))),so_);c+=e*wt;sw_+=wt;}c/=max(sw_,1e-4);c=mix(c,cm,nb*nb*.12);}else{c=texture(uC,mir(at_)).rgb;if(nb>0.)c=mix(c,mix(texture(uC1,mir(at_)).rgb,texture(uC2,mir(at_)).rgb,.6),nb);}/* the brightest light of the bent world is held back while it rushes past */c=mix(c,c*1.12/(1.+c*1.9),clamp(uZ.z*8.,0.,1.));float rk=smoothstep(1.62,3.1,rm);c*=T*rk;/* the glow of the throat reaches to the last light of the city: no black band between them */if(uZ.z>0.&&uW.w>0.&&rk<1.){float th_;c+=iv(1.-exp(-throat(s-uAx.xy,py_,th_)*2.6))*(1.-rk)*T*clamp(uZ.z*20.,0.,1.);}}
 else{ // inside: nothing but the last threads of dust that wind down, and the way out
  vec2 q=s-uAx.xy;float r=length(q),W=uW.x;
  float th;c=throat(q,py_,th);vec3 far=vec3(0.);float fa=0.;
  if(uW.w>0.){float g=r/W,e=1.-smoothstep(.62,1.,g),e_=e;if(e>0.){float fp=uW.z/W,k0=W/uW.y;vec3 f=vec3(0.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float bd=1.+.25*g*g*g*g*g*g*smoothstep(1.05,1.6,fp);for(int i=0;i<8;i++){float u=(float(i)+j)/8.;vec2 z=uAx.xy+q*fp*bd*mix(1.,k0,u);float w_;vec4 t=run_(z*uF/vec2(uAsp,1.),w_);vec3 l=far_(t.xy,fp);if(w_>.002)l=mix(l,far_(t.zw,fp),w_);f+=l;}
    far=f/8.;fa=e;}
   c+=vec3(1.,.55,.22)*.22*exp(-pow((g-.86)/.20,2.))*th*uW.w*(1.-e_);}
  // the threads are told in colours of the finished picture: they are the same on both sides of the change of the legs
  c=iv(1.-exp(-c*2.6))*T;if(fa>0.)c=mix(c,uLin>.5?far:iv(far),fa);}
 /* no single grains of the disc before the dark */o=vec4(c+sum*(fell<.5?1.:0.),1.);}`;
const FS_HOLEDOWN=`in vec2 uv;out vec4 o;uniform sampler2D uC;uniform vec2 uD;void main(){vec4 s=vec4(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++)s+=texture(uC,uv+(vec2(x,y)-1.5)*uD);o=s/16.;}`;
VEILS.spell={
 // x: pictures from the change of the legs, f: picture of the city
 f:x=>HOLE.CUT+.5+x,
 ahead(x,L){const on=x<0&&this.f(x)>=HOLE.GATE;this.few=on;if(on)this.thin();return on;},
 // as long as the farm is a small round picture in the dark, a quarter of the 826 000 blades of its meadow fills it as well, in half the time
 thin(){const G=GLADE.init().grass;if(G.few)return;const q=4,b=[];gl.bindVertexArray(G.vao);for(let i=0;i<4;i++)b.push([gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_SIZE),gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_STRIDE),gl.getVertexAttribOffset(i,gl.VERTEX_ATTRIB_ARRAY_POINTER)]);const e=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
  const v=G.few=gl.createVertexArray();gl.bindVertexArray(v);b.forEach(([u,s,t,o],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,u);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,t*(i?q:1),o);if(i)gl.vertexAttribDivisor(i,1);});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bindVertexArray(null);
  const d=G.draw,me=this;G.draw=function(...a){if(!me.few)return d.apply(this,a);const k=[this.vao,this.inst];this.vao=v;this.inst=floor(k[1]/q);try{d.apply(this,a);}finally{[this.vao,this.inst]=k;}};},set next(t){this.real=t;this.few=false;},
 // in the farm's own picture she is there already, as it will go on after the change
 her(x){return this.f(x)>=HOLE.GATE;},
 eye(x,L){return{f:LEGS[L.j+1].a+x-.5,X:null,O:null};},
  small(t,k='a'){const a=this[k]||=[new RT(max(2,W>>2),max(2,H>>2),1),new RT(max(2,W>>4),max(2,H>>4),1)],p=this.dn||=new Prog('hdown',FS_HOLEDOWN);a[0].bind();fsq(p,{uC:t,uD:[1/W,1/H]});a[1].bind();fsq(p,{uC:a[0].tex[0],uD:[1/a[0].w,1/a[0].h]});return a;},
 draw(x,L,J){const f=this.f(x),rs=HOLE.rs(f);if(J.leg!==L.j||x>=0||rs<.02)return null;return{pass:(cur,nxt)=>{const cam=CITY.view(f),im=M.invRigid(cam.w),C=M.pt(im,HOLE.C),D=HOLE.near(f),A=V.norm(V.mix(V.norm(C),M.dir(im,SPELLP.N),sstep(5118,5122,f))),gate=f>=HOLE.GATE&&this.real,s=gate?this.small(this.real):null,sc=this.small(cur.tex[0],'b');gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);nxt.bind();
  fsq(this.p||=new Prog('hole',FS_HOLE),{uC:cur.tex[0],uC1:sc[0].tex[0],uC2:sc[1].tex[0],uNx:gate?this.real:POST.black,uN1:s?s[0].tex[0]:POST.black,uN2:s?s[1].tex[0]:POST.black,uInv:J.inv,uNoi:cloudTile(),uH:V.mul(A,D),uU:M.dir(im,HOLE.U),uV:M.dir(im,HOLE.V),uNd:M.dir(im,HOLE.N),uAx:[A[0]/-A[2],A[1]/-A[2],0],uF:cam.F,uAsp:ASP,uRs:rs,uLin:0,uZ:[A[0]/-A[2]*cam.F/ASP*.5+.5,A[1]/-A[2]*cam.F*.5+.5,min(.12,1.5*Math.log(HOLE.near(f-1)/D))*sstep(5088,5100,f)],uK:HOLE.glow(f)*(1-.62*sstep(5086,5108,f)),uT:f,uIn:D<1.6*rs?1:0,uOutR:HOLE.OUT,uSh:D<1.75*rs?9:Math.tan(Math.asin(min(.999,2.598*rs/D*Math.sqrt(1-rs/D)))),uLo:Math.log2(.95*64/TAU*max(D,rs)/rs*2/(cam.F*H)*2),uW:[HOLE.wide(f),HOLE.wide(f)*HOLE.part(f)/HOLE.part(f-.5),HOLE.wide(f)*HOLE.part(f),gate?sstep(HOLE.GATE,HOLE.GATE+7,f):0],uCi:1,uMi:HOLEX.mid});}};},
 // after the change of the legs: the same dark with its threads round the picture of the farm, which now is the real one, she in it. rt: the whole picture before its colours are finished
 whole(x,rt,F,inv){const f=this.f(x);if(x<0||f>=HOLE.OPEN||!inv)return rt;const m=this.m||=new RT(W,H,1);if(m.w!==W||m.h!==H)m.alloc(W,H);const s=this.small(rt.tex[0]),v=CITY.view(f),A=V.norm(M.dir(M.invRigid(v.w),SPELLP.N)),k=1;/* the lens of the city on both sides of the change, or window and threads would twitch */gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);m.bind();
  fsq(this.p||=new Prog('hole',FS_HOLE),{uC:POST.black,uC1:POST.black,uC2:POST.black,uNx:rt.tex[0],uN1:s[0].tex[0],uN2:s[1].tex[0],uInv:inv,uNoi:cloudTile(),uAx:[A[0]/-A[2]*k,A[1]/-A[2]*k,0],uLin:1,uF:v.F,uAsp:ASP,uRs:1,uK:0,uT:f,uIn:1,uOutR:1,uLo:0,uSh:9,uW:[HOLE.wide(f),HOLE.wide(f)*HOLE.part(f)/HOLE.part(f-.5),HOLE.wide(f)*HOLE.part(f),1],uCi:1,uMi:HOLEX.mid,uZ:[0,0,0]});return m;}};
// ---------- she is drawn in: a real bending of all her points (cloth, hair, straws, fur, face). Every point is caught by its place along the broom, the tip first; from then on it runs down the same bent way into the middle, deeper by equal shares of the distance, so nothing folds over or tears ----------
// the bending itself: SPELLBEND, 68g_spell_bend.js
{const dr=drawRider;drawRider=function(...a){const f=JOURNEY&&JLIGHT.k==='E'&&a[0].kind==='rider2'&&!(JX&&JX.peek)?SPELL.now():0;return f>0?SPELLBEND.draw(dr,a,f):dr(...a);};}
