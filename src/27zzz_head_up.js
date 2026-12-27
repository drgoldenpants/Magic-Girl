// ---------- the one flight: where the backpack would hide her head from behind, she lifts it and looks ahead along her way ----------
// AT: [first picture, up, still up, down again], pictures of the film (V): one lift each, soft, 30 pictures or more either way. It comes on top of what her head does there already.
// It joins the lift of the dive (DIVEH, 68ld): while that one goes, this one takes over, so that her head stays up. Her bag stays as it is.
const HEADUP={off:0,v:null,LIFT:.35,NECK:.022,LAG:6,
 // the last one is over, hair and all, before the letter begins (V 4462)
 AT:[[201,232,430,464],[1688,1720,1890,1924],[2478,2510,2560,2594],[2778,2810,2840,2874],[3424,3458,3660,3696],[4056,4090,4110,4144],[4391,4422,4425,4455]],
 k(v){let s=0;for(const[a,b,c,d]of this.AT)if(v>a&&v<d)s=glide5(a,b,v)*(1-glide5(c,d,v));return s;},
 // radians that are added at picture v of the film
 up(v){const n=JNOW==null?null:JNOW+v-this.v,own=v>3370&&v<3510&&typeof DIVEH!=='undefined'&&DIVEH.on(JNOW)?DIVEH.LIFT*DIVEH.k(n):0;return max(0,this.k(v)*(own||v>3370&&v<3560?DIVEH.LIFT:this.LIFT)-own);},
 look(P,a){return a<=0?P:{...P,hpitch:(P.hpitch??P.lean*.62)+a,neckY:(P.neckY??RIG.DEF.neckY)+this.NECK*a/this.LIFT};},
 // hair and bow come after: they hang back by what the head has turned in the last LAG pictures, the more the farther out
 lag(G,a){for(let o=0;o<G.length;o+=45)for(let i=1;i<15;i++){const j=o+3*i,q=-a*i/14,c=cos(q),s=sin(q),y=G[j+1]-G[o+1],z=G[j+2]-G[o+2];G[j+1]=G[o+1]+c*y-s*z;G[j+2]=G[o+2]+s*y+c*z;}},
 bow(o,B,a){const K=BOWCAGE.knot,p=B.pt;for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>1.5)continue;const y=o[j+1]-K[1],z=o[j+2]-K[2],q=-a*sstep(.01,.10,Math.hypot(o[j]-K[0],y,z)),c=cos(q),s=sin(q);o[j+1]=K[1]+c*y-s*z;o[j+2]=K[2]+s*y+c*z;}return o;},
 on(it){return!this.off&&this.v!=null&&(JOURNEY||LAY.now)/* coast and hills are drawn with JOURNEY 0 */&&it.kind==='rider2'&&!it.land&&!(JX&&JX.peek);},
 to(it){if(it.hup)return;it.hup=1;const v=this.v,a=this.up(v),b=this.up(v-.5),l=this.k(v)>0||this.k(v-this.LAG)>0?a-this.up(v-this.LAG):0;if(a<=0&&b<=0&&abs(l)<1e-6)return;
  it.P0=this.look(it.P0||it.P,b);it.P=this.look(it.P,a);if(abs(l)<1e-5)return;const c=it.clothx||{hem:1,dress(){},hair(){},bow:o=>o,settle(){}};
  it.clothx={...c,hair:(G,R)=>{if(c.hair)c.hair(G,R);this.lag(G,l);},bow:(o,B)=>this.bow(c.bow?c.bow(o,B)||o:o,B,l)};}};
{const own=riderUpdate;riderUpdate=function(it){if(HEADUP.on(it))HEADUP.to(it);return own(it);};}
