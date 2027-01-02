# Magic Delivery for Godot: the flight of the browser game, drawn from its own shapes and painters.
# The pictures of the flight are numbered as there (30 to a second); between two of them everything is mixed, so that it also runs smoothly at 60, 120 … pictures a second.
extends Node

const FPS := 30.0
const TITLE := 1.0               # the title screen waits at this picture
const LIVE := {"uVP": 1, "uPVP": 1, "uEye": 1, "uPEye": 1, "uCamM": 1, "uF": 1, "uAsp": 1, "uRes": 1, "uNode": 1, "uTile": 1, "uPx": 1,
	"uVPo": 1, "uPVPo": 1, "uPM": 1, "uEyeO": 1, "uEyeR": 1, "uEyeH": 1, "uPxS": 1}
const RIDER := ["gface", "gbody", "gdress", "rbow", "rcat", "glock", "gbind", "gstraw"]
var THIN := {"gblade": [1.5, 0.05], "gflower": [22.0, 0.14], "tcrop": [26.0, 0.16], "gleaf": [34.0, 0.30], "itr": [400.0, 0.5]}   # distance up to which all copies are drawn, and the least share of them

var pack: Pack
var painters := {}               # name of a painter -> {mats, moving, nodes, uses}
var items: Array[Dictionary] = []
var riders := []                 # her hair and the straws of the broom
const START := 118.0             # the picture in which she kicks off
var dust: ShaderMaterial
var wind_map: SubViewport         # which way the grass leans, seen from above
var wind_paint: ShaderMaterial
var wind_from := {}
var light_map: SubViewport        # the light under the trees, seen from above
var light_paint: ShaderMaterial
var pictures := 0
var turns := 0
var puffs := []                  # smoke, steam, mist: [paint, first picture, pictures]
var timed := []                  # [shape, from picture, to picture]
var rows := {}                   # shapes made anew for every picture
var field := []                  # rings of grass that go along with the eye
var ground: PackedFloat32Array
var cam: Camera3D
var view: SubViewport
var grade: ShaderMaterial
var music: AudioStreamPlayer
var last := 430.0
var at := TITLE
var clock := 0.0
var speed := 1.0
var want_speed := 1.0
var playing := false
var look := Vector2.ZERO
var held := false
var scan := 0
var label: Label
var opt := {}

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.split("=", true, 1)
		opt[kv[0]] = kv[1] if kv.size() > 1 else ""
	if opt.has("d0"):
		THIN.gblade = [float(opt.d0), float(opt.get("least", "0.05"))]
	var t := Time.get_ticks_msec()
	build_view()
	load_scene()
	print("loaded in %d ms, %d things" % [Time.get_ticks_msec() - t, items.size()])
	if not opt.has("shots"):
		await warm_up()
	if opt.has("try"):
		try_out()
	if opt.has("shots"):
		shots()
	elif opt.has("bench"):
		bench()

# everything is drawn once behind the curtain, so that nothing stutters when it comes into view for the first time
func warm_up() -> void:
	set_process(false)
	grade.set_shader_parameter("uFade", 0.)
	var was := at
	for p in [1., 120., 160., 210., 240., 300., 350., 400., last - 1., 1.]:
		at = p
		show_picture()
		for e in items:
			if e.has("levels"):
				for l in e.levels:
					l[1].visible = true
		for q in timed:
			q[0].visible = true
		await RenderingServer.frame_post_draw
	for e in items:
		if e.has("levels"):
			for l in e.levels:
				l[1].visible = l[0] == 0.
	at = was
	for n in items.size() / 260 + 1:
		show_picture()
	await RenderingServer.frame_post_draw
	grade.set_shader_parameter("uFade", 1.)
	set_process(true)

func build_view() -> void:
	view = SubViewport.new()
	view.use_hdr_2d = true
	view.msaa_3d = {"4": Viewport.MSAA_4X, "2": Viewport.MSAA_2X, "0": Viewport.MSAA_DISABLED}[opt.get("msaa", "2")]
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	view.positional_shadow_atlas_size = 0
	view.scaling_3d_scale = float(opt.get("s3d", "1"))
	view.scaling_3d_mode = {"bilinear": Viewport.SCALING_3D_MODE_BILINEAR, "fsr": Viewport.SCALING_3D_MODE_FSR, "metal": Viewport.SCALING_3D_MODE_METALFX_SPATIAL}[opt.get("up", "metal" if OS.get_name() == "macOS" else "fsr")]
	RenderingServer.viewport_set_measure_render_time(view.get_viewport_rid(), true)
	if not opt.has("bench"):
		Engine.max_fps = 60          # even steps: 60 pictures a second on every screen, also on 120 Hz ones
	auto_size = not (opt.has("s3d") or opt.has("bench") or opt.has("shots"))
	add_child(view)
	cam = Camera3D.new()
	cam.near = 0.05
	cam.far = 20000.0
	cam.keep_aspect = Camera3D.KEEP_HEIGHT
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color.BLACK
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	env.ambient_light_source = Environment.AMBIENT_SOURCE_DISABLED
	env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	cam.environment = env
	view.add_child(cam)
	cam.make_current()
	var pic := ColorRect.new()
	grade = ShaderMaterial.new()
	grade.shader = load("res://grade.gdshader")
	grade.set_shader_parameter("uC", view.get_texture())
	pic.material = grade
	pic.set_anchors_preset(Control.PRESET_FULL_RECT)
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(pic)
	label = Label.new()
	label.position = Vector2(16, 10)
	label.visible = opt.has("fps")
	add_child(label)
	get_viewport().size_changed.connect(resize)
	resize()

func resize() -> void:
	var s := Vector2(get_viewport().get_visible_rect().size) * float(opt.get("scale", "1"))
	view.size = Vector2i(s)
	size_most = minf(1., sqrt(2560. * 1440. / maxf(s.x * s.y, 1.)))
	size_least = minf(.67, sqrt(1280. * 720. / maxf(s.x * s.y, 1.)))
	if auto_size:
		view.scaling_3d_scale = minf(1., sqrt(1920. * 1080. / maxf(s.x * s.y, 1.)))

# The world is painted a little smaller (and sharpened back up) when the graphics chip can not keep 60 pictures a second,
# and larger again when it has time to spare. Only now and then, so that it is never seen.
var auto_size := true
var size_most := 1.
var size_least := .5
var busy := 0.
var busy_n := 0
var calm := 0

func keep_up() -> void:
	busy += RenderingServer.viewport_get_measured_render_time_gpu(view.get_viewport_rid())
	busy_n += 1
	if busy_n < 30:
		return
	var ms := busy / busy_n
	busy = 0.
	busy_n = 0
	var now := view.scaling_3d_scale
	var to := now
	calm = calm + 1 if ms < 11.5 else 0
	if ms > 14.6:
		to = now * (.94 if ms < 17. else .86)
	elif calm >= 6:
		to = now * 1.08
		calm = 0
	to = clampf(to, size_least, size_most)
	if absf(to - now) > .01:
		view.scaling_3d_scale = to

