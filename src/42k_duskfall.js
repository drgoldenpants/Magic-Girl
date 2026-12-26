// ---------- the long dusk: from the sunset behind the airliner to the night over the city the light goes down slowly and evenly (the one flight only) ----------
// The sea of clouds, the cloud she dips into and the city were lit for three different hours: from 4180 to 4260 the light changed within a second, twice.
// Here the finished light of every picture is taken down along one curve, a function of the film picture alone, laid over sky, cloud, sea, girl and city alike, so both sides of the change into the city carry the same light.
// Bright cloud goes down more than the dark sky (it has lost the sun), fire keeps its glow. Behind 4292 nothing is laid over any more: the city has its own night.
const DUSKFALL={
 // [film picture, how bright, how much more the bright places go down, how blue-violet, how much fire keeps its own light]
 K:[[4056,1,0,0,1],[4070,.99,.08,.04,1],[4084,.92,.27,.11,1],[4100,.91,.40,.18,1],[4114,.93,.50,.27,1],[4128,.95,.62,.35,1],[4142,.84,.98,.46,1],[4162,.71,1.5,.63,.8],[4171,.69,2.05,.73,.5],[4184,.56,2.9,.85,.2],[4204,.46,3.2,.95,0],[4220,.45,2.7,1,0],[4234,.49,2.3,1,0],[4243,.60,1.9,.93,0],[4249,.60,1.8,.83,.1],[4254,.57,1.8,.75,.2],[4259,.67,1.3,.63,.4],[4265,.74,.9,.49,.6],[4274,.85,.5,.3,.8],[4292,1,0,0,1]],
 at(n){const K=this.K,m=K.length-1;if(n<=K[0][0]||n>=K[m][0])return null;let i=0;while(K[i+1][0]<n)i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(n-a[0])/h,p=K[max(0,i-1)],q=K[min(m,i+2)];
  // through the points without a stop at any of them, and without swinging over
  const sl=(x,y,j)=>(y[j]-x[j])/(y[0]-x[0]||1),tan=(l,r,j)=>l===null||r===null?0:l*r<=0?0:2*l*r/(l+r);
  return[1,2,3,4].map(j=>{const s=sl(a,b,j),l=i?sl(p,a,j):null,r=i+2<=m?sl(b,q,j):null,ta=tan(l,s,j),tb=tan(s,r,j),v=u*u,w=v*u;return a[j]*(2*w-3*v+1)+ta*h*(w-2*v+u)+b[j]*(3*v-2*w)+tb*h*(w-v);});}};
const FS_DUSKFALL=`in vec2 uv;uniform sampler2D uC;uniform vec4 uN;out vec4 o;void main(){vec4 t=texture(uC,uv);vec3 c=max(t.rgb,0.);float l=dot(c,vec3(.3,.55,.15)),k=uN.w*smoothstep(1.6,4.5,l)*smoothstep(.02,.30,(c.r-c.b)/(c.r+.02));
 vec3 d=c*uN.x/(1.+uN.y*l);float m=dot(d,vec3(.3,.55,.15));d=mix(d,mix(vec3(m),d,.82)*vec3(.80,.93,1.42),uN.z);o=vec4(mix(d,c,k),t.a);}`;
{const own=JLIGHT.air;JLIGHT.air=function(rt,leg,n,x){const r=own.call(this,rt,leg,n,x),d=DUSKFALL.off?null:DUSKFALL.at(n);if(!d)return r;const q=this.rt('duskfall',0);q.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(this.prog('duskfall',FS_DUSKFALL),{uC:r.tex[0],uN:d});return q;};}
