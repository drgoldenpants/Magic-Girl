extends RefCounted
# The finished picture, brought to where the eye is now. A heavy picture may take several refreshes of the screen to paint; at every refresh the last finished one
# is moved on by the distance each of its points has from the eye, so the flight and the turning in the hand stay as smooth as the screen. She has a layer of her own, so nothing tears round her.
# Nothing is guessed from the picture itself: film and eye are known for every moment (flight/eye.json), and how far away each point is lies beside the picture.

const Turn := preload("res://turn.gd")

var rd: RenderingDevice
var turner: RefCounted
var eyes := {}                      # "film", "title", "lead" -> {first, count, at: 16 numbers a picture, cut: {picture: true}}
var size := Vector2i()              # of the painted picture
var out_size := Vector2i()
var col: RID
var geo: RID                        # of her: how far away, and where she is
var far: RID                        # of all else: how fast it goes across the picture, and how far away it is
var out: RID
var out_fb: RID
var depth: RID
var geo_fb: RID
var sets := {}
var pipes := {}
var smp: RID
var near_: RID
var nums: RID
var shown := {}                     # what the kept picture shows: {eye, n, yaw, pitch}
var sharp := .35

func _init() -> void:
	rd = RenderingServer.get_rendering_device()
	var s := RDSamplerState.new()
	s.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	s.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	smp = rd.sampler_create(s)
	near_ = rd.sampler_create(RDSamplerState.new())
	nums = rd.storage_buffer_create(192)

func load_eyes(path: String) -> void:
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	for k in D:
		var e := {"first": int(D[k].first), "count": D[k].at.size(), "at": PackedFloat64Array(), "cut": {}}
		for v in D[k].at:
			e.at.append_array(PackedFloat64Array(v))
		for i in range(1, e.count - 2): # where one world follows another the eye jumps
			var a := _gap(e.at, i - 1)
			var b := _gap(e.at, i)
			var c := _gap(e.at, i + 1)
			if b > .02 and b > 4. * maxf(minf(a, c), .002):
				e.cut[i] = true
		eyes[k] = e

func _gap(a: PackedFloat64Array, i: int) -> float:
	var s := 0.
	for j in [0, 1, 3, 4, 5, 7, 8, 9, 11]:
		s = maxf(s, absf(a[i * 16 + 16 + j] - a[i * 16 + j]))
	var x := 0.
	for j in [12, 13, 15]:
		x = maxf(x, absf(a[i * 16 + 16 + j] - a[i * 16 + j]))
	return maxf(s, x * .004)

# the nearest moment to n in the same world as was
func same_world(eye: String, was: float, n: float) -> float:
	var e: Dictionary = eyes[eye]
	for c in e.cut:
		var k: float = c + e.first
		if was <= k and n > k:
			n = k
		elif was >= k + 1. and n < k + 1.:
			n = k + 1.
	return n

# [lens, eye as a stiff matrix] at this moment of the film
func camera(eye: String, n: float) -> Array:
	var e: Dictionary = eyes[eye]
	var x := clampf(n - e.first, 0., e.count - 1.)
	var i := mini(int(x), e.count - 1)
	var j := mini(i + 1, e.count - 1)
	var k := x - i
	if e.cut.has(i):
		k = 0.
	var m := PackedFloat64Array()
	for c in 16:
		m.append(lerpf(e.at[i * 16 + c], e.at[j * 16 + c], k))
	var fx := sqrt(m[0] * m[0] + m[4] * m[4] + m[8] * m[8])
	var fy := sqrt(m[1] * m[1] + m[5] * m[5] + m[9] * m[9])
	var fw := sqrt(m[3] * m[3] + m[7] * m[7] + m[11] * m[11])
	var v := PackedFloat64Array()
	for c in 4:
		v.append_array([m[c * 4] / fx, m[c * 4 + 1] / fy, -m[c * 4 + 3] / fw, 1. if c == 3 else 0.])
	return [Vector2(fx / fw, fy / fw), v]

static func back(m: PackedFloat64Array) -> PackedFloat64Array:
	var o := PackedFloat64Array()
	o.resize(16)
	for c in 3:
		for r in 3:
			o[c * 4 + r] = m[r * 4 + c]
	for r in 3:
		o[12 + r] = -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14])
	o[15] = 1.
	return o

