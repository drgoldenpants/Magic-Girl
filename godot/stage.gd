extends RefCounted
# Plays what tools/record.mjs wrote down: the drawing steps of the browser game, picture by picture, straight on the graphics card.
# Between two pictures of the recording all moving numbers and points are mixed, so that it runs as smoothly as the screen can show it.

var rd: RenderingDevice
var S: Dictionary
var file: FileAccess
var screen: RID                     # the finished picture (its first row is the lowest)
var vals: RID
var mix_shader: RID
var mix_pipe: RID
var mix_sets := []                  # [uniform set, count, words in a picture]
var progs := []                     # {shader, pipe, set0, attr, smp, outs}
var tex := {}                       # id of the recording -> {rid, fmt, ...}
var bufs := {}
var made := []                      # the step with the same number, ready for the card
var fbs := {}
static var pipes := {}
static var formats := {}
static var samplers := {}
static var painters := {}            # text of a painter -> what the card made of it
var slices := {}
var dummy: RID
var black := {}
var notes := {}
var first := 0
var count := 0
var took := 0.
var size := Vector2i()
var held := {}
var stop := 1 << 30                 # for looking into it: only so many steps

const ROOM := 256                   # the card's check wants room for a whole point after the last one
const FMT := {"rgba8": [RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM, 4], "r8": [RenderingDevice.DATA_FORMAT_R8_UNORM, 1], "rg8": [RenderingDevice.DATA_FORMAT_R8G8_UNORM, 2], "srgb8": [RenderingDevice.DATA_FORMAT_R8G8B8A8_SRGB, 4],
	"rgba16f": [RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT, 8], "r16f": [RenderingDevice.DATA_FORMAT_R16_SFLOAT, 2], "rg16f": [RenderingDevice.DATA_FORMAT_R16G16_SFLOAT, 4], "rgba32f": [RenderingDevice.DATA_FORMAT_R32G32B32A32_SFLOAT, 16],
	"r32f": [RenderingDevice.DATA_FORMAT_R32_SFLOAT, 4], "rg32f": [RenderingDevice.DATA_FORMAT_R32G32_SFLOAT, 8], "depth": [RenderingDevice.DATA_FORMAT_D32_SFLOAT, 4], "rg11b10f": [RenderingDevice.DATA_FORMAT_B10G11R11_UFLOAT_PACK32, 4]}
const BLEND := {0: RenderingDevice.BLEND_FACTOR_ZERO, 1: RenderingDevice.BLEND_FACTOR_ONE, 0x300: RenderingDevice.BLEND_FACTOR_SRC_COLOR, 0x301: RenderingDevice.BLEND_FACTOR_ONE_MINUS_SRC_COLOR, 0x302: RenderingDevice.BLEND_FACTOR_SRC_ALPHA,
	0x303: RenderingDevice.BLEND_FACTOR_ONE_MINUS_SRC_ALPHA, 0x304: RenderingDevice.BLEND_FACTOR_DST_ALPHA, 0x305: RenderingDevice.BLEND_FACTOR_ONE_MINUS_DST_ALPHA, 0x306: RenderingDevice.BLEND_FACTOR_DST_COLOR, 0x307: RenderingDevice.BLEND_FACTOR_ONE_MINUS_DST_COLOR,
	0x308: RenderingDevice.BLEND_FACTOR_SRC_ALPHA_SATURATE, 0x8001: RenderingDevice.BLEND_FACTOR_CONSTANT_COLOR, 0x8002: RenderingDevice.BLEND_FACTOR_ONE_MINUS_CONSTANT_COLOR, 0x8003: RenderingDevice.BLEND_FACTOR_CONSTANT_ALPHA, 0x8004: RenderingDevice.BLEND_FACTOR_ONE_MINUS_CONSTANT_ALPHA}
const BOP := {0x8006: RenderingDevice.BLEND_OP_ADD, 0x800A: RenderingDevice.BLEND_OP_SUBTRACT, 0x800B: RenderingDevice.BLEND_OP_REVERSE_SUBTRACT, 0x8007: RenderingDevice.BLEND_OP_MINIMUM, 0x8008: RenderingDevice.BLEND_OP_MAXIMUM}
const PRIM := {0: RenderingDevice.RENDER_PRIMITIVE_POINTS, 1: RenderingDevice.RENDER_PRIMITIVE_LINES, 3: RenderingDevice.RENDER_PRIMITIVE_LINESTRIPS, 4: RenderingDevice.RENDER_PRIMITIVE_TRIANGLES, 5: RenderingDevice.RENDER_PRIMITIVE_TRIANGLE_STRIPS}

func note(t: String) -> void:
	notes[t] = notes.get(t, 0) + 1

func piece(q: Array) -> PackedByteArray:
	file.seek(int(q[0]))
	return file.get_buffer(int(q[1]))

static var shared := {}             # pictures and points that several recordings have in common
var own: Array[RID] = []            # what this recording has for itself on the card
var uses := {}                      # which of the shared ones it uses
func _own(r: RID) -> RID:
	own.append(r)
	return r
func _common(key: String) -> Dictionary:
	if not uses.has(key):
		uses[key] = 1
		shared[key].users += 1
	return shared[key]
# gives everything back to the card, but for what another recording still uses
func drop() -> void:
	for r in own:
		rd.free_rid(r)
	for k in uses:
		var q: Dictionary = shared[k]
		q.users -= 1
		if q.users == 0:
			for e in ["rid", "ix"]:
				if q.has(e):
					rd.free_rid(q[e])
			shared.erase(k)
	own.clear()
	uses.clear()
# the same a little at a time, so that no picture has to wait for it; true when all is gone
func fade_out(ms: float) -> bool:
	var t := Time.get_ticks_usec()
	while own.size() > 0:
		rd.free_rid(own.pop_back())
		if Time.get_ticks_usec() - t > ms * 1000.:
			return false
	drop()
	return true

# brings what picture n needs to the card before it is asked for, a little at a time; true when all is there
var got_ready := 0
func get_ready(n: float, ms: float) -> bool:
	var t := Time.get_ticks_usec()
	var i := clampi(int(n - first), 0, count - 1)
	var side := posmod(roundi(fposmod(yaw * Turn.allowed(n) + PI, TAU) / TAU * 18. - .5), 18)
	var L := bufs.keys()
	while got_ready < L.size() + tex.size():
		if got_ready < L.size():
			var b: Dictionary = bufs[L[got_ready]]
			if b.has("by"):
				var e: Variant = b.by.get(first + i)
				if e != null:
					_fill(b, e[0], e[1], b.len)
			elif b.has("picked"):
				var e: Variant = b.list.get(first + i) if b.has("list") else b.views.get(str(first + i))
				if e is Array and b.has("views"):
					e = e[side]
				if e is Array and int(e[1]) > 0:
					_fill(b, int(e[0]), int(e[0]), int(e[1]))
			elif b.has("plain") and b.plain.has(first + i):
				var d := piece(b.plain[first + i])
				rd.buffer_update(b.rid, 0, d.size(), d)
				held[L[got_ready]] = i
			elif b.has("data"):
				_store(L[got_ready])
		else:
			var k: Variant = tex.keys()[got_ready - L.size()]
			var x: Dictionary = tex[k]
			if x.has("by") and x.by.has(first + i):
				held[k] = x.by[first + i][0]
				rd.texture_update(x.rid, 0, piece(x.by[first + i][1]))
		got_ready += 1
		if Time.get_ticks_usec() - t > ms * 1000.:
			return false
	return true

# what only the main thread may do once the rest is loaded (load_from may run in a thread of its own)
var late: Array[Callable] = []
func settle(ms := 1e9) -> bool:
	var t := Time.get_ticks_usec()
	while late.size() > 0 and Time.get_ticks_usec() - t < ms * 1000.:
		late.pop_front().call()
	return late.is_empty()
const Turn := preload("res://turn.gd")
var turner: Turn
var trail: RefCounted = null         # the trail on the water follows the view (shift.gd)
var steam: RefCounted = null         # fills the grid of the engine's steam (steam.gd)
var turn_set: RID
var turn_pipe: RID
var turn_shader: RID
var hide := []
var bias := Vector2(1, 1)
var skip := {}
var cuts := {}                       # pictures after which another world begins
var keep := {}                       # picture -> steps whose work later pictures need
var only := {}                       # just these steps
var was := -1
var again := false
var less := true                     # soft effects in a smaller picture
var early := true                    # first find out what is in front, for slow painters
var prof := false                    # for timing: what each target costs the card
var told := ""
var all_ := false                    # for looking into it: leave nothing out
var yaw := 0.
var pitch := 0.

# The recording was made 1080 lines high. Played at another height all pictures that go with the height of the film are made that much smaller (or larger),
# and so are the numbers that go with it (tools/sizes.mjs found out which).
var scale := 1.
var tall := {}                       # size of a picture in the recording -> as it is made here
const FIXED := [Vector2i(1280, 720), Vector2i(640, 360), Vector2i(320, 180), Vector2i(160, 90), Vector2i(80, 45), Vector2i(40, 22), Vector2i(20, 11), Vector2i(64, 36)]
func _here(w: int, h: int) -> Vector2i:
	var k := Vector2i(w, h)
	if scale == 1. or k in FIXED or absf(float(w) / h - 16. / 9.) > .03 or h < 30:
		return k
	return Vector2i(maxi(roundi(w * scale), 1), maxi(roundi(h * scale), 1))

func _grow() -> void:
	var s := RDShaderSource.new()
	s.source_compute = "#version 450
