// ---------- the city: shop fronts with rooms behind the glass, awnings and parasols of sagging cloth with scalloped edges, café chairs, tables with
// candles and glasses, menu boards. Nobody inside, no words. Same vertex layout as the other things of the street ----------
const CSHOPS=(()=>{
// the rooms behind the windows (part 8 of the things; vC = metres along the pane, metres up, width of the pane): each shop its own goods, seen with their depth
const GLSL=`
// eight trades: 0 bread, 1 oil and syrup, 2 fruit and preserves, 3 books, 4 flowers, 5 lamps, 6 china, 7 bags and hats (39b_f_furniture.js puts the same goods before the door)
int shopKind(float s){return min(int(fract(s*7.31)*8.),7);}
vec3 goods(float h){vec3 P[8]=vec3[8](vec3(.36,.045,.035),vec3(.035,.075,.20),vec3(.50,.31,.06),vec3(.05,.17,.10),vec3(.52,.48,.40),vec3(.20,.06,.13),vec3(.33,.16,.055),vec3(.13,.20,.24));return P[int(fract(h)*7.99)];}
float cov(float d,float w){return clamp(.5-d/w,0.,1.);}
float ell(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);}
float rbx(vec2 p,vec2 h,float r){vec2 a=abs(p)-h+r;return length(max(a,0.))+min(max(a.x,a.y),0.)-r;}
// one thing on a shelf: p = metres from the middle of its foot; colour and how much of the pixel it covers
vec4 ware(int k,vec2 p,float h,float w){float h2=fract(h*17.3),h3=fract(h*53.1),a;vec3 c;
 if(k==0){if(h<.68){vec2 r=vec2(.085+.02*h2,.052+.014*h3);a=cov(ell(p-vec2(0.,r.y),r),w);c=mix(vec3(.42,.19,.055),vec3(.60,.36,.13),smoothstep(-.02,.05,p.y-r.y));c=mix(c,vec3(.70,.52,.28),cov(abs(abs(p.x+.35*(p.y-r.y))-.028)-.006,w)*step(r.y,p.y));}
  else{float x=mod(p.x+.09,.045)-.0225;a=cov(rbx(vec2(x,p.y-.17),vec2(.017,.17-.02*h2),.016),w)*step(abs(p.x),.088);c=vec3(.56,.31,.10)*(1.-.4*abs(x)/.02);}}
 else if(k==1){float b=rbx(p-vec2(0.,.095),vec2(.036,.095),.012),n=rbx(p-vec2(0.,.235),vec2(.012,.065),.004);a=cov(min(b,n),w);c=h<.30?vec3(.030,.085,.035):h<.55?vec3(.42,.29,.045):h<.72?vec3(.36,.045,.055):h<.86?vec3(.44,.17,.030):vec3(.38,.37,.27);c+=.30*cov(abs(p.x+.018)-.004,w)*step(p.y,.18);c=mix(c,mix(vec3(.58,.54,.44),goods(h2),step(.75,h3)),cov(rbx(p-vec2(0.,.085),vec2(.033,.036),.003),w));c=mix(c,goods(h3*2.),step(.27,p.y)*.9);}
 else if(k==2){float H=.055+.03*h2;a=cov(min(rbx(p-vec2(0.,H),vec2(.042,H),.014),rbx(p-vec2(0.,H*2.+.010),vec2(.036,.012),.004)),w);c=h<.3?vec3(.40,.045,.02):h<.55?vec3(.50,.25,.03):h<.75?vec3(.16,.20,.05):vec3(.22,.05,.10);c*=.8+.6*cov(abs(p.x+.022)-.005,w);c=mix(c,vec3(.60,.56,.47),cov(rbx(p-vec2(0.,H*.95),vec2(.034,.026),.004),w));c=mix(c,vec3(.44,.33,.13),step(H*2.,p.y));}
 else if(k==3){float H=.11+.035*h2;a=cov(rbx(p-vec2(0.,H),vec2(.0175,H),.003),w);c=goods(h*5.1)*(1.05-.9*abs(p.x)/.02*.5);c=mix(c,vec3(.55,.40,.14),cov(abs(abs(p.y-H)-H*.62)-.004,w)*step(.4,h3));}
 else if(k==4){float v=rbx(p-vec2(0.,.075),vec2(.042-.012*sin(p.y*20.),.075),.012),e=ell(p-vec2(0.,.235),vec2(.105,.095));float l=n2(p*42.+h*77.),f=smoothstep(.46,.60,n2(p*31.+h*31.));a=max(cov(v,w),cov(e+.030*(l-.5),w));c=mix(vec3(.035,.10,.030)*(.6+l),mix(goods(h2*3.)*1.5+.05,vec3(.62,.58,.52),step(.7,h3)),f);c=mix(c,mix(vec3(.30,.33,.35),vec3(.35,.15,.07),step(.5,h3)),step(p.y,.145));}
 else if(k==5){float y=p.y-.20,s=max(abs(p.x)-(.085-.30*y),abs(y-.055)-.060),st=min(rbx(p-vec2(0.,.085),vec2(.010+.02*h2*sin(p.y*30.),.075),.004),rbx(p-vec2(0.,.010),vec2(.045,.010),.006));a=cov(min(s,st),w);c=s<w*.5?mix(vec3(1.7,1.12,.55),vec3(1.4,.66,.30),step(.7,h3))*(1.25-6.*abs(y-.045)):vec3(.40,.28,.10);}
 else if(k==6){if(h<.5){float r=.085+.02*h2,l=length(p-vec2(0.,r));a=cov(l-r,w);c=mix(vec3(.62,.62,.60),goods(1.+.14*floor(h3*3.)),cov(abs(l-r*.80)-.009,w));c*=.85+.25*smoothstep(-r,r,p.y-r);}
  else{float cu=rbx(p-vec2(0.,.040),vec2(.036+.12*(p.y-.04),.038),.010),hd=abs(length(p-vec2(.050,.045))-.020)-.004;a=cov(min(cu,hd),w);c=mix(vec3(.60,.60,.58),goods(h3),step(.5,h2)*.8);}}
 else{if(h<.6){float b=max(abs(p.x)-(.105-.18*p.y),abs(p.y-.08)-.08),hd=abs(ell(p-vec2(0.,.165),vec2(.050,.060)))-.006;a=cov(p.y>.16?hd:b,w);c=mix(vec3(.24,.105,.045),goods(h2),step(.45,h3))*(1.-.35*cov(abs(p.y-.105)-.004,w));c+=vec3(.5,.36,.12)*cov(length(p-vec2(0.,.10))-.010,w);}
  else{float br=ell(p-vec2(0.,.022),vec2(.13,.020)),cr=max(ell(p-vec2(0.,.03),vec2(.078,.105)),.02-p.y);a=cov(min(br,cr),w);c=mix(vec3(.46,.37,.22),goods(h2),step(.5,h3));c=mix(c,vec3(.03),cov(abs(p.y-.052)-.012,w));}}
 return vec4(c,a);}
float cellW(int k){return k==3?.040:k==1||k==2?.105:k==5?.30:k==7?.29:.225;}
// shelves against a wall: a = along, b = up, w = width of a pixel there
vec3 shelves(float a,float b,float w,int kind,vec3 wall){
 float rh=kind==5?.56:.43,row=floor((b-.12)/rh),y=b-.12-row*rh,cw=cellW(kind),cell=floor(a/cw),h=h12(ivec2(int(cell)+200,int(row)+kind*37)),blur=smoothstep(.22,.8,w/cw);
 vec3 c=wall*(.80+.35*smoothstep(0.,rh,y));vec4 q=ware(kind,vec2((fract(a/cw)-.5)*cw,y-.022),h,max(w,1e-3));q.a*=step(.06,h)*step(.022,y);
 vec3 m=kind==5?vec3(.62,.42,.22):kind==0?vec3(.40,.24,.10):kind==6?vec3(.46,.46,.45):kind==4?vec3(.17,.17,.11):kind==1?vec3(.10,.09,.06):vec3(.21,.15,.10);
 c*=1.-.45*exp(-max(y-.02,0.)*9.)*(1.-blur);c=mix(mix(c,q.rgb,q.a),mix(wall*.7,m,.55),blur);if(kind==5)c+=vec3(.42,.25,.10)*exp(-pow((y-.25)/.16,2.))*(1.-.4*blur);
 float brd=clamp((.022-y)/max(w,1e-3)+.5,0.,1.)*mix(1.,.5,blur);return mix(c,vec3(.17,.095,.045),brd)*(.72+.34*smoothstep(.02,rh,y));}
vec3 room(vec2 p,float W,vec3 d,float shop,float w){
 int kind=shopKind(shop-floor(W));float D=1.9,u=p.x,v=p.y,x0=-.25,x1=W+.25,y1=2.75;d.z=max(d.z,.08);
 float tb=D/d.z,ts=abs(d.x)<1e-4?1e4:((d.x>0.?x1:x0)-u)/d.x,tf=abs(d.y)<1e-4?1e4:((d.y>0.?y1:0.)-v)/d.y,t=min(tb,min(ts,tf));vec3 q=vec3(u,v,0.)+d*t;
 float hue=fract(shop*3.7);vec3 wall=hue<.3?vec3(.44,.31,.18):hue<.55?vec3(.17,.24,.21):hue<.75?vec3(.31,.15,.12):vec3(.50,.46,.38),c;float pw=w*(1.+t*.6);
 if(t==tb)c=shelves(q.x+shop*9.,q.y,pw,kind,wall);
 else if(t==ts)c=shelves(q.z+shop*5.,q.y,pw/max(.35,abs(d.x)),kind,wall*.8)*.82;
 else if(d.y<0.){vec2 g=fract(q.xz/.42+.5)-.5;c=hue<.55?vec3(.24,.14,.07)*(.8+.4*h12(ivec2(int(floor(q.x/.14)),3))):mix(vec3(.40,.37,.32),vec3(.07,.065,.06),step(0.,g.x*g.y));c*=1.-.25*smoothstep(.6,1.6,q.z);}
 else{vec2 l=vec2(fract(q.x/.8)-.5,(q.z-.8)/.8);c=wall*.9+vec3(2.6,2.0,1.2)*(1.-smoothstep(.10,.16+pw,length(l)));}
 // two lamps hang over the table: a cord, a shade, light under it
 float tl=.95/d.z;if(tl<t){vec2 m=vec2(u,v)+d.xy*tl;for(int i=0;i<2;i++){vec2 e=m-vec2(W*(.28+.44*float(i)),1.98);float s=max(abs(e.x)-(.13-.55*e.y),abs(e.y-.06)-.06);vec3 sc=hue<.5?vec3(.03,.035,.035):vec3(.42,.29,.10);
   c=mix(c,sc*(1.+e.y*3.),cov(s,pw));c=mix(c,vec3(.02),cov(abs(e.x)-.004,pw)*step(.12,e.y));c+=vec3(2.4,1.75,.95)*cov(ell(e+vec2(0.,.004),vec2(.10,.014)),pw)+vec3(.30,.20,.09)*exp(-dot(e,e)*9.);}}
 // the window table: a step with the best pieces on it, larger, in two rows
 for(int r=1;r>=0;r--){float tm=(.22+.36*float(r))/d.z;if(tm<t){vec2 m=vec2(u,v)+d.xy*tm;float top=.30+.26*float(r),k=kind==3?.17:cellW(kind)*1.45,cell=floor(m.x/k+.5*float(r));
   if(m.x>.03&&m.x<W-.03){if(m.y<top){c=mix(vec3(.34,.29,.22),wall*.6,step(.5,fract(shop*11.)))*(.45+.55*m.y/top)*(1.-.5*cov(abs(m.y-top+.03)-.004,w));}
    float h=h12(ivec2(int(cell)+60+r*31,kind+int(shop*97.)));vec2 e=vec2((fract(m.x/k+.5*float(r))-.5)*k,m.y-top)/1.4;vec4 g;
    if(kind==3){float o=rbx(e-vec2(0.,.085),vec2(.052,.080),.004);g=vec4(mix(goods(h*7.),vec3(.58,.54,.45),cov(rbx(e-vec2(0.,.105),vec2(.034,.026),.002),w)),cov(o,w));}else g=ware(kind,e,h,w/1.4);
    c=mix(c,g.rgb*1.25,g.a*step(top,m.y)*step(.10,h)*(1.-smoothstep(.05,.13,w)));}}}
 // lit from above and from the front
 return c*(.75+.50*smoothstep(0.,2.4,q.y))*(kind>5?vec3(.98,1.02,1.08):vec3(1.15,.98,.80))*1.55;}
// the board over a shop: a picture of the trade in lit brass between two fine lines, no words. u = metres from its middle
vec3 board(vec2 u,float s,vec3 li){int k=shopKind(s);float w=max(length(fwidth(u))*.7,1e-3),h=fract(s*29.3),a;vec3 bg=h<.22?vec3(.020,.045,.075):h<.42?vec3(.020,.060,.042):h<.58?vec3(.085,.018,.022):h<.76?vec3(.030,.028,.030):h<.88?vec3(.34,.31,.25):vec3(.12,.075,.035);vec2 p=u*1.18+vec2(0.,.0);
 if(k==0){a=ell(p,vec2(.21,.105));a=max(a,-(min(min(abs(p.x+.3*p.y),abs(p.x+.3*p.y-.09)),abs(p.x+.3*p.y+.09))-.013)*step(-.02,p.y)-step(p.y,-.02));}
 else if(k==1){a=min(rbx(p-vec2(-.05,-.03),vec2(.040,.105),.016),rbx(p-vec2(-.05,.10),vec2(.014,.05),.004));vec2 q=vec2((p.x-.075)*.8+p.y*.6,-(p.x-.075)*.6+p.y*.8);a=min(a,max(max(length(q-vec2(-.055,0.))-.095,length(q-vec2(.055,0.))-.095),.004-abs(q.x)));}
 else if(k==2){a=min(ell(p-vec2(-.035,-.02),vec2(.075,.10)),ell(p-vec2(.035,-.02),vec2(.075,.10)));a=min(a,ell(vec2(p.x*.8-p.y*.6+.045,p.x*.6+p.y*.8-.115),vec2(.045,.020)));}
 else if(k==3){vec2 q=vec2(abs(p.x),p.y+.10*abs(p.x));a=abs(rbx(q-vec2(.105,.0),vec2(.095,.095),.008))-.008;a=min(a,max(min(min(abs(q.y-.04),abs(q.y)),abs(q.y+.04))-.007,abs(q.x-.105)-.060));}
 else if(k==4){float an=atan(p.x,p.y),r=length(p);a=max(r-.075-.055*abs(cos(an*2.5)),.030-r);a=min(a,r-.017);}
 else if(k==5){a=max(abs(p.x)-(.095-.45*(p.y-.03)),abs(p.y-.045)-.060);a=min(a,rbx(p-vec2(0.,-.065),vec2(.009,.05),.002));a=min(a,rbx(p-vec2(0.,-.122),vec2(.055,.009),.004));}
 else if(k==6){a=min(max(ell(p-vec2(-.01,.05),vec2(.105,.135)),p.y-.05),abs(length((p-vec2(.11,.0))*vec2(1.,.9))-.036)-.010);a=min(a,rbx(p-vec2(-.01,-.115),vec2(.12,.009),.006));}
 else{a=max(abs(p.x)-(.125-.15*p.y),abs(p.y+.035)-.080);a=min(a,abs(ell(p-vec2(0.,.05),vec2(.060,.078)))-.010);}
 float ln=max(cov(abs(u.y)-.006,w)*smoothstep(.24,.27,abs(u.x))*smoothstep(1.42,.95,abs(u.x)),cov(abs(abs(u.x)-.95)+abs(u.y)-.035,w)),rim=cov(abs(rbx(u,vec2(1.60,.175),.02))-.005,w);
 return bg*(li*1.2+vec3(.30,.20,.10)*exp(-pow((u.y-.22)/.16,2.)))+vec3(2.6,1.85,.90)*max(cov(a,w),ln*.55*min(1.,.012/w))+vec3(.30,.20,.08)*rim+vec3(.24,.16,.07)*exp(-dot(p,p)*16.);}
`;
const G=()=>({v:[],I:[]});
const vert=(g,p,n,c,m)=>{g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m);return g.v.length/10-1;};
const quad=(g,a,b,c,d,col,m=0)=>{const x_=V.cross(V.sub(c,a),V.sub(d,b)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c,d].map(p=>vert(g,p,n,col,m));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
const tri=(g,a,b,c,col,m=0)=>{const x_=V.cross(V.sub(b,a),V.sub(c,a)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c].map(p=>vert(g,p,n,col,m));g.I.push(...i);};
const box=(g,x,y,z,w,h,d,col,m=0)=>{const P=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*d/2],q=(a,b,c,e)=>quad(g,P(...a),P(...b),P(...c),P(...e),col,m);
 q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);q([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);q([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);q([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);q([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);};
const rod=(g,a,b,r,col,m=0,n=4)=>{const d=V.norm(V.sub(b,a)),x=V.norm(V.cross(abs(d[1])<.95?[0,1,0]:[1,0,0],d)),y=V.cross(d,x),P=(p,i)=>{const t=i/n*2*PI;return V.add(p,V.add(V.mul(x,cos(t)*r),V.mul(y,sin(t)*r)));};for(let i=0;i<n;i++)quad(g,P(a,i),P(a,i+1),P(b,i+1),P(b,i),col,m);};
const ring=(g,x,z,y0,y1,r0,r1,n,col,m=0)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad(g,[x+cos(b)*r0,y0,z+sin(b)*r0],[x+cos(a)*r0,y0,z+sin(a)*r0],[x+cos(a)*r1,y1,z+sin(a)*r1],[x+cos(b)*r1,y1,z+sin(b)*r1],col,m);}};
const frame=[.035,.028,.024],wood=[.11,.062,.028],brass=[.55,.36,.10],steel=[.09,.10,.12];
// a shop front one bay wide (4 m), against a wall in the plane z = 0, facing +z
const shop=()=>{const g=G(),stone=[.36,.33,.28];
 box(g,0,.19,.07,4,.38,.14,stone);box(g,0,.40,.10,3.9,.05,.2,[.46,.43,.37]);for(const s of[-1,1]){box(g,s*1.86,1.85,.1,.28,3.3,.2,stone);box(g,s*1.86,.55,.13,.34,.3,.24,stone);box(g,s*1.86,3.36,.13,.34,.2,.24,stone);}box(g,0,3.6,.14,4,.34,.28,stone);box(g,0,3.79,.19,4,.06,.38,[.46,.43,.37]);
 // the glass, with the room behind it
 const pane=(x0,x1,y0,y1)=>{const w=x1-x0,i=[[x0,y0,0,0],[x1,y0,w,0],[x1,y1,w,1],[x0,y1,0,1]].map(([x,y,u,t])=>vert(g,[x,y,.035],[0,0,1],[u,y,w],8));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
 pane(-1.7,.6,.42,2.92);pane(.66,1.68,.10,2.92);
 for(const x of[-1.71,-.55,.6,.66,1.69])box(g,x,1.66,.07,.055,2.6,.06,frame);for(const y of[.43,2.42,2.93])box(g,-.55,y,.07,2.32,.055,.06,frame);for(const y of[.14,.92,2.42,2.93])box(g,1.17,y,.07,1.02,y<1?.09:.055,.06,frame);box(g,1.17,.5,.045,1.0,.75,.02,[.07,.05,.04]);
 box(g,.80,1.22,.12,.035,.42,.035,brass,4);box(g,.80,1.02,.095,.02,.02,.05,brass,4);box(g,.80,1.42,.095,.02,.02,.05,brass,4);box(g,1.17,.06,.2,1.15,.12,.3,stone);
 // the board over the window (its picture: board() in the shader), two lamps reaching out over it
 box(g,0,3.22,.17,3.3,.42,.08,[.05,.045,.04]);{const i=[[-1.65,3.01],[1.65,3.01],[1.65,3.43],[-1.65,3.43]].map(([x,y])=>vert(g,[x,y,.213],[0,0,1],[x,y-3.22,0],15));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);}box(g,0,3.45,.19,3.42,.05,.12,brass,4);box(g,0,2.995,.19,3.42,.05,.12,brass,4);
 // small things of a front: a mat, a bell by the door, a card with the opening hours, a box with herbs under the window
 box(g,1.17,.125,.52,.86,.02,.46,[.10,.065,.035]);box(g,1.62,1.45,.13,.05,.08,.03,brass,4);box(g,1.40,1.55,.10,.14,.20,.008,[.55,.52,.45]);
 box(g,-.55,.50,.24,1.9,.15,.20,[.16,.085,.040]);for(let k=0;k<64;k++){const u=(k*.618)%1,w=(k*.414)%1,t=(k*.732)%1,x=-1.44+1.78*((k+.5)/64),z=.24+(w-.5)*.16,h=.07+.13*u,a=k*2.4,r=.045+.03*t,lx=cos(a)*r,lz=Math.sin(a)*r,c=[.022+.030*t,.070+.055*u,.022+.012*w],q=[[x,.565,z],[x+lx*.55-lz*.5,.565+h*.6,z+lz*.55+lx*.5],[x+lx,.565+h,z+lz],[x+lx*.55+lz*.5,.565+h*.6,z+lz*.55-lx*.5]],n=V.norm([lx*4,.6,lz*4+.35]),o=q.map(p=>vert(g,p,n,c,1));g.I.push(o[0],o[1],o[2],o[0],o[2],o[3],o[0],o[2],o[1],o[0],o[3],o[2]);}
 for(const x of[-1.45,1.45]){rod(g,[x,3.62,.28],[x,3.68,.55],.015,frame);box(g,x,3.64,.57,.16,.09,.14,frame);box(g,x,3.59,.57,.12,.015,.1,[4,2.6,1.2],2);}
 return g;};
// an awning drawn out over the window: cloth between a roller in its box and a front bar on two folding arms, with a valance cut in scallops.
// Part 17: vC = (metres along, 0 at the wall .. 1 at the bar, 1..2 down the valance); stripes, weave, folds and the light through it: AWN in the shader
const awning=()=>{const g=G(),N=20,M_=6,w=3.6,P=(u,t)=>[-w/2+w*u,3.08-.55*t-.055*sin(PI*t)-.022*sin(PI*t)*sin(PI*((u*2.5)%1))-.010*sin(u*41)*t,.17+1.25*t],
  nr=(u,t)=>{const e=.004,a=V.sub(P(min(u+e,1),t),P(max(u-e,0),t)),b=V.sub(P(u,min(t+e,1)),P(u,max(t-e,0)));return V.norm(V.cross(b,a));};
 {const o=g.v.length/10;for(let j=0;j<=M_;j++)for(let i=0;i<=N;i++){const u=i/N,t=j/M_;vert(g,P(u,t),nr(u,t),[u*w,t,0],17);}for(let j=0;j<M_;j++)for(let i=0;i<N;i++){const a=o+j*(N+1)+i;g.I.push(a,a+N+1,a+N+2,a,a+N+2,a+1);}}
 // the valance: nine scallops, each a little curved in the wind
 {const n=72,o=g.v.length/10;for(let i=0;i<=n;i++){const u=i/n,p=P(u,1),s=sin(PI*((u*9)%1)),h=.10+.115*Math.pow(max(s,0),.7),q=.018*sin(u*56.5);for(const[f,y]of[[0,0],[.5,.5],[1,1]])vert(g,[p[0],p[1]-.012-h*y,p[2]+.03+q*y+.012*s*y],V.norm([-.35*cos(u*56.5)*y,.05,1]),[u*w,1,f+.001],17);}for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=o+i*3+k;g.I.push(a,a+1,a+4,a,a+4,a+3);}}
 // the side cheeks of the cloth turn down a hand's breadth; box, bar with end caps, arms with elbows
 box(g,0,3.13,.11,w+.10,.17,.19,[.33,.32,.30],4);box(g,0,3.225,.13,w+.14,.02,.24,[.16,.16,.16],4);for(const s of[-1,1])box(g,s*(w/2+.065),3.13,.11,.03,.20,.22,frame);
 rod(g,P(0,1),P(1,1),.026,[.40,.39,.36],4,7);for(const u of[0,1]){const p=P(u,1);box(g,p[0]+(u?.02:-.02),p[1],p[2],.03,.075,.075,frame);}
 for(const s of[-1,1]){const a=[s*1.55,2.90,.13],b=[s*.72,2.76,.72],c=[s*1.42,2.545,1.36];rod(g,a,b,.021,[.42,.41,.39],4,6);rod(g,b,c,.017,[.42,.41,.39],4,6);box(g,...b,.07,.06,.07,frame);box(g,...a,.09,.14,.10,frame);}
 // a crank hangs at the side
 rod(g,[1.72,3.05,.22],[1.74,1.75,.16],.008,brass,4,5);rod(g,[1.74,1.75,.16],[1.74,1.70,.24],.010,frame,0,5);
 return g;};
const AWN=`if(k==17){float h=fract(vS*7.77),h2=fract(vS*23.1),x=vC.x,t=vC.y,vl=vC.z,w=max(fwidth(x),1e-4),fy=max(fwidth(vP.y)+fwidth(vP.z),1e-4);vec3 A=h<.18?vec3(.40,.050,.045):h<.34?vec3(.045,.17,.12):h<.52?vec3(.050,.095,.25):h<.66?vec3(.52,.28,.07):h<.80?vec3(.30,.13,.055):vec3(.10,.19,.21),W=vec3(.56,.52,.44);
  // broad stripes, a broad one between two thin ones, or one colour with a border
  float q=x/.36,f=abs(fract(q)-.5),bw=w/.36,st=h2<.5?clamp(.5+(f-.25)/bw,0.,1.):h2<.78?1.-max(clamp(.5+(.12-f)/bw,0.,1.),clamp(.5+(.035-abs(f-.26))/bw,0.,1.)):.0;st=mix(st,h2<.5?.5:h2<.78?.62:0.,smoothstep(.5,1.2,bw));
  al=mix(A,W,st);if(h2>=.78)al=mix(al,W,max(clamp(.5+(.030-abs(t-.90)*1.35)/(fy+.004),0.,1.)*step(vl,.0005),clamp(.5+(.09-abs(vl-.30))/(fwidth(vl)+.01),0.,1.)*step(.0005,vl)));
  float near=1.-smoothstep(.0012,.004,w),weave=n2(vec2(x*430.,vP.y*430.+vP.z*430.));al*=1.+.22*(weave-.5)*near;
  // seams between the widths, a hem along the scallops, folds towards the bar, darker where rain has run down
  float se=abs(fract(x/1.2+.5)-.5)*1.2;al*=1.-.30*clamp(.5+(.006-se)/w,0.,1.)*min(1.,.012/w);al*=1.-.28*clamp(.5+(.05-abs(vl-.93))/(fwidth(vl)+.01),0.,1.)*step(.0005,vl);
  float fo=(sin(x*8.7+vS*40.)*.5+sin(x*19.+t*3.+vS*90.)*.3)*smoothstep(.1,1.,t);al*=1.+.13*fo;al*=.90+.20*n2(vec2(x*2.3+vS*50.,t*1.1));
  // the window lights it from below and shines through; the street lights it from above
  float under=gl_FrontFacing?0.:1.,fall=vl>.0005?.30:.75*exp(-t*1.1)+.16;vec3 room_=fract(vS*7.31)>.72?vec3(.80,.92,1.):vec3(1.,.74,.42);c=al*(li*(.95-.25*under)+room_*fall*mix(.62,1.75,under));
  vec3 r=reflect(-v,n);c+=csky(vec3(r.x,abs(r.y)+.1,r.z))*.05*pow(1.-max(dot(n,v),0.),3.);}`;
// a parasol of eight gores (part 7: each gore its colour by the way it faces), sagging between the ribs, its edge scalloped
const canopy=(g,x,z,y,r,rise)=>{const N=8,S=4,M_=4,rib=k=>k/N*2*PI,P=(k,s,t)=>{const a0=rib(k),a1=rib(k+1),e=[mix(cos(a0),cos(a1),s),mix(sin(a0),sin(a1),s)],sg=sin(PI*s);
   return[x+e[0]*r*t,y+rise*(1-Math.pow(t,1.5))-sg*.075*t*r,z+e[1]*r*t];};
 const face=(p,u)=>{const x_=V.cross(V.sub(p[2],p[0]),V.sub(p[3],p[1])),n=V.mul(x_,1/(Math.hypot(...x_)||1)),i=p.map((q,j)=>vert(g,q,n,u[j],10));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
 for(let k=0;k<N;k++){for(let i=0;i<S;i++){const s0=i/S,s1=(i+1)/S;for(let j=0;j<M_;j++){const t0=j/M_,t1=(j+1)/M_;face([P(k,s0,t1),P(k,s1,t1),P(k,s1,t0),P(k,s0,t0)],[[t1,s0,0],[t1,s1,0],[t0,s1,0],[t0,s0,0]]);}
     const a=P(k,s0,1),b=P(k,s1,1),dn=(p,s)=>[p[0]+(p[0]-x)*.02,p[1]-.10-.03*sin(PI*s),p[2]+(p[2]-z)*.02];face([a,b,dn(b,s1),dn(a,s0)],[[1,s0,1],[1,s1,1],[1,s1,1],[1,s0,1]]);}
   rod(g,[x,y+rise-.03,z],[x+cos(rib(k))*r,y-.015,z+sin(rib(k))*r],.009,steel);rod(g,[x,y-.22,z],[x+cos(rib(k))*r*.55,y+rise*.55,z+sin(rib(k))*r*.55],.007,steel);}
 rod(g,[x,y+rise-.02,z],[x,y+rise+.14,z],.016,brass,4,5);ring(g,x,z,y+rise+.14,y+rise+.19,.035,.01,6,brass,4);};
const chair=(g,x,z,f)=>{const s=.21,leg=(dx,dz,h)=>rod(g,[x+dx*1.12,0,z+dz*1.12],[x+dx,h,z+dz],.016,wood);for(const dx of[-s,s])for(const dz of[-s,s])leg(dx,dz,.46);
 ring(g,x,z,.455,.485,.245,.245,12,wood);ring(g,x,z,.485,.50,.245,.001,12,[.30,.19,.09]);
 // a bent back: two posts, a curved rail and two bars
 const bx=x+f*s,pt=(t,y)=>[bx+f*(.07*(1-t*t)+.02),y,z+t*s];for(const t of[-1,1]){rod(g,[bx,.47,z+t*s],pt(t,.90),.016,wood);}
 for(let i=0;i<6;i++){const t=i/3-1,u=(i+1)/3-1;rod(g,pt(t,.90+.04*(1-t*t)),pt(u,.90+.04*(1-u*u)),.019,wood);rod(g,pt(t,.70),pt(u,.70),.011,wood);}};
const cafe=()=>{const g=G(),marble=[.55,.53,.50];
 ring(g,0,0,0,.035,.26,.24,10,steel);rod(g,[0,0,0],[0,.72,0],.032,steel,4,6);ring(g,0,0,.725,.755,.43,.43,18,brass,4);ring(g,0,0,.755,.762,.43,.001,18,marble);ring(g,0,0,.72,.725,.001,.43,18,steel);
 rod(g,[0,.76,0],[0,2.38,0],.022,brass,4,6);canopy(g,0,0,2.06,1.32,.46);
 chair(g,-.72,0,-1);chair(g,.72,0,1);
 // two more seats across, turned: the same chair, its x and z exchanged; a cushion on each; mats, plates with cake, folded napkins
 {const h=G();chair(h,-.74,0,-1);chair(h,.74,0,1);const o=g.v.length/10;for(let i=0;i<h.v.length;i+=10){const v=h.v;g.v.push(-v[i+2],v[i+1],v[i],-v[i+5],v[i+4],v[i+3],v[i+6],v[i+7],v[i+8],v[i+9]);}for(const i of h.I)g.I.push(i+o);}
 for(const[x,z]of[[-.72,0],[.72,0],[0,-.74],[0,.74]]){ring(g,x,z,.50,.535,.205,.19,10,[1,1,1],5);ring(g,x,z,.535,.54,.19,.001,10,[1,1,1],5);}
 for(const[x,z]of[[-.27,.02],[.27,-.02]]){box(g,x,.7635,z+.10,.22,.003,.16,[1,1,1],5);ring(g,x,z+.10,.765,.775,.055,.072,12,[.60,.59,.56]);box(g,x,.79,z+.10,.06,.035,.045,[.34,.15,.06]);box(g,x,.811,z+.10,.062,.008,.047,[.62,.56,.48]);}
 ring(g,0,0,1.90,1.94,.05,.06,6,brass,4);ring(g,0,0,1.78,1.90,.045,.05,6,[1.9,1.2,.55],2);
 // a candle in its glass, two cups on saucers, a bottle and two glasses
 ring(g,0,0,.762,.86,.035,.045,8,[1.9,1.05,.38],2);tri(g,[-.012,.86,0],[.012,.86,0],[0,.915,0],[7,4.4,1.6],2);tri(g,[0,.86,-.012],[0,.86,.012],[0,.915,0],[7,4.4,1.6],2);
 for(const s of[-1,1]){ring(g,s*.22,s*.08,.763,.772,.075,.08,10,[.72,.70,.66]);ring(g,s*.22,s*.08,.772,.84,.032,.045,8,[.72,.70,.66]);ring(g,s*.22,s*.08,.83,.832,.04,.001,8,[.09,.04,.02]);
  const gx=-s*.06,gz=s*.24;ring(g,gx,gz,.763,.766,.038,.002,8,[.5,.55,.6],4);rod(g,[gx,.765,gz],[gx,.85,gz],.005,[.5,.55,.6],4);ring(g,gx,gz,.85,.93,.018,.044,8,[.20,.03,.05],4);}
 ring(g,.14,-.2,.762,.93,.038,.038,8,[.02,.09,.04],4);ring(g,.14,-.2,.93,.99,.038,.012,8,[.02,.09,.04],4);ring(g,.14,-.2,.99,1.05,.012,.012,6,[.5,.34,.08],4);
 // the menu board on its two legs, beside the table, lines of chalk and a little drawing
 const bz=.86,bx=.55;for(const s of[-1,1]){quad(g,[bx-.24,.08,bz+s*.17],[bx+.24,.08,bz+s*.17],[bx+.24,.86,bz+s*.02],[bx-.24,.86,bz+s*.02],wood);const off=(t,u,e=.006)=>[bx+u,.08+.78*t,bz+s*(.17-.15*t+e)];
  quad(g,off(.08,-.2),off(.08,.2),off(.93,.2),off(.93,-.2),[.012,.016,.014]);for(let i=0;i<6;i++){const t=.76-i*.11,w=.10+.07*((i*.618)%1);quad(g,off(t,-.15,.009),off(t,-.15+w*1.5,.009),off(t+.022,-.15+w*1.5,.009),off(t+.022,-.15,.009),i?[.5,.5,.46]:[.75,.55,.2]);if(i)quad(g,off(t,.11,.009),off(t,.155,.009),off(t+.022,.155,.009),off(t+.022,.11,.009),[.5,.5,.46]);}}
 return g;};
// an eight-sided kiosk: lit windows with goods all round, a flared roof with ribs, a counter shelf, newspapers on racks
const kiosk=()=>{const g=G(),N=8,green=[.035,.085,.062],dk=[.022,.05,.038],R=1.15,P=(a,r,y)=>[cos(a)*r,y,sin(a)*r];
 ring(g,0,0,0,.14,R+.1,R+.08,N,[.30,.28,.25]);ring(g,0,0,.14,.95,R,R,N,green);ring(g,0,0,.95,1.03,R+.14,R+.14,N,brass,4);ring(g,0,0,1.03,1.05,R+.14,R-.02,N,dk);
 for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,p=P(a,R-.02,0),q=P(b,R-.02,0),w=Math.hypot(q[0]-p[0],q[2]-p[2]),nr=V.norm([p[0]+q[0],0,p[2]+q[2]]);
  const k=[[p,0,1.05,0],[q,w,1.05,0],[q,w,2.12,1],[p,0,2.12,1]].map(([c,u,y])=>vert(g,[c[0],y,c[2]],nr,[u,y-.9,w],8));
  // wind each pane so that it looks outwards
  if(V.dot(V.cross(V.sub(q,p),[0,1,0]),nr)>0)g.I.push(k[0],k[1],k[2],k[0],k[2],k[3]);else g.I.push(k[0],k[2],k[1],k[0],k[3],k[2]);
  rod(g,P(a,R,.14),P(a,R,2.2),.035,green);
  for(const[y0,y1]of[[.24,.86]]){const m=V.mix(p,q,.5),t=V.norm(V.sub(q,p)),o=(s,y)=>[m[0]+t[0]*s+nr[0]*.025,y,m[2]+t[2]*s+nr[2]*.025];if(i%2)for(let j=0;j<3;j++)quad(g,o(-.3,y0+j*.22),o(.3,y0+j*.22),o(.3,y0+j*.22+.17),o(-.3,y0+j*.22+.17),[[.55,.52,.46],[.45,.10,.07],[.09,.18,.34],[.62,.46,.10]][(i+j)%4]);else quad(g,o(-.32,y0),o(.32,y0),o(.32,y1),o(-.32,y1),dk);}}
 ring(g,0,0,2.12,2.36,R+.03,R+.05,N,green);ring(g,0,0,2.18,2.30,R+.056,R+.062,N,[2.2,1.45,.6],2);ring(g,0,0,2.36,2.40,R+.5,R+.48,N,brass,4);ring(g,0,0,2.34,2.36,R+.05,R+.5,N,[.9,.55,.22],2);
 const prof=[[R+.48,2.40],[1.22,2.52],[.95,2.78],[.62,3.02],[.30,3.14],[.14,3.18]];for(let j=0;j<prof.length-1;j++){ring(g,0,0,prof[j][1],prof[j+1][1],prof[j][0],prof[j+1][0],N,dk,4);
  for(let i=0;i<N;i++){const a=i/N*2*PI;rod(g,P(a,prof[j][0]+.01,prof[j][1]+.012),P(a,prof[j+1][0]+.01,prof[j+1][1]+.012),.018,brass,4);}}
 ring(g,0,0,3.18,3.34,.14,.16,N,[2.6,1.8,.8],2);ring(g,0,0,3.34,3.48,.22,.03,N,dk,4);rod(g,[0,3.48,0],[0,3.72,0],.015,brass,4);return g;};
function models(){return{shop:shop(),awning:awning(),cafe:cafe(),kiosk:kiosk()};}
return{models,canopy,GLSL,AWN};})();