# ---------- loading

static func value(v: Array, type: int, n: int) -> Variant:
	if n > 1:
		match type:
			0x1406: return PackedFloat32Array(v)
			0x8B50:
				var r := PackedVector2Array()
				for i in n: r.append(Vector2(v[2 * i], v[2 * i + 1]))
				return r
			0x8B51:
				var r := PackedVector3Array()
				for i in n: r.append(Vector3(v[3 * i], v[3 * i + 1], v[3 * i + 2]))
				return r
			0x8B52:
				var r := PackedVector4Array()
				for i in n: r.append(Vector4(v[4 * i], v[4 * i + 1], v[4 * i + 2], v[4 * i + 3]))
				return r
			0x8B5C:
				var r := []
				for i in n: r.append(value(v.slice(16 * i, 16 * i + 16), type, 1))
				return r
			_: return PackedInt32Array(v)
	match type:
		0x1406: return float(v[0])
		0x1404: return int(v[0])
		0x8B56: return bool(v[0])
		0x8B50: return Vector2(v[0], v[1])
		0x8B51: return Vector3(v[0], v[1], v[2])
		0x8B52: return Vector4(v[0], v[1], v[2], v[3])
		0x8B5B: return Basis(Vector3(v[0], v[1], v[2]), Vector3(v[3], v[4], v[5]), Vector3(v[6], v[7], v[8]))
		0x8B5C: return Projection(Vector4(v[0], v[1], v[2], v[3]), Vector4(v[4], v[5], v[6], v[7]), Vector4(v[8], v[9], v[10], v[11]), Vector4(v[12], v[13], v[14], v[15]))
	return null

static func node_of(q: Array) -> Transform3D:
	return Transform3D(Basis(Vector3(q[1], q[4], q[7]), Vector3(q[2], q[5], q[8]), Vector3(q[3], q[6], q[9])), Vector3(q[10], q[11], q[12]))

var path: Array[Transform3D] = []
var focal := PackedFloat32Array()
var her := PackedVector3Array()

