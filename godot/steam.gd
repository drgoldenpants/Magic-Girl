extends RefCounted
# The steam of the engine lies on a grid that hangs in front of the eye, so it has to be filled anew for every view. The browser does that on the processor (IVol.build in scene.js);
# here the card does the same sums. The parcels of steam come from the recording (tools/pack.mjs: S.steam), 32 numbers each: as they are in one picture, and in the next.

const N := Vector3i(64, 36, 48)
var rd: RenderingDevice
var sets := {}
var parcels: RID
var cells: RID
var coarse: RID
var info: Dictionary
var held := -1

const CODE := """#version 450
layout(local_size_x=4,local_size_y=4,local_size_z=4)in;
const ivec3 N=ivec3(64,36,48),L=N/2;const float Z0=.9,Z1=70.,RR=1.32;
layout(set=0,binding=0,std430)readonly buffer A_{float v[];};
layout(set=0,binding=1,std430)readonly buffer B_{vec4 P[];};
layout(set=0,binding=2,std430)buffer C_{vec4 c[];};
layout(set=0,binding=3,std430)buffer D_{vec4 g[];}; // x: how dense, y: is there any, z: light of the sky
layout(set=0,binding=4,rgba16f)uniform writeonly image3D G1;layout(set=0,binding=5,rgba16f)uniform writeonly image3D G2;layout(set=0,binding=6,rgba16f)uniform writeonly image3D G3;
layout(set=0,binding=7,rgba16f)uniform writeonly image3D G4;layout(set=0,binding=8,rgba16f)uniform writeonly image3D G5;
layout(push_constant,std430)uniform P_{int pass_,n,cm,eye;int gx,p0,p1,p2;vec4 me;vec4 sun;}; // me.w: how far on to the next picture
mat3 M(){return mat3(v[cm],v[cm+1],v[cm+2],v[cm+4],v[cm+5],v[cm+6],v[cm+8],v[cm+9],v[cm+10]);}
vec3 view(vec3 a){vec3 b=a*M();return vec3(b.xy,-b.z);}
int at(ivec3 i){return(i.z*N.y+i.y)*N.x+i.x;}int ac(ivec3 i){return(i.z*L.y+i.y)*L.x+i.x;}
const float LZ=log(Z1/Z0);
float dens(vec3 p,vec2 h){if(p.z<Z0||p.z>=Z1)return 0.;ivec3 i=ivec3(floor(vec3((p.xy/(p.z*h)*.5+.5)*vec2(L.xy),log(p.z/Z0)/LZ*float(L.z))));return any(lessThan(i,ivec3(0)))||any(greaterThanEqual(i,L))?0.:g[ac(i)].x;}
void main(){ivec3 i=ivec3(gl_GlobalInvocationID);vec2 h=vec2(v[gx],v[gx+1]);
 if(pass_==0){if(any(greaterThanEqual(i,N)))return;vec3 E=vec3(v[eye],v[eye+1],v[eye+2]);float z=Z0*exp((float(i.z)+.5)/float(N.z)*LZ);vec3 p=vec3(((vec2(i.xy)+.5)/vec2(N.xy)*2.-1.)*z*h,z);mat3 m=M();float k=me.w;
  // the point in the world, so that only few sums are needed for each parcel
  vec3 w0=E+m*vec3(p.xy,-p.z);vec4 a1=vec4(0.),a2=vec4(0.),a4=vec4(0.),a5=vec4(0.);
  for(int j=0;j<n;j++){vec4 q=mix(P[j*8],P[j*8+4],k);vec3 d=q.xyz-E;float cz=-dot(d,m[2]),R=max(q.w,cz*.022),Q=R*RR,Q2=Q*Q;vec3 e=w0-q.xyz;float r=dot(e,e);if(r>=Q2||cz+Q<Z0||cz-Q>Z1)continue;
   vec4 s=mix(P[j*8+1],P[j*8+5],k),d0=mix(P[j*8+2],P[j*8+6],k),d1=mix(P[j*8+3],P[j*8+7],k);float a=d0.w*smoothstep(1.2,5.5,length(d)-q.w)*smoothstep(.4,2.2,length(q.xyz-me.xyz)-q.w);if(a<.004)continue;
   float w=1.-r/Q2;w*=w*s.w;a1+=w*vec4(1.,a,d1.w,log2(R));a2.xyz+=w*d0.xyz;a4.xyz+=w*d1.xyz;a5+=w*vec4(s.xyz,1.);}
  int o=at(i)*4;c[o]=a1;c[o+1]=a2;c[o+2]=a4;c[o+3]=a5;return;}
 if(pass_==1){if(any(greaterThanEqual(i,L)))return;vec4 s=vec4(0.),u=vec4(0.);for(int q=0;q<8;q++){int o=at(i*2+ivec3(q&1,q>>1&1,q>>2))*4;s+=c[o];u+=c[o+3];}
  vec4 r=vec4(0.);if(s.x>0.){float x=s.x/8./(s.x/8.+.35);r=vec4(clamp((x-.30)/.22,0.,1.)*s.y/s.x*5.5/exp(s.w/s.x*.6931),1.,0.,0.);}g[ac(i)]=r;imageStore(G5,i,u);return;}
 if(pass_==2){if(any(greaterThanEqual(i,L)))return;vec3 S=view(sun.xyz),U=view(vec3(0.,1.,0.));float t=0.,s=0.;int q=ac(i);
  if(g[q].y>0.||i.x>0&&g[q-1].y>0.||i.x<L.x-1&&g[q+1].y>0.||i.y>0&&g[q-L.x].y>0.||i.y<L.y-1&&g[q+L.x].y>0.||i.z>0&&g[q-L.x*L.y].y>0.||i.z<L.z-1&&g[q+L.x*L.y].y>0.){
   float z=Z0*exp((float(i.z)+.5)/float(L.z)*LZ);vec3 p=vec3(((vec2(i.xy)+.5)/vec2(L.xy)*2.-1.)*z*h,z);float d=z*.050,y=z*.030;for(int e=0;e<11;e++){float x=y+d*.5;t+=dens(p+S*x,h)*d;if(e<8)s+=dens(p+U*x,h)*d;y+=d;d*=1.22;}}
  g[q].z=exp(-s*.16);imageStore(G3,i,vec4(normalize(S),min(t,40.)));return;}
 if(any(greaterThanEqual(i,N)))return;int o=at(i)*4;imageStore(G1,i,c[o]);imageStore(G2,i,vec4(c[o+1].xyz,g[ac(i/2)].z));imageStore(G4,i,c[o+2]);}"""

