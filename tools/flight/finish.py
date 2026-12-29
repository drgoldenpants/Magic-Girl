"""Finish the continuous flight. The master copies the rendered video exactly.

Run from the repo root. This writes only to the given output folder.
python3 tools/flight/finish.py master work/pieces effects.wav out
python3 tools/flight/finish.py web out/Magic-Delivery-master.mp4 out/film
"""
import argparse
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[2]
CUT = json.loads((ROOT / "src/flight.json").read_text())
FPS, END = CUT["fps"], CUT["frames"]
CHAPTERS = CUT["chapters"]


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-xerror", "-v", "error", "-nostdin", "-y", *args], check=True)


def metadata(path):
    lines = [";FFMETADATA1", "title=" + CUT["title"], "comment=Continuous flight • Magic Girl"]
    for i, chapter in enumerate(CHAPTERS):
        stop = CHAPTERS[i+1]["from"] if i+1 < len(CHAPTERS) else END
        if not chapter["from"] <= chapter["still"] < stop:
            raise ValueError("Chapter picture outside its range")
        lines.extend(["[CHAPTER]", f"TIMEBASE=1/{FPS}", "START=" + str(chapter["from"]),
                      "END=" + str(stop), "title=" + chapter["name"]])
    path.write_text("\n".join(lines) + "\n")


def assemble(pieces, sound, out):
    out.mkdir(exist_ok=True, parents=True)
    master = out / "Magic-Delivery-master.mp4"
    with TemporaryDirectory() as tmp:
        movie = Path(tmp) / "joined.mp4"
        meta = Path(tmp) / "chapters.ffmeta"
        metadata(meta)
        # join_parts verifies the first index and actual packet count of every piece.
        subprocess.run(["bash", ROOT / "tools/join_parts.sh", pieces, sound, movie, str(END)],
                       check=True)
        # Matroska timestamps round to milliseconds. Return to exact 1/30 s ticks.
        ffmpeg("-i", movie, "-f", "ffmetadata", "-i", meta,
               "-map", "0:v:0", "-map", "0:a:0", "-map_metadata", "1", "-map_chapters", "1",
               "-c", "copy", "-video_track_timescale", str(FPS), "-movflags", "+faststart", master)
    print("Archived original segments as", master, master.stat().st_size, "bytes", flush=True)
    return master


def pictures(source, out):
    out.mkdir(exist_ok=True, parents=True)
    # A single decode keeps the previews in lockstep with the video.
    n = len(CHAPTERS)
    select = "+".join("eq(n," + str(c["still"]) + ")" for c in CHAPTERS)
    keys = CUT["artFrames"]
    if len(keys) != 8 or keys != sorted(set(keys)) or keys[0] < 0 or keys[-1] >= END:
        raise ValueError("Invalid art frame sequence")
    views = "+".join("eq(n," + str(n) + ")" for n in keys)
    filt = (
        "[0:v:0]split=2[full][views];"
        f"[views]select='{views}',scale=832:468:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601:out_range=full,tile=2x4[art];"
        f"[full]select='{select}',split=3[cover][strip][sheet];"
        "[cover]trim=end_frame=1,scale=1920:1080:in_color_matrix=bt709:out_color_matrix=bt601:out_range=full[poster];"
        f"[strip]scale=240:135:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601:out_range=full,tile={n}x1[stills];"
        f"[sheet]scale=512:288:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt601:out_range=full,"
        f"tile=3x{(n+2)//3}:padding=4:color=0x0c1a1c[grid]"
    )
    options = []
    for label, name in (("poster", "cover"), ("stills", "scenes"), ("grid", "storyboard"), ("art", "painted-scenes")):
        options.extend(["-map", f"[{label}]", "-frames:v", "1", "-q:v", "2", "-update", "1",
                        out / (name + ".jpg")])
    ffmpeg("-i", source, "-filter_complex", filt, *options)
    for name in ("cover", "scenes", "storyboard", "painted-scenes"):
        if (out / (name+".jpg")).stat().st_size < 3000:
            raise ValueError("Empty picture " + name)


def web(source, out):
    out.mkdir(exist_ok=True, parents=True)
    target = out / "Magic-Delivery.mp4"
    # Keep the web copy below 100 MB: 1080p (the master is 2K), every picture.
    # Give dense landscapes more of the available rate than the dark end card.
    with TemporaryDirectory() as tmp:
        common = ["-i", source, "-map", "0:v:0", "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-preset", "slow",
                  "-profile:v", "high", "-level:v", "4.1", "-refs", "4",
                  "-force_key_frames", ",".join(f"{c['from']/FPS:.6f}" for c in CHAPTERS),
                  "-x264-params", "aq-mode=2:aq-strength=0.85:deblock=-1,-1",
                  "-pix_fmt", "yuv420p", "-b:v", "3990k", "-g", "90", "-r", str(FPS),
                  "-fps_mode", "cfr", "-colorspace", "bt709", "-color_primaries", "bt709",
                  "-color_trc", "bt709", "-color_range", "tv", "-passlogfile", Path(tmp) / "rate"]
        ffmpeg(*common, "-pass", "1", "-an", "-f", "null", "-")
        ffmpeg(*common, "-pass", "2", "-map", "0:a:0", "-c:a", "copy", "-map_metadata", "0",
               "-map_chapters", "0", "-video_track_timescale", str(FPS), "-movflags", "+faststart",
               target)
    if target.stat().st_size >= 100_000_000:
        raise ValueError("Web copy exceeds the branch file budget")
    print("Encoded", target, target.stat().st_size, "bytes", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(dest="mode", required=True)
    master = modes.add_parser("master")
    master.add_argument("pieces", type=Path)
    master.add_argument("sound", type=Path)
    master.add_argument("out", type=Path)
    small = modes.add_parser("web")
    small.add_argument("source", type=Path)
    small.add_argument("out", type=Path)
    args = parser.parse_args()
    if args.mode == "master":
        pictures(assemble(args.pieces, args.sound, args.out), args.out / "film")
    else:
        web(args.source, args.out)
