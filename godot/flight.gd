extends Node
# Magic Delivery for Godot: the whole game. The flight lies in flight/ in pieces (tools/record.mjs, tools/pack.mjs); each is played by a Stage of its own, the next one is loaded while the one before it is seen.
# What the hand can do is the same as in the browser game (controls.js, flight.js).

const Stage := preload("res://stage.gd")
const Turn := preload("res://turn.gd")
const Sound := preload("res://sound.gd")
const Warp := preload("res://warp.gd")
const LAST := 5561.
const IDLE0 := 240.                 # "lead": here the cat starts to run, and 46 pictures later the film begins
const LEAD := 46.
const SLOW := .25
const CUT := [0, 502, 701, 1169, 1608, 1956, 2385, 2669, 3476, 4168, 4737, 4970]
const LEVELS := [540, 630, 720, 810, 900, 1080, 1260, 1440, 2160]

enum {TITLE, RUNUP, FILM, END}

var opt := {}
var rd: RenderingDevice
var turner := Turn.new()
var sound: Sound
var pieces := []                    # [{dir, first, last}]
var title := {}                     # {dir, pictures}
var inside := {}
var stages := {}                    # "0265/turned" -> Stage
var queue: Array[String] = []
var work: Thread
var loading := ""
var fresh: Stage                    # came out of the thread, its last steps are still to be done
var high := 720                     # lines of the picture as it is painted

var mode := TITLE
var at := 0.                        # place in the film, in pictures (30 a second)
var wind := 0.                      # picture of the start screen
var asked := false                  # wants to begin, but something is still loading
var paused := false
var waiting := false
var yaw := 0.
var pitch := 0.
var swing := {}                     # the view turned by hand: {want} or {home} or {round}
var bullet := false
var warp := {}
var drag := {}
var moved := false
var seen := ""
var shown_at := -1.

var picture: TextureRect
var image := Texture2DRD.new()
var old: TextureRect                # the last picture of what was before, fading away
var old_image: RID
var old_tex := Texture2DRD.new()
var fade := 0.
var fade_by := 0.
var bar: ColorRect
var fill: ColorRect
var small: Label
var slowly: Label
var slow_box: PanelContainer
var says: Label
var hint := 0.
var tester: RefCounted

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var q := a.split("=", true, 1)
		opt[q[0]] = q[1] if q.size() > 1 else "1"
	rd = RenderingServer.get_rendering_device()
	turner.load_from("res://data/turn.json")
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://flight/pieces.json"))
	pieces = D.pieces
	title = D.get("title", {})
	inside = D.get("inside", {})
	high = int(opt.get("h", "0"))
	if high == 0:
		high = _best()
	warp_ = Warp.new()
	warp_.turner = turner
	warp_.load_eyes("res://flight/eye.json")
	_furniture()
	sound = Sound.new()
	add_child(sound)
	sound.want("farm")
	if title.is_empty():
		mode = FILM
		at = float(pieces[0].first)
		paused = true
	if opt.has("from"):
		mode = FILM
		at = float(opt.from)
		paused = opt.has("still")
		if not paused:
			_sound_from()
	_wish()
	if opt.has("try"):
		tester = load("res://flight_test.gd").new()
		tester.go(self, str(opt.try))

func _best() -> int:
	return 720

func _furniture() -> void:
	var back := ColorRect.new()
	back.color = Color("151d17")
	back.set_anchors_preset(Control.PRESET_FULL_RECT)
	back.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(back)
	picture = TextureRect.new()
	old = TextureRect.new()
	for p in [picture, old]:
		p.set_anchors_preset(Control.PRESET_FULL_RECT)
		p.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		p.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		p.flip_v = true
		p.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		p.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(p)
	picture.texture = image
	old.texture = old_tex
	old.visible = false
	bar = ColorRect.new()
	bar.color = Color("10221cc4")
	fill = ColorRect.new()
	fill.color = Color("fff3bd")
	bar.add_child(fill)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bar)
	small = _label(14)
	small.text = "This demo is continually being improved. Check back for updates."
	slow_box = PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color("10221cb8")
	sb.set_corner_radius_all(24)
	sb.set_content_margin_all(10)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.set_border_width_all(1)
	sb.border_color = Color("fff9d84a")
	slow_box.add_theme_stylebox_override("panel", sb)
	slowly = Label.new()
	slowly.add_theme_font_size_override("font_size", 14)
	slowly.add_theme_color_override("font_color", Color("fff4cf"))
	slow_box.add_child(slowly)
	slow_box.mouse_filter = Control.MOUSE_FILTER_STOP
	slow_box.gui_input.connect(func(ev: InputEvent) -> void:
		if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
			slow_motion()
			slow_box.accept_event())
	add_child(slow_box)
	says = _label(13)
	says.visible = opt.has("speed")