func _pipe(name: String, code: String, format: int, points := "") -> Array:
	var k := "%s %d" % [name, format]
	if not pipes.has(k):
		var s := RDShaderSource.new()
		s.source_vertex = "#version 450\nlayout(location=0)out vec2 uv;void main(){vec2 p=vec2(gl_VertexIndex==1?3.:-1.,gl_VertexIndex==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}"
		if points != "":
			s.source_vertex = points
		s.source_fragment = code
		var v := rd.shader_compile_spirv_from_source(s)
		if v.compile_error_fragment != "":
			push_error(v.compile_error_fragment)
		if v.compile_error_vertex != "":
			push_error(v.compile_error_vertex)
		var sh := rd.shader_create_from_spirv(v)
		var a := RDAttachmentFormat.new()
		a.format = format
		a.usage_flags = RenderingDevice.TEXTURE_USAGE_COLOR_ATTACHMENT_BIT
		var b := RDPipelineColorBlendState.new()
		b.attachments = [RDPipelineColorBlendStateAttachment.new()]
		var to := [a]
		var dz := RDPipelineDepthStencilState.new()
		if points != "":
			var z := RDAttachmentFormat.new()
			z.format = RenderingDevice.DATA_FORMAT_D32_SFLOAT
			z.usage_flags = RenderingDevice.TEXTURE_USAGE_DEPTH_STENCIL_ATTACHMENT_BIT
			to.append(z)
			dz.enable_depth_test = true
			dz.enable_depth_write = true
			dz.depth_compare_operator = RenderingDevice.COMPARE_OP_LESS
		pipes[k] = [rd.render_pipeline_create(sh, rd.framebuffer_format_create(to), -1, RenderingDevice.RENDER_PRIMITIVE_TRIANGLES, RDPipelineRasterizationState.new(), RDPipelineMultisampleState.new(), dz, b), sh]
	return pipes[k]

func _tex(wh: Vector2i, format: int) -> RID:
	var f := RDTextureFormat.new()
	f.width = wh.x
	f.height = wh.y
	f.format = format
	f.usage_bits = RenderingDevice.TEXTURE_USAGE_COLOR_ATTACHMENT_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT | RenderingDevice.TEXTURE_USAGE_CAN_COPY_TO_BIT | RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT
	return rd.texture_create(f, RDTextureView.new())

