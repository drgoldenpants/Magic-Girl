extends Node
# The sound of the film and the two tunes around it, as in the browser game (Sound and Tunes in controls.js).
# The film's clock runs evenly and is only drawn towards the sound that is heard. The tunes have a clock of their own: pausing never touches the film's place.

const RATE := 44100.
const BEAT := .6447                 # seconds of a beat
const GRID := .203                  # where the first one lies in the film's sound
const SLOWED := .7                  # slow motion: speed of the music
const PHRASE := 32 * BEAT           # and how far it may run ahead of the pictures
const LONG := 185.4
const TUNES := {"farm": [.5, 32 * 4 * BEAT, 1.25, 1.6], "pause": [.5, 16 * 4 * BEAT, 1.15, .4]}   # start of the loop, its length, loudness, how long it takes to come up

var streams := {}
var skip := {}
var ready_ := false
var mute := false
var tune := ""                      # what fits the moment
var now: Dictionary = {}            # the tune that is heard
var phrase := 0
var voices: Array[Dictionary] = []  # {p, gain, to, by, kill}: each start and stop is a short ramp
var on := false
var rate := 1.
var node: Dictionary = {}           # the film's voice
var work: Thread

func _ready() -> void:
	process_mode = PROCESS_MODE_ALWAYS
	work = Thread.new()
	work.start(_decode)

# as plain samples: only so a loop is exact to the sample
func _decode() -> void:
	for n in ["farm", "pause", "flight"]:
		var m: AudioStreamMP3 = AudioStreamMP3.load_from_file("res://music/%s.mp3" % n) if FileAccess.file_exists("res://music/%s.mp3" % n) else load("res://music/%s.mp3" % n)
		var l := m.get_length()
		var play := m.instantiate_playback()
		play.start(0.)
		var f := play.mix_audio(44100. / AudioServer.get_mix_rate(), int(ceil(l * RATE)))
		var b := PackedByteArray()
		b.resize(f.size() * 4)
		for i in f.size():
			b.encode_s16(i * 4, clampi(roundi(f[i].x * 32767.), -32768, 32767))
			b.encode_s16(i * 4 + 2, clampi(roundi(f[i].y * 32767.), -32768, 32767))
		var w := AudioStreamWAV.new()
		w.format = AudioStreamWAV.FORMAT_16_BITS
		w.stereo = true
		w.mix_rate = int(RATE)
		w.data = b
		# the encoder puts a little silence in front; whether it is still there shows in the length
		var own: float = LONG if n == "flight" else TUNES[n][1] + 1.
		skip[n] = 1105. / RATE if l - own > .015 else 0.
		if n != "flight":
			w.loop_mode = AudioStreamWAV.LOOP_FORWARD
			w.loop_begin = int((TUNES[n][0] + skip[n]) * RATE)
			w.loop_end = int((TUNES[n][0] + skip[n] + TUNES[n][1]) * RATE)
		streams[n] = w
	(func() -> void:
		work.wait_to_finish()
		ready_ = true
		if tune != "":
			_start(now.get("film", -1.))).call_deferred()

func _voice(n: String, from: float, gain: float, rise: float, pitch := 1.) -> Dictionary:
	var p := AudioStreamPlayer.new()
	p.stream = streams[n]
	p.pitch_scale = pitch
	p.volume_linear = 0.
	add_child(p)
	p.play(maxf(from, 0.))
	var v := {"p": p, "from": maxf(from, 0.), "gain": 0., "to": gain, "by": gain / maxf(rise, .002), "kill": false}
	voices.append(v)
	return v

func _let_go(v: Dictionary, fade: float) -> void:
	v.to = 0.
	v.by = maxf(v.gain, .01) / maxf(fade, .002)
	v.kill = true

func _process(dt: float) -> void:
	AudioServer.set_bus_mute(0, mute)
	for v in voices.duplicate():
		v.gain = move_toward(v.gain, v.to, v.by * dt)
		v.p.volume_linear = v.gain
		if v.kill and v.gain <= 0.:
			v.p.queue_free()
			voices.erase(v)

# film: place in the film's sound where it was held; the tune takes over its beat there
func want(n: String, fade := .4, film := -1.) -> void:
	if n == tune:
		return
	tune = n
	if now.has("v"):
		_let_go(now.v, fade)
	now = {"film": film}
	if n != "" and ready_:
		_start(film)

func _start(film: float) -> void:
	var t: Array = TUNES[tune]
	var lead := 0. if film < 0. else fposmod(GRID - film, BEAT)
	var part := 0
	if tune == "pause": # every pause goes on with the next phrase
		part = phrase % 4
		phrase += 1
	now = {"v": _voice(tune, t[0] + skip[tune] + part * t[1] / 4. - minf(lead, .45), t[2], t[3])}

func tempo() -> float:
	return rate if rate >= 1. else SLOWED + (1. - SLOWED) * clampf((rate - .25) / .75, 0., 1.)

func play(at: float) -> void:
	want("", .4)
	stop()
	on = true
	if ready_:
		node = _voice("flight", at + skip.flight, 1., .002 if at < .01 else .018, tempo())
	
func stop(fade := .018) -> void:
	on = false
	if not node.is_empty():
		_let_go(node, fade)
		node = {}

# film seconds heard now, -1: nothing is heard
func heard() -> float:
	if not on or node.is_empty() or not node.p.playing:
		return -1.
	if node.p.get_playback_position() < node.from + .005: # not yet under way
		return -1.
	return node.p.get_playback_position() - skip.flight + AudioServer.get_time_since_last_mix() * node.p.pitch_scale - AudioServer.get_output_latency() * node.p.pitch_scale

# slow motion: the same music goes on, only slower. It runs ahead of the pictures and now and then goes back a whole phrase; at full speed it is taken up again at the place of the picture
func pace(r: float, film: float) -> void:
	if node.is_empty():
		rate = r
		return
	if r == rate:
		if r < 1.:
			var h := heard()
			var d := h - film
			if h > 0. and (d >= PHRASE or h > LONG - 2. and d > 1.):
				_take_up(maxf(0., h - PHRASE), .12)
		return
	rate = r
	if r == 1.:
		_take_up(film, .3)
	else:
		node.p.pitch_scale = tempo()

func _take_up(at: float, fade: float) -> void:
	_let_go(node, fade)
	node = _voice("flight", at + skip.flight + AudioServer.get_output_latency(), 1., fade, tempo())