func _label(px: int) -> Label:
	var l := Label.new()
	l.add_theme_font_size_override("font_size", px)
	l.add_theme_color_override("font_color", Color("fff9e8"))
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, .8))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(l)
	return l

func _layout(progress: float) -> void:
	var w := get_viewport().get_visible_rect().size
	var l := clampf(w.x * .24, 155., 330.)
	bar.position = Vector2((w.x - l) / 2., w.y - maxf(w.y * .07, 48.) - 4.)
	bar.size = Vector2(l, 4)
	fill.size = Vector2(l * clampf(progress, .015, 1.), 4)
	bar.visible = progress < 1.
	small.visible = progress < 1. and mode == TITLE
	small.size = Vector2(w.x, 20)
	small.position = Vector2(0, bar.position.y + 14)
	slowly.text = ("Full speed" if bullet else "Slow motion") + "    Space"
	slow_box.reset_size()
	slow_box.position = w - slow_box.size - Vector2(20, 20)
	slow_box.visible = mode == FILM and not paused and (hint > 0. or bullet)
	says.size = Vector2(w.x, 20)
	says.position = Vector2(0, 8)

# ---------- the pieces

func piece_at(n: float) -> int:
	for i in pieces.size():
		if n < float(pieces[i].last) or i == pieces.size() - 1:
			return i
	return 0

func _names() -> Array[String]:
	var L: Array[String] = []
	if mode == TITLE or mode == RUNUP:
		L.append(str(title.dir) + "/film")
		L.append(str(title.dir) + "/turned")
		L.append(str(title.lead) + "/film")
	var i := piece_at(at) if mode == FILM else 0
	_both(L, i)
	if _has_inside(i):
		L.append(str(inside.dir) + "/inside")
	if i + 1 < pieces.size():
		_both(L, i + 1)
		if _has_inside(i + 1):
			L.append(str(inside.dir) + "/inside")
	elif not title.is_empty():
		L.append(str(title.dir) + "/film")
	return L

func _both(L: Array[String], i: int) -> void:
	L.append(str(pieces[i].dir) + "/film")
	if pieces[i].get("turned", true):
		L.append(str(pieces[i].dir) + "/turned")

func _has_inside(i: int) -> bool:
	return not inside.is_empty() and float(inside.first) < float(pieces[i].last) and float(inside.last) > float(pieces[i].first)

# what should lie ready now; what is no longer needed is given back
func _wish() -> void:
	var L := _names()
	queue.clear()
	for n in L:
		if not stages.has(n) and n != loading:
			queue.append(n)
	if loading == "" and fresh == null:
		for n in stages.keys():
			if n not in L and n != seen and n != job.get("name", ""):
				leaving.append(stages[n])
				stages.erase(n)

func _load(n: String) -> void:
	var s := Stage.new()
	s.turner = turner
	s.load_from("res://flight/" + n.get_base_dir(), Vector2i(high * 16 / 9, high), n.get_file(), "res://flight/flight.bin")
	fresh = s

var leaving: Array[Stage] = []           # no longer needed, given back bit by bit
func _keep_loading() -> void:
	if not leaving.is_empty() and leaving[0].fade_out(1.):
		leaving.pop_front()
	if fresh != null:
		if work and work.is_started():
			if work.is_alive():
				return
			work.wait_to_finish()
		fresh.yaw = yaw
		if fresh.settle(3.) and fresh.get_ready(_first_of(fresh), 2.) and _rehearse():
			for n in fresh.notes:
				print("NOTE ", loading, " ", fresh.notes[n], "x ", n)
			stages[loading] = fresh
			fresh = null
			loading = ""
			_wish()
	elif loading == "" and not queue.is_empty():
		loading = queue.pop_front()
		work = Thread.new()
		work.start(_load.bind(loading))

func _first_of(s: Stage) -> float:
	return clampf(at, s.first, s.first + s.count - 1) if mode == FILM else float(s.first)

# The first picture of a recording is painted once where nobody sees it, a little in each refresh: what the card meets for the first time takes long
var rehearsing := false
var spare := 1.                     # the share of the time left for the picture on the screen
func _rehearse() -> bool:
	if seen == "":
		return true
	if not rehearsing:
		rehearsing = true
		fresh.begin(_first_of(fresh))
	spare = .7
	if fresh.advance(budget * .3):
		rehearsing = false
		spare = 1.
		return true
	return false