layout(local_size_x=64) in;
layout(set=0,binding=0,std430) buffer A_{float v[];} to_;
layout(set=0,binding=1,std430) readonly buffer B_{uint v[];} at_;
layout(push_constant,std430) uniform P_{int n;float k;int a;int b;};
void main(){uint i=gl_GlobalInvocationID.x;if(i>=uint(n))return;uint q=at_.v[i];to_.v[q>>3]*=pow(k,float(int(q&7u)-2));}"
	grow_shader = _sum(s)
	grow_pipe = painters[s.source_compute].pipe
	for g in S.grow:
		grow_sets.append([rd.uniform_set_create([_sb(0, vals), _sb(1, _own(rd.storage_buffer_create(int(g[0]) * 4, piece(g[1]))))], grow_shader, 0) if int(g[0]) else RID(), int(g[0])])
	if int(S.grow[0][0]):
		late.append(func() -> void:
			var cl := rd.compute_list_begin()
			_growing(cl, 0)
			rd.compute_list_end())

var grow_shader := RID()
var grow_pipe := RID()
var grow_sets := []
func _growing(cl: int, i: int) -> void:
	var g: Array = grow_sets[i]
	if g[1] == 0:
		return
	rd.compute_list_bind_compute_pipeline(cl, grow_pipe)
	rd.compute_list_bind_uniform_set(cl, g[0], 0)
	var pc := PackedInt32Array([g[1], 0, 0, 0]).to_byte_array()
	pc.encode_float(4, scale)
	rd.compute_list_set_push_constant(cl, pc, 16)
	rd.compute_list_dispatch(cl, (g[1] + 63) / 64, 1, 1)

func load_from(folder: String, picture: Vector2i, kind := "film", data := "") -> void:
	var t0 := Time.get_ticks_msec()
	rd = RenderingServer.get_rendering_device()
	S = JSON.parse_string(FileAccess.get_file_as_string(folder + "/%s.json" % kind))
	file = FileAccess.open(folder + "/stage.bin" if data == "" else data, FileAccess.READ)
	first = int(S.first)
	count = int(S.count)
	for c in S.get("cuts", []):
		cuts[int(c)] = true
	for m in S.get("keep", {}):
		keep[int(m)] = {}
		for e in S.keep[m]:
			keep[int(m)][int(e)] = true
	size = picture
	scale = picture.y / 1080.
	var nought := PackedFloat32Array()
	for i in 256:
		nought.append_array([0., 0., 0., 1.])
	dummy = _own(rd.vertex_buffer_create(4096, nought.to_byte_array(), RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT))
	vals = _own(rd.storage_buffer_create(int(S.size), piece(S.base)))
	_mixer()
	if int(S.words) > 0:
		var u := [_sb(0, vals), _sb(1, _own(rd.storage_buffer_create(int(S.words) * 4, piece(S.wIdx)))), _sb(2, _own(rd.storage_buffer_create(int(S.words) * 4, piece(S.wCol)))), _sb(3, _own(rd.storage_buffer_create(int(S.cols) * count * 4, piece(S.frames))))]
		mix_sets.append([rd.uniform_set_create(u, mix_shader, 0), int(S.words), int(S.cols)])
	if scale != 1. and S.has("grow"):
		_grow()
	if S.has("turn"):
		_turning()
	for t in S.tex:
		_texture(t)
	var t1 := Time.get_ticks_msec()
	for n in S.bufs:
		var b: Dictionary = S.bufs[n]
		if b.has("still"):
			var key := "%s %s" % [file.get_path(), str(b.still)]
			if not shared.has(key):
				shared[key] = {"data": b.still, "size": int(b.still[1]), "users": 0}
			bufs[n] = _common(key)
		elif b.has("of"): # moves: only the words that change, mixed between two pictures
			var d := piece(b.full)
			d.resize(int(b.size) + ROOM)
			var q := {"rid": _own(rd.vertex_buffer_create(d.size(), d, RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT)), "size": int(b.size), "by": {}, "w": int(b.w), "lane": int(b.lane), "in": [-1, -1]}
			for e in b.of:
				q.by[int(e[0])] = [int(e[1]), int(e[2])]
			var h := PackedFloat32Array(b.span)
			h.resize(64)
			var c := h.to_byte_array()
			c.append_array(piece(b.base))
			var len_: int = (q.w + 1) / 2 * 4
			q.len = len_
			_halves(q, len_, rd.storage_buffer_create(int(b.idx[1]), piece(b.idx)), rd.storage_buffer_create(c.size(), c))
			bufs[n] = q
		elif b.has("pick"): # a list of things that stand still, chosen from a table for each picture (and each of 18 directions)
			var q := {"rid": _own(rd.vertex_buffer_create(int(b.size) + ROOM, PackedByteArray(), RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT)), "size": int(b.size), "stride": int(b.pick.stride), "in": [-1, -1], "picked": true}
			if b.has("views"):
				q.views = b.views
			else:
				q.list = {}
				for e in b.list:
					q.list[int(e[0])] = [e[1], e[2]]
			_halves(q, maxi(int(b.size) / int(b.pick.stride), 16), rd.storage_buffer_create(int(b.pick.table[1]), piece(b.pick.table)), RID())
			bufs[n] = q
		elif b.has("views"): # picked for 18 directions
			bufs[n] = {"rid": _own(rd.vertex_buffer_create(int(b.size) + ROOM, PackedByteArray(), RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT)), "size": int(b.size), "views": b.views}
			if not b.get("to", {}).is_empty():
				bufs[n].to = b.to
				bufs[n].in = [-1, -1]
				_halves(bufs[n], int(b.size), RID(), RID())
		elif b.has("gpu"):
			bufs[n] = {"rid": _own(rd.vertex_buffer_create(int(b.gpu) + ROOM, PackedByteArray(), RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT)), "size": int(b.gpu)}
		else:
			var r := _own(rd.vertex_buffer_create(int(b.size) + ROOM, PackedByteArray(), RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT))
			var by := {}
			for q in b.at:
				by[int(q[0])] = [q[1], q[2]]
			bufs[n] = {"rid": r, "size": int(b.size), "plain": by}
	for p in S.progs:
		progs.append(_painter(p))
	var t2 := Time.get_ticks_msec()
	made.resize(S.ops.size())
	for i in S.ops.size():
		made[i] = _step(S.ops[i])
	print("stage: %d pictures, %d painters, %d textures in %d ms, painters %d ms, steps %d ms" % [count, progs.size(), tex.size(), t1 - t0, t2 - t1, Time.get_ticks_msec() - t2])

func _sum(s: RDShaderSource) -> RID:
	if not painters.has(s.source_compute):
		var sh := rd.shader_create_from_spirv(rd.shader_compile_spirv_from_source(s))
		painters[s.source_compute] = {"shader": sh, "pipe": rd.compute_pipeline_create(sh)}
	return painters[s.source_compute].shader

