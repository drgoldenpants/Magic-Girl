extends SceneTree
# The 360 degree fly-through, picture by picture straight from the player into ffmpeg:
# godot --path . -s tools/spin.gd -- out=film.mp4 size=1920x1080 [from=0 to=5561 step=.5 kbit=24000 song=1 shots=folder]
# The view goes round her all the time, ten times until the boat house; where the film does not let the view turn it is behind her.

const Stage := preload("res://stage.gd")
const Turn := preload("res://turn.gd")
const FREE := [[0., 4896., 10], [5044., 5330., 1]]

func _init() -> void:
	go()

# how far round at picture n, and how far up
static func view(n: float) -> Vector2:
	for f in FREE:
		if n >= f[0] and n <= f[1]:
			var x: float = (n - f[0]) / (f[1] - f[0])
			var soft: float = minf(.25 / f[2], .12)            # starts and ends gently
			var y := x
			var top := 1. / (1. - soft)
			if x < soft:
				y = x * x / (2. * soft) * top
			elif x > 1. - soft:
				y = 1. - (1. - x) * (1. - x) / (2. * soft) * top
			else:
				y = (x - soft / 2.) * top
			var a: float = y * f[2] * TAU
			return Vector2(wrapf(a, -PI, PI), .11 * sin(a * .5) * sin(a * .5) + .05 * sin(a * 1.5))
	return Vector2()

func go() -> void:
	var opt := {}
	for a in OS.get_cmdline_user_args():
		var q := a.split("=", true, 1)
		opt[q[0]] = q[1] if q.size() > 1 else "1"
	await process_frame
	var wh := str(opt.get("size", "1920x1080")).split("x")
	var size := Vector2i(int(wh[0]), int(wh[1]))
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://flight/pieces.json"))
	var turner := Turn.new()
	turner.load_from("res://data/turn.json")
	var step := float(opt.get("step", ".5"))
	var n := float(opt.get("from", "0"))
	var to := float(opt.get("to", "5561"))
	var args := ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "%dx%d" % [size.x, size.y], "-r", str(30. / step), "-i", "-"]
	if opt.has("song"):
		args += ["-ss", str(n / 30.), "-i", ProjectSettings.globalize_path("res://music/flight.mp3"), "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"]
	args += ["-vf", "vflip,format=yuv420p", "-c:v", "hevc_videotoolbox", "-tag:v", "hvc1", "-b:v", str(opt.get("kbit", "24000")) + "k", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart", str(opt.out)]
	var ff := {}
	if opt.has("out"):
		ff = OS.execute_with_pipe(str(opt.get("ffmpeg", "ffmpeg")), args, true)
		if ff.is_empty():
			print("ffmpeg does not start")
			quit(1)
			return
	var t0 := Time.get_ticks_msec()
	var c := 0
	for p in D.pieces:
		if n > to or n >= float(p.last) and p != D.pieces[-1]:
			continue
		var S := {}
		var kinds := [[str(p.dir), "film"]]
		if p.get("turned", true):
			kinds.append([str(p.dir), "turned"])
		if D.has("inside") and float(D.inside.first) < float(p.last) and float(D.inside.last) > float(p.first):
			kinds.append([str(D.inside.dir), "inside"])
		for k in kinds:
			var s := Stage.new()
			s.turner = turner
			s.load_from("res://flight/" + k[0], size, k[1], "res://flight/flight.bin")
			s.settle()
			S[k[1]] = s
		while n <= to and (n < float(p.last) or p == D.pieces[-1] and n <= float(p.last)):
			var v := view(n)
			var k := "turned" if v.length() > 1e-4 and Turn.allowed(n) > 1e-3 and S.has("turned") else "film"
			if k == "turned" and S.has("inside") and n >= float(D.inside.first) and n <= float(D.inside.last) and S.inside.is_inside(n, v.x, v.y):
				k = "inside"
			var s: Stage = S[k]
			s.yaw = v.x
			s.pitch = v.y
			s.paint(n)
			await process_frame
			if not ff.is_empty():
				ff.stdio.store_buffer(s.rd.texture_get_data(s._screen(), 0))
			n += step
			c += 1
		for k in S:
			S[k].drop()
		print("%s done, %d pictures in %d s" % [p.dir, c, (Time.get_ticks_msec() - t0) / 1000])
	if not ff.is_empty():
		ff.stdio.close()
		while OS.is_process_running(ff.pid):
			await create_timer(.2).timeout
	quit()