static var made := {}
func _init(stage: RefCounted) -> void:
	rd = stage.rd
	info = stage.S.steam
	if not made.has("pipe"):
		var s := RDShaderSource.new()
		s.source_compute = CODE
		var v := rd.shader_compile_spirv_from_source(s)
		if v.compile_error_compute != "":
			push_error(v.compile_error_compute)
		made.shader = rd.shader_create_from_spirv(v)
		made.pipe = rd.compute_pipeline_create(made.shader)
	parcels = stage._own(rd.storage_buffer_create(maxi(int(info.most), 1) * 128))
	cells = stage._own(rd.storage_buffer_create(N.x * N.y * N.z * 64))
	coarse = stage._own(rd.storage_buffer_create(N.x * N.y * N.z * 2))

# fills the grid for the view whose numbers have just been worked out; i: picture of the recording, k: how far on to the next
func fill(stage: RefCounted, i: int, k: float) -> void:
	var slot := int(info.slots[i])
	if slot < 0:
		return
	if not sets.has("all"):
		var u := [stage._sb(0, stage.vals), stage._sb(1, parcels), stage._sb(2, cells), stage._sb(3, coarse)]
		for j in 5:
			var g := RDUniform.new()
			g.uniform_type = RenderingDevice.UNIFORM_TYPE_IMAGE
			g.binding = 4 + j
			g.add_id(stage.tex[int(info.tex[j])].rid)
			u.append(g)
		sets.all = rd.uniform_set_create(u, made.shader, 0)
	var q: Array = info.at[i]
	if held != i:
		held = i
		if int(q[1]) > 0:
			rd.buffer_update(parcels, 0, int(q[1]), stage.piece(q))
	var base := int(stage.S.slots[slot]) * int(info.size) / 4
	var pc := PackedInt32Array([0, int(q[1]) / 128, base + int(info.cm), base + int(info.eye), base + int(info.gx), 0, 0, 0]).to_byte_array()
	var a: Array = info.me[i]
	var b: Array = info.me[mini(i + 1, info.me.size() - 1)]
	pc.append_array(PackedFloat32Array([lerpf(a[0], b[0], k), lerpf(a[1], b[1], k), lerpf(a[2], b[2], k), k, info.sun[0], info.sun[1], info.sun[2], 0.]).to_byte_array())
	var cl := rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl, made.pipe)
	rd.compute_list_bind_uniform_set(cl, sets.all, 0)
	for p in 4:
		pc.encode_s32(0, p)
		rd.compute_list_set_push_constant(cl, pc, pc.size())
		var g := N if p == 0 or p == 3 else N / 2
		rd.compute_list_dispatch(cl, (g.x + 3) / 4, (g.y + 3) / 4, (g.z + 3) / 4)
		rd.compute_list_add_barrier(cl)
	rd.compute_list_end()