func load_scene() -> void:
	pack = Pack.new()
	var S := pack.info
	for c in S.camera:
		path.append(Transform3D(Basis(Vector3(c[4], c[5], c[6]), Vector3(c[7], c[8], c[9]), Vector3(c[10], c[11], c[12])), Vector3(c[1], c[2], c[3])))
		focal.append(c[13])
	last = path.size() - 1.0
	var tex := {}
	for k in S.textures:
		tex[k] = pack.picture(S.textures[k])
	for k in S.painters:
		var p: Dictionary = S.painters[k]
		var sh: Shader = load("res://shaders/%s.gdshader" % k if p.name != "isky" else "res://sky.gdshader")
		if p.name in str(opt.get("plain", "")).split(","):
			var at_ := sh.code.find("void fragment")
			sh.code = sh.code.substr(0, at_) + "void fragment(){ALBEDO=vec3(.1,.2,.05);%s}" % ("ALPHA=1.;" if sh.code.contains("blend_") else "")
		var code := sh.code
		var P := {"name": p.name, "shader": sh, "mats": [], "moving": {}, "fixed": {}, "nodes": [], "eye": Transform3D(), "live": {}}
		for u in p.types:
			var used := RegEx.create_from_string("\\b%s\\b" % u).search_all(code).size() > 1
			if not used:
				continue
			if LIVE.has(u):
				P.live[u] = true
				continue
			var ty: Array = p.types[u]
			if p.fixed.has(u):
				P.fixed[u] = value(p.fixed[u], int(ty[0]), int(ty[1]))
			elif p.moving.has(u):
				var M: Array = p.moving[u]
				var L := []
				var j := 0
				var v: Variant = value(M[0][1], int(ty[0]), int(ty[1]))
				for n in int(last) + 1:
					while j < M.size() and int(M[j][0]) <= n:
						v = value(M[j][1], int(ty[0]), int(ty[1]))
						j += 1
					L.append(v)
				P.moving[u] = L
		for q in p.nodes if p.has("nodes") else []:
			P.nodes.append([int(q[0]), node_of(q)])
		painters[k] = P
		if p.name == "tland" and P.moving.has("uHer"):
			for v in P.moving.uHer:
				her.append(v)
	wind_map = SubViewport.new()
	wind_map.size = Vector2i(512, 512)
	wind_map.disable_3d = true
	wind_map.use_hdr_2d = true
	wind_map.transparent_bg = true
	wind_map.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	wind_paint = ShaderMaterial.new()
	wind_paint.shader = load("res://shaders/wind.gdshader")
	var air := ColorRect.new()
	air.size = Vector2(512, 512)
	air.material = wind_paint
	wind_map.add_child(air)
	add_child(wind_map)
	move_child(wind_map, 0)
	light_map = SubViewport.new()
	light_map.size = Vector2i(1536, 1536)
	light_map.disable_3d = true
	light_map.render_target_update_mode = SubViewport.UPDATE_ONCE
	light_paint = ShaderMaterial.new()
	light_paint.shader = load("res://dapple.gdshader")
	light_paint.set_shader_parameter("uNz", tex["noise"])
	var sheet := ColorRect.new()
	sheet.size = Vector2(1536, 1536)
	sheet.material = light_paint
	light_map.add_child(sheet)
	add_child(light_map)
	move_child(light_map, 0)
	var mats := []
	var order := 0
	for m in S.materials:
		mats.append(paint(m.painter, m.own, m.tex, tex, S, order))
		order += 1
	if S.sky.tex != null:
		for k in painters:
			if painters[k].name == "isky":
				var sky := MeshInstance3D.new()
				var tri := ArrayMesh.new()
				var a := []
				a.resize(Mesh.ARRAY_MAX)
				a[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3(-1, -1, 0), Vector3(3, -1, 0), Vector3(-1, 3, 0)])
				tri.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
				sky.mesh = tri
				var sm := ShaderMaterial.new()
				sm.shader = load("res://sky.gdshader")
				sm.set_shader_parameter("uSky", tex["sky"])
				painters[k].mats.append(sm)
				painters[k].moving = {}
				painters[k].live = {"uCamM": true, "uF": true, "uAsp": true}
				painters[k].sky = sm
				sky.material_override = sm
				sky.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
				view.add_child(sky)
	var shapes := []
	for m in S.meshes:
		shapes.append(null)
	var hide := str(opt.get("hide", "")).split(",")
	for it in S.items:
		if painters[S.materials[int(it.mat)].painter].name in hide:
			continue
		var i := int(it.mesh)
		var md: Dictionary = S.meshes[i]
		if shapes[i] == null:
			shapes[i] = pack.mesh(md)
		var P: Dictionary = painters[S.materials[int(it.mat)].painter]
		var g: GeometryInstance3D
		var lo := Vector3(md.lo[0], md.lo[1], md.lo[2])
		var hi := Vector3(md.hi[0], md.hi[1], md.hi[2])
		if it.has("n"):
			var mm := MultiMeshInstance3D.new()
			mm.multimesh = pack.multimesh(shapes[i], it)
			g = mm
			lo = Vector3(it.lo[0], it.lo[1], it.lo[2])
			hi = Vector3(it.hi[0], it.hi[1], it.hi[2])
		else:
			var mi := MeshInstance3D.new()
			mi.mesh = shapes[i]
			g = mi
		var mat: ShaderMaterial = mats[int(it.mat)]
		if md.has("pts"):
			mat = mat.duplicate()
			mat.set_shader_parameter("uPts", pack.points(md))
			P.mats.append(mat)
		g.material_override = mat
		g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		g.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
		if P.name == "field":
			ring(g, it, S, P)
			continue
		if lo.x > hi.x or P.nodes.size() > 1 or P.name in RIDER or P.name in ["tspark", "dustbits", "tpuff", "slopemist", "tglow"]:
			g.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
		else:
			g.custom_aabb = AABB(lo, hi - lo).grow(1.2)
		view.add_child(g)
		if P.nodes.size() > 1 and (int(P.nodes[0][0]) > 2 or int(P.nodes[-1][0]) < int(last) - 1):
			timed.append([g, int(P.nodes[0][0]), int(P.nodes[-1][0])])
		if P.name in RIDER:
			riders.append([g, P])
		if P.name == "tline" and int(md.tris) > 100000:      # the rails far behind the wood
			timed.append([g, 205, 9999])
		var e := {"g": g, "P": P, "mid": (lo + hi) * .5, "r": (hi - lo).length() * .5, "first": int(it.first), "last": int(it.last), "n": int(it.get("n", 1))}
		if it.has("puffs"):
			var w: Dictionary = S.puffs[it.puffs]
			mat = mat.duplicate()
			mat.render_priority = P.turn
			mat.set_shader_parameter("uPuff", ImageTexture.create_from_image(Image.create_from_data(int(w.w), int(w.h), false, Image.FORMAT_RGBAF, pack.bytes(w.at))))
			P.mats.append(mat)
			g.material_override = mat
			g.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
			puffs.append([mat, int(w.from), int(w.h)])
		elif it.has("row"):
			if not rows.has(it.row):
				rows[it.row] = []
			rows[it.row].append(e)
			g.visible = false
		elif THIN.has(P.name) and e.n > 40:
			e.thin = THIN[P.name]
			items.append(e)
		if P.name in ["gblade", "gflower", "tcrop"]:
			lighter(e, i, shapes[i], P.name)
			if not e.has("thin"):
				e.thin = [1e6, 1.]
				items.append(e)
	load_rider(S, tex, hide)
	dust = ShaderMaterial.new()
	dust.shader = load("res://dust.gdshader")
	dust.set_shader_parameter("uNz", tex["noise"])
	dust.set_shader_parameter("uFrom", Vector3(her[int(START)].x, 0., her[int(START)].z))
	dust.render_priority = 100
	var cloud := MeshInstance3D.new()
	var tris := ArrayMesh.new()
	var da := []
	da.resize(Mesh.ARRAY_MAX)
	var dv := PackedVector3Array()
	dv.resize(26 * 6)
	da[Mesh.ARRAY_VERTEX] = dv
	tris.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, da)
	cloud.mesh = tris
	cloud.material_override = dust
	cloud.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
	view.add_child(cloud)
	timed.append([cloud, int(START), 245])
	for k in painters:
		if painters[k].name == "pwater":
			for m in painters[k].mats:
				m.set_shader_parameter("uSkyP", tex["sky"])
				for q in painters:
					if painters[q].name == "isky":
						var R: Basis = painters[q].nodes[0][1].basis.inverse()
						m.set_shader_parameter("uSkyX", R.x)
						m.set_shader_parameter("uSkyZ", R.z)
	music = AudioStreamPlayer.new()
	var s: AudioStreamMP3 = load("res://music/farm.mp3")
	s.loop = true
	music.stream = s
	add_child(music)
	if not opt.has("shots") and not opt.has("bench"):
		music.play()
	grade.set_shader_parameter("uNz", tex["noise"])
	if S.has("final"):
		for u in S.final.fixed:
			var v: Array = S.final.fixed[u]
			grade.set_shader_parameter(u, v[0] if v.size() == 1 else (Vector3(v[0], v[1], v[2]) if v.size() == 3 else null))

# ---------- lighter shapes of the same plants for further away: [from how many metres, shape]

var light := {}

func lighter(e: Dictionary, i: int, full: ArrayMesh, kind: String) -> void:
	if opt.has("full"):
		return
	if not light.has(i):
		light[i] = blades() if kind == "gblade" else ([[30., strip([0., .5, 1.])], [70., strip([0., 1.])]] if kind == "tcrop" else flowers(full))
	if kind == "gblade":
		e.g.multimesh.mesh = strip([0., .28, .56, .79, 1.]) if full.surface_get_array_index_len(0) > 20 else strip([0., .36, .7, 1.])
	var L := [[0., e.g]]
	for q in light[i]:
		var mm: MultiMesh = e.g.multimesh
		var n: int = clampi(ceili(e.n * clampf(e.thin[0] / q[0], e.thin[1], 1.)), 1, e.n) if e.has("thin") else e.n
		var b := MultiMesh.new()
		b.transform_format = MultiMesh.TRANSFORM_3D
		b.mesh = q[1]
		b.instance_count = n
		b.buffer = mm.buffer.slice(0, n * 12)
		var g := MultiMeshInstance3D.new()
		g.multimesh = b
		g.material_override = e.g.material_override.get_meta("lit", e.g.material_override) if opt.has("corner") else e.g.material_override
		g.custom_aabb = e.g.custom_aabb
		g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		g.visible = false
		view.add_child(g)
		L.append([q[0], g])
	e.levels = L

static func strip(steps: Array) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var c := PackedFloat32Array()
	var v := PackedVector3Array()
	var ix := PackedInt32Array()
	for k in steps.size():
		for side in ([-1., 1.] if k < steps.size() - 1 else [0.]):
			v.append(Vector3.ZERO)
			c.append_array([side, steps[k], 0., 0.])
	for k in steps.size() - 2:
		ix.append_array([2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 2, 2 * k + 1, 2 * k + 3])
	var b := 2 * (steps.size() - 2)
	ix.append_array([b, b + 1, b + 2])
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_CUSTOM0] = c
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	return m

