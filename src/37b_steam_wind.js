// ---------- the steam of the engine in the one flight: no tables by picture number. Every bit of steam leaves the chimney or a cylinder in the beat of the engine, gets its strength and shape there once and for all, is taken along
// by the wind of the ride, grows, thins and dissolves within two or three seconds. The short film keeps its measured streams (37_steam.js); how a cloud of parcels is drawn is the same for both (36_u_volume.js) ----------
// Axes of the train (it stands still, the air passes with IV metres a second towards +z). Pure functions of the picture f: a parcel is known by the picture e in which it left.
const STEAMW=(()=>{const F=30,ev=t=>1-exp(-t);
 // t: seconds since it left (a little below 0: still inside the pipe). at: middle of the stream; S: how wide the stream is there; A: how much is left of it
 const SRC=[
  {n:3,life:3.1,a:.98,b:1.02,gap:IV/F,at:(t,g)=>t<0?[0,4.9+9*t,-17.75]:[-(4.3+1.5*g)*(t-.35*ev(t/.35)),4.9+(2.35+.6*g)*ev(t/.27)+.85*t,-17.75+IV*(t-.20*ev(t/.20))],S:t=>.24+1.30*max(t,0)**.62+.42*max(t,0),A:t=>exp(-((max(t,0)/1.75)**1.7))*(1-sstep(2.0,3.1,t)),beat:7.6,deep:.50},
  ...[-1,1].map(s=>({n:1.5,life:1.15,a:.62,b:.92,gap:.40,at:(t,g)=>t<0?[s*(1.45+1.6*t),1.02,-15.6]:[s*(1.45+(.95+.35*g)*ev(t/.32)+.25*t)-.55*t*t,1.02-.42*ev(t/.25)+(.55+.3*g)*t*t,-15.6+13.5*(t-.22*ev(t/.22))],S:t=>.13+.72*max(t,0)**.75,A:t=>exp(-((max(t,0)/.62)**1.6))*(1-sstep(.70,1.15,t)),beat:15.2,deep:.72,off:s*3.8}))];
 // the beat: how strongly the engine blows in picture e. At this speed the single strokes run together; what one sees is a swelling a few times a second, never quite even
 const beat=(q,e)=>{const x=(e+(q.off||0))/q.beat,k=floor(x),h=hash1(k*3.71+q.beat),r=x-k,p=sstep(0,.18,r)*(1-sstep(.30,1,r));return 1-q.deep+q.deep*p*(.75+.5*h);};
 const parcels=f=>{const P=[],ph=iPh(f);SRC.forEach((q,qi)=>{const N=Math.ceil(q.life*F);for(let e=floor(f)+1;e>f-N;e--)for(let k=0;k<Math.ceil(q.n);k++){const h=i=>hash1(e*1.37+k*41.3+qi*97.1+i*3.17);if(k>=q.n-.001-(q.n%1?h(12)*1:0))continue;const e0=e-h(0),t=(f-e0)/F;if(t<=0||t>=q.life)continue;
   const on=sstep(2206,2250,e0),B=beat(q,e0)*on,A=q.a*q.A(t)*sstep(0,.05,t)*(.35+.65*B)*on;if(A<.006)continue;
   const core=k===0,g=.6*(h(1)-.5)+.5*(noise3(e0*.045,qi*7.3,1.7)*2-1),an=h(2)*TAU,tw=(h(3)-.5)*.9,up=h(4)*2-1,ra=core?.38*h(5):.40+.55*sqrt(h(5)),big=h(6),gr=.80+.42*B,pos=T=>{const p=q.at(T,g),s=q.S(T)*gr*ra,a=an+tw*T;return[p[0]+cos(a)*s,p[1]+up*s*.9,p[2]+sin(a)*s];};
   const p=pos(t),pp=pos(t-.5/F),a=pos(t-ph[0].o/F),b=pos(t-ph[1].o/F),S=q.S(t)*gr,R=S*(core?mix(.62,.98,big):mix(.36,.80,big*big)),w=clamp(1.55*q.gap/(S*q.n*.5),.12,.8),o={d0:V.sub(p,a),d1:V.sub(p,b),b:q.b,L:ISUN};
   P.push({...o,p,pp,R,a:A*(core?1:mix(.7,1,h(7))),wt:(core?.85:1.2-.7*ra)*w});
   // behind a lump the slipstream draws out a tongue of two smaller ones
   if(!core&&h(8)<.6){let r=R,D=0;const dx=(h(9)-.5)*.8,dy=(h(10)-.4)*.8;for(let i=1;i<3;i++){D+=r*.85;r*=.78;P.push({...o,p:[p[0]+dx*D,p[1]+dy*D,p[2]+D],pp:[pp[0]+dx*D,pp[1]+dy*D,pp[2]+D],R:r,a:A*(.82-.2*i),wt:(.75-.15*i)*w});}}}});return P;};
 // what comes near the lens or near her thins out by its distance alone, at any time: she never flies through white
 const clear=(P,cc,me)=>{for(const q of P){q.a*=sstep(1.2,5.5,V.len(V.sub(q.p,cc.pos))-q.R)*sstep(.4,2.2,V.len(V.sub(q.p,me))-q.R);}return P;};
 return{parcels,clear};})();