func _sb(n: int, r: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER
	u.binding = n
	u.add_id(r)
	return u

func _mixer() -> void:
	var s := RDShaderSource.new()
	s.source_compute = "#version 450
layout(local_size_x=64) in;
layout(set=0,binding=0,std430) buffer A_{float v[];} to_;
layout(set=0,binding=1,std430) readonly buffer B_{uint v[];} at_;
layout(set=0,binding=2,std430) readonly buffer C_{uint v[];} col_;
layout(set=0,binding=3,std430) readonly buffer D_{float v[];} from_;
layout(push_constant,std430) uniform P_{int n;int a;int b;float k;};
void main(){uint i=gl_GlobalInvocationID.x;if(i>=uint(n))return;uint c=col_.v[i];float x=from_.v[uint(a)+c];to_.v[at_.v[i]]=x+(from_.v[uint(b)+c]-x)*k;}"
	mix_shader = _sum(s)
	mix_pipe = painters[s.source_compute].pipe

var side_set := RID()
var side_pipe := RID()
var side_shader := RID()
# numbers that go by no such rule: known for eighteen directions, and blended between the two that are nearest (or taken from the nearest)
func _sides(t: Dictionary) -> void:
	if t.get("sides") == null:
		return
	var s := RDShaderSource.new()
	s.source_compute = "#version 450
layout(local_size_x=64) in;
layout(set=0,binding=0,std430) buffer A_{float v[];} to_;
layout(set=0,binding=1,std430) readonly buffer B_{uint v[];} at_;
layout(set=0,binding=2,std430) readonly buffer D_{float v[];} from_;
layout(push_constant,std430) uniform P_{int n;int a;int b;float k;float side;float w1;float w2;float w3;};
void main(){uint i=gl_GlobalInvocationID.x;if(i>=uint(n))return;uint at=at_.v[i],c=i*18u;float q=floor(side),f=side-q;uint s0=uint(int(q)+18)%18u,s1=(s0+1u)%18u;
bool na=from_.v[uint(a)+c]>1e29,nb=from_.v[uint(b)+c]>1e29;if(na&&nb)return; // goes by the rule in this picture
if((at&1u)==1u){if(!na)to_.v[at>>1u]=from_.v[uint(a)+c+(f<.5?s0:s1)];return;}
float x=mix(from_.v[uint(a)+c+s0],from_.v[uint(a)+c+s1],f),y=mix(from_.v[uint(b)+c+s0],from_.v[uint(b)+c+s1],f);to_.v[at>>1u]=na?y:nb?x:mix(x,y,k);}"
	side_shader = _sum(s)
	side_pipe = painters[s.source_compute].pipe
	side_set = rd.uniform_set_create([_sb(0, vals), _sb(1, _own(rd.storage_buffer_create(int(t.sides.words) * 4, piece(t.sides.at)))), _sb(2, _own(rd.storage_buffer_create(int(t.sides.frames[1]), piece(t.sides.frames))))], side_shader, 0)

func _turning() -> void:
	var s := RDShaderSource.new()
	s.source_compute = "#version 450
layout(local_size_x=64) in;
layout(set=0,binding=0,std430) buffer A_{float v[];} to_;
layout(set=0,binding=1,std430) readonly buffer B_{uint v[];} at_;
layout(set=0,binding=2,std430) readonly buffer C_{uint v[];} col_;
layout(set=0,binding=3,std430) readonly buffer D_{float v[];} from_;
layout(set=0,binding=4,std430) readonly buffer E_{float d[];};
layout(push_constant,std430) uniform P_{int n;int a;int b;float k;uint w;uint w1;uint w2;uint w3;};
void main(){uint i=gl_GlobalInvocationID.x;if(i>=uint(n))return;uint c=col_.v[i]*w;float x=0.;for(uint j=0u;j<w;j++){float p=from_.v[uint(a)+c+j];x+=(p+(from_.v[uint(b)+c+j]-p)*k)*d[j];}to_.v[at_.v[i]]+=x;}"
	turn_shader = _sum(s)
	turn_pipe = painters[s.source_compute].pipe
	var t: Dictionary = S.turn
	_sides(t)
	turned_by = _own(rd.storage_buffer_create(160))
	wide = int(t.get("k", 18))
	if int(t.words) > 0:
		turn_set = rd.uniform_set_create([_sb(0, vals), _sb(1, _own(rd.storage_buffer_create(int(t.words) * 4, piece(t.wIdx)))), _sb(2, _own(rd.storage_buffer_create(int(t.words) * 4, piece(t.wCol)))), _sb(3, _own(rd.storage_buffer_create(int(t.frames[1]), piece(t.frames)))), _sb(4, turned_by)], turn_shader, 0)
	for h in t.hide:
		hide.append(piece(h).to_int32_array())
	if S.has("nets") and not S.nets.is_empty():
		lanes = piece(S.frames).to_float32_array()
		ways = piece(t.frames).to_float32_array()

var turned_by := RID()
var wide := 18
# what the lens near the offices goes by, between two pictures
func near(at: float) -> PackedFloat64Array:
	if not S.has("near"):
		return PackedFloat64Array()
	var i := mini(int(at), count - 1)
	var a: Array = S.near[i]
	var b: Array = S.near[mini(i + 1, count - 1)]
	var o := PackedFloat64Array()
	for j in a.size():
		o.append(lerpf(a[j], b[j], at - i))
	return o

# the eight lamps of the office that are nearest to the eye
# is the eye behind the glass of the offices, turned like this?
func is_inside(n: float, y: float, p: float) -> bool:
	return turner.in_office(n, y, p, near(n - first))

func _lamps(at: float) -> void:
	var e := Turn.office(turner.matrix(first + at, yaw, pitch), near(at))
	var L := []
	for p in S.lamps.pts:
		L.append([Vector3(p[0] - e[12], p[1] - e[13], p[2] - e[14]).length(), p])
	L.sort_custom(func(a: Array, b: Array) -> bool: return a[0] < b[0])
	var v := PackedFloat32Array()
	v.resize(32)
	var wet := -1.
	for i in mini(8, L.size()):
		var p: Array = L[i][1]
		if p.size() > 4 and p[4]:
			wet = i
		for j in 4:
			v[i * 4 + j] = p[j]
		v[i * 4 + 3] *= 1. - Turn.sstep(7., 12., L[i][0])
	for a in S.lamps.at:
		rd.buffer_update(vals, int(a[0]), 128, v.to_byte_array())
		rd.buffer_update(vals, int(a[1]), 4, PackedFloat32Array([wet]).to_byte_array())

# the net of points that carries the sea is laid out anew for every eye
var lanes: PackedFloat32Array
var ways: PackedFloat32Array
func _nets(i: int, j: int, k: float, away: PackedFloat32Array) -> void:
	var nc := int(S.cols)
	var nt := int(S.turn.cols) * wide
	for q in S.nets:
		var v := PackedFloat64Array()
		var v0 := PackedFloat64Array()
		for e in q.vp:
			var c := int(e[0])
			var x: float = e[1] if c < 0 else lerpf(lanes[i * nc + c], lanes[j * nc + c], k)
			v0.append(x)
			var t := int(e[2]) * wide
			if t >= 0:
				for b in wide:
					x += lerpf(ways[i * nt + t + b], ways[j * nt + t + b], k) * away[b]
			v.append(x)
		var z := Turn.sea(v, 16. / 9.)
		# some seas reach a little steeper than the eye sees
		var d := int(q.dm)
		var was: float = q.dm0 if d < 0 else lerpf(lanes[i * nc + d], lanes[j * nc + d], k)
		z[2] = minf(z[2] + clampf(was - Turn.sea(v0, 16. / 9.)[2], 0., .3), 1.567)
		rd.buffer_update(vals, int(q.az) * 4, 16, z.to_byte_array())

func _painter(p: Dictionary) -> Dictionary:
	if not p.has("cs") and not p.has("vs"):
		return {}
	var id: String = (p.cs if p.has("cs") else p.vs + p.fs).sha1_text()
	if not painters.has(id):
		var s := RDShaderSource.new()
		if p.has("cs"):
			s.source_compute = p.cs
		else:
			s.source_vertex = p.vs
			s.source_fragment = p.fs
		var v := rd.shader_compile_spirv_from_source(s)
		var e := v.compile_error_vertex + v.compile_error_fragment + v.compile_error_compute
		if e != "":
			note("painter " + p.nm + ": " + e.left(300))
			return {}
		var sh := rd.shader_create_from_spirv(v, p.nm)
		painters[id] = {"shader": sh, "pipe": rd.compute_pipeline_create(sh) if p.has("cs") else RID(), "mask": 0 if p.has("cs") else rd.shader_get_vertex_input_attribute_mask(sh)}
	var c: Dictionary = painters[id]
	var q := {"id": id, "nm": p.nm, "shader": c.shader, "pipe": c.pipe, "mask": c.mask, "attr": p.attr, "smp": p.smp, "outs": p.get("outs", []), "wr": p.get("wr", [])}
	q.set0 = rd.uniform_set_create([_sb(0, vals)], c.shader, 0)
	if early and p.has("pre"):
		var e_: Dictionary = p.duplicate()
		e_.fs = p.pre
		e_.erase("pre")
		q.pre = _painter(e_)
	return q

# ---------- pictures

func _texture(t: Dictionary) -> void:
	var f := RDTextureFormat.new()
	var F: Array = FMT[t.f]
	f.format = F[0]
	var wh := _here(int(t.w), int(t.h)) if int(t.rt) or int(t.ms) > 0 or t.f == "depth" else Vector2i(int(t.w), int(t.h))
	if less and S.has("less") and S.less.has(str(int(t.id))): # a soft effect that may be made smaller (tools/faster.mjs)
		wh = Vector2i((Vector2(wh) * float(S.less[str(int(t.id))])).round())
	var other := wh != Vector2i(int(t.w), int(t.h))
	f.width = wh.x
	f.height = wh.y
	var depth: bool = t.f == "depth"
	var levels := 1
	var data: Array[PackedByteArray] = []
	var key := ""
	if t.still.size() > 0 and not int(t.rt) and not t.has("at"):
		key = "%s %s %s" % [file.get_path(), t.f, str(t.still[0][1])]
		if shared.has(key):
			tex[int(t.id)] = _common(key)
			return
	if t.still.size() > 0 and t.still[0][1].size() > 0:
		levels = t.still[0][1].size()
		var b := PackedByteArray()
		for l in t.still[0][1]:
			b.append_array(piece(l))
		data.append(b)
	elif int(t.rt) and int(t.lv) > 1:
		levels = int(t.lv)
	if other: # what was in it does not fit: the first pictures fill it again
		data = []
		levels = mini(levels, int(floor(log(maxi(wh.x, wh.y)) / log(2.))) + 1)
	f.mipmaps = levels
	if int(t.arr):
		f.texture_type = RenderingDevice.TEXTURE_TYPE_2D_ARRAY
		f.array_layers = int(t.d)
		if data.size() > 0:
			data = _layers(data[0], int(t.w), int(t.h), int(t.d), levels, F[1])
	elif int(t.d) > 0:
		f.texture_type = RenderingDevice.TEXTURE_TYPE_3D
		f.depth = int(t.d)
	if int(t.ms) > 0:
		f.samples = {2: RenderingDevice.TEXTURE_SAMPLES_2, 4: RenderingDevice.TEXTURE_SAMPLES_4, 8: RenderingDevice.TEXTURE_SAMPLES_8}[int(t.ms)]
	f.usage_bits = RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT | RenderingDevice.TEXTURE_USAGE_CAN_COPY_TO_BIT
	f.usage_bits |= RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
	var drawn := depth and data.size() > 0 and int(t.ms) == 0
	if int(t.rt) or drawn:
		f.usage_bits |= RenderingDevice.TEXTURE_USAGE_DEPTH_STENCIL_ATTACHMENT_BIT if depth else RenderingDevice.TEXTURE_USAGE_COLOR_ATTACHMENT_BIT
	if S.has("steam") and S.steam.tex.any(func(x: Variant) -> bool: return int(x) == int(t.id)):
		f.usage_bits |= RenderingDevice.TEXTURE_USAGE_STORAGE_BIT
	if t.has("at"):
		f.usage_bits |= RenderingDevice.TEXTURE_USAGE_CAN_UPDATE_BIT
	var depths := data
	if int(t.ms) > 0 or depth:
		data = []
	var r := _own(rd.texture_create(f, RDTextureView.new(), data))
	if not r.is_valid():
		note("texture %s %s %dx%d" % [t.id, t.f, t.w, t.h])
		return
	if depth and not drawn and int(t.rt) and f.array_layers == 1: # nothing in front yet
		late.append(func() -> void:
			var fb0 := rd.framebuffer_create([r])
			rd.draw_list_begin(fb0, RenderingDevice.DRAW_CLEAR_ALL, [], 1.)
			rd.draw_list_end()
			rd.free_rid(fb0))
	if data.is_empty() and not depth and int(t.ms) == 0:
		late.append(rd.texture_clear.bind(r, Color(0, 0, 0, 0), 0, levels, 0, f.array_layers))
	var q := {"rid": r, "w": wh.x, "h": wh.y, "by_": float(wh.y) / int(t.h) if other else 1., "d": int(t.d), "ms": int(t.ms), "depth": depth, "f": t.f, "fmt": F[0], "lv": levels, "rt": int(t.rt)}
	if drawn: # depth can't be handed over as it is: it is painted in from an ordinary picture
		var g := RDTextureFormat.new()
		g.width = f.width
		g.height = f.height
		g.format = RenderingDevice.DATA_FORMAT_R32_SFLOAT
		g.usage_bits = RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
		var h := rd.texture_create(g, RDTextureView.new(), depths)
		var fb := rd.framebuffer_create([r])
		var w := _whole({"ms": 0}, h, fb, "depth", 0x2600)
		late.append(func() -> void:
			_paint_whole(w)
			rd.free_rid(h))
	if t.has("at"):
		var st := {}
		for s in t.still:
			st[s[0]] = s[1][0]
		q.by = {}
		for a in t.at:
			q.by[int(a[0])] = [a[1], st.get(a[1])]
	tex[int(t.id)] = q
	if key != "" and q.rid.is_valid():
		q.users = 0
		own.erase(r)
		shared[key] = q
		_common(key)

# level by level -> layer by layer
func _layers(b: PackedByteArray, w: int, h: int, n: int, levels: int, bytes: int) -> Array[PackedByteArray]:
	var out: Array[PackedByteArray] = []
	for z in n:
		var q := PackedByteArray()
		var at := 0
		for l in levels:
			var s := maxi(w >> l, 1) * maxi(h >> l, 1) * bytes
			q.append_array(b.slice(at + z * s, at + z * s + s))
			at += s * n
		out.append(q)
	return out

func _slice(id: int, level: int, z: int) -> RID:
	var t: Dictionary = tex[id]
	if level == 0 and z < 0:
		return t.rid
	var k := "%d.%d.%d" % [id, level, z]
	if not slices.has(k) and z >= 0:
		var f := RDTextureFormat.new()
		f.width = maxi(t.w >> level, 1)
		f.height = maxi(t.h >> level, 1)
		f.format = t.fmt
		f.usage_bits = RenderingDevice.TEXTURE_USAGE_COLOR_ATTACHMENT_BIT | RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT
		slices[k] = _own(rd.texture_create(f, RDTextureView.new()))
	elif not slices.has(k):
		slices[k] = rd.texture_create_shared_from_slice(RDTextureView.new(), t.rid, 0, level, 1, RenderingDevice.TEXTURE_SLICE_2D)
	return slices[k]

func _screen() -> RID:
	if not screen.is_valid():
		var f := RDTextureFormat.new()
		f.width = size.x
		f.height = size.y
		f.format = RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM
		f.usage_bits = RenderingDevice.TEXTURE_USAGE_COLOR_ATTACHMENT_BIT | RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT | RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT | RenderingDevice.TEXTURE_USAGE_CAN_COPY_TO_BIT
		screen = _own(rd.texture_create(f, RDTextureView.new()))
	return screen

func _region(T: Dictionary, a: Array) -> Rect2:
	var k: float = T.by_
	if k == 1.:
		return Rect2(a[0], a[1], a[2], a[3])
	var p := Vector2(roundf(a[0] * k), roundf(a[1] * k))
	var e := Vector2(roundf((a[0] + a[2]) * k), roundf((a[1] + a[3]) * k))
	for i in 2: # the whole of it stays the whole of it
		if absf(e[i] - T.size[i]) <= 1.:
			e[i] = T.size[i]
	return Rect2(p, (e - p).max(Vector2.ONE))

func _target(q: Dictionary) -> Dictionary:
	var k := str(q)
	if fbs.has(k):
		return fbs[k]
	var L: Array[RID] = []
	var pass_ := RDFramebufferPass.new()
	var at := PackedInt32Array()
	var outs := 0
	var ms := 0
	if int(q.s):
		L.append(_screen())
		at.append(0)
		outs = 1
	else:
		for c in q.c:
			if c == null:
				at.append(-1)
			else:
				at.append(L.size())
				L.append(_slice(int(c[0]), int(c[1]), int(c[2])))
				ms = tex[int(c[0])].ms
		while at.size() > 0 and at[at.size() - 1] == -1:
			at.remove_at(at.size() - 1)
		outs = at.size()
	pass_.color_attachments = at
	if q.d != null:
		pass_.depth_attachment = L.size()
		L.append(_slice(int(q.d[0]), int(q.d[1]), int(q.d[2])))
		ms = tex[int(q.d[0])].ms
	var r := rd.framebuffer_create_multipass(L, [pass_]) if L.size() > 0 else RID()
	var wh := size
	var by_ := scale
	if not int(q.s):
		for c in q.c + [q.d]:
			if c != null:
				wh = Vector2i(maxi(tex[int(c[0])].w >> int(c[1]), 1), maxi(tex[int(c[0])].h >> int(c[1]), 1))
				by_ = tex[int(c[0])].by_
				break
	fbs[k] = {"key": k, "rid": r, "fmt": rd.framebuffer_get_format(r) if r.is_valid() else -1, "outs": outs, "ms": ms, "depth": q.d != null, "size": wh, "by_": by_, "at": at, "after": []}
	if not int(q.s):
		for c in q.c:
			if c != null and int(c[2]) >= 0:
				fbs[k].after.append([_slice(int(c[0]), int(c[1]), int(c[2])), tex[int(c[0])], int(c[1]), int(c[2])])
	if not r.is_valid():
		note("target " + k)
	return fbs[k]

func _sampler(a: Array) -> RID:
	var k := str(a.slice(1))
	if not samplers.has(k):
		var s := RDSamplerState.new()
		var mn := int(a[1])
		s.mag_filter = RenderingDevice.SAMPLER_FILTER_NEAREST if int(a[2]) == 0x2600 else RenderingDevice.SAMPLER_FILTER_LINEAR
		s.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST if mn in [0x2600, 0x2700, 0x2702] and mn != 0x2702 else RenderingDevice.SAMPLER_FILTER_LINEAR
		s.mip_filter = RenderingDevice.SAMPLER_FILTER_LINEAR if mn in [0x2702, 0x2703] else RenderingDevice.SAMPLER_FILTER_NEAREST
		if mn in [0x2600, 0x2601]:
			s.max_lod = 0.
		if mn == 0x2702:
			s.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
		var w := {0x2901: RenderingDevice.SAMPLER_REPEAT_MODE_REPEAT, 0x812F: RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE, 0x8370: RenderingDevice.SAMPLER_REPEAT_MODE_MIRRORED_REPEAT}
		s.repeat_u = w[int(a[3])]
		s.repeat_v = w[int(a[4])]
		s.repeat_w = s.repeat_u
		if int(a[5]):
			s.enable_compare = true
			s.compare_op = int(a[5]) - 0x200
		if float(a[6]) > 1.:
			s.use_anisotropy = true
			s.anisotropy_max = minf(float(a[6]), 16.)
		samplers[k] = rd.sampler_create(s)
	return samplers[k]

func _blank(type: String) -> RID:
	if not black.has(type):
		var f := RDTextureFormat.new()
		f.width = 1
		f.height = 1
		f.usage_bits = RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT
		f.format = RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM
		if type == "sampler3D":
			f.texture_type = RenderingDevice.TEXTURE_TYPE_3D
		if type == "sampler2DShadow":
			f.format = RenderingDevice.DATA_FORMAT_D32_SFLOAT
			f.usage_bits |= RenderingDevice.TEXTURE_USAGE_DEPTH_STENCIL_ATTACHMENT_BIT
			black[type] = _own(rd.texture_create(f, RDTextureView.new()))
		else:
			black[type] = _own(rd.texture_create(f, RDTextureView.new(), [PackedByteArray([0, 0, 0, 255])]))
	return black[type]

var fixed := {}
func _fixed(e: Array) -> RID:
	var k := str(e.slice(2))
	if not fixed.has(k):
		var f := PackedFloat32Array()
		for c in 4:
			f.append(e[2 + c] if e.size() > 5 else [0., 0., 0., 1.][c])
		for twice in 16: # as many as the largest shape has points
			f.append_array(f)
		fixed[k] = _own(rd.vertex_buffer_create(f.size() * 4, f.to_byte_array()))
	return fixed[k]

# two places for what a shape is now and what it is at the next picture
var move_shader: RID
var move_pipe: RID
func _halves(q: Dictionary, bytes: int, idx: RID, base: RID) -> void:
	if not move_shader.is_valid():
		var s := RDShaderSource.new()
		s.source_compute = """#version 450
layout(local_size_x=64)in;
layout(std430,set=0,binding=0)buffer O{float o[];};
layout(std430,set=0,binding=1)readonly buffer I{uint ix[];};
layout(std430,set=0,binding=2)readonly buffer B{float span[64];float base[];};
layout(std430,set=0,binding=3)readonly buffer X{uint x[];};
layout(std430,set=0,binding=4)readonly buffer Y{uint y[];};
layout(push_constant)uniform P{uint n,lane;float k,pad;};
void main(){uint i=gl_GlobalInvocationID.x;if(i>=n)return;
 if((lane&0x40000000u)!=0u){uint s=lane&0xffffffu;o[i]=uintBitsToFloat(ix[x[i/s]*s+i%s]);return;}
 if(lane==0u){o[i]=mix(uintBitsToFloat(x[i]),uintBitsToFloat(y[i]),k);return;}
 uint s=(i&1u)*16u,w=ix[i];float a=float(x[i>>1]>>s&65535u),b=float(y[i>>1]>>s&65535u);o[w]=base[i]+span[w%lane]*(mix(a,b,k)/32767.-1.);}"""
		move_shader = _sum(s)
		move_pipe = painters[s.source_compute].pipe
	q.half = [_own(rd.storage_buffer_create(bytes)), _own(rd.storage_buffer_create(bytes))]
	if idx.is_valid():
		_own(idx)
		if base.is_valid():
			_own(base)
	q.sets = []
	for e in [[0, 1], [1, 0], [0, 0], [1, 1]]:
		q.sets.append(rd.uniform_set_create([_sb(0, q.rid), _sb(1, idx if idx.is_valid() else vals), _sb(2, base if base.is_valid() else vals), _sb(3, q.half[e[0]]), _sb(4, q.half[e[1]])], move_shader, 0))

# brings a and b there; what lies there already stays. Gives back which of the sets has them in this order
func _fill(q: Dictionary, a: int, b: int, bytes: int) -> int:
	var x: int = q.in.find(a)
	if x < 0:
		x = 1 if q.in[0] == b and a != b else 0
		q.in[x] = a
		rd.buffer_update(q.half[x], 0, bytes, piece([a, bytes]))
	if a == b:
		return 2 + x
	if q.in[1 - x] != b:
		q.in[1 - x] = b
		rd.buffer_update(q.half[1 - x], 0, bytes, piece([b, bytes]))
	return x

func _store(n: Variant) -> Dictionary:
	var b: Dictionary = bufs[str(n)]
	if not b.has("rid"):
		var d := piece(b.data)
		d.resize(b.size + ROOM)
		b.rid = rd.vertex_buffer_create(b.size + ROOM, d, RenderingDevice.BUFFER_CREATION_AS_STORAGE_BIT)
		if not b.has("users"):
			own.append(b.rid)
	return b

# ---------- a step of the recording, ready for the card

func _step(q: Dictionary) -> Dictionary:
	match q.k:
		"clear":
			var T := _target(q.fb)
			var o := {"k": 1, "fb": T, "flags": 0, "colors": PackedColorArray(), "z": float(q.z), "region": Rect2()}
			if int(q.m) & 0x4000 and q.cm == "1111":
				for i in T.outs:
					if T.at[i] >= 0:
						o.flags |= RenderingDevice.DRAW_CLEAR_COLOR_0 << i
					o.colors.append(Color(q.c[0], q.c[1], q.c[2], q.c[3]))
			elif int(q.m) & 0x4000 and q.cm != "0000":
				note("clear with mask " + q.cm)
			if int(q.m) & 0x100 and T.depth and int(q.dm):
				o.flags |= RenderingDevice.DRAW_CLEAR_DEPTH
			if q.sc is Array:
				o.region = _region(T, q.sc)
			return o
		"blit":
			return _blit(q)
		"mip":
			return _mip(q)
		"copy":
			var A: Dictionary = tex[int(q.from[0])]
			var B: Dictionary = tex[int(q.to)]
			if A.fmt != B.fmt or q.a.size() != 7:
				note("copy of another kind %s %s %d" % [A.f, B.f, q.a.size()])
				return {"k": 9}
			return {"k": 4, "a": A.rid, "b": B.rid, "from": Vector3(roundi(q.a[3] * A.by_), roundi(q.a[4] * A.by_), 0), "to": Vector3(roundi(q.a[1] * B.by_), roundi(q.a[2] * B.by_), 0), "size": Vector3(mini(roundi(q.a[5] * A.by_), mini(A.w, B.w)), mini(roundi(q.a[6] * A.by_), mini(A.h, B.h)), 1), "la": int(q.from[1]), "lb": int(q.a[0])}
		"feed":
			var P: Dictionary = progs[int(q.p)]
			if P.is_empty():
				return {"k": 9}
			var at := {}
			for a in q.at:
				at[a[0]] = a
			var u := []
			for i in P.attr.size():
				var a: Array = at.get(P.attr[i].n, [0, -1])
				u.append(_sb(i, dummy if typeof(a[1]) != TYPE_STRING and a[1] == -1 else _store(a[1]).rid))
			u.append(_sb(P.attr.size(), _store(q.out[0]).rid))
			return {"k": 3, "P": P, "set1": _looks(P, q), "set2": rd.uniform_set_create(u, P.shader, 2)}
	return _draw_step(q)

func _blit(q: Dictionary) -> Dictionary:
	var L := []
	var T: Array = q.fb.c
	if q.from != null:
		for c in T:
			if c != null:
				L.append([tex[int(q.from[0])], tex[int(c[0])], q.from, c])
	var o := {"k": 2, "L": L}
	if q.fd != null and q.fb.d != null:
		var A: Dictionary = tex[int(q.fd[0])]
		var fb := rd.framebuffer_create([tex[int(q.fb.d[0])].rid])
		o.depth = _whole(A, A.rid, fb, "depth", 0x2600)
	return o

# one picture painted over the whole of another: [pipeline, pictures, target]
func _whole(A: Dictionary, from: RID, fb: RID, kind: String, filter: int) -> Array:
	var ms: int = A.ms
	var k := "%s%d.%d" % [kind, 1 if ms else 0, rd.framebuffer_get_format(fb)]
	if not pipes.has(k):
		var s := RDShaderSource.new()
		s.source_vertex = "#version 450\nlayout(location=0) out vec2 u;void main(){vec2 p=vec2(gl_VertexIndex==1?3.:-1.,gl_VertexIndex==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0.,1.);}"
		s.source_fragment = "#version 450\nlayout(location=0) in vec2 u;layout(set=0,binding=0) uniform %s t;%svoid main(){vec4 c=%s;%s}" % ["sampler2DMS" if ms else "sampler2D", "" if kind == "depth" else "layout(location=0) out vec4 o;", "texelFetch(t,ivec2(gl_FragCoord.xy),0)" if ms else "textureLod(t,u,0.)", "gl_FragDepth=c.r;" if kind == "depth" else "o=c;"]
		var sh := rd.shader_create_from_spirv(rd.shader_compile_spirv_from_source(s))
		var Z := RDPipelineDepthStencilState.new()
		var C := RDPipelineColorBlendState.new()
		if kind == "depth":
			Z.enable_depth_test = true
			Z.enable_depth_write = true
			Z.depth_compare_operator = RenderingDevice.COMPARE_OP_ALWAYS
		else:
			C.attachments = [RDPipelineColorBlendStateAttachment.new()]
		pipes[k] = [rd.render_pipeline_create(sh, rd.framebuffer_get_format(fb), -1, RenderingDevice.RENDER_PRIMITIVE_TRIANGLES, RDPipelineRasterizationState.new(), RDPipelineMultisampleState.new(), Z, C), sh]
	var u := RDUniform.new()
	u.uniform_type = RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE
	u.binding = 0
	u.add_id(_sampler([0, filter, filter, 0x812F, 0x812F, 0, 1]))
	u.add_id(from)
	return [pipes[k][0], rd.uniform_set_create([u], pipes[k][1], 0), fb]

func _paint_whole(w: Array) -> void:
	var dl := rd.draw_list_begin(w[2], RenderingDevice.DRAW_IGNORE_ALL)
	rd.draw_list_bind_render_pipeline(dl, w[0])
	rd.draw_list_bind_uniform_set(dl, w[1], 0)
	rd.draw_list_draw(dl, false, 1, 3)
	rd.draw_list_end()

# the smaller copies of a picture, each from the one before
func _mip(q: Dictionary) -> Dictionary:
	var id := int(q.t)
	var t: Dictionary = tex[id]
	if t.d or not int(t.rt):
		note("smaller copies of picture %d" % id)
		return {"k": 9}
	var L := []
	for l in range(1, t.lv):
		var from := rd.texture_create_shared_from_slice(RDTextureView.new(), t.rid, 0, 0, 1) if l == 1 else _slice(id, l - 1, -1)
		L.append(_whole(t, from, rd.framebuffer_create([_slice(id, l, -1)]), "mip", 0x2601))
	return {"k": 5, "L": L}

# the same painter with exactly the outputs that this target has
var fewer := {}
func _fewer(p: int, T: Dictionary) -> Dictionary:
	var k := "%d%s" % [p, str(T.at)]
	if not fewer.has(k):
		var q: Dictionary = S.progs[p].duplicate()
		var outs := []
		for x in q.outs:
			if int(x[1]) >= T.outs or T.at[int(x[1])] < 0:
				var r := RegEx.create_from_string("layout\\(location=%d\\) out (\\w+ %s;)" % [int(x[1]), x[0]])
				q.fs = r.sub(q.fs, "$1")
			else:
				outs.append(x)
		for i in T.outs:
			if T.at[i] >= 0 and not outs.any(func(x: Array) -> bool: return int(x[1]) == i):
				outs.append(["none%d_" % i, i])
				var at: int = q.fs.find("\nvoid main(")
				if at < 0:
					at = q.fs.find("void main(")
				q.fs = q.fs.insert(at, "\nlayout(location=%d) out vec4 none%d_;\n" % [i, i])
		q.outs = outs
		fewer[k] = _painter(q)
	return fewer[k]

# the pictures a painter looks at
var looks := {}
func _looks(P: Dictionary, q: Dictionary) -> RID:
	if P.smp.is_empty():
		return RID()
	var key := "%s%s" % [P.id, str(q.tx)]
	if looks.has(key):
		return looks[key]
	var U := []
	for i in P.smp.size():
		var u := RDUniform.new()
		u.uniform_type = RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE
		u.binding = i
		var x: Variant = q.tx.get(P.smp[i].n)
		if x == null or not tex.has(int(x[0])):
			u.add_id(_sampler([0, 0x2600, 0x2600, 0x812F, 0x812F, 0x203 if P.smp[i].t == "sampler2DShadow" else 0, 1]))
			u.add_id(_blank(P.smp[i].t))
		else:
			u.add_id(_sampler(x))
			u.add_id(tex[int(x[0])].rid)
		U.append(u)
	looks[key] = rd.uniform_set_create(U, P.shader, 1)
	return looks[key]

func _draw_step(q: Dictionary) -> Dictionary:
	var P: Dictionary = progs[int(q.p)]
	if P.is_empty():
		return {"k": 9}
	var T := _target(q.fb)
	if not T.rid.is_valid():
		return {"k": 9}
	var o := {"k": 0, "fb": T, "P": P, "region": _region(T, q.vp), "set1": RID(), "va": RID(), "ia": RID(), "sc": null, "bc": null, "nm": P.nm}
	if q.sc is Array:
		o.sc = _region(T, q.sc)
	o.set1 = _looks(P, q)
	var mine := 0
	for x in P.outs:
		mine |= 1 << int(x[1])
	var theirs := 0
	for i in T.outs:
		if T.at[i] >= 0:
			theirs |= 1 << i
	if mine != theirs:
		P = _fewer(int(q.p), T)
	if P.is_empty():
		return {"k": 9}
	o.P = P
	# points
	var at := {}
	for a in q.at:
		at[a[0]] = a
	var D: Array[RDVertexAttribute] = []
	var B: Array[RID] = []
	var O := PackedInt64Array()
	var n := 1 << 30
	for a in P.attr:
		if not (int(P.mask) >> int(a.l)) & 1:
			continue
		var d := RDVertexAttribute.new()
		d.location = int(a.l)
		d.binding = B.size()
		var e: Array = at.get(a.n, [a.n, -1])
		if typeof(e[1]) != TYPE_STRING and e[1] == -1:
			d.format = RenderingDevice.DATA_FORMAT_R32G32B32A32_SFLOAT
			d.frequency = RenderingDevice.VERTEX_FREQUENCY_INSTANCE
			d.stride = 16
			B.append(_fixed(e))
			O.append(0)
		else:
			d.format = _points(int(e[2]), int(e[3]), int(e[4]))
			var w: int = int(e[2]) * {0x1406: 4, 0x1401: 1, 0x1400: 1, 0x1403: 2, 0x1402: 2, 0x140B: 2, 0x1405: 4, 0x1404: 4}[int(e[3])]
			d.stride = int(e[5]) if int(e[5]) > 0 else w
			d.frequency = RenderingDevice.VERTEX_FREQUENCY_INSTANCE if int(e[7]) else RenderingDevice.VERTEX_FREQUENCY_VERTEX
			var b := _store(e[1])
			B.append(b.rid)
			O.append(int(e[6]))
			if not int(e[7]):
				n = mini(n, (b.size - int(e[6]) - w) / d.stride + 1)
		D.append(d)
	var vf := -1
	o.proc = B.is_empty()
	if not B.is_empty():
		var fk := ""
		for d in D:
			fk += "%d,%d,%d,%d,%d;" % [d.location, d.binding, d.format, d.stride, d.frequency]
		if not formats.has(fk):
			formats[fk] = rd.vertex_format_create(D)
		vf = formats[fk]
		o.B = B
		o.O = O
		o.vf = vf
		o.n = n
		o.first = int(q.off) if not q.has("ix") else 0
		if o.first > 0:
			for i in D.size():
				if D[i].frequency == RenderingDevice.VERTEX_FREQUENCY_VERTEX:
					O[i] += o.first * D[i].stride
			o.n = n - o.first
	elif int(q.off) > 0 and not q.has("ix"):
		note("first point " + P.nm)
	if q.has("ix"):
		var b := bufs[str(q.ix[0])] as Dictionary
		var w := 2 if int(q.ix[1]) == 0x1403 else 4
		if not b.has("ix"):
			if not b.has("data"):
				note("moving order of points")
				return {"k": 9}
			b.ix = rd.index_buffer_create(b.size / w, RenderingDevice.INDEX_BUFFER_FORMAT_UINT16 if w == 2 else RenderingDevice.INDEX_BUFFER_FORMAT_UINT32, piece(b.data))
		o.ib = b.ix
		o.ioff = int(q.off) / w
	o.pipe = _pipe(int(q.p), P, T, vf, q)
	if P.has("pre") and not P.pre.is_empty():
		var w: Dictionary = q.duplicate(true)
		w.st.b = 0
		w.st.m = "0000"
		w.st.p = [1., 2.] # a little further back, so that the painter itself is never in its own way
		o.pre = [_pipe(int(q.p), P.pre, T, vf, w), P.pre.set0, _looks(P.pre, q)]
	if q.st.b is Array and q.st.b.size() > 6:
		o.bc = Color(q.st.b[6], q.st.b[7], q.st.b[8], q.st.b[9])
	o.arrays = {}
	return o

static func _points(c: int, t: int, norm: int) -> int:
	match t:
		0x1406: return [0, RenderingDevice.DATA_FORMAT_R32_SFLOAT, RenderingDevice.DATA_FORMAT_R32G32_SFLOAT, RenderingDevice.DATA_FORMAT_R32G32B32_SFLOAT, RenderingDevice.DATA_FORMAT_R32G32B32A32_SFLOAT][c]
		0x140B: return [0, RenderingDevice.DATA_FORMAT_R16_SFLOAT, RenderingDevice.DATA_FORMAT_R16G16_SFLOAT, RenderingDevice.DATA_FORMAT_R16G16B16_SFLOAT, RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT][c]
		0x1401: return [0, RenderingDevice.DATA_FORMAT_R8_UNORM, RenderingDevice.DATA_FORMAT_R8G8_UNORM, RenderingDevice.DATA_FORMAT_R8G8B8_UNORM, RenderingDevice.DATA_FORMAT_R8G8B8A8_UNORM][c] if norm else [0, RenderingDevice.DATA_FORMAT_R8_USCALED, RenderingDevice.DATA_FORMAT_R8G8_USCALED, RenderingDevice.DATA_FORMAT_R8G8B8_USCALED, RenderingDevice.DATA_FORMAT_R8G8B8A8_USCALED][c]
		0x1400: return [0, RenderingDevice.DATA_FORMAT_R8_SNORM, RenderingDevice.DATA_FORMAT_R8G8_SNORM, RenderingDevice.DATA_FORMAT_R8G8B8_SNORM, RenderingDevice.DATA_FORMAT_R8G8B8A8_SNORM][c] if norm else [0, RenderingDevice.DATA_FORMAT_R8_SSCALED, RenderingDevice.DATA_FORMAT_R8G8_SSCALED, RenderingDevice.DATA_FORMAT_R8G8B8_SSCALED, RenderingDevice.DATA_FORMAT_R8G8B8A8_SSCALED][c]
		0x1403: return [0, RenderingDevice.DATA_FORMAT_R16_UNORM, RenderingDevice.DATA_FORMAT_R16G16_UNORM, RenderingDevice.DATA_FORMAT_R16G16B16_UNORM, RenderingDevice.DATA_FORMAT_R16G16B16A16_UNORM][c] if norm else [0, RenderingDevice.DATA_FORMAT_R16_USCALED, RenderingDevice.DATA_FORMAT_R16G16_USCALED, RenderingDevice.DATA_FORMAT_R16G16B16_USCALED, RenderingDevice.DATA_FORMAT_R16G16B16A16_USCALED][c]
		0x1402: return [0, RenderingDevice.DATA_FORMAT_R16_SNORM, RenderingDevice.DATA_FORMAT_R16G16_SNORM, RenderingDevice.DATA_FORMAT_R16G16B16_SNORM, RenderingDevice.DATA_FORMAT_R16G16B16A16_SNORM][c] if norm else [0, RenderingDevice.DATA_FORMAT_R16_SSCALED, RenderingDevice.DATA_FORMAT_R16G16_SSCALED, RenderingDevice.DATA_FORMAT_R16G16B16_SSCALED, RenderingDevice.DATA_FORMAT_R16G16B16A16_SSCALED][c]
	return 0

func _pipe(p: int, P: Dictionary, T: Dictionary, vf: int, q: Dictionary) -> RID:
	var st: Dictionary = q.st
	var k := "%s|%d|%d|%s|%d|%d" % [P.id, T.fmt, vf, str(st), int(q.mode), T.ms]
	if pipes.has(k):
		return pipes[k]
	var R := RDPipelineRasterizationState.new()
	# seen from the card's own corner every shape is turned the other way round
	R.front_face = RenderingDevice.POLYGON_FRONT_FACE_CLOCKWISE if int(st.f) == 0x901 else RenderingDevice.POLYGON_FRONT_FACE_COUNTER_CLOCKWISE
	if int(st.c):
		R.cull_mode = {0x404: RenderingDevice.POLYGON_CULL_FRONT, 0x405: RenderingDevice.POLYGON_CULL_BACK}[int(st.c)]
	if st.p is Array:
		R.depth_bias_enabled = true
		R.depth_bias_slope_factor = float(st.p[0]) * bias.x
		R.depth_bias_constant_factor = float(st.p[1]) * bias.y
	var M := RDPipelineMultisampleState.new()
	M.sample_count = {0: RenderingDevice.TEXTURE_SAMPLES_1, 2: RenderingDevice.TEXTURE_SAMPLES_2, 4: RenderingDevice.TEXTURE_SAMPLES_4, 8: RenderingDevice.TEXTURE_SAMPLES_8}[T.ms]
	M.enable_alpha_to_coverage = int(st.a) == 1 and T.ms > 0
	var Z := RDPipelineDepthStencilState.new()
	if st.z is Array and T.depth:
		Z.enable_depth_test = true
		Z.depth_compare_operator = int(st.z[0]) - 0x200
		Z.enable_depth_write = int(st.z[1]) == 1
	var C := RDPipelineColorBlendState.new()
	var A: Array[RDPipelineColorBlendStateAttachment] = []
	var has := {}
	for x in P.wr:
		has[int(x)] = true
	for i in T.outs:
		var a := RDPipelineColorBlendStateAttachment.new()
		var on: bool = T.at[i] >= 0 and has.has(i)
		a.write_r = on and st.m[0] == "1"
		a.write_g = on and st.m[1] == "1"
		a.write_b = on and st.m[2] == "1"
		a.write_a = on and st.m[3] == "1"
		if st.b is Array:
			a.enable_blend = true
			a.src_color_blend_factor = BLEND[int(st.b[0])]
			a.dst_color_blend_factor = BLEND[int(st.b[1])]
			a.src_alpha_blend_factor = BLEND[int(st.b[2])]
			a.dst_alpha_blend_factor = BLEND[int(st.b[3])]
			a.color_blend_op = BOP[int(st.b[4])]
			a.alpha_blend_op = BOP[int(st.b[5])]
		A.append(a)
	C.attachments = A
	if not PRIM.has(int(q.mode)):
		note("shape kind %d of %s" % [q.mode, P.nm])
		return RID()
	var flags := RenderingDevice.DYNAMIC_STATE_BLEND_CONSTANTS if st.b is Array and st.b.size() > 6 else 0
	var r := rd.render_pipeline_create(P.shader, T.fmt, vf, PRIM[int(q.mode)], R, M, Z, C, flags)
	if not r.is_valid():
		note("pipeline of " + P.nm)
	pipes[k] = r
	return r

# ---------- every picture

func _arrays(o: Dictionary, cnt: int) -> Array:
	if not o.arrays.has(cnt):
		var va := RID()
		var ia := RID()
		if o.has("ib"):
			ia = rd.index_array_create(o.ib, o.ioff, cnt)
			if not o.proc:
				va = rd.vertex_array_create(mini(o.n, 1 << 29) if o.n < 1 << 29 else 65536, o.vf, o.B, o.O)
		elif not o.proc:
			va = rd.vertex_array_create(cnt, o.vf, o.B, o.O)
		if not o.proc and not va.is_valid():
			print("no points: %s count %d of %s, %s" % [o.nm, cnt, o.n, o.O])
		o.arrays[cnt] = [va, ia]
	return o.arrays[cnt]

func paint(at: float) -> void:
	begin(at)
	advance(1e9)

# a picture may be painted in several goes: begin(), then advance() with the time the card may take, until it says it is done
var run := {}
var weigh := {}                     # step -> how long the card took for it, in ms, as far as known
var parts := {}                     # what is still to be heard about: number -> [steps, what was expected]
static var part := 0                 # counted over all recordings, for two may be painted in one refresh
var heard := 0
func begin(at: float) -> void:
	var t0 := Time.get_ticks_usec()
	at = clampf(at - first, 0., count - 1.)
	var i := mini(int(at), count - 1)
	var j := mini(i + 1, count - 1)
	var k := at - i
	if cuts.has(i):
		k = 0.
	if i != was: # what was left out on the way here but is still needed
		var ops_ := []
		for m in range(was + 1 if i > was else 0, i):
			if keep.has(m):
				ops_.append([m, keep[m]])
		was = i
		if not ops_.is_empty() and not again:
			again = true
			for m in ops_:
				only = m[1]
				paint(first + m[0])
			only = {}
			again = false
			was = i
	var side := posmod(roundi(fposmod(yaw * Turn.allowed(first + at) + PI, TAU) / TAU * 18. - .5), 18)
	if S.has("shift") and trail == null:
		trail = load("res://shift.gd").new(self)
	var go := []
	if trail:
		for n in trail.fresh(i):
			held[n] = null
	for n in bufs:
		var b: Dictionary = bufs[n]
		if b.has("by"):
			if b.by.has(first + i):
				var e: Array = b.by[first + i]
				if e[0] != e[1] or held.get(n) != e[0]:
					held[n] = e[0] if e[0] == e[1] else -1
					go.append([b, _fill(b, e[0], e[1], b.len), b.w, b.lane])
			continue
		if b.has("picked"):
			var e: Variant = b.list.get(first + i) if b.has("list") else b.views.get(str(first + i))
			if e is Array and b.has("views"):
				e = e[side]
			if e is Array and int(e[1]) > 0 and held.get(n) != e[0]:
				held[n] = e[0]
				go.append([b, _fill(b, int(e[0]), int(e[0]), int(e[1])), int(e[1]) / 4 * b.stride, b.stride | 0x40000000])
			continue
		if b.has("views") and b.has("to"):
			var v: Variant = b.views.get(str(first + i))
			var z: Variant = b.to.get(str(first + i))
			if v != null and z != null and v[side] is Array and z[side] is Array:
				held[n] = null
				go.append([b, _fill(b, int(v[side][0]), int(z[side][0]), int(v[side][1])), int(v[side][1]) / 4, 0])
				continue
		if b.has("views"):
			var v: Variant = b.views.get(str(first + i))
			if v != null and v[side] is Array and held.get(n) != v[side]:
				held[n] = v[side]
				var d := piece(v[side])
				rd.buffer_update(b.rid, 0, d.size(), d)
			continue
		if b.has("plain") and held.get(n) != i and b.plain.has(first + i):
			held[n] = i
			var d := piece(b.plain[first + i])
			rd.buffer_update(b.rid, 0, d.size(), d)
	for n in tex:
		var t: Dictionary = tex[n]
		if t.has("by") and t.by.has(first + i) and held.get(n) != t.by[first + i][0]:
			held[n] = t.by[first + i][0]
			rd.texture_update(t.rid, 0, piece(t.by[first + i][1]))
	var away := PackedFloat32Array()
	var faded := 0.
	if turn_set.is_valid() and turner:
		away = turner.away(first + at, yaw, pitch, float(S.get("rest", .07)), near(at))
		if S.has("lamps"):
			_lamps(at)
		_nets(i, j, k, away)
		faded = away[15]
		rd.buffer_update(turned_by, 0, away.size() * 4, away.to_byte_array())
	var cl := rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl, mix_pipe)
	for m in mix_sets:
		rd.compute_list_bind_uniform_set(cl, m[0], 0)
		var pc := PackedInt32Array([m[1], i * m[2], j * m[2], 0]).to_byte_array()
		pc.encode_float(12, k)
		rd.compute_list_set_push_constant(cl, pc, 16)
		rd.compute_list_dispatch(cl, (m[1] + 63) / 64, 1, 1)
	if not go.is_empty():
		rd.compute_list_bind_compute_pipeline(cl, move_pipe)
		for m in go:
			rd.compute_list_bind_uniform_set(cl, m[0].sets[m[1]], 0)
			var pc := PackedInt32Array([m[2], m[3], 0, 0]).to_byte_array()
			pc.encode_float(8, k)
			rd.compute_list_set_push_constant(cl, pc, 16)
			rd.compute_list_dispatch(cl, (m[2] + 63) / 64, 1, 1)
	if turn_set.is_valid() and turner:
		rd.compute_list_add_barrier(cl)
		rd.compute_list_bind_compute_pipeline(cl, turn_pipe)
		rd.compute_list_bind_uniform_set(cl, turn_set, 0)
		var w := int(S.turn.cols) * wide
		var pc := PackedInt32Array([int(S.turn.words), i * w, j * w, 0]).to_byte_array()
		pc.encode_float(12, k)
		pc.append_array(PackedInt32Array([wide, 0, 0, 0]).to_byte_array())
		rd.compute_list_set_push_constant(cl, pc, pc.size())
		rd.compute_list_dispatch(cl, (int(S.turn.words) + 63) / 64, 1, 1)
		if side_set.is_valid():
			rd.compute_list_add_barrier(cl)
			rd.compute_list_bind_compute_pipeline(cl, side_pipe)
			rd.compute_list_bind_uniform_set(cl, side_set, 0)
			var m := int(S.turn.sides.words)
			pc = PackedInt32Array([m, i * m * 18, j * m * 18, 0, 0, 0, 0, 0]).to_byte_array()
			pc.encode_float(12, k)
			pc.encode_float(16, fposmod(yaw * Turn.allowed(first + at) + PI, TAU) / TAU * 18. - .5)
			rd.compute_list_set_push_constant(cl, pc, 32)
			rd.compute_list_dispatch(cl, (m + 63) / 64, 1, 1)
	if trail:
		trail.move(self, cl, i, j, k, yaw * Turn.allowed(first + at), pitch * Turn.allowed(first + at))
	if grow_sets.size() > 1 and grow_sets[1][1]:
		rd.compute_list_add_barrier(cl)
		_growing(cl, 1)
	rd.compute_list_end()
	if S.has("steam"):
		if steam == null:
			steam = load("res://steam.gd").new(self)
		steam.fill(self, i, k)
	var away_: PackedInt32Array = hide[i] if not hide.is_empty() else PackedInt32Array()
	var sight := 0
	if turner and not all_:
		var y := fposmod(yaw * Turn.allowed(first + at) + PI, TAU) / TAU * 18. - .5
		for e in [floori(y - 1.), floori(y), floori(y + 1.), floori(y + 2.)]:
			sight |= 1 << posmod(e, 18)
	run = {"ops": S.pics[i].ops if S.pics[i] is Dictionary else S.pics[i], "look": S.look[i] if S.has("look") else {}, "away": away_, "sight": sight, "side": side, "faded": faded, "n": 0}
	took = (Time.get_ticks_usec() - t0) / 1000.