func _exit_tree() -> void:
	if work and work.is_started():
		work.wait_to_finish()

# ---------- every picture

func _process(dt: float) -> void:
	_keep_loading()
	dt = minf(dt, .2)
	hint -= dt
	var first_here: bool = stages.has(str(title.get("dir", "")) + "/film") if mode == TITLE else true
	if mode == TITLE and first_here:
		wind = fmod(wind + dt * 30., float(title.pictures))
		if asked and stages.has(str(title.lead) + "/film") and stages.has(str(pieces[0].dir) + "/film") and swing.is_empty():
			asked = false
			_dissolve(.25)
			mode = RUNUP
			wind = IDLE0
			sound.want("", 1.1)
	elif mode == RUNUP:
		wind += dt * 30.
		if wind >= IDLE0 + LEAD:
			mode = FILM
			at = wind - IDLE0 - LEAD
			hint = 7.
			_wish()
			_sound_from()
	elif mode == FILM and not paused and not waiting:
		var r := rate_at(at)
		var step := dt * r
		sound.pace(r, at / 30.)
		var h := sound.heard() if r == 1. else -1.
		var off := h - at / 30. - step if h >= 0. else 0.
		at += (step + off if off > .6 else step * (1. + clampf(off * 1.2, -.07, .10))) * 30.
		if at >= LAST:
			_over()
	_swing(dt)
	_show(dt)
	if says.visible:
		_numbers(dt)
	_layout(_progress())

var count_ := [0., 0, 0]
func _numbers(dt: float) -> void:
	count_[0] += dt
	count_[1] += 1
	if count_[0] < .5:
		return
	says.text = "%d lines   screen %.0f/s   painted %.0f/s   place %d   %s" % [high, count_[1] / count_[0], (painted - count_[2]) / count_[0], at, seen]
	count_ = [0., 0, painted]

func _progress() -> float:
	if seen != "" and not waiting and not asked:
		return 1.
	var L := _names()
	var need := mini(L.size(), 4)
	var c := 0.
	for i in need:
		if stages.has(L[i]):
			c += 1.
		elif loading == L[i]:
			c += .4
	return minf(c / need, .97)

func _over() -> void:
	sound.stop()
	bullet = false
	warp = {}
	swing = {}
	yaw = 0.
	pitch = 0.
	if title.is_empty():
		at = LAST
		paused = true
		return
	_dissolve(.6)
	mode = TITLE
	wind = 0.
	at = 0.
	sound.want("farm")
	_wish()

func _sound_from() -> void:
	sound.rate = rate_at(at)
	sound.play(at / 30.)

# which recording shows this moment, seen like this; "" while it is not there yet
func _stage_for(n: float) -> String:
	var turned := absf(yaw) > 1e-4 or absf(pitch) > 1e-4 or not swing.is_empty() and not swing.has("home")
	var s := ""
	if mode == TITLE:
		s = str(title.dir) + ("/turned" if turned else "/film")
	elif mode == RUNUP:
		return str(title.lead) + "/film"
	else:
		var i := piece_at(n)
		if turned and (Turn.allowed(n) < 1e-3 or not pieces[i].get("turned", true)):
			turned = false
		s = str(pieces[i].dir) + ("/turned" if turned else "/film")
		if turned and _has_inside(i) and n >= float(inside.first) and n <= float(inside.last):
			var q := str(inside.dir) + "/inside"
			if stages.has(q) and stages[q].is_inside(n, yaw, pitch):
				return q
	if not stages.has(s) and turned: # the film's own view until the other is there
		s = s.replace("/turned", "/film")
	return s if stages.has(s) else ""