func blades() -> Array:
	return [[.5, strip([0., .36, .7, 1.])], [4., strip([0., .55, 1.])], [9., strip([.0, 1.])]]

func flowers(full: ArrayMesh) -> Array:
	var a := full.surface_get_arrays(0)
	var n: int = (a[Mesh.ARRAY_INDEX].size() if a[Mesh.ARRAY_INDEX] != null else a[Mesh.ARRAY_VERTEX].size()) / 3
	if n < 60:
		return []
	var out := []
	# points that fall together on a raster of h metres become one: petals and stalks stay, the small curves go
	for q in [[1.2, .006], [3., .012], [7., .025], [15., .050]]:
		var m := coarse(a, q[1], full.surface_get_format(0))
		if m != null:
			out.append([q[0], m])
	return out

static func coarse(a: Array, h: float, format: int) -> ArrayMesh:
	var v: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	var ix := PackedInt32Array()
	if a[Mesh.ARRAY_INDEX] != null:
		ix = a[Mesh.ARRAY_INDEX]
	else:
		ix = PackedInt32Array(range(v.size()))
	var at := {}
	var to := PackedInt32Array()
	var c2: PackedFloat32Array = a[Mesh.ARRAY_CUSTOM1]
	for i in v.size():
		# the colour belongs to the key: a petal never melts into the heart
		var k := Vector4i(roundi(v[i].x / h), roundi(v[i].y / h * .6), roundi(v[i].z / h), roundi(c2[4 * i + 2] * 4.) + 16 * roundi(c2[4 * i + 3] * 4.))
		if not at.has(k):
			at[k] = i
		to.append(at[k])
	var out := PackedInt32Array()
	var seen := {}
	for t in range(0, ix.size(), 3):
		var q := [to[ix[t]], to[ix[t + 1]], to[ix[t + 2]]]
		if q[0] == q[1] or q[1] == q[2] or q[0] == q[2]:
			continue
		var s := q.duplicate()
		s.sort()
		var key := Vector3i(s[0], s[1], s[2])
		if seen.has(key):
			continue
		seen[key] = true
		out.append_array(q)
	if out.is_empty():
		return null
	# only the points that are left
	var new_of := {}
	var b := []
	b.resize(Mesh.ARRAY_MAX)
	var V := PackedVector3Array()
	var C := [PackedFloat32Array(), PackedFloat32Array(), PackedFloat32Array()]
	for i in out.size():
		var o := out[i]
		if not new_of.has(o):
			new_of[o] = V.size()
			V.append(v[o])
			for j in 3:
				C[j].append_array(a[Mesh.ARRAY_CUSTOM0 + j].slice(4 * o, 4 * o + 4))
		out[i] = new_of[o]
	b[Mesh.ARRAY_VERTEX] = V
	for j in 3:
		b[Mesh.ARRAY_CUSTOM0 + j] = C[j]
	b[Mesh.ARRAY_INDEX] = out
	var m := ArrayMesh.new()
	var f := 0
	for j in 3:
		f |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << (Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT + j * Mesh.ARRAY_FORMAT_CUSTOM_BITS)
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, b, [], {}, f)
	return m

func paint(k: String, own: Dictionary, t: Dictionary, tex: Dictionary, S: Dictionary, order: int) -> ShaderMaterial:
	var P: Dictionary = painters[k]
	var m := ShaderMaterial.new()
	m.shader = P.shader
	for u in P.fixed:
		m.set_shader_parameter(u, P.fixed[u])
	m.set_shader_parameter("uNz", tex["noise"])
	if P.shader.code.contains("uWindMap"):
		m.set_shader_parameter("uWindMap", wind_map.get_texture())
		P.windy = true
	if P.shader.code.contains("uDap"):
		m.set_shader_parameter("uDap", light_map.get_texture())
	for u in own:
		if P.fixed.has(u):
			m.set_shader_parameter(u, value(own[u], int(S.painters[k].types[u][0]), int(S.painters[k].types[u][1])))
	for u in t:
		var id := str(int(t[u]))
		if tex.has(id):
			m.set_shader_parameter(u, tex[id])
	if THIN.has(P.name):
		m.set_shader_parameter("uThinOut", Vector2(THIN[P.name][0], THIN[P.name][1]))
	if P.shader.code.contains("blend_"):      # see-through things one after the other, after the leaves
		if not P.has("turn"):
			turns += 1
			P.turn = mini(turns, 127)
		m.render_priority = P.turn
	P.mats.append(m)
	if S.painters[k].has("lit") and not P.has("lit"):
		P.lit = load("res://shaders/%s_lit.gdshader" % k)
	if P.has("lit"):
		var w: ShaderMaterial = m.duplicate()
		w.shader = P.lit
		m.set_meta("lit", w)
		P.mats.append(w)
	return m

# ---------- the grass of the wide fields: three rings of square patches round the eye, as in the browser game

const RING := [[4.0, 9.0, 15.0, -2.0], [12.0, 36.0, 50.0, 7.0], [36.0, 84.0, 120.0, 32.0]]
const FX := -200.0
const FZ := -430.0
const FNX := 300
const FNZ := 470

func ring(g: MultiMeshInstance3D, it: Dictionary, S: Dictionary, P: Dictionary) -> void:
	var mt: Dictionary = S.materials[int(it.mat)]
	var reach: Array = mt.own.get("uReach", S.painters[mt.painter].fixed.get("uReach", [0, 0, 0, 0]))
	var k := 0
	for i in 3:
		if absf(RING[i][2] - reach[3]) < .6:
			k = i
	if ground.is_empty():
		var id := str(int(mt.tex.uFh))
		ground = pack.bytes(S.textures[id].at).to_float32_array()
	var thin_ := []                 # the same tile with fewer, wider blades for further away
	for share in [1., .6, .36]:
		thin_.append([share, g.multimesh if share == 1. else fewer(g.multimesh, g.multimesh.mesh, int(g.multimesh.instance_count * share))])
	field.append({"k": k, "mm": thin_, "mat": g.material_override, "pool": [], "cell": Vector2i(99999, 0)})
	g.queue_free()

func grows(x: float, z: float) -> float:
	var i := clampi(floori(z - FZ), 0, FNZ - 1) * FNX + clampi(floori(x - FX), 0, FNX - 1)
	return ground[4 * i + 1]

