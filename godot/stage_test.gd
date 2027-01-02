extends SceneTree
# godot --path . -s stage_test.gd -- stage=/folder shots=2850,2865 out=/folder      -- bench=2850:2870 n=200
const Player := preload("res://stage.gd")
var st := Player.new()
func _init() -> void:
	go()
func go() -> void:
	var opt := {}
	for a in OS.get_cmdline_user_args():
		var q := a.split("=", true, 1)
		opt[q[0]] = q[1] if q.size() > 1 else "1"
	await process_frame
	var wh := str(opt.get("size", "960x540")).split("x")
	if opt.has("bias"):
		st.bias = Vector2(float(str(opt.bias).split(",")[0]), float(str(opt.bias).split(",")[1]))
	st.load_from(opt.stage, Vector2i(int(wh[0]), int(wh[1])), str(opt.get("kind", "film")))
	st.all_ = opt.has("all")
	if opt.has("turn"): # turn=yaw,pitch
		st.turner = load("res://turn.gd").new()
		st.turner.load_from("res://data/turn.json")
		st.yaw = float(str(opt.turn).split(",")[0])
		st.pitch = float(str(opt.turn).split(",")[1])
	for n in st.notes:
		print("NOTE ", st.notes[n], "x ", n)
	if opt.has("stop"):
		st.stop = int(opt.stop)
	if opt.has("shots"):
		for s in str(opt.shots).split(","):
			var n := float(s)
			for w in range(6, -1, -1):
				st.paint(maxf(n - w, st.first))
				await process_frame
			var d := st.rd.texture_get_data(st._screen(), 0)
			var im := Image.create_from_data(st.size.x, st.size.y, false, Image.FORMAT_RGBA8, d)
			im.flip_y()
			im.convert(Image.FORMAT_RGB8)
			im.save_png(str(opt.out) + "/s%s.png" % s)
			for id in str(opt.get("look", "")).split(",", false):
				st.look(int(id)).save_png(str(opt.out) + "/t%s_%s.png" % [id, s])
			for id in str(opt.get("raw", "")).split(",", false):
				var fa := FileAccess.open(str(opt.out) + "/r%s.bin" % id, FileAccess.WRITE)
				fa.store_buffer(st.rd.texture_get_data(st.tex[int(id)].rid, 0))
			if opt.has("vals"): # every number as the painters get it, for tools/check.mjs
				FileAccess.open(opt.vals, FileAccess.WRITE).store_buffer(st.rd.buffer_get_data(st.vals))
			print("shot ", s, "  ", snappedf(st.took, .1), " ms of sums")
	if opt.has("film"): # film=from:to out=/folder : every picture as a file
		var r := str(opt.film).split(":")
		for n in range(int(r[0]), int(r[1]) + 1):
			st.paint(n)
			await process_frame
			var im := Image.create_from_data(st.size.x, st.size.y, false, Image.FORMAT_RGBA8, st.rd.texture_get_data(st._screen(), 0))
			im.flip_y()
			im.convert(Image.FORMAT_RGB8)
			im.save_jpg(str(opt.out) + "/f%05d.jpg" % n, .96)
	if opt.has("bench"):
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
		var r := str(opt.bench).split(":")
		var N := int(opt.get("n", "200"))
		var cpu := 0.
		var t0 := 0
		for n in N + 20:
			if n == 20:
				t0 = Time.get_ticks_usec()
				cpu = 0.
			st.paint(lerpf(float(r[0]), float(r[1]), maxi(n - 20, 0) / float(N)))
			cpu += st.took
			await process_frame
		print("mean %.1f fps, sums %.1f ms" % [N * 1e6 / (Time.get_ticks_usec() - t0), cpu / N])
	quit()
