// ---------- the sea front south of the harbour, seen from above: a stadium on made ground (nobody in it): the pitch under its floodlights, tiers of seats, a roof of white cloth with the light coming through; a promenade with
// palms and lamps, the beach with its rows of parasols and the slow edge of the water, a pier with a round house at its end ----------
CITY.ARENA={x:548,z:932,rot:.42,y:3.5};
CITY.shoreX=z=>{let a=0,b=1300;for(let i=0;i<22;i++){const m=(a+b)/2;CITY.d(m,z)>0?a=m:b=m;}return a;};
// the line of the shore under the beach, evened out; at(z,o): a point o metres out from it
CITY.beachLine=(()=>{let L=null;return()=>L||=(()=>{const z0=1028,z1=1448,st=4,S=[],raw=z=>{let a=0;for(let k=-4;k<=4;k++)a+=CITY.shoreX(z+k*5);return a/9;};for(let z=z0;z<=z1;z+=st)S.push([raw(z),z]);
  const n=i=>{const a=S[max(0,i-1)],b=S[min(S.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[1]-a[1])/l,-(b[0]-a[0])/l];},y=(o,w)=>{if(o<=12)return 3.45;const u=(o-12)/(30*w);return u<1?1.75*Math.pow(1-u,1.25):-(u-1)*4.2;},wd=z=>sstep(z0+8,z0+56,z)*sstep(z1+6,z1-40,z)*.86+.14,
   at=(z,o)=>{const i=clamp((z-z0)/st,0,S.length-1),k=min(S.length-2,i|0),t=i-k,a=S[k],b=S[k+1],q=n(k);return[mix(a[0],b[0],t)+q[0]*o,y(o,wd(z)),mix(a[1],b[1],t)+q[1]*o];};
  return{S,n,y,wd,at,st};})();})();
CITY.arenaLine=(()=>{let L=null;return()=>L||=(()=>{const A=CITY.ARENA,N=144,se=(t,a,b,n)=>{const c=cos(t),s=sin(t);return[a*Math.sign(c)*Math.pow(abs(c),2/n),b*Math.sign(s)*Math.pow(abs(s),2/n)];},c=cos(A.rot),s=sin(A.rot),T=[];
  // even steps along the outer outline
  const M_=2880,Q=[];let l=0,p=null;for(let i=0;i<=M_;i++){const q=se(i/M_*2*PI,98,80,2.7);if(p)l+=Math.hypot(q[0]-p[0],q[1]-p[1]);Q.push(l);p=q;}
  for(let i=0,k=0;i<=N;i++){const w=l*i/N;while(k<M_-1&&Q[k+1]<w)k++;T.push((k+(w-Q[k])/(Q[k+1]-Q[k]||1))/M_*2*PI);}
  const loc=(i,r)=>{const a=se(T[i],62,44,2.5),b=se(T[i],98,80,2.7);return[mix(a[0],b[0],r),mix(a[1],b[1],r)];},wor=(x,z)=>[A.x+c*x+s*z,A.z-s*x+c*z],
   edge=(x,z)=>{const u=x-A.x,v=z-A.z,f=Math.atan2(v,u),n=4.5,r=Math.pow(Math.pow(abs(cos(f))/124,n)+Math.pow(abs(sin(f))/112,n),-1/n),X=A.x+cos(f)*r,Z=A.z+sin(f)*r;return[max(X,CITY.shoreX(Z)-2.5),Z];};
  return{N,len:l,loc,wor,edge};})();})();