func move_field(eye: Vector3) -> void:
	for f in field:
		var R: Array = RING[f.k]
		var s: float = R[0]
		var here := Vector2i(floori(eye.x / s * 2.), floori(eye.z / s * 2.))
		if here == f.cell:
			continue
		f.cell = here
		var r: float = R[2] + s * .5
		var n := 0
		for j in range(floori((eye.z - r) / s), floori((eye.z + r) / s) + 1):
			for i in range(floori((eye.x - r) / s), floori((eye.x + r) / s) + 1):
				var x := (i + .5) * s
				var z := (j + .5) * s
				if x < FX or z < FZ or x > FX + FNX or z > FZ + FNZ:
					continue
				var on := false
				for b in range(-1, 2):
					for a in range(-1, 2):
						if grows(x + a * s * .45, z + b * s * .25) > .1:
							on = true
				var y := ground[4 * (clampi(floori(z - FZ), 0, FNZ - 1) * FNX + clampi(floori(x - FX), 0, FNX - 1))]
				var d := Vector3(x, y, z).distance_to(eye)
				if not on or d - s * .75 > r or d + s * .75 < R[3]:
					continue
				if n >= f.pool.size():
					var m := MultiMeshInstance3D.new()
					m.material_override = f.mat
					m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					view.add_child(m)
					f.pool.append(m)
				var m: MultiMeshInstance3D = f.pool[n]
				m.custom_aabb = AABB(Vector3(i * s, y - 5., j * s), Vector3(s, 10., s)).grow(.5)
				var l: int = 0 if d < 11. else (1 if d < 26. else 2)
				m.multimesh = f.mm[l][1]
				m.set_instance_shader_parameter("uWiden", pow(f.mm[l][0], -.7))
				m.set_instance_shader_parameter("uTile", Vector4(i * s, j * s, s, (i * 5 + j * 3) & 7))
				m.visible = true
				n += 1
		for i in range(n, f.pool.size()):
			f.pool[i].visible = false

# ---------- every picture

func _process(dt: float) -> void:
	speed = lerpf(speed, want_speed, 1. - exp(-dt * 7.))
	if playing:
		at += dt * FPS * speed
		if at >= last:
			at = last
			playing = false
	elif at <= TITLE:
		clock += dt
	if not held and look != Vector2.ZERO and (playing or at <= TITLE):
		look *= exp(-dt * 2.6)
		if look.length() < .0005:
			look = Vector2.ZERO
	show_picture()
	if auto_size:
		keep_up()
	if label.visible:
		label.text = "%d fps   size %d%%   chip %.1f ms   picture %d   %d things drawn   %.2f M triangles" % [Engine.get_frames_per_second(), view.scaling_3d_scale * 100., RenderingServer.viewport_get_measured_render_time_gpu(view.get_viewport_rid()), at, view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME), view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME) / 1e6]

func show_picture() -> void:
	var i := clampi(int(at), 0, int(last) - 1)
	var k := clampf(at - i, 0., 1.)
	var c := path[i].interpolate_with(path[i + 1], k)
	var F := lerpf(focal[i], focal[i + 1], k)
	if look != Vector2.ZERO and not her.is_empty():
		var o := her[i].lerp(her[i + 1], k) + Vector3(0, .35, 0)
		var turn := Transform3D(Basis(Vector3.UP, look.x), Vector3.ZERO)
		var v := turn * (c.origin - o)
		var side := (turn.basis * c.basis.x).normalized()
		var tilt := Basis(side, look.y)
		c = Transform3D((tilt * turn.basis * c.basis).orthonormalized(), o + tilt * v)
	cam.global_transform = c
	cam.fov = rad_to_deg(2. * atan(1. / F))
	var res := Vector2(view.size)
	for name in painters:
		var P: Dictionary = painters[name]
		if P.mats.is_empty():
			continue
		var node := Transform3D()
		if P.nodes.size() == 1:
			node = P.nodes[0][1]
		elif P.nodes.size() > 1:
			var a := clampi(i - int(P.nodes[0][0]), 0, P.nodes.size() - 2)
			node = P.nodes[a][1].interpolate_with(P.nodes[a + 1][1], k)
		var eye := node.affine_inverse() * c
		for m in P.mats:
			if not P.has("set_node") or P.nodes.size() > 1:
				m.set_shader_parameter("uNode", node)
			if P.live.has("uEye"): m.set_shader_parameter("uEye", eye.origin)
			if P.live.has("uCamM"): m.set_shader_parameter("uCamM", eye)
			if P.live.has("uF"): m.set_shader_parameter("uF", F)
			if P.live.has("uAsp"): m.set_shader_parameter("uAsp", res.x / res.y)
			if P.live.has("uRes"): m.set_shader_parameter("uRes", res)
			if P.live.has("uPx"): m.set_shader_parameter("uPx", 2. / (F * res.y))
		if P.name == "tglow":           # the gold dust lies just behind her
			for m in P.mats:
				m.set_shader_parameter("uBehind", cam.near / (her[i].distance_to(c.origin) + .45))
		if P.has("windy"):
			var mid := Vector2(c.origin.x, c.origin.z)
			for m in P.mats:
				m.set_shader_parameter("uWindAt", mid)
		P.set_node = true
		if P.has("sky"):
			P.sky.set_shader_parameter("uDrift", (clock + at / FPS) * .0007)
		if P.moving.has("uRing") or P.fixed.has("uRing"):
			var on := wave_at(P, i)
			if on != P.get("wave", null):
				P.wave = on
				for m in P.mats:
					m.set_shader_parameter("uWave", on)
		for u in P.moving:
			var L: Array = P.moving[u]
			var a: Variant = L[i]
			var b: Variant = L[i + 1]
			if a != b:
				a = between(a, b, k)
			if typeof(a) == TYPE_FLOAT:
				if u == "uT":
					a += clock
			for m in P.mats:
				m.set_shader_parameter(u, a)
	move_rider(c, i, k, F, res)
	pictures += 1
	if pictures % 8 == 1 and at < 300. or opt.has("shots"):
		for name in painters:
			if painters[name].name == "tland" and painters[name].moving.has("uAirT"):
				light_paint.set_shader_parameter("uAirT", lerpf(painters[name].moving.uAirT[i], painters[name].moving.uAirT[i + 1], k))
		light_map.render_target_update_mode = SubViewport.UPDATE_ONCE
	if opt.has("nosun") and sun_view != null:
		sun_view.render_target_update_mode = SubViewport.UPDATE_DISABLED
	if wind_from.is_empty():         # any painter that knows both the breeze and the rings of the start
		for name in painters:
			var q: Dictionary = painters[name]
			if pack.info.wind.all(func(u): return q.fixed.has(u) or q.moving.has(u)):
				wind_from = q
				break
	wind_paint.set_shader_parameter("uWindAt", Vector2(c.origin.x, c.origin.z))
	wind_paint.set_shader_parameter("uWave", wave_at(wind_from, i))
	for u in pack.info.wind:
		var v: Variant = wind_from.fixed[u] if wind_from.fixed.has(u) else between(wind_from.moving[u][i], wind_from.moving[u][i + 1], k)
		wind_paint.set_shader_parameter(u, v + clock if u == "uT" else v)
	dust.set_shader_parameter("uAge", maxf(0., (at - START) / FPS))
	for q in puffs:
		var a := clampf(at - q[1], 0., q[2] - 1.)
		q[0].set_shader_parameter("uPuffAt", Vector3(floorf(a), minf(floorf(a) + 1., q[2] - 1.), a - floorf(a)))
	for r in rows:
		var best: Dictionary = {}
		for e in rows[r]:
			if e.first - 10 <= at:
				best = e
			e.g.visible = false
		if not best.is_empty() and at <= best.last + 12:
			best.g.visible = true
	for q in timed:
		q[0].visible = at >= q[1] and at <= q[2] + 1
	move_field(c.origin)
	# fewer copies further away: a few hundred patches are looked at per picture
	for n in min(items.size(), 260 if not opt.has("shots") else 99999):
		scan = (scan + 1) % items.size()
		var e: Dictionary = items[scan]
		var d: float = max(0., e.mid.distance_to(c.origin) - e.r)
		var share := clampf(e.thin[0] / max(d, .1), e.thin[1], 1.)
		var n_: int = ceili(e.n * share) if not opt.has("all") else e.n
		if e.has("levels"):
			var l := 0
			while l + 1 < e.levels.size() and d > e.levels[l + 1][0]:
				l += 1
			for j in e.levels.size():
				e.levels[j][1].visible = j == l
			var mm: MultiMesh = e.levels[l][1].multimesh
			mm.visible_instance_count = min(n_, mm.instance_count)
		else:
			e.g.multimesh.visible_instance_count = n_

