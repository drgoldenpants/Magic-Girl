// ---------- the speed blur of the flight and the living sky by day (29_live_sky.js): the same as 41d_sky_still.js does for the night over the city ----------
// Clouds are kilometres away, so her speed does not draw them outwards into rays: only the near things that sweep over the sky are laid over it, blurred as before. In the picture of the motion the sky has the
// distance 0 or more than 3.5 km, by leg. Only in pictures the living sky was drawn for, and it runs out before the sea of clouds begins, which keeps the old blur
{const FS_DAYSTILL=()=>`in vec2 uv;uniform sampler2D uC,uV;uniform vec3 uVan;uniform vec4 uR;uniform vec2 uRes;uniform int uN;uniform float uDay,uHu;out vec4 o;
// on the sea of the ships (uHu): a hull or a headland far off hardly smears either, and nothing of it runs out into the sky or the water beside it
float hull(float z){return uHu*smoothstep(110.,240.,z)*(1.-smoothstep(2000.,3000.,z));}
float far(float z){return z<.5?1.:smoothstep(3000.,3900.,z);}
void main(){vec2 A=vec2(${ASP},1.),d=(uv-uVan.xy)*A;float l=length(d),r=length((uv-uR.xy)*A);float k=uVan.z*smoothstep(uR.z,uR.w,r)*min(l,.8)*(1.-.86*hull(texture(uV,uv).z));vec2 v=d/max(l,1e-4)*k/A;float n=length(v*uRes);vec4 me=texture(uC,uv);if(n<.8){o=me;return;}
 float sky=uDay*far(texture(uV,uv).z);int m=int(clamp(n*.7,6.,float(uN)));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(0.);
 for(int i=0;i<m;i++){vec2 p=clamp(uv+v*((float(i)+(uN>40?.5:j))/float(m)-.5),.5/uRes,1.-.5/uRes);vec4 c=texture(uC,p);c.rgb=min(c.rgb,vec3(40.));float z=textureLod(uV,p,0.).z;if(sky>0.)c=mix(c,me,sky*max(far(z),hull(z)));s+=c;}o=s/float(m);}`,uni=LIVESKY.uni,old=AirLayer.prototype.smear;
 LIVESKY.uni=(id,c,n)=>{const r=uni(id,c,n);if(r.uLvK[2]>0)LIVESKY.hit=n;return r;};
 AirLayer.prototype.smear=function(cur,nxt,f,cam,it){const n=LIVESKY.hit;LIVESKY.hit=null;const k=n==null||Math.abs(n-JNOW)>1?0:1-sstep(2690,2745,n);if(k<=0)return old.call(this,cur,nxt,f,cam,it);
  const r=this.rush,q=this.dayStill||=new Prog('daystill',FS_DAYSTILL());this.rush=q;q.use({uV:POST.env.tex[1],uDay:k,uHu:onCoast(f)&&JX?1:0});try{old.call(this,cur,nxt,f,cam,it);}finally{this.rush=r;}};}
