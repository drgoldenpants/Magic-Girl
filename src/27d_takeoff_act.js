// ---------- the take-off (leg T, 38d_takeoff.js), seen from behind her: what she, the broom and everything loose on them do. Pictures 7500-8002 ----------
// 7500 she sits on the hovering broom and breathes; 7575 the cat lands, the bristles dip, she finds her balance, hair and dress follow later still;
// 7575-7680 with every ring of wind a wave runs through dress, hair and bow and all becomes lighter; 7680 the held breath, she bends low; 7705 the blast; then the clean line of the climb.
// the sleeves keep off the bent elbow, where an arm does something the cloth was not simulated for
const SLEEVES={hair(){},bow:o=>o,dress(x,R,W){const J=RIGDATA,B={};for(const g of'LR')B[g]=[[J['sh'+g],J['el'+g],.040,.070],[J['el'+g],J['wr'+g],.070,.046]].map(([a,b,ra,rb])=>{const d=V.sub(b,a);return[a,d,V.dot(d,d),ra,rb];});
 for(let i=0;i<x.length;i+=3){const k=2*i,arm=clamp(1.4*(W[k+2]+W[k+3]+W[k+4]+W[k+5]),0,1);if(arm<=.3)continue;for(const[a,d,dd,ra,rb]of B[R[i]<0?'L':'R']){const v=[x[i]-a[0],x[i+1]-a[1],x[i+2]-a[2]],u=V.dot(v,d)/dd;if(u<.25&&ra<.05)continue;const c=clamp(u,0,1),q=V.mad(v,d,-c),l=V.len(q)+1e-5,m=mix(ra,rb,c);if(l<m){const e=(m-l)/l;x[i]+=q[0]*e;x[i+1]+=q[1]*e;x[i+2]+=q[2]*e;}}}}};