# the value between two pictures
static func between(a: Variant, b: Variant, k: float) -> Variant:
	match typeof(a):
		TYPE_FLOAT, TYPE_VECTOR2, TYPE_VECTOR3, TYPE_VECTOR4:
			return lerp(a, b, k)
		TYPE_PROJECTION:
			return Projection(a.x.lerp(b.x, k), a.y.lerp(b.y, k), a.z.lerp(b.z, k), a.w.lerp(b.w, k))
		TYPE_PACKED_VECTOR4_ARRAY, TYPE_PACKED_VECTOR3_ARRAY, TYPE_PACKED_VECTOR2_ARRAY:
			var r: Variant = a.duplicate()
			for i in r.size():
				r[i] = a[i].lerp(b[i], k)
			return r
	return a

# ---------- the girl, the cat and the broom: their points were recorded every few pictures (tools/rider.mjs) and are mixed in between

var poses := []
var hair_at := []
var sun_view: SubViewport        # the depth of the girl seen from the sun, for the shadows she throws on herself

# a strip of steps x 2 points, whose painter works everything out from the number of the point
static func ribbon(steps: int) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var v := PackedVector3Array()
	v.resize(steps * 2 + 2)
	var ix := PackedInt32Array()
	for i in steps:
		ix.append_array([2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3])
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	return m

