# The objects of the flight as tools/convert.mjs packed them: scene.json says what there is, data/part*.bin holds the numbers (zstd).
class_name Pack
extends RefCounted

var info: Dictionary
var size_of_part: int
var files: Array[FileAccess] = []

func _init() -> void:
	info = JSON.parse_string(FileAccess.get_file_as_string("res://data/scene.json"))
	size_of_part = int(info.part)
	for i in int(info.parts):
		files.append(FileAccess.open("res://data/part%d.bin" % i, FileAccess.READ))

func bytes(e: Array) -> PackedByteArray:
	var at := int(e[0])
	var left := int(e[1])
	var out := PackedByteArray()
	while left > 0:
		var f := files[at / size_of_part]
		f.seek(at % size_of_part)
		var n: int = min(left, size_of_part - at % size_of_part)
		out.append_array(f.get_buffer(n))
		at += n
		left -= n
	return out.decompress(int(e[2]), FileAccess.COMPRESSION_ZSTD)

func mesh(m: Dictionary) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = bytes(m.v).to_vector3_array()
	var flags := 0
	if m.has("c"):
		for i in m.c.size():
			a[Mesh.ARRAY_CUSTOM0 + i] = bytes(m.c[i]).to_float32_array()
			flags |= Mesh.ARRAY_CUSTOM_RGBA_FLOAT << (Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT + i * Mesh.ARRAY_FORMAT_CUSTOM_BITS)
	if m.has("uv1"):
		a[Mesh.ARRAY_TEX_UV] = bytes(m.uv1).to_vector2_array()
	if m.has("uv2"):
		a[Mesh.ARRAY_TEX_UV2] = bytes(m.uv2).to_vector2_array()
	if m.ix != null:
		a[Mesh.ARRAY_INDEX] = bytes(m.ix).to_int32_array()
	var r := ArrayMesh.new()
	r.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, flags)
	return r

func multimesh(shape: ArrayMesh, it: Dictionary) -> MultiMesh:
	var r := MultiMesh.new()
	r.transform_format = MultiMesh.TRANSFORM_3D
	r.use_colors = int(it.st) > 12
	r.use_custom_data = int(it.st) > 16
	r.mesh = shape
	r.instance_count = int(it.n)
	r.buffer = bytes(it.at).to_float32_array()
	return r

func picture(t: Dictionary) -> ImageTexture:
	var four := int(t.ch) == 4
	var f := Image.FORMAT_RGBA8 if four else (Image.FORMAT_RG8 if int(t.ch) == 2 else Image.FORMAT_R8)
	if int(t.fl) == 1:
		f = Image.FORMAT_RGBAF if four else (Image.FORMAT_RGF if int(t.ch) == 2 else Image.FORMAT_RF)
	if t.get("rgbe", false):
		return ImageTexture.create_from_image(Image.create_from_data(int(t.w), int(t.h), false, Image.FORMAT_RGBE9995, bytes(t.at)))
	var i := Image.create_from_data(int(t.w), int(t.h), false, f, bytes(t.at))
	if int(t.fl) == 1 and not t.get("cmp", false):
		i.convert(Image.FORMAT_RGBAH if four else (Image.FORMAT_RGH if int(t.ch) == 2 else Image.FORMAT_RH))
	if t.get("mip", false):
		i.generate_mipmaps()
	return ImageTexture.create_from_image(i)

func points(m: Dictionary) -> ImageTexture:
	return ImageTexture.create_from_image(Image.create_from_data(4096, int(m.pts[0]), false, Image.FORMAT_RGBAF, bytes(m.pts[1])))
