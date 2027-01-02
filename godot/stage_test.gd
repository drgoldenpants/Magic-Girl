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
	st.less = not opt.has("full")
	st.early = not opt.has("full")
	if opt.has("bias"):
		st.bias = Vector2(float(str(opt.bias).split(",")[0]), float(str(opt.bias).split(",")[1]))
	st.load_from(opt.stage, Vector2i(int(wh[0]), int(wh[1])), str(opt.get("kind", "film")), str(opt.get("data", "")))
	st.settle()
	st.all_ = opt.has("all")
	if opt.has("turn") or opt.has("nine"): # turn=yaw,pitch
		st.turner = load("res://turn.gd").new()
		st.turner.load_from("res://data/turn.json")
		st.yaw = float(str(opt.get("turn", "0,0")).split(",")[0])
		st.pitch = float(str(opt.get("turn", "0,0")).split(",")[1])
	for n in st.notes:
		print("NOTE ", st.notes[n], "x ", n)
	for e in str(opt.get("skip", "")).split(",", false): # painters left out
		st.skip[e] = 1
	if opt.has("stop"):
		st.stop = int(opt.stop)
	if opt.has("nine"): # nine=n,n.. views=yaw/pitch,.. : the same pictures as record.mjs mode=look
		for s in str(opt.nine).split(","):
			for v in str(opt.get("views", "0/0,.7/0,1.4/.15,2.1/0,2.8/-.1,-2.8/.2,-2.1/0,-1.4/-.1,-.7/.1")).split(","):
				st.yaw = float(v.split("/")[0])
				st.pitch = float(v.split("/")[1])
				for w in range(3, -1, -1):
					st.paint(maxf(float(s) - w, st.first))
					await process_frame
				var d := st.rd.texture_get_data(st._screen(), 0)
				var im := Image.create_from_data(st.size.x, st.size.y, false, Image.FORMAT_RGBA8, d)
				im.flip_y()
				im.convert(Image.FORMAT_RGB8)
				im.save_png(str(opt.out) + "/%s_%s_%s.png" % [s, _num(st.yaw), _num(st.pitch)])
		quit()
		return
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
			for id in str(opt.get("points", "")).split(",", false): # points=30,G1 : a store of points as it lies on the card
				FileAccess.open(str(opt.out) + "/p%s_%s.bin" % [id, s], FileAccess.WRITE).store_buffer(st.rd.buffer_get_data(st._store(id).rid))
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
	if opt.has("cost"): # cost=picture:painters,with,commas : the whole time on the card without each of them
		st.prof = true
		var n := float(str(opt.cost).split(":")[0])
		var names := [""]
		names.append_array(Array(str(opt.cost).split(":")[1].split(",")))
		var res := {}
		var base := []
		for round_ in 2:
			for nm in names:
				var two := [0., 0.]
				for side in 2:
					st.skip = {}
					if side: # a+b+c : several together
						for e in str(nm).split("+", false):
							st.skip[e] = 1
					var sum := 0.
					for w in 7:
						st.paint(n)
						await process_frame
						if w < 4:
							continue
						var c := st.rd.get_captured_timestamps_count()
						sum += (st.rd.get_captured_timestamp_gpu_time(c - 1) - st.rd.get_captured_timestamp_gpu_time(0)) / 3e6
					two[side] = sum
				base.append(two[0])
				res[nm] = res.get(nm, 0.) + (two[0] - two[1]) / 2.
		names.sort_custom(func(a: String, b: String) -> bool: return res[a] > res[b])
		print("all ", snappedf(base.min(), .1), "-", snappedf(base.max(), .1), " ms; each costs: ", ", ".join(names.filter(func(x: String) -> bool: return x != "").map(func(x: String) -> String: return "%s %.1f" % [x, res[x]])))
		st.prof = false
		st.skip = {}
	if opt.has("prof"): # prof=picture : milliseconds on the card for each target, named by the last painter in it
		st.prof = true
		var sum := {}
		for w in 24:
			st.paint(float(opt.prof))
			await process_frame
			if w < 8:
				continue
			for i in range(1, st.rd.get_captured_timestamps_count()):
				var k := st.rd.get_captured_timestamp_name(i)
				sum[k] = sum.get(k, 0.) + (st.rd.get_captured_timestamp_gpu_time(i) - st.rd.get_captured_timestamp_gpu_time(i - 1)) / 16e6
		st.prof = false
		var L := sum.keys()
		L.sort_custom(func(a: String, b: String) -> bool: return sum[a] > sum[b])
		for k in L.slice(0, 22):
			print("%6.2f ms  %s" % [sum[k], k])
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

func _num(x: float) -> String:
	var t := "%.3f" % x
	t = t.rstrip("0").rstrip(".")
	return "0" if t == "-0" else t