# A picture is painted over as many refreshes as it needs (job); at every refresh the last finished one is brought to where the eye is now (warp.gd).
var warp_: Warp
var job := {}
var goes := 1.                      # refreshes a picture takes, on average
var budget := 9.
var turning := Vector2.ZERO           # how fast the view turns, yaw and pitch a second
var looked := Vector2.ZERO
const REACH := .2                    # how far a finished picture may be turned on, in radians
var behind := Vector2.ZERO
var painted := 0                    # finished pictures, for the numbers on F3
var skipped := 0
func _show(dt: float) -> void:
	var beat := 1. / maxf(DisplayServer.screen_get_refresh_rate(), 30.)
	budget = clampf(budget * .94 if dt > beat * 1.5 else budget + .04, beat * 300., beat * 1000. - 3.)
	var now := Vector2(yaw, pitch)
	var by := now - looked
	by.x = wrapf(by.x, -PI, PI)
	turning = turning.lerp(by / maxf(dt, .001), 1. - exp(-dt * 25.)) if by.length() < .5 else Vector2.ZERO
	looked = now
	var eye: String = ["title", "lead", "film", "film"][mode]
	var t := wind if mode == TITLE or mode == RUNUP else at
	if job.is_empty():
		var going: bool = mode != FILM or not (paused or waiting)
		# looking ahead, a picture that is a little old only has to grow; one from ahead of its time would lack its edges. Looking back it is the other way round
		var back := .5 - .5 * cos(yaw * Turn.allowed(t))
		var ahead := beat * 30. * goes * 2. * smoothstep(.5, .9, back) * rate_at(at) if going and mode == FILM else 0.
		var n := t + ahead
		if mode == FILM:
			n = minf(n, LAST)
		elif mode == TITLE:
			n = minf(n, float(title.pictures))
		else:
			n = minf(n, IDLE0 + LEAD)
		if going or warp_.shown.is_empty() or warp_.shown.eye != eye or absf(warp_.shown.n - n) > 1e-3 or absf(warp_.shown.yaw - yaw) + absf(warp_.shown.pitch - pitch) > 1e-4 or seen != _stage_for(n):
			var s := _stage_for(n)
			if s == "":
				if mode == FILM and not waiting:
					waiting = true
					sound.stop()
				_wish_soon()
			else:
				if waiting:
					waiting = false
					if not paused:
						_sound_from()
				# painted for where the view will be in the middle of the time it is on the screen
				var to := Vector2(yaw, pitch)
				if s.ends_with("/turned") and not (swing.has("home") and absf(yaw) < .02):
					to += (turning * beat * goes * 1.5).limit_length(.4)
					to.y = clampf(to.y, -.5, .6)
				stages[s].yaw = to.x
				stages[s].pitch = to.y
				stages[s].begin(n)
				job = {"name": s, "eye": eye, "n": n, "yaw": to.x, "pitch": to.y, "goes": 0}
	if not job.is_empty():
		var s: Stage = stages[job.name]
		job.goes += 1
		if s.advance(budget * spare):
			warp_.take(s, job.eye, job.n, job.yaw, job.pitch)
			goes = lerpf(goes, job.goes, .2)
			painted += 1
			if seen != job.name:
				seen = job.name
				job = {}
				_wish()
			job = {}
	if warp_.shown.is_empty():
		return
	var w := Vector2(get_window().size)
	var wide := maxf(w.x, w.y * 16. / 9.)
	var was := warp_.out
	# a picture may only be stretched so far before it smears: with a very quick hand the view comes after a moment later, and then closes up softly
	var far := Vector2(wrapf(warp_.shown.yaw - yaw, -PI, PI), warp_.shown.pitch - pitch)
	var must := far - far.limit_length(REACH)
	if must.length() > behind.length():
		behind = must
	else:
		behind = must + (behind - must) * exp(-dt / .07)
	warp_.show(Vector2i(maxi(roundi(wide), 64), maxi(roundi(wide * 9. / 16.), 36)), t if warp_.shown.eye == eye else warp_.shown.n, yaw + behind.x, pitch + behind.y)
	if was != warp_.out:
		image.texture_rd_rid = warp_.out
	shown_at = t
	if fade > 0.:
		fade = maxf(fade - dt * fade_by, 0.)
		old.modulate.a = fade * fade * (3. - 2. * fade)
		old.visible = fade > 0.

var soon := 0
func _wish_soon() -> void:
	soon += 1
	if soon % 20 == 1:
		_wish()

# the picture that is seen now stays for a moment and fades into what comes
func _dissolve(seconds: float) -> void:
	if not warp_.out.is_valid():
		return
	if old_image.is_valid():
		old_tex.texture_rd_rid = RID()
		rd.free_rid(old_image)
	var f := rd.texture_get_format(warp_.out)
	old_image = rd.texture_create(f, RDTextureView.new())
	rd.texture_copy(warp_.out, old_image, Vector3(), Vector3(), Vector3(f.width, f.height, 1), 0, 0, 0, 0)
	old_tex.texture_rd_rid = old_image
	fade = 1.
	fade_by = 1. / seconds
	old.modulate.a = 1.
	old.visible = true

# ---------- the view in the hand

