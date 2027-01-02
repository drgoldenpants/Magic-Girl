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
