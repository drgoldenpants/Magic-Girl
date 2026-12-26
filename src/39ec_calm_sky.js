// ---------- the one flight above the clouds, from the last of the climb to the airliner (pictures 3215-3884): the cloth of the clips H and G was blown against her there and puffed up over the brush.
// She wears the calm, wide, long cloth of the later flight instead (CITY.cloth), on the very clock it has afterwards in the world S, so that it simply goes on there. Her legs hang as they belong to it; how she bends, turns and reaches stays as it was ----------
const CALMSKY={A:3215,IN:3236,B:3885,
 on(it){return JOURNEY&&JNOW!=null&&JNOW>this.A&&JNOW<this.B&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!(JX&&JX.peek);},
 body(c){const A=riderParams(c.f);return c.mix?posesBetween(A,riderParams(c.mix.b),c.mix.t):A;},
 // the lower half falls longer and wider and trails back a little, so that the skirt ends in an open hem and does not curl in under her like a cushion; long, slow waves run down it
 fall(D,P,O,w,t){const{l,a,v}=DRESSFOLD.at(D),c=M.pt(O[0],[0,.2,0]),x=M.dir(O[0],[1,0,0]);
  for(let u=0;u<l.length;u++){const j=3*l[u],s=clamp(v[u],0,1),h=w*s*s,b=.5+.5*Math.cos(a[u]),q=(P[j]-c[0])*x[0]+(P[j+1]-c[1])*x[1]+(P[j+2]-c[2])*x[2],y=h*(.13*q+.007*sin(.17*t-4*s+2*a[u]));
   for(let i=0;i<3;i++)P[j+i]+=x[i]*y;P[j+1]-=h*.030*(.4+.6*b);P[j+2]+=h*(.10+.90*b)*(.085+.010*sin(.13*t-4*s+2*a[u])+.005*sin(.29*t-6*s-3*a[u]));}},
 to(it){if(it.cs)return;it.cs=1;const n=JNOW,k=glide5(this.A,this.IN,n),c=CITY.cloth(HSHORT.cloth(n)+225),old=it.f;
  // while it comes in the cloth is in its middle part (c.mix is empty there)
  it.f=c.f;it.f0=c.f-.5;it.mix=c.mix||(k<1?{b:old,t:1-k}:null);
  const C=this.body(c),legs=P=>{const o={...P},s=P.seat;for(const q of['ankL','ankR'])o[q]=V.mix(P[q],V.add(s,V.sub(C[q],C.seat)),k);o.kneeOut=mix(P.kneeOut??RIG.DEF.kneeOut,C.kneeOut-.06,k);o.toe=mix(P.toe??RIG.DEF.toe,C.toe??RIG.DEF.toe,k);return o;};
  it.P=legs({...RIG.DEF,...it.P});it.P0=legs({...RIG.DEF,...(it.P0||it.P)});
  // her left hand reaches out to the gull: the clip did it in fifteen pictures, here it takes thirty, out and back. The place it goes to is that of the clip
  const reach=m=>glide5(3580,3611,m)*(1-glide5(3633,3664,m));
  for(const[q,m]of[['P',n],['P0',n-.5]]){const z=reach(m);if(z>.002){const H=riderParams(clamp(m-2464,1142,1172)).handL;if(H)it[q].handL=HAND.lift({...it[q],handL:null},'L',{...H,w:1},z,[.15,.05,-.03]);}else if(m>3570&&m<3680)it[q].handL=null;}
  // both sleeves lie as a bell of cloth round the arm
  const g=glide5(3232,3290,n)*(1-glide5(3812,3880,n)),h=q=>q&&q.w!=null?q.w:0,l=reach(n),w=[max(g,sstep(0,.4,l)),max(g,sstep(0,.4,h(it.P.handR)))];
  if(!it.clothx&&w[0]+w[1]>0)it.clothx={hem:1,dress(){},hair(){},bow:o=>o,settle(D,P,O,ff){WAVE.bell(D,P,O,n,{w,len:.90-.09*sin(PI*l)**2,air:[0,0,.55],rd:.075});if(g>0)CALMSKY.fall(D,P,O,g,n+(ff-it.f>-.01?0:-.5));}};}};
{const own=riderUpdate;riderUpdate=function(it){if(CALMSKY.on(it))CALMSKY.to(it);return own(it);};}
// halfway between the two cloths lies a crumple whose outside turns over from one picture to the next: the fine folds, which stand out along it, step back there and return softly
{const own=DRESSFOLD.share;DRESSFOLD.share=n=>own(n)*(n>3205&&n<3252?1-.94*glide5(3206,3218,n)*(1-glide5(3231,3251,n)):1);}
// the gull she reaches out to (27b_touch_first.js) flew by the clock of the clip G, which this cloth has replaced: it comes on the clock of the flight, slips its wing under her fingers and strokes away before the hand goes back; then it turns off to the left, out of the picture
{const own=drawRider;drawRider=function(it,cam,pcam,L,t,velK){own(it,cam,pcam,L,t,velK);if(CALMSKY.on(it)&&JNOW>3572&&JNOW<3740&&T1.scene.G)T1.scene.G({...it,f:JNOW-2464,fEnd:1276},cam,riderLight(it,L));};}