# a lock of hair with fewer steps along and around
static func lock(full: ArrayMesh, skip_s: int, skip_a: int) -> ArrayMesh:
	var c: PackedFloat32Array = full.surface_get_arrays(0)[Mesh.ARRAY_CUSTOM0]
	var S := {}
	var A := {}
	for i in range(0, c.size(), 4):
		S[c[i]] = 1
		A[c[i + 1]] = 1
	var s := S.keys()
	var a := A.keys()
	s.sort()
	a.sort()
	var thin_ := func(l: Array, k: int) -> Array:
		var o := []
		for i in l.size():
			if i % k == 0 or i == l.size() - 1:
				o.append(l[i])
		return o
	s = thin_.call(s, skip_s)
	a = thin_.call(a, skip_a)
	var out := []
	out.resize(Mesh.ARRAY_MAX)
	var v := PackedVector3Array()
	var u := PackedFloat32Array()
	var ix := PackedInt32Array()
	for i in s.size():
		for j in a.size():
			v.append(Vector3.ZERO)
			u.append_array([s[i], a[j], 0., 0.])
			if i + 1 < s.size() and j + 1 < a.size():
				var k: int = i * a.size() + j
				ix.append_array([k, k + 1, k + a.size(), k + a.size(), k + 1, k + a.size() + 1])
	out[Mesh.ARRAY_VERTEX] = v
	out[Mesh.ARRAY_CUSTOM0] = u
	out[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, out, [], {}, Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	return m

static func fewer(from: MultiMesh, mesh: Mesh, n: int) -> MultiMesh:
	var b := MultiMesh.new()
	b.transform_format = MultiMesh.TRANSFORM_3D
	b.mesh = mesh
	b.instance_count = n
	b.buffer = from.buffer.slice(0, n * 12)
	return b

func twin(g: GeometryInstance3D, kind: String, to: Node) -> ShaderMaterial:
	var file: String = g.material_override.shader.resource_path.get_basename() + "_" + kind + ".gdshader"
	if not ResourceLoader.exists(file):
		return null
	var m: ShaderMaterial = g.material_override.duplicate()
	m.shader = load(file)
	var t: GeometryInstance3D
	if g is MultiMeshInstance3D:
		t = MultiMeshInstance3D.new()
		t.multimesh = g.multimesh if g.multimesh.instance_count < 100 else fewer(g.multimesh, g.multimesh.mesh, 1200)
		if g.multimesh.instance_count < 100:
			t.multimesh = fewer(g.multimesh, lock(g.multimesh.mesh, 2, 2), g.multimesh.instance_count)
	else:
		t = MeshInstance3D.new()
		t.mesh = g.mesh
	t.material_override = m
	t.custom_aabb = g.custom_aabb
	t.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	to.add_child(t)
	return m

func load_rider(S: Dictionary, tex: Dictionary, hide: PackedStringArray) -> void:
	if "girl" in hide:
		return
	sun_view = SubViewport.new()
	sun_view.own_world_3d = true
	sun_view.use_hdr_2d = true
	sun_view.size = Vector2i(1024, 1024)
	sun_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	sun_view.positional_shadow_atlas_size = 0
	var sun_cam := Camera3D.new()
	sun_cam.environment = cam.environment.duplicate()
	sun_cam.environment.background_color = Color.WHITE
	sun_view.add_child(sun_cam)
	add_child(sun_view)
	move_child(sun_view, 0)
	for q in S.get("poses", []):
		if q.name in hide:
			continue
		var n := int(q.n)
		var a := []
		a.resize(Mesh.ARRAY_MAX)
		var v := PackedVector3Array()
		v.resize(n)
		a[Mesh.ARRAY_VERTEX] = v
		a[Mesh.ARRAY_INDEX] = pack.bytes(q.ix).to_int32_array()
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
		var m := paint(q.painter, q.own, q.tex, tex, S, 0)
		m.set_shader_parameter("uPts", pack.points(q))
		m.set_shader_parameter("uPose", ImageTexture.create_from_image(Image.create_from_data(4096, int(q.pose[0]), false, Image.FORMAT_RGBA16, pack.bytes(q.pose[1]))))
		m.set_shader_parameter("uPoseN", n)
		if q.has("go"):
			m.shader = load("res://shaders/%s_go.gdshader" % q.painter)
		var g := MeshInstance3D.new()
		g.mesh = mesh
		g.material_override = m
		g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		g.custom_aabb = AABB(Vector3.ONE * -1e5, Vector3.ONE * 2e5)
		view.add_child(g)
		var ms := [m]
		if q.has("go"):
			var R := Vector3.ONE * float(q.range)
			g.custom_aabb = AABB(Vector3(q.mid[0], q.mid[1], q.mid[2]) - R, R * 2.)
		for kind in (["ink", "sm"] if not q.has("go") else []):
			var w := twin(g, kind, g if kind == "ink" else sun_view)
			if w != null:
				ms.append(w)
				painters[q.painter].mats.append(w)
		poses.append({"g": g, "ms": ms, "at": q.at, "sun": sun_view.get_child(-1) if not q.has("go") else null})
	for q in riders:
		if q[1].name == "gstraw":
			q[0].multimesh.mesh = ribbon(7)
			for m in q[1].mats:
				m.set_shader_parameter("uSeg", 7.)
		elif q[1].name == "glock":
			q[0].multimesh.mesh = lock(q[0].multimesh.mesh, 1, 2)
		for kind in ["ink", "sm"]:
			var w := twin(q[0], kind, q[0] if kind == "ink" else sun_view)
			if w != null:
				q[1].mats.append(w)
	for k in painters:
		if painters[k].name in RIDER:
			for m in painters[k].mats:
				m.set_shader_parameter("uShadow", sun_view.get_texture() if not m.shader.resource_path.ends_with("_sm.gdshader") else null)
	if S.has("hair"):
		hair_at = S.hair.at
		var t := ImageTexture.create_from_image(Image.create_from_data(15, int(S.hair.h), false, Image.FORMAT_RGBAF, pack.bytes(S.hair.data)))
		for k in painters:
			if painters[k].name == "glock":
				for m in painters[k].mats:
					m.set_shader_parameter("uGd", t)

# which two recorded poses, and how far between them; x < 0: not there now
func pose_at(L: Array) -> Vector3:
	if L.is_empty():
		return Vector3(-1, 0, 0)
	var lo := 0
	var hi := L.size() - 1
	if at < L[0] - 1. or at > L[hi] + 3.:
		return Vector3(-1, 0, 0)
	while hi - lo > 1:
		var mid := (lo + hi) / 2
		if L[mid] <= at:
			lo = mid
		else:
			hi = mid
	if at >= L[hi]:
		return Vector3(hi, hi, 0)
	if L[hi] - L[lo] > 3.5:      # it was away in between
		return Vector3(lo, lo, 0) if at < L[lo] + 3. else Vector3(-1, 0, 0)
	return Vector3(lo, hi, clampf((at - L[lo]) / (L[hi] - L[lo]), 0., 1.))

func move_rider(c: Transform3D, i: int, k: float, F: float, res: Vector2) -> void:
	for q in poses:
		var p := pose_at(q.at)
		if p.x < 0. and q.sun == null:      # the farm stays as she left it
			p = Vector3(0, 0, 0) if at < q.at[0] else Vector3(q.at.size() - 1, q.at.size() - 1, 0)
		q.g.visible = p.x >= 0.
		if q.sun != null:
			q.sun.visible = q.g.visible
		if p.x >= 0.:
			for m in q.ms:
				m.set_shader_parameter("uPoseAt", p)
	for name in painters:
		var P: Dictionary = painters[name]
		if not P.name in RIDER:
			continue
		var eye_r := Vector3.ZERO
		var eye_h := Vector3.ZERO
		if P.moving.has("uM") and (P.live.has("uEyeR") or P.live.has("uEyeH")):
			eye_r = Transform3D(between(P.moving.uM[i], P.moving.uM[i + 1], k)).affine_inverse() * c.origin
			if P.moving.has("uHdM"):
				eye_h = Transform3D(between(P.moving.uHdM[i], P.moving.uHdM[i + 1], k)).affine_inverse() * eye_r
		for m in P.mats:
			m.set_shader_parameter("uAspI", res.x / res.y)
			if P.live.has("uEyeO"): m.set_shader_parameter("uEyeO", c.origin)
			if P.live.has("uEyeR"): m.set_shader_parameter("uEyeR", eye_r - Vector3(0, 0, .42))
			if P.live.has("uEyeH"): m.set_shader_parameter("uEyeH", eye_h)
			if P.live.has("uPxS"): m.set_shader_parameter("uPxS", 2. / (F * res.y))
			if P.name == "glock": m.set_shader_parameter("uPoseAt", pose_at(hair_at))

static func wave_at(P: Dictionary, i: int) -> bool:
	var R: PackedVector2Array = P.moving.uRing[i] if P.moving.has("uRing") else P.fixed.uRing
	for q in R:
		if absf(q.y) > .001:
			return true
	return false

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		held = ev.pressed
		if not ev.pressed and not playing and moved < 6.:
			playing = true
			if at >= last:
				at = TITLE
				playing = false
		if ev.pressed:
			moved = 0.
	elif ev is InputEventMouseMotion and held:
		moved += ev.relative.length()
		look.x = wrapf(look.x - ev.relative.x * .006, -PI, PI)
		look.y = clampf(look.y - ev.relative.y * .004, -.9, .35)
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		match ev.keycode:
			KEY_SPACE:
				want_speed = 1. if want_speed < 1. else .22
				music.pitch_scale = 1. if want_speed == 1. else .6
			KEY_F11:
				var w := get_window()
				w.mode = Window.MODE_WINDOWED if w.mode == Window.MODE_FULLSCREEN else Window.MODE_FULLSCREEN
			KEY_F3:
				label.visible = not label.visible
			KEY_HOME:
				at = TITLE
				playing = false
			KEY_ESCAPE:
				get_tree().quit()

var moved := 0.

# ---------- tests: -- shots=1,60,200 out=/folder    -- bench=60:425

func shots() -> void:
	set_process(false)
	for s in str(opt.shots).split(","):
		var q := s.split("@")
		at = float(q[0])
		look = Vector2(float(q[1]), float(q[2])) if q.size() > 2 else Vector2.ZERO
		show_picture()
		for n in 4:
			await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(str(opt.out) + "/g%s.png" % s.replace("@", "_"))
		print("shot ", s, "  ", view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME), " draws ", view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME), " triangles")
	get_tree().quit()