func _swing(dt: float) -> void:
	if swing.is_empty():
		return
	if swing.has("home"):
		swing.t += dt * 30. / swing.len
		if swing.t >= 1.:
			swing = {}
			yaw = 0.
			pitch = 0.
			return
		var k: float = (1. - swing.t) * (1. - swing.t) * (1. + 2. * swing.t)
		yaw = swing.home.x * k
		pitch = swing.home.y * k
	elif swing.has("round"): # slow motion: the eye goes round her by itself
		swing.round += (.45 - swing.round) * (1. - exp(-dt / .5))
		yaw += swing.round * dt
		pitch += (.1 - pitch) * (1. - exp(-dt / 1.5))
	else:
		var k := 1. - exp(-dt / .05)
		yaw += (swing.want.x - yaw) * k
		pitch += (swing.want.y - pitch) * k

func _home() -> void:
	if swing.is_empty() or swing.has("home"):
		return
	yaw = atan2(sin(yaw), cos(yaw))
	swing = {"home": Vector2(yaw, pitch), "t": 0., "len": 14. + 13. * minf(1., Vector2(yaw, pitch).length() / PI)}

func _let_go() -> void:
	if mode == TITLE or paused:
		return
	if bullet:
		swing = {"round": 0.}
	else:
		_home()

func rate_at(n: float) -> float:
	if warp.is_empty():
		return 1.
	var x := clampf((n - warp.from) / warp.len, 0., 1.)
	return warp.to if x == 1. else sqrt(maxf(warp.was * warp.was + (warp.to * warp.to - warp.was * warp.was) * x, .0025))

func slow_motion() -> void:
	if mode != FILM or paused:
		return
	bullet = not bullet
	warp = {"from": at, "len": 8. if bullet else 12., "was": rate_at(at), "to": SLOW if bullet else 1.}
	if not swing.has("want"):
		if bullet:
			swing = {"round": 0.}
		else:
			_home()

func toggle() -> void:
	match mode:
		TITLE:
			asked = not asked
			if asked:
				_home()
		FILM:
			paused = not paused
			if paused:
				sound.want("pause", .4, at / 30. if sound.rate == 1. else -1.)
				sound.stop(.45)
				if swing.has("home") or swing.has("round"):
					swing = {"want": Vector2(yaw, pitch)}
			else:
				sound.want("", .4)
				_home()
				if bullet:
					swing = {"round": 0.}
				_sound_from()

func seek(n: float) -> void:
	if mode != FILM:
		return
	at = clampf(n, 0., LAST)
	warp = {"from": 0., "len": 1., "was": SLOW, "to": SLOW} if bullet else {}
	_wish()
	if not paused:
		_sound_from()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		if ev.pressed:
			drag = {"at": ev.position, "yaw": yaw, "pitch": pitch}
			moved = false
		elif not drag.is_empty():
			drag = {}
			if moved:
				_let_go()
			else:
				toggle()
	elif ev is InputEventMouseMotion:
		if mode == FILM:
			hint = maxf(hint, 1.6)
		if drag.is_empty() or mode == RUNUP:
			return
		var d: Vector2 = ev.position - drag.at
		if not moved:
			if d.length() < 3.:
				return
			moved = true
			drag.yaw = yaw
			drag.pitch = pitch
		var w := get_viewport().get_visible_rect().size
		swing = {"want": Vector2(drag.yaw - d.x * TAU / w.x, clampf(drag.pitch - d.y * 2. / w.y, -.75, .75))}
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		match ev.keycode:
			KEY_SPACE:
				if mode == FILM and not paused:
					slow_motion()
				else:
					toggle()
			KEY_ENTER, KEY_K:
				toggle()
			KEY_F, KEY_F11:
				var full := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN
				DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if full else DisplayServer.WINDOW_MODE_FULLSCREEN)
			KEY_F3:
				says.visible = not says.visible
			KEY_M:
				sound.mute = not sound.mute
			KEY_ESCAPE:
				if DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN:
					DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED)
				else:
					get_tree().quit()
			KEY_HOME:
				seek(0.)
			KEY_END:
				seek(5532.)
			KEY_LEFT, KEY_RIGHT:
				var on: bool = ev.keycode == KEY_RIGHT
				if ev.shift_pressed:
					var to := 5532. if on else 0.
					for c in CUT:
						if on and c > at + 4 and to == 5532.:
							to = c
						elif not on and c < at - 5:
							to = c
					seek(to)
				else:
					seek(at + (150. if on else -150.))
