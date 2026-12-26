// ---------- the one flight, above the clouds: what the great speed (HSPD, 38r_high_speed.js) does to her and to the air round her ----------
{// more in the air, longer streaks, thicker vapour off the tips of the brush and off her sleeves
 for(const k of['S','A','N','H','G']){const own=AIRJ[k];AIRJ[k]=f=>{const r=own(f),q=HSPD.off?0:HSPD.rush(JNOW);return q>0?{...r,streak:r.streak*(1+1.2*q),trail:r.trail*(1+.9*q),go:1+1.7*q}:r;};}
 const own=composite;composite=function(env,fg,o){const n=JNOW,m=JOURNEY&&fg&&HSPD.on(n)&&n<4245&&!(JX&&JX.peek)?HSPD.veil(n):0;
  if(m>.004){fg.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.DST_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);const e=HIGH.evening(n);fsq(HSPD.pv||=new Prog('hiveil','uniform vec4 uM;out vec4 o;void main(){o=vec4(uM.rgb*uM.a,uM.a);}'),{uM:[...V.mix([.84,.70,.76],[.34,.22,.46],e),m]});gl.disable(gl.BLEND);gl.drawBuffers(fg.at);}
  return own(env,fg,o);};}
// hair, bow and hem lie back in the wind and flutter quickly; the dress stays long and hangs down as before, nothing of it is lifted
const HWIND={
 hair(G,k,t){for(let g=0;g<G.length/45;g++){const o=g*45,c=(g*.618)%1*6.28;for(let i=1;i<15;i++){const j=o+3*i,q=Math.pow(i/14,1.5)*k,dx=G[j]-G[o];G[j]-=dx*.22*q-.004*q*Math.sin(t*.83-i*.45+c);G[j+1]+=q*(.010+.006*Math.sin(t*.71-i*.42+c*1.7));G[j+2]+=q*(.050+.010*Math.sin(t*.47-i*.3+c));}}},
 bow(o,B,k,t){const q=BOWCAGE.knot,p=B.pt;for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>1.5)continue;const r=Math.hypot(o[j]-q[0],o[j+1]-q[1],o[j+2]-q[2]),w=sstep(.01,.10,r)*k,s=p[i]<.5?0:1.4;o[j+1]+=w*.004*Math.sin(t*.9+s-r*26);o[j+2]+=w*(.024+.005*Math.sin(t*.77+s*2-r*22));o[j]-=w*(o[j]-q[0])*.10;}return o;},
 hem(D,P,O,k,t){const{l,a,v}=DRESSFOLD.at(D),x=M.dir(O[0],[1,0,0]);for(let u=0;u<l.length;u++){const j=3*l[u],s=clamp(v[u],0,1),h=k*s*s,y=h*.007*Math.sin(.62*t-6*s+3*a[u]);for(let i=0;i<3;i++)P[j+i]+=x[i]*y;P[j+1]-=h*.006;P[j+2]+=h*(.050+.010*Math.sin(.55*t-7*s+2*a[u])+.006*Math.sin(.91*t-9*s-3*a[u]));}},
 to(it){if(it.hw)return;it.hw=1;const k=HSPD.rush(JNOW),n=HSHORT.cloth(JNOW);if(k<=.001)return;const c=it.clothx||{hem:1,dress(){},hair(){},bow:o=>o,settle(){}},f0=it.f,T=ff=>n+(ff-f0>-.01?0:-.5);
  it.clothx={...c,hair:(G,R)=>{if(c.hair)c.hair(G,R);this.hair(G,k,n);},bow:(o,B)=>this.bow(c.bow?c.bow(o,B)||o:o,B,k,n),settle:(D,P,O,ff)=>{if(c.settle)c.settle(D,P,O,ff);this.hem(D,P,O,k,T(ff));}};}};
{const own=riderUpdate;riderUpdate=function(it){if(JOURNEY&&!HSPD.off&&HSPD.rush(JNOW)>0&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!(JX&&JX.peek)){if(CALMSKY.on(it))CALMSKY.to(it);HWIND.to(it);}return own(it);};}
// the stretch above the clouds in fewer pictures (HSHORT, 38r_high_speed.js): the numbers left out, and the clock of what is drawn
for(const q of HSHORT.SKIP)FILMSKIP.push(q);
{const own=drawJourney;drawJourney=function(n,opt){return own(HSHORT.now(n),opt);};}