func count() -> void:
	var T := {}
	var planes := cam.get_frustum()
	for g in view.get_children():
		if not (g is GeometryInstance3D) or not g.visible or g.material_override == null:
			continue
		var box: AABB = g.custom_aabb
		var inside := true
		for p in planes:
			if p.distance_to(box.get_support(-p.normal)) > 0.:
				inside = false
		if not inside:
			continue
		var mesh: ArrayMesh = g.multimesh.mesh if g is MultiMeshInstance3D else g.mesh
		var ix := mesh.surface_get_array_index_len(0)
		var n := (ix if ix > 0 else mesh.surface_get_array_len(0)) / 3
		var copies := 1
		if g is MultiMeshInstance3D:
			copies = g.multimesh.visible_instance_count if g.multimesh.visible_instance_count >= 0 else g.multimesh.instance_count
		var k: String = g.material_override.shader.resource_path.get_file().get_basename() + ":" + str(n)
		if not T.has(k):
			T[k] = [0, 0, 0, 0]
		T[k][0] += n * copies
		T[k][1] += mesh.surface_get_array_len(0) * copies
		T[k][2] += 1
		T[k][3] += copies
	var ks := T.keys()
	ks.sort_custom(func(a, b): return T[a][0] > T[b][0])
	for k in ks.slice(0, 32):
		print("count ", k, "  triangles ", T[k][0], " points ", T[k][1], " draws ", T[k][2], " copies ", T[k][3])

# plays the game with real clicks and keys and says what it found:  -- try=1
func try_out() -> void:
	var bad := []
	var ok := func(name: String, yes: bool) -> void:
		print(("ok    " if yes else "WRONG ") + name)
		if not yes: bad.append(name)
	var wait := func(t: float) -> void: await get_tree().create_timer(t).timeout
	var mouse := func(down: bool) -> void:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = Vector2(600, 300)
		Input.parse_input_event(e)
	var drag := func(by: Vector2) -> void:
		for n in 10:
			var e := InputEventMouseMotion.new()
			e.relative = by / 10.
			e.position = Vector2(600, 300)
			Input.parse_input_event(e)
			await get_tree().process_frame
	var key := func(k: int) -> void:
		for down in [true, false]:
			var e := InputEventKey.new()
			e.keycode = k
			e.pressed = down
			Input.parse_input_event(e)
			await get_tree().process_frame
	if opt.get("try") != "flight":
		await wait.call(1.)
		ok.call("title waits", at <= TITLE and not playing)
		ok.call("music plays", music.playing)
		mouse.call(true); await drag.call(Vector2(-200, 30))
		ok.call("title turns with the mouse", absf(look.x) > .5)
		mouse.call(false); await wait.call(3.)
		ok.call("a drag does not start the flight", not playing)
		ok.call("view glides back", look.length() < .01)
		mouse.call(true); await wait.call(.05); mouse.call(false); await wait.call(1.)
		ok.call("a click starts the flight", playing and at > TITLE)
		mouse.call(true); await drag.call(Vector2(300, 0)); var a := at; await wait.call(.5)
		ok.call("flight goes on while looking round", at > a + 10. and absf(look.x) > .5)
		mouse.call(false); await wait.call(3.)
		ok.call("view glides back in flight", look.length() < .01)
		await key.call(KEY_SPACE); await wait.call(1.); a = at; await wait.call(1.)
		ok.call("slow motion (%.1f pictures a second)" % (at - a), at - a > 3. and at - a < 10.)
		ok.call("same music, slower", music.playing and music.pitch_scale < 1.)
		await key.call(KEY_SPACE); await wait.call(1.); a = at; await wait.call(1.)
		ok.call("normal speed again (%.1f)" % (at - a), at - a > 27. and at - a < 33. and music.pitch_scale == 1.)
		await key.call(KEY_HOME); await wait.call(.3)
		ok.call("Home goes to the title", at <= TITLE and not playing)
		await key.call(KEY_F11); await wait.call(2.)
		ok.call("F11 full screen %s" % view.size, get_window().mode == Window.MODE_FULLSCREEN)
	print("whole flight from the title, picture %s" % view.size)
	mouse.call(true); await wait.call(.05); mouse.call(false); await wait.call(.1)
	var waits := PackedFloat32Array()
	var sizes := PackedFloat32Array()
	var was := Time.get_ticks_usec()
	while playing:
		await get_tree().process_frame
		var t := Time.get_ticks_usec()
		waits.append((t - was) / 1000.)
		sizes.append(view.scaling_3d_scale)
		was = t
	var sum := 0.
	var late := 0
	for w in waits:
		sum += w
		late += int(w > 20.)
	waits.sort(); sizes.sort()
	ok.call("reaches the end", at >= last)
	print("%d pictures, mean %.1f fps, %d late (over 20 ms), worst hundredth %.1f ms, longest %.1f ms, size %d to %d%%" % [waits.size(), 1000. * waits.size() / sum, late, waits[waits.size() * 99 / 100], waits[-1], sizes[0] * 100., sizes[-1] * 100.])
	await key.call(KEY_F11); await wait.call(1.5)
	ok.call("F11 back to a window", get_window().mode == Window.MODE_WINDOWED)
	print("all right" if bad.is_empty() else "%d wrong" % bad.size())
	get_tree().quit()

func bench() -> void:
	set_process(false)
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	RenderingServer.viewport_set_measure_render_time(view.get_viewport_rid(), true)
	var r := str(opt.bench).split(":")
	at = float(r[0])
	show_picture()
	for n in 30:
		await get_tree().process_frame
	var t0 := Time.get_ticks_usec()
	var was := t0
	var waits := PackedFloat32Array()
	var part := 0
	var gpu := 0.
	var N := int(opt.get("n", "600"))
	var step := (float(r[1]) - float(r[0])) / N
	for n in N:
		at += step
		show_picture()
		await get_tree().process_frame
		gpu += RenderingServer.viewport_get_measured_render_time_gpu(view.get_viewport_rid())
		var t := Time.get_ticks_usec()
		waits.append((t - was) / 1000.)
		was = t
		if N >= 600 and n % 60 == 59:
			print("picture %d: %.1f fps" % [at, 60e6 / (t - t0 - part)])
			part = t - t0
	waits.sort()
	if opt.has("count"):
		count()
	print("draws ", view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME), ", triangles ", view.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME))
	print("mean %.1f fps, middle %.1f ms, worst hundredth %.1f ms, longest %.1f ms, card %.1f ms at %s" % [N * 1e6 / (was - t0), waits[N / 2], waits[N * 99 / 100], waits[N - 1], gpu / N, view.size])
	get_tree().quit()