func _seen(n: int, t: RID, s: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE
	u.binding = n
	u.add_id(s)
	u.add_id(t)
	return u

func _whole(p: Array, set_: RID, fb: RID) -> void:
	var dl := rd.draw_list_begin(fb, RenderingDevice.DRAW_IGNORE_ALL)
	rd.draw_list_bind_render_pipeline(dl, p[0])
	rd.draw_list_bind_uniform_set(dl, set_, 0)
	rd.draw_list_draw(dl, false, 1, 3)
	rd.draw_list_end()

const KEEP := """#version 450
layout(location=0)in vec2 uv;layout(location=0)out vec4 o;
layout(set=0,binding=0)uniform sampler2D h;layout(set=0,binding=1)uniform sampler2D hd;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(0.,texelFetch(hd,p,0).z,texelFetch(h,p,0).a,1.);}"""

# keeps the picture that has just been finished, and how far away everything in it is
func take(stage: RefCounted, eye: String, n: float, yaw: float, pitch: float) -> void:
	if stage.size != size:
		for r in [col, geo, far]:
			if r.is_valid():
				rd.free_rid(r)
		size = stage.size
		col = _tex(size, RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM)
		geo = _tex(size, RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT)
		far = _tex(size, RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT)
		geo_fb = rd.framebuffer_create([geo])
		sets.erase("show")
	rd.texture_copy(stage.tex[1].rid, far, Vector3(), Vector3(), Vector3(size.x, size.y, 1), 0, 0, 0, 0)
	rd.texture_copy(stage._screen(), col, Vector3(), Vector3(), Vector3(size.x, size.y, 1), 0, 0, 0, 0)
	var p := _pipe("keep", KEEP, RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT)
	var s: RID = stage.get_meta("keep", RID())
	if not s.is_valid() or not rd.uniform_set_is_valid(s):
		s = rd.uniform_set_create([_seen(0, stage.tex[3].rid, near_), _seen(1, stage.tex[4].rid, near_)], p[1], 0)
		stage.set_meta("keep", s)
	_whole(p, s, geo_fb)
	shown = {"eye": eye, "n": n, "yaw": yaw, "pitch": pitch}

# The world is laid on an elastic net: each knot goes where its point of the world has gone. So the picture may stretch where something comes out from behind
# something else, but it never falls to pieces. Round the picture the net goes on with the picture mirrored, for the edges that were not in view.
const NET := Vector2i(256, 144)
const RIM := 12
const KNOTS := """#version 450
layout(location=0)out vec2 from_;
layout(set=0,binding=3)uniform sampler2D V;
layout(std430,set=0,binding=2)readonly buffer N{mat4 W;mat4 H;vec2 F0,F1;vec2 px;float still,herD,sharp,dn;vec2 out_;};
const ivec2 NET=ivec2(%d,%d);const int RIM=%d;
float at(int i,int n){return i<0?float(i)/float(RIM):i>n?1.+float(i-n)/float(RIM):float(i)/float(n);}
void main(){int c=gl_VertexIndex/6,k=gl_VertexIndex%%6,w=NET.x+2*RIM;ivec2 i=ivec2(c%%w,c/w)-RIM+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);
 vec2 u=vec2(at(i.x,NET.x),at(i.y,NET.y)),q=clamp(u,px*.5,1.-px*.5);from_=u;if(still>.5){gl_Position=vec4(u*2.-1.,.5,1.);return;}
 vec3 v=textureLod(V,q,0.).xyz;float d=v.z>.01?v.z:6e4;vec3 p=vec3((u*2.-1.)/F0,-1.);p*=d/length(vec3((q*2.-1.)/F0,-1.));vec3 e=(W*vec4(p,1.)).xyz;
 float z=max(-e.z,d*.02);gl_Position=vec4(e.xy*F1+v.xy*dn*2.*z,z*(d/(d+20.)),z);if(-e.z<=0.)gl_Position.z=2.*z;}""" % [NET.x, NET.y, RIM]
const SHOW := """#version 450
layout(location=0)in vec2 from_;layout(location=0)out vec4 o;
layout(set=0,binding=0)uniform sampler2D C;layout(set=0,binding=1)uniform sampler2D G;
layout(std430,set=0,binding=2)readonly buffer N{mat4 W;mat4 H;vec2 F0,F1;vec2 px;float still,herD,sharp,dn;vec2 out_;};
vec2 to(vec2 u,float d,mat4 M){vec3 p=normalize(vec3((u*2.-1.)/F0,-1.))*d,q=(M*vec4(p,1.)).xyz;return q.xy/max(-q.z,1e-3)*F1*.5+.5;}
vec3 crisp(vec2 u){ // Catmull-Rom in five looks
 vec2 s=1./px,p=u*s,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(c-1.)*px,t3=(c+2.)*px,t=(c+w2/w)*px;
 float a=w.x*w0.y,b=w0.x*w.y,m=w.x*w.y,d=w3.x*w.y,e=w.x*w3.y;vec3 q=texture(C,vec2(t.x,t0.y)).rgb*a+texture(C,vec2(t0.x,t.y)).rgb*b+texture(C,t).rgb*m+texture(C,vec2(t3.x,t.y)).rgb*d+texture(C,vec2(t.x,t3.y)).rgb*e;
 q/=a+b+m+d+e;vec3 n=texture(C,u+vec2(px.x,0.)).rgb,z=texture(C,u-vec2(px.x,0.)).rgb,g=texture(C,u+vec2(0.,px.y)).rgb,h=texture(C,u-vec2(0.,px.y)).rgb,lo=min(min(n,z),min(g,h)),hi=max(max(n,z),max(g,h)),x=texture(C,u).rgb;
 lo=min(lo,x);hi=max(hi,x);return clamp(q+(q-(n+z+g+h)*.25)*sharp,lo,hi);}
void main(){vec2 uv=gl_FragCoord.xy*out_;if(still>.5){o=vec4(crisp(uv),1.);return;}
 vec2 u=1.-abs(1.-abs(from_));
 // and of her
 vec2 h=uv;for(int i=0;i<4;i++){vec4 g=texture(G,h);h+=uv-to(h,g.z>.5&&g.y>.01?g.y:herD,H);}
 float a=smoothstep(.25,.75,texture(G,h).z)*step(0.,min(min(h.x,h.y),min(1.-h.x,1.-h.y)));
 // what was hidden behind her takes the colour beside her
 if(texture(G,u).z>.04){vec2 q=h-u;q*=max(1.,8.*px.y/max(length(q),1e-5));for(int i=1;i<=8;i++){vec2 k=u+q*float(i)*.15;if(texture(G,k).z<.04){u=k+q*.1;break;}}}
 vec3 c=a<.999?crisp(clamp(u,px,1.-px)):vec3(0.);if(a>.001)c=mix(c,crisp(h),a);o=vec4(c,1.);}"""

# paints the kept picture as it is seen at this moment
func show(wh: Vector2i, n: float, yaw: float, pitch: float) -> void:
	if wh != out_size:
		if out.is_valid():
			rd.free_rid(out)
		out_size = wh
		out = _tex(wh, RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM)
		if depth.is_valid():
			rd.free_rid(depth)
		var z := RDTextureFormat.new()
		z.width = wh.x
		z.height = wh.y
		z.format = RenderingDevice.DATA_FORMAT_D32_SFLOAT
		z.usage_bits = RenderingDevice.TEXTURE_USAGE_DEPTH_STENCIL_ATTACHMENT_BIT
		depth = rd.texture_create(z, RDTextureView.new())
		out_fb = rd.framebuffer_create([out, depth])
	var f := PackedFloat32Array()
	f.resize(48)
	f[36] = 1. / size.x
	f[37] = 1. / size.y
	f[38] = 1.
	f[40] = sharp
	f[42] = 1. / wh.x
	f[43] = 1. / wh.y
	var k: String = shown.eye
	if eyes.has(k):
		n = same_world(k, shown.n, n) if absf(n - shown.n) < 8. else shown.n
		var c0 := camera(k, shown.n)
		var c1 := camera(k, n)
		var film: bool = k == "film"
		var b: PackedFloat64Array = turner.matrix(shown.n if film else 0., shown.yaw, shown.pitch)
		var m0 := back(b)                 # the turn moves the eye, so what it sees moves the other way
		var m1 := back(turner.matrix(n if film else 0., yaw, pitch))
		var p0: Vector3 = turner.centre(shown.n if film else 0.)
		var p1: Vector3 = turner.centre(n if film else 0.)
		var w := Turn.mul(back(turner.matrix(shown.n if film else 0., yaw, pitch)), b)
		f[41] = (n - shown.n) * 2. if film else 0. # the speed beside the picture is that of half a picture
		var h := Turn.mul(m1, Turn.mul(Turn.shifted(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z), b))
		for i in 16:
			f[i] = w[i]
			f[16 + i] = h[i]
		f[32] = c0[0].x
		f[33] = c0[0].y
		f[34] = c1[0].x
		f[35] = c1[0].y
		f[39] = Vector3(m0[0] * p0.x + m0[4] * p0.y + m0[8] * p0.z + m0[12], m0[1] * p0.x + m0[5] * p0.y + m0[9] * p0.z + m0[13], m0[2] * p0.x + m0[6] * p0.y + m0[10] * p0.z + m0[14]).length()
		var away := 0.
		for i in 16:
			away = maxf(away, absf(w[i] - (1. if i % 5 == 0 else 0.)))
		f[38] = 1. if away < 1e-6 and f[41] == 0. else 0.
	rd.buffer_update(nums, 0, 192, f.to_byte_array())
	var p := _pipe("show", SHOW, RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM, KNOTS)
	if not sets.has("show"):
		var u := RDUniform.new()
		u.uniform_type = RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER
		u.binding = 2
		u.add_id(nums)
		sets.show = rd.uniform_set_create([_seen(0, col, smp), _seen(1, geo, smp), u, _seen(3, far, near_)], p[1], 0)
	var dl := rd.draw_list_begin(out_fb, RenderingDevice.DRAW_CLEAR_ALL, [Color.BLACK], 1.)
	rd.draw_list_bind_render_pipeline(dl, p[0])
	rd.draw_list_bind_uniform_set(dl, sets.show, 0)
	rd.draw_list_draw(dl, false, 1, (NET.x + 2 * RIM) * (NET.y + 2 * RIM) * 6)
	rd.draw_list_end()
