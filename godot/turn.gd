extends RefCounted
# The view turned round her while she flies: the same table and the same sums as in the browser game (orbitLive in scene.js).
# Matrices are lists of 16 numbers, column after column, in full precision.

var q: PackedInt32Array
var K := 32
var STEP := 4
var T := 1392
var W0 := 816
var WT := 223
var C0 := 456
var CT := 935

func load_from(path: String) -> void:
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(path))
	for k in ["K", "STEP", "T", "W0", "WT", "C0", "CT"]:
		set(k, int(D[k]))
	var b := Marshalls.base64_to_raw(D.b)
	q.resize(b.size() / 2)
	for i in q.size():
		q[i] = b.decode_s16(i * 2)

static func sstep(a: float, b: float, x: float) -> float:
	x = clampf((x - a) / (b - a), 0., 1.)
	return x * x * (3. - 2. * x)

static func mul(a: PackedFloat64Array, b: PackedFloat64Array) -> PackedFloat64Array:
	var o := PackedFloat64Array()
	o.resize(16)
	for c in 4:
		for r in 4:
			o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
	return o

static func shifted(x: float, y: float, z: float) -> PackedFloat64Array:
	return PackedFloat64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])

static func turn_x(a: float) -> PackedFloat64Array:
	return PackedFloat64Array([1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1])

static func turn_y(a: float) -> PackedFloat64Array:
	return PackedFloat64Array([cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1])

static func turn_z(a: float) -> PackedFloat64Array:
	return PackedFloat64Array([cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

static func round_her(roll: float, rise: float, yaw: float, pitch: float, angle: float) -> PackedFloat64Array:
	var a := sstep(.03, .8, angle)
	var k := a + (sstep(.35, .6, a) - a) * sstep(1.4, 2.9, absf(roll))
	var steep := .42 * tanh(rise / .42)
	return mul(turn_z(-roll * k), mul(turn_x(-rise * k), mul(turn_y(yaw), turn_x(pitch + steep * k))))

func at(o: int, n: int, i: int, j: int, fu: float, t: float) -> float:
	t = clampf(t, 0., n - 1.)
	var a := mini(n - 2, int(t))
	var f := t - a
	var g := lerpf(q[o + a * K + i], q[o + a * K + j], fu)
	var h := lerpf(q[o + (a + 1) * K + i], q[o + (a + 1) * K + j], fu)
	return lerpf(g, h, f) / 16000.

# how much of a turn this picture allows (none into the hole, none when she lands)
static func allowed(n: float) -> float:
	return (1. - sstep(5330., 5384., n)) * (1. - sstep(4896., 4944., n) * (1. - sstep(4984., 5044., n)))

func matrix(n: float, yaw: float, pitch: float) -> PackedFloat64Array:
	var k := allowed(n)
	yaw = (yaw - roundf(yaw / TAU) * TAU) * k
	pitch *= k
	var angle := acos(clampf(cos(yaw) * cos(pitch), -1., 1.))
	if angle < 1e-3:
		return shifted(0, 0, 0)
	var far := sstep(.04, .45, angle)
	var u := fposmod(yaw / TAU + .5, 1.) * K
	var i := int(u) % K
	var j := (i + 1) % K
	var fu := u - int(u)
	var C := 5562 * 3
	var cap := at(C, T, i, j, fu, n / STEP)
	var d := pitch - cap
	var W := .1
	var p := lerpf(pitch, pitch if d < -W else (cap if d > W else pitch - (d + W) * (d + W) / (4. * W)), far)
	var near := 1.
	var t := (n - W0) / STEP
	if t > 0. and t < WT - 1:
		var o := C + T * K
		var h := clampf(pitch / .375 + 2., 0., 4.)
		var a := mini(3, int(h))
		var f := h - a
		var s := WT * K
		p = lerpf(pitch, p + lerpf(at(o + a * s, WT, i, j, fu, t), at(o + (a + 1) * s, WT, i, j, fu, t), f), far)
		near = lerpf(1., lerpf(at(o + (5 + a) * s, WT, i, j, fu, t), at(o + (6 + a) * s, WT, i, j, fu, t), f), far)
	var c := (n - C0) / STEP
	if c > 0. and c < CT - 1:
		var o := C + T * K + 10 * WT * K
		var h := clampf(pitch / .6 + 1., 0., 2.)
		var a := mini(1, int(h))
		var s := CT * K
		near = minf(near, lerpf(1., lerpf(at(o + a * s, CT, i, j, fu, c), at(o + (a + 1) * s, CT, i, j, fu, c), h - a), far))
	var n0 := int(clampf(n, 0., 5561.))
	var n1 := mini(5561, n0 + 1)
	var fn := clampf(n, 0., 5561.) - n0
	var jump := 0.
	for e in 3:
		jump += pow(q[n1 * 3 + e] - q[n0 * 3 + e], 2.)
	if sqrt(jump) > .3 * absf(q[n0 * 3 + 2]):
		fn = 0.
	var l0 := q.size() - 5562 * 2
	var x := lerpf(q[n0 * 3], q[n1 * 3], fn) / 2500.
	var y := lerpf(q[n0 * 3 + 1], q[n1 * 3 + 1], fn) / 2500.
	var z := lerpf(q[n0 * 3 + 2], q[n1 * 3 + 2], fn) / 2500.
	var roll := lerpf(q[l0 + n0 * 2], q[l0 + n1 * 2], fn) / 10000.
	var rise := lerpf(q[l0 + n0 * 2 + 1], q[l0 + n1 * 2 + 1], fn) / 10000.
	var m := mul(shifted(x, y, z), mul(round_her(roll, rise, yaw, p, angle), shifted(-x, -y, -z)))
	if near < 1.:
		m[12] = x + (m[12] - x) * near
		m[13] = y + (m[13] - y) * near
		m[14] = z + (m[14] - z) * near
	return m

# the eighteen numbers that everything in a turned picture follows in a straight line
static func basis(m: PackedFloat64Array) -> PackedFloat64Array:
	var a := acos(clampf((m[0] + m[5] + m[10] - 1.) / 2., -1., 1.))
	var b := PackedFloat64Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10], m[12], m[13], m[14]])
	for i in 3:
		b.append(-(m[i * 4] * m[12] + m[i * 4 + 1] * m[13] + m[i * 4 + 2] * m[14]))
	b.append_array([sstep(.03, .35, a), sstep(.035, .42, a), sstep(.03, .8, a)])
	return b

