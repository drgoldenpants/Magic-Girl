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

# where she is, seen from the eye of the film
func centre(n: float) -> Vector3:
	var n0 := int(clampf(n, 0., 5561.))
	var n1 := mini(5561, n0 + 1)
	var fn := clampf(n, 0., 5561.) - n0
	var jump := 0.
	for e in 3:
		jump += pow(q[n1 * 3 + e] - q[n0 * 3 + e], 2.)
	if sqrt(jump) > .3 * absf(q[n0 * 3 + 2]):
		fn = 0.
	return Vector3(lerpf(q[n0 * 3], q[n1 * 3], fn), lerpf(q[n0 * 3 + 1], q[n1 * 3 + 1], fn), lerpf(q[n0 * 3 + 2], q[n1 * 3 + 2], fn)) / 2500.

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
	var c_ := centre(n)
	var n0 := int(clampf(n, 0., 5561.))
	var n1 := mini(5561, n0 + 1)
	var fn := clampf(n, 0., 5561.) - n0
	var jump := 0.
	for e in 3:
		jump += pow(q[n1 * 3 + e] - q[n0 * 3 + e], 2.)
	if sqrt(jump) > .3 * absf(q[n0 * 3 + 2]):
		fn = 0.
	var l0 := q.size() - 5562 * 2
	var x := c_.x
	var y := c_.y
	var z := c_.z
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

# against the picture as it was recorded, which was turned by a hair. near: what office() needs, where the lens changes with the place round her
func away(n: float, yaw: float, pitch: float, rest := .07, near := PackedFloat64Array()) -> PackedFloat32Array:
	var r := matrix(n, rest, 0.)
	if allowed(n) * rest < 1e-3 and rest > 0.:
		r = turn_y(.002)
	var a := reach(matrix(n, yaw, pitch), near)
	var b := reach(r, near)
	var o := PackedFloat32Array()
	for i in a.size():
		o.append(a[i] - b[i])
	return o

static func reach(m: PackedFloat64Array, near: PackedFloat64Array) -> PackedFloat64Array:
	var b := basis(m)
	if near.is_empty():
		return b
	var q := office(m, near)
	var f := q[16]
	var c := basis(q)
	for i in range(15, 18):
		c[i] = b[i]
	for i in 15:
		c.append(c[i] * f)
	c.append_array([f, f * f, 1. / f])
	return c

static func glide(a: float, b: float, x: float) -> float:
	var t := clampf((x - a) / (b - a), 0., 1.)
	return t * t * t * (t * (t * 6. - 15.) + 10.)

static func _round(a: float, lo: float) -> float:
	return fposmod(a - lo, TAU) + lo

# at the glass tower of the city the eye draws back from her, through the pane and into the offices (OFFICE.cam in scene.js)
# near: her lens as in the film (four times three numbers, its length), her place, [how far off, how high, length] of the lens in there, how far it is that time
# the lens as it is in the end, and its length behind it
static func office(m: PackedFloat64Array, near: PackedFloat64Array) -> PackedFloat64Array:
	var c := PackedFloat64Array([near[0], near[1], near[2], 0, near[3], near[4], near[5], 0, near[6], near[7], near[8], 0, near[9], near[10], near[11], 1])
	var w := mul(c, m)
	var h := [near[13], near[14], near[15]]
	var dx: float = h[0] - w[12]
	var dz: float = h[2] - w[14]
	var hyp := sqrt(dx * dx + dz * dz)
	var k := near[19] * glide(.40, .68, dx / hyp)
	if k <= 0.:
		w.append(near[12])
		return w
	var a0 := _round(atan2(dz, dx), -2.6)
	var l0 := Vector3(-w[8], -w[9], -w[10])
	var a := [a0, hyp, w[13] - h[1], _round(atan2(l0.z, l0.x) - a0, -PI), asin(clampf(l0.y, -1., 1.))]
	var r0 := l0.cross(Vector3.UP).normalized()
	var u0 := r0.cross(l0)
	var x0 := Vector3(w[0], w[1], w[2])
	var ro := atan2(x0.dot(u0), x0.dot(r0)) * (1. - k)
	var b := [a0, near[16], near[17] - h[1], a[3] * .7, -atan2(near[17] - h[1], near[16]) * .8]
	var t := []
	for i in 5:
		t.append(lerpf(a[i], b[i], k))
	var y: float = t[0] + t[3]
	var l := Vector3(cos(t[4]) * cos(y), sin(t[4]), cos(t[4]) * sin(y))
	var r := l.cross(Vector3.UP).normalized()
	var u := r.cross(l)
	var x := r * cos(ro) + u * sin(ro)
	var z := -l
	var v := z.cross(x)
	return PackedFloat64Array([x.x, x.y, x.z, 0, v.x, v.y, v.z, 0, z.x, z.y, z.z, 0, h[0] - cos(t[0]) * t[1], h[1] + t[2], h[2] - sin(t[0]) * t[1], 1, lerpf(near[12], near[18], k)])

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

# does the eye stand in the offices behind the glass wall?
func in_office(n: float, yaw: float, pitch: float, near: PackedFloat64Array) -> bool:
	var p := office(matrix(n, yaw, pitch), near)
	return p[12] < -109.02 and p[12] > -120.2 and p[14] > 126.02 and p[14] < 190. and p[13] > 80.72 and p[13] < 84.1
