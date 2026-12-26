// ---------- the light of the day: one steady day over the whole flight, from the dawn at the farm to the night in the city ----------
// The worlds were made for different hours. Here the finished light of every picture is bent towards the hour of the story: DAY.keys says when and how, between them it glides. Pictures of the journey only.
// Laid over world, links and girl alike, a function of the film picture alone: at the change of two worlds both sides carry the same light.
const DAY={on:1,
 // [stretch, picture there, warmth of what is light, colour of what is dark, how much colour is left, how strong the evening takes hold of blue sky and white cloud, how bright (1)]
 keys:[['T1',7728,[1,1,1],[1,1,1],1,0],
  // the farm and the train: the train scene's own clear morning, nothing laid over it
  ['I',2400,[1,1,1],[1,1,1],1,0],
  ['L',2840,[1,1,1],[1,1,1],1,0],['L',3060,[1,1,1],[1,1,1],1,0],
  ['C1',225,[1.10,1,.86],[1,1,1.01],1,.10],['C1',335,[1.05,1,.94],[1,1,1.01],1,.04],['K',2390,[1.05,1,.94],[1,1,1.01],1,.04],['K',2600,[1.02,1,.97],[1,1,1],1,0],['D',6766,[1,1,1],[1,1,1],1,0],['D',COASTP.A0+2,[1,1,1],[1,1,1],1,0],
  ['D',6964,[1.12,.98,.82],[1,.97,1.03],.92,.36],['D',7104,[1.13,.96,.82],[1.02,.94,1.06],.84,.56],['D',7199,[1.06,.95,.93],[1.02,.93,1.08],.76,.44],
  ['J',2440,[1,1,1],[1,1,1],1,0],['M',3084,[1,1,1],[1,1,1],1,0],
  // the evening comes while she is still over the sea: when the thundercloud opens, its light is already that of the sea of clouds beyond
  ['M',3202,[1.25,.93,.63],[1.08,.90,1.05],1,.95,.80],
  
  
  // on the climb the warm light is left behind: above the clouds it is the short film's own (38q_high_sky.js)
  ['A',0,[1.25,.93,.63],[1.08,.90,1.05],1,.95,.80],['N',3338,[1,1,1],[1,1,1],1,0,1],['S',5350,[1,1,1],[1,1,1],1,0,1]],
 at(n){const T=JT(),K=this.k||=this.keys
  .map(([id,f,...v])=>{if(v.length<5)v.push(1);const i=LEGS.findIndex(l=>l.id===id);return i<0?null:[T.leg[i].from+f-LEGS[i].a,v];}).filter(Boolean).sort((a,b)=>a[0]-b[0]);if(!K.length||n<=K[0][0])return null;
  let i=K.length-1;while(i>0&&K[i][0]>n)i--;const a=K[i],b=K[i+1]||a;return between(a[1],b[1],b===a?0:sstep(a[0],b[0],n));}};
const FS_DAY=`in vec2 uv;uniform sampler2D uC;uniform vec3 uHi,uLo;uniform vec3 uK;out vec4 o;void main(){vec4 t=texture(uC,uv);vec3 c=t.rgb;float l=dot(c,vec3(.3,.55,.15));c*=1.-uK.y*(.24*smoothstep(.12,.7,l)+.30*smoothstep(.6,1.6,l));l=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(l),c,uK.x),0.);
 // evening and morning: blue light of the sky and the white of the clouds turn to peach where they are bright, deeper blue stays and goes a little to violet
 float b=clamp((c.b-c.r)/(c.b+.03),0.,1.),h=smoothstep(.10,.75,l);vec3 p=l*mix(vec3(1.34,.93,.66),vec3(1.14,.88,1.16),b*(1.-.75*h));c=mix(c,p,uK.y*(h*(.55+.45*b)+.35*b*(1.-h)));
 vec3 k=mix(uLo,uHi,smoothstep(.04,.55,l));k/=dot(k,vec3(.3,.55,.15));o=vec4(c*k*uK.z,t.a);}`;
{const own=JLIGHT.air;JLIGHT.air=function(rt,leg,n,x){const r=own.call(this,rt,leg,n,x),d=DAY.on?DAY.at(n):null;if(!d)return r;const [hi,lo,sat,eve,ex]=d;if(eve<.002&&abs(ex-1)<.002&&abs(sat-1)<.002&&[...hi,...lo].every(v=>abs(v-1)<.002))return r;
 const q=this.rt('day',0);q.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(this.prog('day',FS_DAY),{uC:r.tex[0],uHi:hi,uLo:lo,uK:[sat,eve,ex]});return q;};}