# what the card said about earlier parts
func _learn() -> void:
	var f := rd.get_captured_timestamps_frame()
	if f == heard:
		return
	heard = f
	var open := {}
	for c in rd.get_captured_timestamps_count():
		var nm := rd.get_captured_timestamp_name(c)
		if nm.begins_with("part<"):
			open[nm.substr(5)] = rd.get_captured_timestamp_gpu_time(c)
		elif nm.begins_with("part>") and open.has(nm.substr(5)):
			var id := nm.substr(5)
			if parts.has(id):
				var ms: float = (rd.get_captured_timestamp_gpu_time(c) - open[id]) / 1e6
				var p: Array = parts[id]
				var k := clampf(ms / maxf(p[1], .05), .4, 2.5)
				for s in p[0]:
					weigh[s] = weigh.get(s, .03) * lerpf(1., k, .5)
				parts.erase(id)
				last_ms = ms

var last_ms := 0.
func advance(budget: float) -> bool:
	var t0 := Time.get_ticks_usec()
	var ops: Array = run.ops
	var look_: Dictionary = run.look
	var away_: PackedInt32Array = run.away
	var sight: int = run.sight
	var side: int = run.side
	var faded: float = run.faded
	var cl := -1
	var timed := budget < 1e8
	var spent := 0.
	var steps := []
	if timed:
		_learn()
		part += 1
		rd.capture_timestamp("part<%d" % part)
	var dl := -1
	var on := ""
	var region := Rect2()
	var cut := false
	var wipe := {}
	var pipe := RID()
	var push := PackedByteArray()
	push.resize(16)
	var n: int = run.n
	if prof:
		rd.capture_timestamp("start")
	while n < ops.size() and n < stop * 4:
		var o: Dictionary = made[int(ops[n])]
		var slot := int(ops[n + 1])
		var cnt := int(ops[n + 2])
		var inst := int(ops[n + 3])
		if timed:
			if spent >= budget and wipe.is_empty() and (dl < 0 or o.k != 0 or o.fb.key != on or spent > budget * 1.15):
				break
			var s: int = slot if slot >= 0 else -n / 4 - 1
			spent += weigh.get(s, .03)
			steps.append(s)
		n += 4
		if not only.is_empty() and not only.has(n / 4 - 1):
			continue
		if not look_.is_empty() and look_.has(str(n / 4 - 1)):
			var c: Array = look_[str(n / 4 - 1)]
			cnt = int(c[side * 2])
			inst = int(c[side * 2 + 1])
			if cnt == 0:
				continue
		elif sight and not away_.is_empty() and away_[n / 4 - 1] & sight == sight:
			continue
		if o.k == 9 or o.k == 0 and (cnt == 0 or skip.has(o.P.nm)):
			continue
		if o.k == 0:
			var T: Dictionary = o.fb
			if not o.pipe.is_valid():
				continue
			if dl < 0 or on != T.key or region != o.region or not wipe.is_empty():
				if dl >= 0:
					_end(on)
					dl = -1
					if prof:
						rd.capture_timestamp(told)
				if not wipe.is_empty() and (wipe.fb.key != T.key or wipe.region != Rect2() or o.region.size != Vector2(T.size)):
					_wipe(wipe)
					wipe = {}
				var whole: bool = o.region.position == Vector2.ZERO and o.region.size == Vector2(T.size)
				var rg: Rect2 = Rect2() if whole else o.region
				if wipe.is_empty():
					dl = rd.draw_list_begin(T.rid, 0, PackedColorArray(), 1., 0, rg)
				else:
					dl = rd.draw_list_begin(T.rid, wipe.flags, wipe.colors, wipe.z, 0, rg)
				wipe = {}
				on = T.key
				region = o.region
				pipe = RID()
				cut = false
			if pipe != o.pipe:
				pipe = o.pipe
				rd.draw_list_bind_render_pipeline(dl, pipe)
			rd.draw_list_bind_uniform_set(dl, o.P.set0, 0)
			if o.set1.is_valid():
				rd.draw_list_bind_uniform_set(dl, o.set1, 1)
			if o.sc != null:
				rd.draw_list_enable_scissor(dl, o.sc)
				cut = true
			elif cut:
				rd.draw_list_disable_scissor(dl)
				cut = false
			if o.bc != null:
				rd.draw_list_set_blend_constants(dl, Color(0, 0, 0, clampf(o.bc.a + faded, 0., 1.)) if o.P.nm == "rcar" else o.bc) # a side of the car that fades in as the view turns
			if prof:
				told = "%s %s" % [o.P.nm, T.size]
			push.encode_s32(0, int(S.slots[slot]))
			rd.draw_list_set_push_constant(dl, push, 16)
			var A := _arrays(o, cnt)
			if A[0].is_valid():
				rd.draw_list_bind_vertex_array(dl, A[0])
			if A[1].is_valid():
				rd.draw_list_bind_index_array(dl, A[1])
			if o.has("pre"):
				rd.draw_list_bind_render_pipeline(dl, o.pre[0])
				rd.draw_list_bind_uniform_set(dl, o.pre[1], 0)
				rd.draw_list_bind_uniform_set(dl, o.pre[2], 1)
				rd.draw_list_set_push_constant(dl, push, 16)
				rd.draw_list_draw(dl, A[1].is_valid(), maxi(inst, 1), cnt if o.proc and not A[1].is_valid() else 0)
				rd.draw_list_bind_render_pipeline(dl, pipe)
				rd.draw_list_bind_uniform_set(dl, o.P.set0, 0)
				rd.draw_list_bind_uniform_set(dl, o.set1, 1)
				rd.draw_list_set_push_constant(dl, push, 16)
			rd.draw_list_draw(dl, A[1].is_valid(), maxi(inst, 1), cnt if o.proc and not A[1].is_valid() else 0)
			continue
		if dl >= 0:
			_end(on)
			dl = -1
			if prof:
				rd.capture_timestamp(told)
		if not wipe.is_empty():
			_wipe(wipe)
			wipe = {}
		match o.k:
			1:
				if o.flags:
					wipe = o
			2:
				for b in o.L:
					if b[0].ms > 0:
						rd.texture_resolve_multisample(b[0].rid, b[1].rid)
					else:
						rd.texture_copy(b[0].rid, b[1].rid, Vector3(), Vector3(), Vector3(b[1].w, b[1].h, 1), int(b[2][1]), int(b[3][1]), 0, 0)
				if o.has("depth"):
					_paint_whole(o.depth)
			4:
				rd.texture_copy(o.a, o.b, o.from, o.to, o.size, o.la, o.lb, 0, 0)
			5:
				for w in o.L:
					_paint_whole(w)
			3:
				cl = rd.compute_list_begin()
				rd.compute_list_bind_compute_pipeline(cl, o.P.pipe)
				rd.compute_list_bind_uniform_set(cl, o.P.set0, 0)
				if o.set1.is_valid():
					rd.compute_list_bind_uniform_set(cl, o.set1, 1)
				rd.compute_list_bind_uniform_set(cl, o.set2, 2)
				push.encode_s32(0, int(S.slots[slot]))
				push.encode_s32(4, cnt)
				rd.compute_list_set_push_constant(cl, push, 16)
				rd.compute_list_dispatch(cl, (cnt + 63) / 64, 1, 1)
				rd.compute_list_end()
	if dl >= 0:
		_end(on)
	if not wipe.is_empty():
		_wipe(wipe)
	run.n = n
	if timed:
		rd.capture_timestamp("part>%d" % part)
		parts[str(part)] = [steps, spent]
		if parts.size() > 12:
			parts.erase(parts.keys()[0])
	took = (Time.get_ticks_usec() - t0) / 1000.
	return n >= ops.size() or n >= stop * 4

