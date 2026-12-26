// ---------- weathered wood and bark for the farm (leg T and the farm by night): worked out once and kept in sheets, so that cracks, knots, moss and lichen stay calm in the picture ----------
//  WOODS.bind()   gives the sheets to whatever program is in use (units of their own; a program without them is left alone)
//  uWdA: colour, height | uWdB: slope round and along, hollow, how much moss      old oak of posts, rails and boards: once round it (0-1) x 2 m
//  uBkA, uBkB: the same for the bark of the trees: 1 m round x 2 m along
const G_WPER=`float pn(vec2 x,float per){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);int p=int(per);ivec2 a=ivec2(i);a.x=((a.x%p)+p)%p;int b=(a.x+1)%p;return mix(mix(h12(ivec2(a.x,a.y)),h12(ivec2(b,a.y)),f.x),mix(h12(ivec2(a.x,a.y+1)),h12(ivec2(b,a.y+1)),f.x),f.y);}
float pw(vec2 x,vec2 per){vec2 fl=floor(x),f=x-fl;float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=fl+vec2(i,j);c=mod(c,per);vec2 r=vec2(i,j)+h22(ivec2(c)+91)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
`;
const WOODS=(()=>{let S=null;const loc=new Map();
 // everything repeats after one turn (x) and after 2 m (y): the noise is taken on whole numbers of cells
 const FS_WH=G_NOISE+G_WPER+`in vec2 uv;uniform int uKind;layout(location=0)out vec4 o;
float P2(vec2 p,vec2 n){vec2 x=p*n;vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);ivec2 m=ivec2(n),a=((ivec2(i)%m)+m)%m,b=(a+1)%m;int s=int(n.x)*7+int(n.y)*13;return mix(mix(h12(ivec2(a.x,a.y)+s),h12(ivec2(b.x,a.y)+s),f.x),mix(h12(ivec2(a.x,b.y)+s),h12(ivec2(b.x,b.y)+s),f.x),f.y);}
void main(){vec2 p=uv;float h=0.,cr=0.,kn=0.,tn=0.;
 if(uKind==0){// split oak: the fibres run along it and part round the knots
  float s=p.x;for(int i=0;i<5;i++){vec2 k=vec2(h12(ivec2(i,3)),(float(i)+.2+.6*h12(ivec2(i,8)))/5.),d=p-k;d-=floor(d+.5);d.y*=2.6;float R=.030+.035*h12(ivec2(i,5)),r=length(d);s+=.55*R*R*d.x/(d.x*d.x+d.y*d.y*.30+R*R*.6);kn=max(kn,smoothstep(R*.62,R*.25,r));h-=.0012*smoothstep(R*.8,R*.2,r)*sin(r/R*30.);}
  s+=.012*(P2(p,vec2(3.,5.))-.5);vec2 q=vec2(s,p.y);
  float f=P2(q,vec2(38.,9.))*.42+P2(q,vec2(96.,17.))*.33+P2(q,vec2(210.,31.))*.25;
  // long cracks, deep and dark; many fine ones
  for(int i=0;i<3;i++){vec2 n=i==0?vec2(7.,3.):i==1?vec2(15.,6.):vec2(37.,14.);float a=abs(P2(q+float(i)*.37,n)-.5),w=i==0?.030:i==1?.042:.060,m=smoothstep(.52,.70,P2(q+float(i)*.61+.2,vec2(n.x,n.y*.67+1.)));cr=max(cr,smoothstep(w,w*.25,a)*m*(i==0?1.:i==1?.62:.30));}
  h+=.0024*f-.0080*cr+.004*(P2(p,vec2(5.,4.))-.5);tn=f;}
 else{// bark: long plates between furrows that part and meet, ribs across them, scales
  vec2 q=p+vec2(.030*(P2(p,vec2(5.,6.))-.5)+.012*(P2(p,vec2(17.,21.))-.5),0.);float e=pw(q*vec2(13.,9.),vec2(13.,9.)),e2=pw(q*vec2(27.,31.)+.3,vec2(27.,31.)),pl=smoothstep(.02,.34,e),f=P2(q,vec2(60.,40.))*.5+P2(q,vec2(150.,90.))*.5;
  cr=1.-pl;float rb=smoothstep(.02,.20,e2);h=.026*pl*(.75+.5*P2(p,vec2(9.,7.)))+.0050*rb*pl+.0032*f+.012*(P2(p,vec2(3.,3.))-.5);tn=mix(.2,1.,pl)*(.55+.45*f);kn=1.-rb;}
 o=vec4(h,cr,kn,tn);}`;
 const FS_WC=G_NOISE+`in vec2 uv;uniform int uKind;uniform vec2 uM;uniform sampler2D uH;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float P2(vec2 p,vec2 n){vec2 x=p*n;vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);ivec2 m=ivec2(n),a=((ivec2(i)%m)+m)%m,b=(a+1)%m;int s=int(n.x)*7+int(n.y)*13;return mix(mix(h12(ivec2(a.x,a.y)+s),h12(ivec2(b.x,a.y)+s),f.x),mix(h12(ivec2(a.x,b.y)+s),h12(ivec2(b.x,b.y)+s),f.x),f.y);}
float H(vec2 m){return textureLod(uH,fract(uv+m/uM),0.).x;}
// lichen: flat rosettes with a pale rim
float ros(vec2 p,float n,float share,int sd,out float hh){vec2 q=p*uM*n,N=max(floor(uM*n),vec2(1.));q=p*N;vec2 i=floor(q);float m=0.;hh=0.;for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){vec2 c=i+vec2(a,b),w=mod(c,N);float r=h12(ivec2(w)+sd);if(r>share)continue;vec2 d=q-c-.5-(h22(ivec2(w)+sd+3)-.5)*.6;float t=atan(d.y,d.x),R=(.14+.34*fract(r*61.))*(1.+.12*sin(t*5.+r*60.)+.10*sin(t*9.+r*90.)),l=length(d)/R;float k=smoothstep(1.,.88,l)*(.72+.28*smoothstep(.55,.95,l));if(k>m){m=k;hh=fract(r*17.);}}return m;}
void main(){vec4 s=textureLod(uH,uv,0.);vec2 E=1.05*uM/vec2(textureSize(uH,0));vec2 sl=vec2(H(vec2(E.x,0.))-H(vec2(-E.x,0.)),H(vec2(0.,E.y))-H(vec2(0.,-E.y)))/(2.*E);
 float ao=0.,rr=uKind==0?.010:.030;for(int i=0;i<16;i++){float a=float(i)*2.39996,r=rr*(.12+.88*(float(i)+.5)/16.);ao+=clamp((H(vec2(cos(a),sin(a))*r)-s.x)/r-.03,0.,1.);}ao=exp(-ao/16.*2.4);
 float f=s.w,cr=s.y,hh,ms;vec3 c;
 if(uKind==0){float w=P2(uv,vec2(4.,5.))*.6+P2(uv,vec2(11.,13.))*.4;c=mix(vec3(104.,84.,64.),vec3(150.,142.,130.),smoothstep(.25,.62,w));c*=.62+.72*f;c=mix(c,vec3(186.,178.,164.),smoothstep(.60,.80,f)*.45);c=mix(c,vec3(48.,38.,30.),cr*.85);c=mix(c,vec3(92.,66.,46.),s.z*.8);
  float l1=ros(uv+.13,38.,.16,21,hh);c=mix(c,mix(vec3(176.,182.,158.),vec3(196.,198.,182.),hh),l1*.85);l1=ros(uv+.41,55.,.07,77,hh);c=mix(c,mix(vec3(196.,150.,52.),vec3(206.,172.,80.),hh),l1*.85);ms=smoothstep(.52,.70,P2(uv,vec2(5.,6.))*.45+P2(uv,vec2(23.,27.))*.30+P2(uv,vec2(70.,80.))*.25+.10*cr);}
 else{float w=P2(uv,vec2(3.,5.))*.5+P2(uv,vec2(9.,13.))*.5;c=mix(vec3(98.,84.,70.),vec3(142.,130.,114.),smoothstep(.3,.7,w));c*=.50+.70*f;c=mix(c,vec3(44.,34.,28.),cr*.70);c=mix(c,vec3(120.,84.,58.),smoothstep(.4,.8,s.z)*.35);
  float l1=ros(uv+.23,9.,.16,33,hh);c=mix(c,mix(vec3(158.,170.,146.),vec3(186.,190.,172.),hh),l1*.7*(1.-cr));l1=ros(uv+.57,17.,.10,58,hh);c=mix(c,vec3(190.,154.,66.),l1*.6*(1.-cr));ms=smoothstep(.46,.68,P2(uv,vec2(4.,3.))*.5+P2(uv,vec2(19.,17.))*.3+P2(uv,vec2(77.,70.))*.2);}
 o0=vec4(c/255.,clamp(s.x*(uKind==0?60.:22.)+.5,0.,1.));o1=vec4(clamp(-sl*.40+.5,0.,1.),ao,ms);}`;
 const sheet=(k,w,h,m,A,B)=>{const a=new RT(w,h,1,{nearest:true}),b=new RT(w,h,2,{fmt:gl.RGBA8,mips:true,repeat:true});a.bind();fsq(A,{uKind:k});b.bind();fsq(B,{uKind:k,uM:m,uH:a.tex[0]});gl.deleteTexture(a.tex[0]);gl.deleteFramebuffer(a.fb);const an=gl.getExtension('EXT_texture_filter_anisotropic');
  for(const t of b.tex){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);}RT.all=RT.all.filter(q=>q.deref()&&q.deref()!==a&&q.deref()!==b);return b.tex;};
 const init=()=>{if(S)return S;const vp=gl.getParameter(gl.VIEWPORT),fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),cur=gl.getParameter(gl.CURRENT_PROGRAM),on=[gl.DEPTH_TEST,gl.CULL_FACE,gl.BLEND].map(k=>[k,gl.isEnabled(k)]);on.forEach(([k])=>gl.disable(k));gl.depthMask(true);const A=new Prog('woodh',FS_WH),B=new Prog('woodc',FS_WC);
  S=[...sheet(0,512,2048,[.36,2],A,B),...sheet(1,1024,2048,[1,2],A,B)];gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...vp);on.forEach(([k,v])=>v&&gl.enable(k));gl.useProgram(cur);return S;};
 // the slope of a sheet laid on a surface: the frame from the way place and sheet run over the picture
 const G=`uniform sampler2D uWdA,uWdB,uBkA,uBkB;
vec3 bump(vec3 n,vec2 st,vec2 sl,vec2 k){vec3 a=dFdx(vP),b=dFdy(vP);vec2 u=dFdx(st),v=dFdy(st);float d=u.x*v.y-u.y*v.x;if(abs(d)<1e-14)return n;vec3 T=(a*v.y-b*u.y)/d,B=(b*u.x-a*v.x)/d;float t=length(T),w=length(B);if(!(t>1e-9&&w>1e-9))return n;T=T/t;B=B/w;vec3 r=n-(T*sl.x+B*sl.y)*k.x;return normalize(r);}
`;
 return{G,init,bind(){const s=init(),p=gl.getParameter(gl.CURRENT_PROGRAM);let l=loc.get(p);if(!l)loc.set(p,l=['uWdA','uWdB','uBkA','uBkB'].map(n=>gl.getUniformLocation(p,n)));let any=false;s.forEach((t,i)=>{if(!l[i])return;any=true;gl.activeTexture(gl.TEXTURE8+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l[i],8+i);});if(any)gl.activeTexture(gl.TEXTURE0);}};})();