const TAKEACT=(()=>{const A=7500,BL=7705,PI2=6.2832,num=v=>typeof v==='number';
 const mixN=(a,b,k)=>num(a)&&num(b)?mix(a,b,k):Array.isArray(a)&&Array.isArray(b)?a.map((v,i)=>mix(v,b[i],k)):k<.5?a:b,mixP=(a,b,k)=>{const o={};for(const q of new Set([...Object.keys(a),...Object.keys(b)]))o[q]=mixN(a[q],b[q],k);return o;};
 // what hangs on a spring follows late and swings past: fn followed with frequency w (radians a picture) and damping z, worked out once from a fixed start
 const late=(fn,w,z)=>{let T=null;const A0=7460,H=.25,N=1640;return f=>{if(!T){T=new Float32Array(N);let y=fn(A0),v=0;for(let i=0;i<N;i++){T[i]=y;v+=(w*w*(fn(A0+i*H)-y)-2*z*w*v)*H;y+=v*H;}}const x=clamp((f-A0)/H,0,N-1.01),i=Math.floor(x);return mix(T[i],T[i+1],x-i);};};
 // the rings of wind (TAKEOFF.ring): when each is born and how strong; pulse: the push of all of them on something that feels it d pictures later
 let RG=null;const rings=()=>RG||=(()=>{const b=[];for(let f=7560;f<BL;f++)TAKEOFF.ring(f).forEach((r,i)=>{if(r[1]>0){b[i]||=[f-1,0];b[i][1]=max(b[i][1],r[1]);}});return b.filter(r=>r&&r[0]<BL-1);})();
 const pulse=(f,d)=>{let s=0;for(const[b,k]of rings()){const t=(f-b-d)/8;if(t>0)s+=k*t*t*Math.exp(2-2*t);}return s;};
 // lightness of a part that wakes d pictures late: grows with every ring, hangs in the held breath, gone at the blast
 const light=(f,d=0)=>{const g=min(f,BL),u=glide5(7580+d,7678+d*.45,g);return max(0,u*(.90+.10*sstep(7680,7700,g))+.20*(pulse(g,4+d*.35)-.6*u)*sstep(7592,7625,g)+.42*glide5(7683,7703,g)*sstep(60,20,d));};
 const air=f=>1-sstep(BL-.5,BL+3.5,f),after=f=>f>BL?f-BL:0,shake=f=>f>BL?Math.exp(-(f-BL)/12)*glide5(BL,BL+8,f):0;
 // ---- the body follows the broom
 const nose=f=>f<BL?-.122*TAKEOFF.dip(f)/.11:0,back1=late(nose,.42,.42),back2=late(nose,.30,.34),nod=late(nose,.24,.32),
  high=f=>TAKEOFF.pos(min(f,BL))[1],highH=late(high,.34,.30),highD=late(high,.27,.33);
 const yaw=f=>-.16*glide5(7514,7530,f)*(1-glide5(7552,7566,f))-.62*glide5(7577,7590,f)*(1-glide5(7596,7614,f))+.10*glide5(7618,7650,f)*(1-glide5(7672,7692,f)),yawH=late(yaw,.33,.36);
 // she sits upright because the stick points up under her; it comes down when she bends over it. Turned about her seat
 const tilt=f=>.31*(1-glide5(7678,7704,f))+.02*Math.sin((f-A)*.037),tip=(m,f)=>f<BL?M.mul(m,M.mul(M.tr(0,.02*(1-sstep(7685,BL,f)),.40),M.mul(M.rx(tilt(f)*(1-sstep(7685,BL,f))),M.tr(0,0,-.40)))):m;
 let FLY=null;
 function pose(f){const fly=FLY||=riderParams(715),t=f-A;
  if(f>=7745)return mixP(climb(f,fly),ride(f,fly),glide5(7745,7785,f));if(f>=BL+12)return climb(f,fly);
  // she sits: breath in back and shoulders, the weight goes over from one side to the other now and then
  const up=glide5(7598,7682,f),low=glide5(7681,7704,f),wake=1-low,br=Math.sin(t*.082)+.22*Math.sin(t*.164+.8),deep=glide5(7672,7690,f)*(1-glide5(7692,7704,f)),hold=mix(1,.25,glide5(7690,7700,f)),
   sway=.018*Math.sin(t*.047+.4)+.010*Math.sin(t*.083+2.1),kick=back1(f),swing=back2(f)-nose(f),
   lean=.56-.05*up+.60*low+.014*br*hold-.03*deep+.9*kick+1.1*(kick-nose(f)),
   hp=.22+.30*glide5(7612,7684,f)*(1-glide5(7684,7700,f))+.48*glide5(7686,7704,f)-.010*br-1.5*(nod(f)-nose(f))+.05*Math.sin(t*.039),
   P={...RIG.DEF,...fly,handL:null,handR:null,lean,side:(sway+.55*swing)*wake,twist:.03+.09*swing+.018*Math.sin(t*.052),proll:.02+.35*swing*wake,hpitch:hp,hyaw:yaw(f)-.03*Math.sin(t*.033),hroll:.03+.05*Math.sin(t*.041+1)*wake+.10*yaw(f),
    shrug:.008*br*hold+.020*deep+.10*max(0,-(high(f)-highD(f)))*wake+.022*low};
  // the fingers take hold anew: the front hand slides a little, then the other
  const re=.014*glide5(7532,7540,f)-.014*glide5(7650,7664,f),pull=.05*low;P.gripL=V.mix([0,-.010,.160+re*.6-.190*low],fly.gripL,glide5(7690,BL+3,f));P.gripR=V.mix([0,-.010,.100+re*.4-.215*low],fly.gripR,glide5(7692,BL+3,f));
  // elbows: a little out while all floats, drawn in for the start
  const eo=.10*up*wake-.32*low;for(const g of'LR'){const s=g==='L'?-1:1,p=fly['pole'+g];P['pole'+g]=[s*(.75+eo),p[1]-.25*low,p[2]+.30*low];}
  // the feet stay drawn up under the dress; they sink a little one after the other and swing; the knees close on the stick before the start
  for(const[g,d,w]of[['L',7603,.071],['R',7613,.063]]){const s=g==='L'?-1:1,k=glide5(d,d+56,f)*(1-glide5(7676,7700,f)),a=fly['ank'+g],sw=.035*Math.sin(t*w+(s>0?1.9:0))*k,h=[a[0]+s*.012,a[1]-.045-.008*s,a[2]+.03+.6*sw];P['ank'+g]=V.mix(a,h,k);}
  P.toe=fly.toe+.12*up*wake;P.seat=[fly.seat[0],fly.seat[1]+.012*up*wake,fly.seat[2]+.012*low];
  // a hand that would not reach takes the stick a little nearer
  for(let n=0;n<4;n++){const O=RIG.pose(P);for(const[g,i]of[['L',10],['R',11]]){const h=M.pt(O[i],RIGDATA['gc'+g]),q=P['grip'+g],e=q[2]<h[2]?V.len(V.sub(h,q)):0;P['grip'+g]=[q[0],q[1],q[2]+1.1*e];}}
  if(f>BL){const k=glide5(BL,BL+12,f),o=mixP(P,climb(f,fly),k);return o;}return P;}
 // thrown back, stretched along the stick, a shudder that dies away, then the clean line of the climb
 // (her feet stay low and close to the stick: further up and back the shoes come through the skirt)
 const climb=(f,fly)=>{const a=after(f),t=f-A,j=Math.exp(-a/7),q=shake(f),in_=sstep(20,45,a),br=Math.sin(t*.11);return{...fly,lean:fly.lean+.13*j+.05*(1-in_)+.030*q*Math.sin(a*.52)+.012*Math.sin(t*.21),
   hpitch:(fly.hpitch==null?fly.lean*.62:fly.hpitch)-.55*j+.05*q*Math.sin(a*.52+.6)+.03*br,hyaw:fly.hyaw+.03*q*Math.sin(a*.47),side:(fly.side||0)+.030*q*Math.sin(a*.50+.5)+.03*Math.sin(t*.09)*in_,seat:[fly.seat[0],fly.seat[1],fly.seat[2]+.055*j],shrug:.030*j+.006*br,
   ankL:V.add(fly.ankL,[-.006*q*Math.sin(a*1.9)+.012*j,-.022*j,.035*j+.008*q*Math.sin(a*1.5)]),ankR:V.add(fly.ankR,[.006*q*Math.sin(a*1.7)-.012*j,-.026*j,.040*j+.008*q*Math.sin(a*1.8+1)])};};
 // the ride to the train (38g_crossing.js): she comes down flat over the stick, sits up a little and looks to the right when the smoke of the train is seen, bends low again,
 // lies into the wide left turn, looks up at the coaches as she comes in beside them, and ends in the pose world I begins with
 let WAY=null;const wayOf=f=>{const T=WAY||=(()=>{const n=8002-7730,h=[],v=[];for(let i=0;i<=n;i++){const a=TAKEOFF.cam(7730+i-4).pos,b=TAKEOFF.cam(7730+i+4).pos,x=b[0]-a[0],z=b[2]-a[2];h.push(Math.atan2(x,-z)*180/PI);v.push(Math.log(Math.hypot(x,z)));}
   const d=L=>L.map((_,i)=>{const a=clamp(i-5,0,n),b=clamp(i+5,0,n);let e=L[b]-L[a];if(L===h)e=((e+540)%360)-180;return e/(b-a)*30;});return{n,t:d(h),g:d(v)};})(),rd=(L,x)=>{const i=clamp(x-7730,0,T.n-.001),k=floor(i);return mix(L[k],L[k+1],i-k);};return{turn:rd(T.t,f),ahead:rd(T.t,f+16),gas:rd(T.g,f+3)};};
 let TO=null;const ride=(f,fly)=>{const to=TO||=riderParams(2208),t=f-A,g=min(f,8002),e=1-glide5(7974,8000,g),w=wayOf(g),K=(...k)=>spline(k,g)[0],see=K([7745,0],[7792,0],[7808,1],[7834,1],[7854,0],[7940,0],[7956,.62],[7970,.62],[7990,0],[8002,0]),
   q={turn:w.turn*e,ahead:w.ahead*e,gas:clamp(w.gas,-1.2,1.2)*e,lean:K([7745,.04],[7776,.17],[7792,.10],[7812,-.15],[7836,-.13],[7868,.15],[7930,.17],[7968,.02],[7996,0],[8002,0]),up:K([7745,0],[7776,.10],[7814,.16],[7836,.15],[7870,.12],[7930,.10],[7985,0],[8002,0]),
    sh:[Math.sin(t*.243)+.6*Math.sin(t*.397+1),Math.sin(t*.203+2)+.6*Math.sin(t*.343)].map(v=>v*.006*e)},b=mixP({...fly,hpitch:fly.hpitch==null?fly.lean*.62:fly.hpitch},{...to,hpitch:to.hpitch==null?to.lean*.62:to.hpitch},glide5(7880,7994,g)),o=RIDEFEEL.bend(b,q,1);
  o.hyaw+=.62*see;o.twist+=.07*see;o.hroll+=.05*see;o.side+=.05*see;o.shrug=(o.shrug||0)+.005*Math.sin(t*.11)*e;return o;};
 // which picture of the simulated cloth and hair flutters in the wind of the ride: those of world I, run backwards so that its first one comes last (before 7824 forwards, with a soft turn between)
 const windF=f=>{const u=max(0,8002-f),s=178,c=5;return 2208+Math.hypot(s,c)-Math.hypot(u-s,c);};
 // ---- dress, hair and bow
 const cloth=(f,it)=>{const c=air(f),t=f-A,O=RIG.pose(it.P),join=glide5(7728,7755,f)*(1-glide5(7890,7990,f)),long=1-glide5(7912,7988,f),gale=glide5(7735,7775,f),a=after(f),wh=shake(f),Hm=M.mul(it.m,O[3]),hu=V.norm([Hm[1],Hm[5],Hm[9]]),
   legs=[[12,'hip','kn',.092,.088],[13,'hip','kn',.092,.088],[14,'kn','an',.084,.045],[15,'kn','an',.084,.045]].map(([i,p,q,ra,rb])=>{const g=i&1?'R':'L',se=it.P.seat,A_=V.sub(M.pt(O[i],RIGDATA[p+g]),se),d=V.sub(V.sub(M.pt(O[i],RIGDATA[q+g]),se),A_);return[A_,d,V.dot(d,d),ra,rb];}),
   lagD=(high(f)-highD(f))*c,lagH=(high(f)-highH(f))*c*(1-sstep(7696,7702,f)),lagY=(yawH(f)-yaw(f))*c;
  const taut=glide5(7640,7678,f)*(1-glide5(7740,7790,f));
  return{
   // Bowed deep over the stick the cloth would stand up over her thigh and leave a pocket open at the belt. The bent cloth settles once more: every point between belt and thigh
   // draws taut between its neighbours, her hips and thighs hold it out. Worked out anew for every picture from the same start, so nothing is carried over
   settle(D,P,O){if(taut<=0)return;const n=D.nf;let g=D.tautNet;if(!g){const R=D.RF,W=D.WF,I=D.S.idx,k=new Float32Array(n),nb=Array.from({length:n},()=>new Set());for(let i=0;i<n;i++){const y=R[3*i+1],a=W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5];k[i]=sstep(-.02,.07,y)*sstep(.40,.31,y)*sstep(.30,.05,a);}
     for(let t=0;t<I.length;t+=3)for(let a=0;a<3;a++){const i=I[t+a];if(k[i]>0){nb[i].add(I[t+(a+1)%3]);nb[i].add(I[t+(a+2)%3]);}}const id=[],at=[0],to=[];for(let i=0;i<n;i++)if(k[i]>0){id.push(i);for(const j of nb[i])to.push(j);at.push(to.length);}g=D.tautNet={id:Uint32Array.from(id),k:Float32Array.from(id,i=>k[i]),at:Uint32Array.from(at),to:Uint32Array.from(to),tmp:new Float32Array(3*id.length)};}
    const{id,k,at,to,tmp}=g,caps=[[12,'L'],[13,'R']].map(([i,q])=>{const a=M.pt(O[i],RIGDATA['hip'+q]),d=V.sub(M.pt(O[i],RIGDATA['kn'+q]),a);return[a,d,V.dot(d,d),.094,.088];});
    for(let it_=0;it_<110;it_++){for(let u=0;u<id.length;u++){const i=3*id[u];let X=0,Y=0,Z=0;const a=at[u],b=at[u+1];for(let q=a;q<b;q++){const j=3*to[q];X+=P[j];Y+=P[j+1];Z+=P[j+2];}const m=1/(b-a),w=.62*k[u]*taut;X=P[i]+(X*m-P[i])*w;Y=P[i+1]+(Y*m-P[i+1])*w;Z=P[i+2]+(Z*m-P[i+2])*w;
      for(const[A_,d,dd,ra,rb]of caps){const vx=X-A_[0],vy=Y-A_[1],vz=Z-A_[2],c_=clamp((vx*d[0]+vy*d[1]+vz*d[2])/dd,0,1),qx=vx-c_*d[0],qy=vy-c_*d[1],qz=vz-c_*d[2],l=Math.hypot(qx,qy,qz)+1e-5,rr=ra+(rb-ra)*c_;if(l<rr){const e=(rr-l)/l*k[u]*taut;X+=qx*e;Y+=qy*e;Z+=qz*e;}}
      tmp[3*u]=X;tmp[3*u+1]=Y;tmp[3*u+2]=Z;}for(let u=0;u<id.length;u++){const i=3*id[u];P[i]=tmp[3*u];P[i+1]=tmp[3*u+1];P[i+2]=tmp[3*u+2];}}},
   // the skirt fills from the hem; every ring runs up through it and round it; the landing presses it down a little
   dress(x,R,W){for(let i=0;i<x.length;i+=3){const w=2*i,arm=clamp(1.4*(W[w+2]+W[w+3]+W[w+4]+W[w+5]),0,1);if(arm>=.5)continue;let X=x[i],Y=x[i+1],Z=x[i+2];const s=clamp((.262-R[i+1])/.40,0,1);if(s>0&&long>0){const rx=X,rz=Z-.03,r=Math.hypot(rx,rz)+1e-4,th=Math.atan2(rx,rz);
      // the hem is heavy: it is never lifted, it hangs lower the more the skirt swells to the sides; waves run round it
      const F=c*light(f,12*(1-s)+5*(.5+.5*Math.sin(th*2+.7))),wide=Math.sin(th)**2,fold=Math.sin(th*7-t*.045)*.016+Math.sin(th*4+t*.031+1)*.014,o=F*(.105*wide*Math.pow(s,1.1)*(1.25-.45*s)+s*fold)+c*.006*s*Math.sin(t*.10+th*3-s*3)+wh*s*.018*Math.sin(s*5-a*1.15+th*2)+gale*s*(.010*Math.sin(t*.52-s*4+th*3)+.007*Math.sin(t*.83-s*6-th*2));
      X+=rx/r*o;Z+=rz/r*o*.6;Y-=s*s*(.050+.012*Math.sin(th*3+1))+F*.022*s*s+max(0,lagD)*s*.35;
      // and it is gathered in under her drawn-up legs, closed from below like a balloon; only the shoes look out behind
      {const k=sstep(.42,.98,s)*sstep(.10,.45,abs(Math.sin(th))+(rz<0?.5:0)),low_=-.185-.012*Math.sin(th*5+t*.04);X*=1-.80*k;Y=mix(Y,min(Y,low_),k);
       // in front it reaches over the knees
       if(rz<0)Z-=Math.pow(s,1.3)*.17*sstep(0,.8,-rz/r);}
      const g=Math.exp(-((X/.085)**2)),dy=.022-Y;if(dy>0&&F>0)Y+=c*sstep(0,.2,F)*g*dy*(rz<0?0:1);
      for(const[A_,d,dd,ra,rb]of legs){const v=[X-A_[0],Y-A_[1],Z-A_[2]],u=clamp(V.dot(v,d)/dd,0,1),q=V.mad(v,d,-u),l=V.len(q)+1e-5,rr=mix(ra,rb,u);if(l<rr){const e=(rr-l)/l;X+=q[0]*e;Y+=q[1]*e;Z+=q[2]*e;}}
      // back to the cloth as it was simulated, at the end of the leg
      X=mix(x[i],X,long);Y=mix(x[i+1],Y,long);Z=mix(x[i+2],Z,long);}
     if(join>0){const h=.026*join*sstep(-.02,.08,R[i+1])*sstep(.46,.36,R[i+1]),l=Math.hypot(X,Z)+1e-4;X+=X/l*h;Z+=Z/l*h;}
     x[i]=X;x[i+1]=Y;x[i+2]=Z;}SLEEVES.dress(x,R,W);},
   // like hair under water: whole locks lift from the neck outwards and up in slow curves, neighbours together, the tips late and curling; at the crown never more than some 40 degrees
   hair(G,R){if(c<=0&&wh<.01)return;const n=15,bend=glide5(7682,7698,f),hh=V.norm(V.mix(hu,[0,1,.35],.85*bend)),soft=1-.30*bend;for(let g=0;g<G.length/45;g++){const o=g*45,rq=Math.sin(g*127.1+3)*43758.5,rn=rq-Math.floor(rq),az=Math.atan2(R[o+42],R[o+44]+.03),front=sstep(.25,-.75,Math.cos(az)),lk=az*1.9,single=rn>.93?1.35:1,
      grp=.5+.5*Math.sin(lk*1.3+.8),slow=8*grp+4*rn,out=[Math.sin(az),0,Math.cos(az)],side=[Math.cos(az),0,-Math.sin(az)];let b=[mix(G[o],R[o],c),mix(G[o+1],R[o+1],c),mix(G[o+2],R[o+2],c)],L=[...b];
     for(let i=0;i<n;i++){const j=o+3*i,z=[mix(G[j],R[j],c),mix(G[j+1],R[j+1],c),mix(G[j+2],R[j+2],c)];if(i){let d=V.sub(z,b);const l=V.len(d)+1e-6,u=i/14;d=V.mul(d,1/l);
        const F=c*light(f,slow-10+14*u)*mix(1,.34,front)*single,k=sstep(.05,.80,u),q=u*u*c;
        // turned from its own direction towards out-and-up by an angle, more towards the tip, which curls over again
        let e=V.add(V.mul(hh,.75),V.mul(out,.9));e=V.mad(e,d,-V.dot(e,d));const el=V.len(e),an=soft*F*(1.12*k-.42*sstep(.66,1,u))+.14*F*Math.sin(u*3.4-t*.055+lk);if(el>.05&&an>0){e=V.mul(e,1/el);d=V.add(V.mul(d,Math.cos(an)),V.mul(e,Math.sin(an)));}
        d=V.add(d,V.add(V.mul(side,F*k*(.30*Math.sin(u*3.1-t*.047+lk*1.6)+.10*Math.sin(u*5.2-t*.071+rn*2))+q*(.045*Math.sin(t*.088-u*2+lk)+1.1*lagY)),V.add(V.mul(hu,-q*clamp(lagH*7,-.35,.35)*mix(1,.5,front)),V.mul(out,q*.03*Math.sin(t*.067+lk)))));
        if(wh>0)d=V.add(d,[.34*wh*u*Math.sin(u*4.4-a*1.2+lk),.30*wh*u*Math.sin(u*4.8-a*1.05+lk*.7),0]);
        L=V.mad(L,V.norm(d),l*(1+.55*F*u));}b=z;G[j]=L[0];G[j+1]=L[1];G[j+2]=L[2];}}},
   // the bow opens like wings, one loop a little after the other, and beats softly with the rings
   bow(o,B){const k=BOWCAGE.knot,R=B.R,p=B.pt;for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>3.5)continue;let d=[mix(o[j],R[j],c)-k[0],mix(o[j+1],R[j+1],c)-k[1],mix(o[j+2],R[j+2],c)-k[2]];if(p[i]<1.5){const one=p[i]<.5?0:1,sd=B.sd||=(()=>{let m=[0,0],n=[0,0];for(let q=0;q<B.n;q++)if(p[q]<1.5){const h=p[q]<.5?0:1;m[h]+=R[3*q]-k[0];n[h]++;}return m.map((v,h)=>Math.sign(v/n[h])||1);})(),l=V.len(d),w=sstep(.004,.06,l),F=c*light(f,one?14:4);
      let e=V.mul(d,1/(l+1e-6));e=V.add(e,V.mul(hu,w*(F*(.80+.16*Math.sin(t*.075+one*1.7))-lagH*6)));e=V.add(e,[sd[one]*w*F*(.75+.16*Math.sin(t*.061+one*2.2)),0,w*(.10*F+.03*c*Math.sin(t*.09+one))]);
      if(wh>0)e=V.add(e,[.25*wh*w*Math.sin(a*1.3-l*40+one),.30*wh*w*Math.sin(a*1.1-l*45),0]);d=V.mul(V.norm(e),l*(1+.05*w*F));}o[j]=k[0]+d[0];o[j+1]=k[1]+d[1];o[j+2]=k[2]+d[2];}return o;}};};
 return{pose,light,pulse,rings,
  item(f,it){it.takeoff=f;it.m=tip(it.m,f);it.pm=tip(it.pm,f-.5);it.clothx=cloth(f,it);const wt=glide5(7722,7772,f);if(wt>=1){it.f=windF(f);it.f0=it.f-.5;}else if(wt>0)it.mix={b:windF(f),t:wt};
   if(f>7745&&it.cam){it.P=RIDEFEEL.away(it.P,it.m,it.cam);it.P0=RIDEFEEL.away(it.P0,it.pm,it.pcam||it.cam);}
   // the shudder of the start goes through broom and all
   const q=g=>{const s=shake(g),a=after(g);return s>0?M.mul(M.tr(.006*s*Math.sin(a*.47),-.016*s*Math.sin(a*.52),0),M.rz(.026*s*Math.sin(a*.52))):null;},x=q(f),y=q(f-.5);if(x)it.m=M.mul(it.m,x);if(y)it.pm=M.mul(it.pm,y);
   const b=it.broom||BROOM0,F=light(f,8)*air(f);if(F>0)it.broom={...b,br:[b.br[0]*(1+.34*F+.02*F*Math.sin(f*.11)),...b.br.slice(1)],bq:[b.bq[0]+.45*F,...b.bq.slice(1)]};}};})();
