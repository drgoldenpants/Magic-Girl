// ---------- the speed blur over the sea of clouds (scene S, the one flight only): only cloud rushes past, the sky stands ----------
// 41_speed.js draws every point outwards from the place she flies to, the sun and the fleecy clouds high up as well. Here a point is only mixed with what lies as near as clouds do: distance 0 (sky, sea far below) and
// far heaps stay as they are. A place in the sky still takes the near cloud that sweeps over it. uK: 0 at the veil out of the thunder cloud (it lies before the distances of this scene), then 1
const ABSTILL={seen:null,near:2200,far:3500,
 k(){const l=JX&&!JX.peek&&JX.seen&&JX.seen.find(q=>q.L.type==='thunder');return l?sstep(22,66,l.x):1;}};
{const FS_ABSTILL=()=>`in vec2 uv;uniform sampler2D uC,uV;uniform vec3 uVan;uniform vec4 uR;uniform vec2 uRes,uZ;uniform int uN;uniform float uK;out vec4 o;float gone(float z){return z<=0.?1.:smoothstep(uZ.x,uZ.y,z);}
void main(){vec2 A=vec2(${ASP},1.),d=(uv-uVan.xy)*A;float l=length(d),r=length((uv-uR.xy)*A),k=uVan.z*smoothstep(uR.z,uR.w,r)*min(l,.8);vec2 v=d/max(l,1e-4)*k/A;float n=length(v*uRes);vec4 me=texture(uC,uv);if(n<.8){o=me;return;}
 float g=gone(texture(uV,uv).z)*uK;int m=int(clamp(n*.7,6.,float(uN)));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(0.);float w=0.;
 for(int i=0;i<m;i++){vec2 p=clamp(uv+v*((float(i)+(uN>40?.5:j))/float(m)-.5),.5/uRes,1.-.5/uRes);vec4 c=texture(uC,p);c.rgb=min(c.rgb,vec3(40.));float q=gone(textureLod(uV,p,0.).z)*uK;
  // from a near point: what is far does not reach into it; from a far one: it keeps itself where the other is far too
  s+=mix(c,me,q);w+=1.;}o=s/w;}`,old=AirLayer.prototype.smear;
 AirLayer.prototype.smear=function(cur,nxt,f,cam,it){if(!JOURNEY||ABSTILL.seen==null)return old.call(this,cur,nxt,f,cam,it);const k=ABSTILL.k();ABSTILL.seen=null;if(k<=0)return old.call(this,cur,nxt,f,cam,it);
  const r=this.rush,q=this.above||=new Prog('abstill',FS_ABSTILL());this.rush=q;q.use({uV:POST.env.tex[1],uZ:[ABSTILL.near,ABSTILL.far],uK:k});try{old.call(this,cur,nxt,f,cam,it);}finally{this.rush=r;}};
 const S=SCENES.S,frame=S.frame;S.frame=function(...a){ABSTILL.seen=a[0];try{return frame.apply(this,a);}finally{ABSTILL.seen=null;}};}
