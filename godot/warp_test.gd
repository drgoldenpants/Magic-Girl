extends SceneTree
# warp_test: dir=pack at=n to=n+x yaw0 yaw1: the kept picture moved on, beside the picture painted there
func _init() -> void:
	go()
func go() -> void:
	var opt := {}
	for a in OS.get_cmdline_user_args():
		var q := a.split("=", true, 1)
		opt[q[0]] = q[1]
	await process_frame
	var turner: RefCounted = load("res://turn.gd").new()
	turner.load_from("res://data/turn.json")
	var st: RefCounted = load("res://stage.gd").new()
	st.turner = turner
	var wh := str(opt.get("size", "1280x720")).split("x")
	st.load_from(str(opt.dir), Vector2i(int(wh[0]), int(wh[1])), str(opt.get("kind", "turned")), str(opt.get("data", "")))
	st.settle()
	var w: RefCounted = load("res://warp.gd").new()
	w.turner = turner
	w.load_eyes(str(opt.eye))
	w.sharp = float(opt.get("sharp", "0"))
	var n0 := float(opt.at)
	var n1 := float(opt.to)
	var out := str(opt.out)
	for r in 3:
		st.yaw = float(opt.yaw1)
		st.paint(n1)
		await process_frame
	_save(st.rd, st._screen(), out + "/true.png")
	for r in 3:
		st.yaw = float(opt.yaw0)
		st.paint(n0)
		await process_frame
	w.take(st, "film", n0, float(opt.yaw0), 0.)
	_save(st.rd, st._screen(), out + "/kept.png")
	w.show(Vector2i(int(wh[0]), int(wh[1])), n0, float(opt.yaw0), 0.)
	_save(st.rd, w.out, out + "/same.png")
	w.show(Vector2i(int(wh[0]), int(wh[1])), n1, float(opt.yaw1), 0.)
	_save(st.rd, w.out, out + "/warp.png")
	quit()
func _save(rd: RenderingDevice, r: RID, to: String) -> void:
	var f := rd.texture_get_format(r)
	var im := Image.create_from_data(f.width, f.height, false, Image.FORMAT_RGBA8, rd.texture_get_data(r, 0))
	im.flip_y()
	im.convert(Image.FORMAT_RGB8)
	im.save_png(to)