CITY.part.arena={init(){const A=CITY.ARENA,L=CITY.arenaLine(),{N,loc,wor,edge}=L,v=[],I=[],Y=A.y;
  // rows of [x,z,y,w] for every step round -> a band of part m; w: metres along the profile
  const band=(rows,m)=>{const o=v.length/12,K=rows.length,P=(i,j)=>{const[x,z,y]=rows[j](i%N);return[x,y,z];};for(let j=0;j<K;j++)for(let i=0;i<=N;i++){const p=P(i,j),a=P(i+1,j),b=P(i+N-1,j),c=P(i,min(K-1,j+1)),d=P(i,max(0,j-1)),n=V.norm(V.cross(V.sub(a,b),V.sub(c,d))),r=rows[j](i%N),lx=r[4]??0,lz=r[5]??0;v.push(p[0],p[1],p[2],n[0],n[1],n[2],m,i/N,r[3],lx,lz,0);if(i&&j){const q=o+j*(N+1)+i;I.push(q-N-2,q-N-1,q,q-N-2,q,q-1);}}},
   at=(r,y,w)=>i=>{const[a,b]=loc(i,r),[x,z]=wor(a,b);return[x,z,Y+y,w,a,b];};
  band([at(0,1.2,0),at(.40,8.4,16.3)],1);band([at(.405,8.4,0),at(.405,11.6,3.2)],2);band([at(.41,11.6,17),at(.93,25.2,40)],1);band([at(.93,25.2,0),at(1,25.2,3)],6);
  band([at(1,26.4,26.4),at(1.012,13,13),at(1,0,0)],3);
  {const R_=[1.05,.86,.66,.46,.27];band(R_.map((r,k)=>at(r,28+3.4*sin(k/4*1.35),k/4)),4);band([at(.27,28+3.4*sin(1.35),0),at(.262,27.0+3.4*sin(1.35),1.2)],5);band(R_.map((r,k)=>at(r,27+3.4*sin(k/4*1.35),k/4)).reverse(),8);}
  // the place round it, out to the quay
  {const F=[0,.16,.36,.6,.8,1],g=f=>i=>{const[a,b]=loc(i,1),[x,z]=wor(a,b),[X,Z]=edge(x,z),d=Math.hypot(X-x,Z-z);return[mix(x,X,f),mix(z,Z,f),Y,d*f,d,0];};band(F.map(g),7);}
  {const o=v.length/12;for(const[a,b]of[[-64,-46],[64,-46],[64,46],[-64,46]]){const[x,z]=wor(a,b);v.push(x,Y+.12,z,0,1,0,0,0,0,a,b,0);}I.push(o,o+1,o+2,o,o+2,o+3);}
  this.m=new Mesh(new Float32Array(v),[3,3,1,2,3],I);
  this.p=new Prog('carena',CITYFS+`in vec3 vP,vN,vL;in vec2 vU;flat in float vM;in vec4 vA,vB;
   float inn(float d,float fw){return clamp(.5-d/max(fw,1e-3),0.,1.);}
   float bx(vec2 p,vec2 h){vec2 g=abs(p)-h;return length(max(g,0.))+min(max(g.x,g.y),0.);}
   void main(){if(vP.y<uClip)discard;vec3 v=vP-uEye;float l=length(v);v/=l;vec3 n=normalize(vN);if(dot(n,v)>0.)n=-n;int m=int(vM+.5);float fw=max(length(dFdx(vP)),length(dFdy(vP)))*.7,u=vU.x,w=vU.y,cu=fwidth(u);if(cu>.5)cu=0.;
    vec3 al=vec3(.3),em=vec3(0.),flood=vec3(1.,.985,.94);float sky=1.;
    if(m==0){vec2 p=vL.xy,a=abs(p);float st=mix(step(.5,fract(p.x/21.+.25)),.5,smoothstep(4.,12.,fw)),d=min(abs(max(a.x-52.5,a.y-34.)),max(abs(p.x),a.y-34.)),q_=52.5-a.x;
      d=min(d,abs(length(p)-9.15));d=min(d,max(abs(max(q_-16.5,a.y-20.16)),-q_));d=min(d,max(abs(max(q_-5.5,a.y-9.16)),-q_));d=min(d,max(abs(length(vec2(q_-11.,a.y))-9.15),16.5-q_));if(max(a.x-52.6,a.y-34.1)>0.)d=9.;
      al=mix(vec3(.052,.150,.030),vec3(.078,.205,.046),st)*(.88+.24*mix(.5,n2(p*.9),1.-smoothstep(.4,1.4,fw)));al=mix(al,vec3(.72),inn(d-.08,fw)*min(1.,.22/max(fw,.16)));
      float ap=bx(p,vec2(56.,37.5));al=mix(vec3(.085,.10,.14),al,inn(ap,fw));em+=vec3(.55,.75,1.)*1.6*inn(abs(ap-1.6)-.45,fw)*min(1.,.9/fw);
      al*=1.+.10*(step(.5,fract(p.y/17.+.25))-.5)*(1.-smoothstep(5.,14.,fw));al=mix(al,vec3(.115,.120,.050),.34*exp(-(pow(q_-4.,2.)/22.+a.y*a.y/16.))+.22*exp(-dot(p,p)/7.));
      {float bn=bx(vec2(a.x-13.,p.y+40.2),vec2(6.2,1.1));al=mix(al,vec3(.40,.42,.46),inn(bn,fw));em+=vec3(1.,.9,.75)*.5*inn(abs(bn)-.12,fw)*min(1.,.24/fw);}
      float gl=inn(bx(vec2(q_+1.1,a.y),vec2(1.1,3.7)),fw);al=mix(al,vec3(.42),gl*.6);em+=al*flood*2.15*(1.-.10*length(p/vec2(60.,42.)));sky=.4;}
    else if(m==1){float rw=mix(smoothstep(.25,.45,fract(w/.86)),.62,smoothstep(.25,.8,fw)),k=u*48.,ai=mix(smoothstep(.055,.03,abs(fract(k)-.5)),.09,smoothstep(.03,.14,cu*48.)),bl=h12(ivec2(int(floor(k+.5)),int(w>16.7)));
      vec3 s=mix(vec3(.040,.085,.26),vec3(.05,.13,.36),bl);float band=smoothstep(.4,.0,abs(fract(w/11.5+.12*sin(u*37.7))-.5)-.10);s=mix(s,vec3(.46,.48,.52),band*.8);al=mix(s*(.45+.75*rw),vec3(.36,.36,.37),ai);
      {float lw_=w>16.7?28.5:8.2,ku=u*24.,mu=(fract(ku)-.5)*${(L.len*.82).toFixed(1)}/24.,dm=bx(vec2(mu,w-lw_),vec2(1.7,1.25)),wk=inn(abs(w-lw_-1.9)-.55,fw)*min(1.,1.1/max(fw,.5));al=mix(al,vec3(.34,.34,.35),wk*.85);float cn=1.-smoothstep(.03,.12,cu*24.);al=mix(al,vec3(.42,.42,.43),inn(dm-.35,fw)*cn);al=mix(al,vec3(.05),inn(dm,fw)*cn);em+=vec3(1.,.66,.34)*.62*inn(dm,fw)*cn*smoothstep(lw_+1.4,lw_-1.2,w);
       float rl=min(abs(w-.25),abs(w-17.25));em+=vec3(.55,.75,1.)*.55*inn(rl-.16,fw)*min(1.,.32/fw);}
      em+=al*flood*(1.75*exp(-w/15.)+.36);sky=.35;}
    else if(m==2){float k=u*96.,g=mix(smoothstep(.06,.10,abs(fract(k)-.5)*-1.+.5),.88,smoothstep(.1,.4,cu*96.));float r=h12(ivec2(int(floor(k)),7));al=vec3(.05);em+=vec3(1.,.70,.40)*(.35+1.1*mix(r,.5,smoothstep(.2,.7,cu*96.)))*g*smoothstep(0.,.3,w)*smoothstep(3.2,2.8,w);}
    else if(m==3){float k=u*144.,f=abs(fract(k)-.5)*2.,rib=mix(smoothstep(.70,.86,f),.24,smoothstep(.15,.5,cu*144.)),fl=w/5.2,ff=fract(fl),slab=mix(smoothstep(.86,.92,ff),.12,smoothstep(.1,.4,fwidth(fl)));float r=h12(ivec2(int(floor(k*.5)),int(fl)));
      al=mix(vec3(.05,.06,.08),vec3(.52,.52,.54),max(rib,slab));vec3 hue=mix(vec3(.10,.26,.85),vec3(.40,.16,.78),.5+.5*sin(u*12.566+uT*.10));em+=vec3(1.,.70,.40)*(1.-max(rib,slab))*(w<20.8?.30+.55*mix(r,.5,smoothstep(.2,.6,cu*72.)):.02);
      em+=al*(vec3(1.,.72,.44)*1.4*exp(-w/5.)+hue*1.5*smoothstep(6.,24.,w));}
    else if(m==4||m==8){float k=u*48.,f=abs(fract(k)-.5)*2.,tr=mix(smoothstep(.90,.97,f),.06,smoothstep(.06,.3,cu*48.)),cb=mix(smoothstep(.06,.02,abs(fract(w*6.)-.5)),.08,smoothstep(.06,.3,fwidth(w*6.)));
      n=normalize(n+normalize(vec3(-vL.y,0.,vL.x)+1e-4)*(fract(k)-.5)*.5);al=vec3(.62,.62,.64)*(1.-.45*tr);float in_=smoothstep(.0,1.,w);float wr=abs(w-.52);al=mix(al,vec3(.30,.31,.33),inn(wr-.012,fwidth(w)));em+=vec3(1.,.95,.85)*(m==4?.9:.4)*smoothstep(.955,.985,f)*(1.-smoothstep(.06,.25,cu*48.))*smoothstep(.40,.26,abs(fract(w*12.)-.5))*(1.-smoothstep(.10,.30,fwidth(w*12.)))*.55;em+=vec3(1.,.95,.86)*.32*smoothstep(.93,.96,w)*(1.-tr);em+=vec3(1.,.93,.80)*(m==8?1.1:(.055+.34*in_*in_))*(1.-.62*tr)*(1.-.30*cb)*(.86+.14*cos(k*6.2832));sky=m==8?.1:.9;}
    else if(m==5){al=vec3(.2);float k=u*192.;em+=vec3(1.,.97,.90)*mix(.5+4.6*smoothstep(.42,.24,abs(fract(k)-.5)),2.6,smoothstep(.15,.5,cu*192.));}
    else if(m==6){al=vec3(.20);em+=vec3(1.,.7,.4)*.05;}
    else{ // the place: rings of paving, rays of light in the ground, beds with trees, pools of light under the lamps
      float d=vL.x,C=${(L.len).toFixed(1)}+6.283*w,k=u*36.,a=(fract(k)-.5)*C/36.,rg=mix(step(.5,fract(w/7.)),.5,smoothstep(1.5,5.,fw)),j=mix(max(smoothstep(.46,.49,abs(fract(w/1.4)-.5)),smoothstep(.47,.49,abs(fract(u*C/1.4*.99)-.5))),.05,smoothstep(.15,.5,fw));
      al=mix(vec3(.215,.20,.19),vec3(.31,.285,.255),rg)*(1.-.4*j)*(.85+.3*n2(vP.xz*.13));float bed=bx(vec2(a,w-mix(13.,d-13.,step(d*.5,w))),vec2(3.1,5.2))-1.2;bed=d<34.?9.:bed;al=mix(al,vec3(.36,.34,.31),inn(abs(bed)-.22,fw));al=mix(al,mix(vec3(.022,.050,.016),vec3(.055,.095,.032),n2(vP.xz*.8)),inn(bed+.2,fw));
      float ln=abs(abs(a)-C/72.),lw=max(.10,fw*.4);em+=vec3(.80,.88,1.)*.85*inn(ln-lw,fw)*min(1.,.22/max(fw,.2))*smoothstep(1.,3.,w)*smoothstep(0.,3.,d-w-3.);
      float b=(fract(u*36.)-.5)*C/36.,b2=(fract(u*36.+.5)-.5)*C/36.;vec3 warm=vec3(1.,.66,.34);float w1=d*.5;em+=al*warm*(.95*exp(-(b2*b2+(w-6.5)*(w-6.5))/22.)+.95*exp(-(b2*b2+(w-w1)*(w-w1))/26.)+.8*exp(-(b2*b2+(w-d+5.)*(w-d+5.))/20.)+.17)+al*vec3(.9,.7,.5)*.55*exp(-w/5.);}
    vec3 c=al*clight(n,0.,99.)*sky+em;o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aU;layout(location=4)in vec3 aL;out vec3 vP,vN,vL;out vec2 vU;flat out float vM;out vec4 vA,vB;void main(){vP=aP;vN=aN;vL=aL;vU=aU;vM=aM;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);
  this.beach();},
 // promenade and beach: a sheet along the shore, o metres out to the sea, s along it
 beach(){const{S,n,y,wd,st}=CITY.beachLine(),v=[],I=[],O=[-5,0,6,12,12.05,15,19,24,29,34,38,42,46,54];
  S.forEach((p,i)=>{const q=n(i),w=wd(p[1]);O.forEach((o,j)=>{v.push(p[0]+q[0]*o,y(o,w)+(o>13&&o<40?.22*(noise3(p[0]*.13+o,3.3,p[1]*.13)-.5):0),p[1]+q[1]*o,o,i*st,w);if(i&&j){const e=i*O.length+j,f=e-O.length;I.push(f-1,f,e,f-1,e,e-1);}});});
  this.b=new Mesh(new Float32Array(v),[3,3],I);
  this.pb=new Prog('cbeach',CITYFS+`in vec3 vP,vO;in vec4 vA,vB;float inn(float d,float fw){return clamp(.5-d/max(fw,1e-3),0.,1.);}
   void main(){if(vP.y<uClip)discard;vec3 v=vP-uEye;float l=length(v);v/=l;float ox=vO.x,s=vO.y,fw=max(length(dFdx(vP)),length(dFdy(vP)))*.7;vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(n,v)>0.)n=-n;vec3 al,em=vec3(0.),warm=vec3(1.,.64,.32);
    float sl=(fract(s/18.)-.5)*18.,dl=ox-6.2,L=1.35*exp(-(sl*sl+dl*dl)/15.)+.30*exp(-(sl*sl*.5+dl*dl)/150.);
    if(ox<12.02){ // paving in long waves, a red lane for bicycles, a low wall towards the beach
      float wv=fract((ox+1.3*sin(s*.24))/3.4),b=mix(smoothstep(.46,.46+fw*.3+.02,wv)*smoothstep(1.,.98-fw*.3,wv),.5,smoothstep(1.2,3.6,fw));al=mix(vec3(.37,.325,.27),vec3(.155,.135,.135),b);
      al=mix(al,vec3(.235,.085,.055),inn(abs(ox-9.6)-1.35,fw));al=mix(al,vec3(.5),inn(abs(abs(ox-9.6)-1.4)-.08,fw)*min(1.,.3/fw));al=mix(al,vec3(.40,.37,.33),inn(abs(ox-11.75)-.3,fw));al*=.86+.28*mix(.5,n2(vP.xz*.7),1.-smoothstep(.6,2.,fw));if(vP.y<3.3){al=vec3(.27,.235,.20)*(.8+.4*n2(vec2(s*.9,vP.y*3.)));L*=.6;}em+=al*warm*(L+.10);}
    else{ // sand, drier and wetter; where the water has just been it mirrors the sky
      float r=n2(vP.xz*.35),f=mix(.5,n2(vP.xz*2.3),1.-smoothstep(.25,.9,fw));al=vec3(.44,.345,.225)*(.80+.24*r+.18*f);al*=1.-.25*mix(smoothstep(.30,.10,abs(fract(ox/1.1+.2*r)-.5)),.3,smoothstep(.2,.7,fw))*smoothstep(1.7,1.1,vP.y)*smoothstep(.5,.7,vP.y);
      float sw=.17+.13*sin(uT*.50+s*.045+2.4*n2(vec2(s*.02,3.)))+.10*(n2(vec2(s*.11,uT*.13))-.5),wet=smoothstep(.62,.34,vP.y),film=smoothstep(.03,-.03,vP.y-sw);al*=1.-.55*wet;
      em+=al*warm*(.52*exp(-(ox-12.)/12.)*(.65+.35*cos(s*.349))+.045)+vec3(.010,.014,.026)*wet;em+=vec3(.012,.026,.040)*film;
      float lace=smoothstep(.42,.70,n2(vP.xz*.85+vec2(uT*.10,0.))*.6+n2(vP.xz*2.6)*.4),ed=vP.y-sw,foam=smoothstep(-.10,-.01,ed)*smoothstep(.035,.0,ed)+.55*lace*smoothstep(-.42,-.05,ed)*smoothstep(.0,-.05,ed);em+=vec3(.26,.285,.34)*clamp(foam,0.,1.)*mix(1.,.8,smoothstep(.6,2.,fw));al*=1.-.7*film;}
    vec3 c=al*clight(n,0.,99.)+em;o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aO;out vec3 vP,vO;out vec4 vA,vB;void main(){vP=aP;vO=aO;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);},
 draw(X){if(X.pass!=='main'&&!GRID.baking)return;const A=CITY.ARENA;if(X.vis([A.x,15,A.z],170)){this.p.use(X.u);this.m.draw();}if(X.vis([445,2,1246],215)){this.pb.use(X.u);this.b.draw();}}};
// what stands on it: quay, trees, lamps, masts, pier, beach houses. kit: the builders of 39a_city_sea.js
CITY.south=({G,lamp,wall,jetty,boat,boulder,coast,DECOR,WARM,WHITE,RED,AQUA})=>{const R=rng(7741),A=CITY.ARENA,L=CITY.arenaLine(),{N,loc,wor,edge}=L,Y=A.y,put=(k,x,y,z,s)=>DECOR[k].push(x,y,z,R()*7,s,R(),R(),1);
 wall(coast(712,822),()=>[1,0],true);
 {const P=[];for(let i=0;i<=N;i++){const[a,b]=loc(i%N,1),[x,z]=wor(a,b),e=edge(x,z);if(e[0]>CITY.shoreX(e[1])+1)P.push([Math.atan2(e[1]-A.z,e[0]-A.x),e]);}P.sort((a,b)=>a[0]-b[0]);wall(P.map(p=>p[1]),p=>{const x=p[0]-A.x,z=p[1]-A.z,l=Math.hypot(x,z);return[x/l,z/l];},true);}
 for(let i=0;i<36;i++){const at=(f,g)=>{const k=((i+f)*4)%N,[a,b]=loc(k|0,1),[x,z]=wor(a,b),[X,Z]=edge(x,z),d=Math.hypot(X-x,Z-z),w=g(d);return[mix(x,X,w/d),mix(z,Z,w/d),d];};
  for(const g of[()=>6.5,d=>d*.5,d=>d-5]){const[x,z,d]=at(0,g);if(d<14&&g(d)!==6.5)continue;G.cyl(x,Y,z,.09,.06,4.6,5,7,false);lamp(x,Y+4.7,z,.24,WARM,2.6);}
  {const[,,d]=at(.5,()=>1);if(d>34)for(const w of[13,d-13])for(const e of[-3.2,0,3.2]){const[x,z]=at(.5,()=>w+e);put('oak',x,Y+.05,z,.78+R()*.3);}}}
 // masts that hold the roof, with their cables
 for(let i=0;i<12;i++){const k=(i*12+6)%N,p=(r,y)=>{const[a,b]=loc(k,r),[x,z]=wor(a,b);return[x,Y+y,z];},top=p(1.24,50);G.bar(p(1.07,0),top,1.1,0);for(const r of[.32,.62])G.bar(top,p(r,r<.5?31.2:30.2),.22,4);G.bar(top,p(1.36,0),.22,4);lamp(...top,.4,RED,1.5,1);}
 // pier with a round house at its end
 const B_=CITY.beachLine(),pz=1238,px=CITY.shoreX(pz)+11,ex=px+116;jetty([px,pz],[ex,pz],5.2);G.cyl(ex+9,-1.5,pz,12.5,12.5,2.2,28,17,true);G.cyl(ex+9,.7,pz,12.2,12.2,.12,28,2,true);G.cyl(ex+9,.8,pz,7,7,3.4,20,12,false);G.cyl(ex+9,4.1,pz,8.8,8.8,.3,24,17,true);G.cyl(ex+9,4.4,pz,8.6,1.2,2.8,24,11,false);G.cyl(ex+9,7.2,pz,1.2,1.2,1.4,10,16,false);G.cyl(ex+9,8.6,pz,1.5,0,1.2,10,11,false);G.cyl(ex+9,3.95,pz,8.4,8.4,.12,24,27,true);
 for(let i=0;i<14;i++){const a=i/14*2*PI;lamp(ex+9+11.6*cos(a),2.6,pz+11.6*sin(a),.2,WARM,2.2);G.cyl(ex+9+11.6*cos(a),.8,pz+11.6*sin(a),.05,.05,1.8,4,7,false);}lamp(ex+9,7.9,pz,.9,WARM,3);
 for(const[k,dx,dz,h]of[['sport',42,-9,PI/2],['m18',66,-8,PI/2],['launch',84,-6,PI/2],['m32',62,11,-PI/2],['s16',94,9,PI/2],['scat',26,10,-PI/2]])boat(k,px+dx,pz+dz,h,1);
 // the promenade: two rows of palms, lamps between them, low walls; the beach: houses with terraces, parasols and deck chairs in rows
 for(let z=1036;z<1442;z+=6){const o=q=>B_.at(z,q);if((z/6|0)%2===0){const a=o(2.6);put('palm',a[0],3.4,a[2],.85+R()*.3);}else{const a=o(7.9);put('palm',a[0],3.4,a[2],.8+R()*.3);}}
 for(let s=9;s<412;s+=18){const a=B_.at(1028+s,6.2);G.cyl(a[0],3.4,a[2],.10,.06,6.2,6,7,false);for(const e of[-1,1]){G.bar([a[0],9.5,a[2]],[a[0]+e*1.5,9.8,a[2]],.10,7);lamp(a[0]+e*1.5,9.6,a[2],.26,WARM,2.6);}}
 [[1088,1],[1150,0],[1196,1],[1282,0],[1330,1],[1382,0]].forEach(([z,k])=>{const h=B_.at(z,16),rot=0;G.box(h[0],.6,h[2],9,1.6,17,2,rot);G.box(h[0]-1,2.2,h[2],6,3,11,k?12:19,rot);G.box(h[0]-1,5.2,h[2],7.2,.28,12.4,0,rot);G.box(h[0]+3.6,4.6,h[2],3.4,.12,11,k?30:6,rot);lamp(h[0]+3,3.9,h[2]-3,.24,WARM,2.6);lamp(h[0]+3,3.9,h[2]+3,.24,WARM,2.6);
  const tint=R();for(let r=0;r<3;r++)for(let c=-4;c<=4;c++){if(R()<.08)continue;const p=B_.at(z+c*5.2,24.5+r*4.9);if(abs(c)<1&&r<2)continue;const y=max(p[1],.05);DECOR.par.push(p[0],y,p[2],R()*7,.86,tint,R(),1);for(const e of[-.95,.95])G.box(p[0]+.5,y+.12,p[2]+e,1.9,.22,.62,r&1?0:6,0);}});
 for(const z of[1064,1122,1172,1262,1306,1356,1408])for(let o=12;o<36;o+=2.4){const p=B_.at(z,o);G.box(p[0],p[1]-.05,p[2],2.3,.12,1.5,2,0);}
 // blocks of stone at both ends of the beach
 for(const z of[1044,1450])for(let o=8;o<60;o+=1.5)for(let k=-1;k<2;k++){const x=CITY.shoreX(z)+o;boulder(x+R(),.9-o*.02-abs(k)*.7,z+k*1.9+R(),1.0+R()*.9);}};
if(!CITY.order.includes('arena'))CITY.order.splice(CITY.order.indexOf('sea'),0,'arena');