# how long the card will take for what is left of this picture, in ms, as far as known
func left() -> float:
	var s := 0.
	for n in range(run.n, run.ops.size(), 4):
		var slot := int(run.ops[n + 1])
		s += weigh.get(slot if slot >= 0 else -n / 4 - 1, .03)
	return s

# a picture of the recording as it is now, for looking into it
func look(id: int) -> Image:
	var t: Dictionary = tex[id]
	var d := rd.texture_get_data(t.rid, 0)
	var f: int = {"rgba8": Image.FORMAT_RGBA8, "srgb8": Image.FORMAT_RGBA8, "rgba16f": Image.FORMAT_RGBAH, "rg16f": Image.FORMAT_RGH, "r16f": Image.FORMAT_RH, "rgba32f": Image.FORMAT_RGBAF, "rg32f": Image.FORMAT_RGF, "r32f": Image.FORMAT_RF, "depth": Image.FORMAT_RF, "r8": Image.FORMAT_R8, "rg8": Image.FORMAT_RG8}[t.f]
	var im := Image.create_from_data(t.w, t.h, t.lv > 1, f, d)
	im.clear_mipmaps()
	im.flip_y()
	im.convert(Image.FORMAT_RGB8)
	return im

func _end(key: String) -> void:
	rd.draw_list_end()
	for a in fbs[key].after:
		rd.texture_copy(a[0], a[1].rid, Vector3(), Vector3(0, 0, a[3]), Vector3(maxi(a[1].w >> a[2], 1), maxi(a[1].h >> a[2], 1), 1), 0, a[2], 0, 0)

func _wipe(w: Dictionary) -> void:
	if w.fb.rid.is_valid():
		rd.draw_list_begin(w.fb.rid, w.flags, w.colors, w.z, 0, w.region)
		rd.draw_list_end()