// until the cat has its own moves here (27e): calm, then its fur stands up, then flat on the stick
CATACT.push((mv,g,it)=>{if(!it||!it.takeoff||typeof TAKECAT!=='undefined')return mv;const f=it.takeoff+g-it.f,F=glide5(7578,7625,f)*(1-glide5(7830,7855,f)),b=sstep(7703,7711,f)*(1-glide5(7815,7850,f)),o={...mv};
 o.hy=mv.hy*.5;o.hp=mv.hp*.4-.16*F*(1-b)+.12*b;o.eR=o.eL=.35*F*(1-b)+1.05*b;o.cr=mix(mv.cr*.4,.70,F)*(1-b)+.95*b;o.lx=mv.lx*.4;o.lz=mix(mv.lz*.3,-.04,b);o.puff=(mv.puff??1)*(1+2.6*F*(1-.5*b));o.tz=mix(mv.tz,.10,F*(1-b));return o;});
// ---- on the sea, beside the white liner (37_ships.js): she looks up at the balconies, both hands on the stick, the cat looks along
const SEAACT={A:6954,B:6985,
 // a place on the ship's side a little ahead of her, on the upper decks, in her own space (metres)
 to(m,f,eye){const[,x,z,h,v]=SHIPS.TABLE[0],a=rad(h),d=[Math.sin(a),0,-Math.cos(a)],s=v*(f-SHIPS.F0),c=[x+d[0]*s,0,z+d[2]*s],u=clamp(V.dot(V.sub(eye,c),d)+(V.dot(M.dir(m,[0,0,-1]),d)>0?26:-26),-68,60),p=V.mad([c[0],13,c[2]],d,u);return M.dir(M.invRigid(m),V.mul(V.sub(p,eye),2));},
 pose(P,m,f,eye){const{A,B}=this,look=glide5(A-26,A+4,f)*(1-glide5(B+4,B+34,f));return look<=0?P:{...P,...lookAt(P,this.to(m,f,eye),look*.8,.9)};},
 act(it,f,eye,peye){if(f<this.A-28||f>this.B+36)return;it.P=this.pose(it.P,it.m,f,eye);it.P0=this.pose(it.P0||it.P,it.pm,f-.5,peye);it.sea=f;it.seaTo=this.to(it.m,f,eye);}};
CATACT.push((mv,g,it)=>{if(!it||!it.sea)return mv;const f=it.sea+g-it.f,{A,B}=SEAACT,k=glide5(A-8,A+8,f)*(1-glide5(B+6,B+22,f));if(k<=0)return mv;const L=catLook(it.P,it.seaTo,1);return{...mv,hy:mix(mv.hy,L.hy,k),hp:mix(mv.hp,L.hp,k),ex:mix(mv.ex,L.ex,k),lx:mv.lx-.05*k};});
