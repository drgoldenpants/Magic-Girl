// ---------- the change of the worlds at the upper end of the storm (journey only) ----------
// Long before it the sea of clouds stands all round her in its own colours (68c_veil_thunder.js), only she herself was still finished in the colours of the storm's sea. They go over into those of the world above
// the clouds on the way there; what is laid behind her is taken back through the same colours and does not change by it.
const SEAMGRADE={from:-26,to:-3,next:null,peek:null,
 mix(a,b,k){return typeof a==='number'&&typeof b==='number'?a+(b-a)*k:Array.isArray(a)&&Array.isArray(b)&&a.length===b.length?a.map((v,i)=>this.mix(v,b[i],k)):a;},
 of(q,leg,g){
  // out of the clouds over the city (gap): within the torn layer the colours and the sharpness of the world above go over into those of the city
  if(q&&q.L.type==='gap'&&leg===q.j){const k=sstep(-26,0,q.x);if(k<=0)return g;const o={...GRADE0,...g},z={...GRADE0,bloom:.085,th:1.05,vig:.22,con:.03,sat:1,sharp:.5,tone:toneAt(CITY.E0,'E')},r={...o};for(const i in o)if(i in z)r[i]=this.mix(o[i],z[i],k);return r;}
  if(!q||q.L.type!=='thunder'||leg!==q.j)return g;const k=sstep(this.from,this.to,q.x);if(k<=0)return g;
  const o={...GRADE0,...g},z={...GRADE0,bloom:g.bloom??GRADE0.bloom,th:1.05,vig:.22,con:.03,sat:1,sharp:.2,tone:toneAt(MASTER.F0,'S')},r={...o};for(const i in o)if(i in z)r[i]=this.mix(o[i],z[i],k);return r;},
 // her light and the colours it gives her straw, dress and bag: the world above the clouds is drawn ahead without her in this very picture, what it had ready for her (next) is taken over by and by
 light(it,cam,L){const q=JX.link,up=q&&q.L.type==='climb',N=up?JX.w>0?this.peek:null:this.next;this.next=null;if(!N||!up&&(!q||q.L.type!=='thunder'||JX.leg!==q.j))return;
  // up from the track over the city (climb): both worlds go half way to each other, what the other one has ready for her comes from the run without drawing that gives her pose (peek)
  const k=up?JX.w:sstep(this.from,this.to,q.x);if(k<=0)return;
  const a=riderLight(it,L),b=riderLight({look:N.it.look,cw:N.it.cw},N.L),i=M.invRigid(N.cam.w),o={...a};for(const n in a)if(n!=='uSM'&&n in b)o[n]=this.mix(a[n],b[n],k);
  for(const n of['uSun','uL2','uL3'])if(a[n]&&b[n])o[n]=V.norm(V.mix(a[n],M.dir(cam.w,M.dir(i,b[n])),k));   // the directions as the eye sees them: the two worlds are turned against each other
  const g=it.look||{},h=N.it.look||{};it.look=between(g,h,k);if(g.sky||h.sky){const s=g.sky||(d=>skyRad(a,d)),t=h.sky||(d=>skyRad(b,d));it.look.sky=d=>V.mix(s(d),t(d),k);}it.lit=o;},
 // the light round her outline, which only the sea has
 rim(leg,n){const l=LINKS[leg];for(const j of[leg-1,leg]){const c=LINKS[j];if(!c||c.type!=='climb')continue;const x=n-JT().cut[j],e=j===leg?1:-1,k=sstep(-c.pose,0,x*e);if(k<=0||x*e>0)continue;const own=i=>(LIGHTS[LEGS[i].k].rim||0)*(LEGS[i].id==='E2'?CUP.rim(0):1);return mix(1,(own(j)+own(j+1))/2/max(own(leg),.01),k);}return l&&l.type==='thunder'?1-sstep(this.from,this.to,n-JT().cut[leg]):1;}};
// 1 while a picture of the one flight is drawn, also where it shows a plain shot (JX and JOURNEY are off there); 0 in the short film
let ONEFLIGHT=0;{const d=drawJourney;drawJourney=(n,opt)=>{ONEFLIGHT=1;try{return d(n,opt);}finally{ONEFLIGHT=0;}};}