# against the picture as it was recorded, which was turned by a hair
func away(n: float, yaw: float, pitch: float) -> PackedFloat32Array:
	var a := basis(matrix(n, yaw, pitch))
	var r := matrix(n, .07, 0.)
	if allowed(n) * .07 < 1e-3:
		r = turn_y(.002)
	var b := basis(r)
	var o := PackedFloat32Array()
	for i in 18:
		o.append(a[i] - b[i])
	return o

# which part of the sea this eye sees: [first direction, span, steepest angle, how the rows are spread] (seaView in scene.js)
static func sea(v: PackedFloat64Array, aspect: float) -> PackedFloat32Array:
	var f := Vector3(v[3], v[7], v[11]).normalized()
	var r := Vector3(v[0], v[4], v[8])
	var u := Vector3(v[1], v[5], v[9])
	var w := Vector3(v[3], v[7], v[11]).length()
	r -= f * r.dot(f)
	u -= f * u.dot(f)
	var tx := w / r.length() * 1.04
	var ty := w / u.length() * 1.04
	r = r.normalized()
	u = u.normalized()
	var hd := atan2(f.x, -f.z) if absf(f.y) <= .999 else 0.
	var lo := 9.
	var hi := -9.
	var dm := .05
	var full := false
	for j in 17:
		for i in 17:
			if i % 16 and j % 16 and (i % 4 or j % 4):
				continue
			var d := (f + r * ((i / 8. - 1.) * tx) + u * ((j / 8. - 1.) * ty)).normalized()
			var a := asin(clampf(-d.y, -1., 1.))
			if a < -.05:
				continue
			var z := wrapf(atan2(d.x, -d.z) - hd, -PI, PI)
			lo = minf(lo, z)
			hi = maxf(hi, z)
			dm = maxf(dm, a)
			if a > 1.3:
				full = true
	if full:
		return PackedFloat32Array([hd - PI, TAU, PI / 2. - .004, 1.7])
	return PackedFloat32Array([hd + lo - .12, hi - lo + .24, minf(PI / 2. - .004, dm + .1), 1.7])
