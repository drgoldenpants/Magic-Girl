extends RefCounted
# what the game is tried with: try=name (see go)

var g: Node
var log_ := []

func go(game: Node, what: String) -> void:
	g = game
	var w := what.split(":")
	call(w[0], w.slice(1))

func shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	g.get_viewport().get_texture().get_image().save_png(str(g.opt.get("out", ".")) + "/" + name + ".png")

func key(k: int, shift := false) -> void:
	var e := InputEventKey.new()
	e.keycode = k
	e.pressed = true
	e.shift_pressed = shift
	Input.parse_input_event(e)

func mouse(at: Vector2, pressed: int) -> void: # 1 down, 0 up, -1 moved
	if pressed < 0:
		var m := InputEventMouseMotion.new()
		m.position = at
		m.global_position = at
		Input.parse_input_event(m)
		return
	var b := InputEventMouseButton.new()
	b.button_index = MOUSE_BUTTON_LEFT
	b.pressed = pressed == 1
	b.position = at
	b.global_position = at
	Input.parse_input_event(b)

# film:from:to : plays this stretch and notes how even it was, and how well the sound keeps to it
func film(a: PackedStringArray) -> void:
	var to := float(a[1]) if a.size() > 1 else 5000.
	g.at = float(a[0])
	g.mode = g.FILM
	g.paused = true
	g.sound.stop()
	g._wish()
	await loaded()
	g.paused = false
	print("ready after %d ms: " % Time.get_ticks_msec(), g.stages.keys())
	g.seek(float(a[0]))
	var t := Time.get_ticks_usec()
	var times := []
	var off := 0.
	var n0: float = g.at
	var worst := []
	while g.at < to:
		await g.get_tree().process_frame
		var u := Time.get_ticks_usec()
		var d := (u - t) / 1000.
		t = u
		times.append(d)
		if d > 40.:
			worst.append("%.0f@%d%s" % [d, g.at, " loading " + g.loading if g.loading != "" else ""])
		var h: float = g.sound.heard()
		if h >= 0.:
			off = maxf(off, absf(h - g.at / 30.))
	var s := times.duplicate()
	s.sort()
	var sum := 0.
	for x in times:
		sum += x
	print("painted %d, %.1f refreshes each, budget %.1f ms" % [g.painted, g.goes, g.budget])
	print("film %d-%d: %.1f pictures a second, middle %.1f ms, slowest hundredth %.1f ms, longest %.0f ms; sound off by at most %.0f ms; over 40 ms: %s" % [n0, g.at, times.size() * 1000. / sum, s[s.size() / 2], s[int(s.size() * .99)], s[-1], off * 1000., " ".join(worst.slice(0, 20))])
	g.get_tree().quit()

# until everything wished for is there
func loaded() -> void:
	var t := Time.get_ticks_msec()
	while g.seen == "" or not g.queue.is_empty() or g.loading != "":
		await g.get_tree().process_frame
		if Time.get_ticks_msec() - t > 5000:
			t += 5000
			print("waiting: seen ", g.seen, " loading ", g.loading, " late ", g.fresh.late.size() if g.fresh else -1, " queue ", g.queue, " fps ", Engine.get_frames_per_second())

# look:at:degrees a second : turns the view with the mouse while it flies and keeps some of what the screen shows (out=folder)
func look(a: PackedStringArray) -> void:
	g.at = float(a[0])
	g.mode = g.FILM
	g.paused = true
	g.sound.stop()
	g._wish()
	await loaded()
	g.paused = false
	g.seek(float(a[0]))
	var w: Vector2 = g.get_viewport().get_visible_rect().size
	var x := w.x * .5
	mouse(Vector2(x, w.y * .5), 1)
	var t := Time.get_ticks_usec()
	for i in 90:
		await g.get_tree().process_frame
		var u := Time.get_ticks_usec()
		x -= (u - t) / 1e6 * deg_to_rad(float(a[1])) / TAU * w.x
		t = u
		mouse(Vector2(x, w.y * .5), -1)
		if i in [60, 61, 62, 75, 89]:
			var f: RDTextureFormat = g.rd.texture_get_format(g.warp_.out)
			var im := Image.create_from_data(f.width, f.height, false, Image.FORMAT_RGBA8, g.rd.texture_get_data(g.warp_.out, 0))
			im.flip_y()
			im.convert(Image.FORMAT_RGB8)
			im.save_png(str(g.opt.out) + "/look%d.png" % i)
			print("look%d: at %.1f yaw %.2f, kept picture at %.1f yaw %.2f, %s" % [i, g.at, g.yaw, g.warp_.shown.n, g.warp_.shown.yaw, g.seen])
			t = Time.get_ticks_usec()
	mouse(Vector2(x, w.y * .5), 0)
	g.get_tree().quit()

# tour : the game as somebody plays it, with a picture of every station (out=folder)
func tour(_a: PackedStringArray) -> void:
	var w: Vector2 = g.get_viewport().get_visible_rect().size
	var mid := w * .5
	await loaded()
	await wait(1.5)
	await station("1 title")
	await drag_by(Vector2(w.x * .3, 0))
	await station("2 title turned")
	mouse(mid, 0)
	await wait(1.)
	mouse(mid, 1)
	mouse(mid, 0)
	while g.mode == g.TITLE:
		await g.get_tree().process_frame
	await wait(.8)
	await station("3 cat runs")
	while g.mode != g.FILM:
		await g.get_tree().process_frame
	await wait(2.)
	await station("4 flight")
	await drag_by(Vector2(-w.x * .25, 20))
	await station("5 flight turned")
	mouse(mid, 0)
	await wait(1.5)
	await station("6 let go")
	key(KEY_SPACE)
	await wait(2.)
	await station("7 slow motion")
	key(KEY_SPACE)
	await wait(1.5)
	await station("8 full speed")
	mouse(mid, 1)
	mouse(mid, 0)
	await wait(1.)
	await station("9 paused")
	var was: float = g.at
	await wait(1.)
	print("moved while paused: ", g.at - was)
	mouse(mid, 1)
	mouse(mid, 0)
	await wait(1.)
	await station("10 goes on")
	if g.opt.has("end"):
		g.seek(g.LAST - 90.)
		await loaded()
		while g.mode == g.FILM:
			await g.get_tree().process_frame
		await wait(2.)
		await station("11 after the end")
	g.get_tree().quit()

func wait(s: float) -> void:
	await g.get_tree().create_timer(s).timeout

func drag_by(d: Vector2) -> void:
	var p: Vector2 = g.get_viewport().get_visible_rect().size * .5
	mouse(p, 1)
	for i in 40:
		await g.get_tree().process_frame
		mouse(p + d * (i + 1) / 40., -1)
	await wait(.4)

func station(n: String) -> void:
	print("%s: place %.0f, yaw %.2f pitch %.2f, paused %s, slow %s, sound at %.2f, %s, %d shown a second, picture is %.2f off, %.1f refreshes each" % [n, g.at, g.yaw, g.pitch, g.paused, g.bullet, g.sound.heard(), g.seen, Engine.get_frames_per_second(), g.warp_.shown.yaw - g.yaw, g.goes])
	await shot(n.replace(" ", "_"))
