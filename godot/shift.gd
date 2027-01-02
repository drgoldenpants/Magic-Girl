extends RefCounted
# The trail on the water starts where the turned eye sees the end of the broom (REACH.aim and REACH.shift in scene.js). Seen from elsewhere every point of it, and every drop of the spray,
# moves by s + k * G: s and k go by the view (a table for each picture: 72 directions, 9 tilts), G by the point. The recording has them as they are at rest; here they get the rest of the way.

var rd: RenderingDevice
var info: Dictionary
var gs: RID
var ws: RID
var sets := {}
var tables := {}
static var made := {}
const CODE := """#version 450
layout(local_size_x=64)in;
layout(set=0,binding=0,std430)buffer A_{float o[];};
layout(set=0,binding=1,std430)readonly buffer B_{vec2 G[];};
layout(set=0,binding=2,std430)readonly buffer C_{uint w[];}; // word, 2 * point + axis
layout(push_constant,std430)uniform P_{uint n,off;float k,lane;vec2 s;vec2 pad;};
void main(){uint i=gl_GlobalInvocationID.x;if(i>=n)return;
 if(lane==0.){uint p=w[i*2u+1u];vec2 d=s+k*G[off+(p>>1)];o[w[i*2u]]+=d[p&1u];return;}
 vec2 d=s+k*G[off+i];uint b=i*12u;o[b]+=d.x;o[b+4u]+=d.x;o[b+2u]-=d.y;o[b+6u]-=d.y;}"""

func _init(stage: RefCounted) -> void:
	rd = stage.rd
	info = stage.S.shift
	if made.is_empty():
		var s := RDShaderSource.new()
		s.source_compute = CODE
		var v := rd.shader_compile_spirv_from_source(s)
		if v.compile_error_compute != "":
			push_error(v.compile_error_compute)
		made.shader = rd.shader_create_from_spirv(v)
		made.pipe = rd.compute_pipeline_create(made.shader)
	gs = stage._own(rd.storage_buffer_create(maxi(int(info.g[1]), 16), stage.piece(info.g)))
	ws = stage._own(rd.storage_buffer_create(maxi(int(info.words[1]), 16), stage.piece(info.words)))

# s and k for this view at picture i, less what they are at rest
func _view(stage: RefCounted, i: int, yaw: float, pitch: float) -> Vector3:
	var q: Variant = info.at[i]
	if q == null:
		return Vector3.ZERO
	if not tables.has(i):
		if tables.size() > 8:
			tables.clear()
		tables[i] = stage.piece([int(info.t[0]) + int(q.t) * 72 * 9 * 12, 72 * 9 * 12]).to_float32_array()
	var T: PackedFloat32Array = tables[i]
	var x := fposmod(yaw + PI, TAU) / TAU * 72.
	var y := clampf((pitch / .75 + 1.) * 4., 0., 8.)
	var a := int(x)
	var b := mini(int(y), 7)
	var at := func(u: int, v: int) -> Vector3:
		var o := (v * 72 + u % 72) * 3
		return Vector3(T[o], T[o + 1], T[o + 2])
	var r: Vector3 = at.call(a, b).lerp(at.call(a + 1, b), x - a).lerp(at.call(a, b + 1).lerp(at.call(a + 1, b + 1), x - a), y - b)
	return r - Vector3(q.rest[0], q.rest[1], q.rest[2])

# the stores of points that must be filled afresh, for what is added here stays in them
func fresh(i: int) -> Array:
	return [] if info.at[i] == null else info.at[i].pts.map(func(p: Array) -> String: return p[0])

func move(stage: RefCounted, cl: int, i: int, j: int, k: float, yaw: float, pitch: float) -> void:
	var q: Variant = info.at[i]
	if q == null:
		return
	var v := _view(stage, i, yaw, pitch)
	if k > 0. and info.at[j] != null:
		v = v.lerp(_view(stage, j, yaw, pitch), k)
	rd.compute_list_add_barrier(cl)
	rd.compute_list_bind_compute_pipeline(cl, made.pipe)
	var go := []
	if int(info.words[1]) > 0 and q.wake != null:
		go.append([stage.vals, int(info.words[1]) / 8, int(q.wake), 0.])
	for p in q.pts:
		go.append([stage.bufs[p[0]].rid, int(p[1]), int(p[2]), 12.])
	for e in go:
		if not sets.has(e[0]):
			sets[e[0]] = rd.uniform_set_create([stage._sb(0, e[0]), stage._sb(1, gs), stage._sb(2, ws)], made.shader, 0)
		rd.compute_list_bind_uniform_set(cl, sets[e[0]], 0)
		var pc := PackedInt32Array([e[1], e[2]]).to_byte_array()
		pc.append_array(PackedFloat32Array([v.z, e[3], v.x, v.y, 0., 0.]).to_byte_array())
		rd.compute_list_set_push_constant(cl, pc, pc.size())
		rd.compute_list_dispatch(cl, (e[1] + 63) / 64, 1, 1)
