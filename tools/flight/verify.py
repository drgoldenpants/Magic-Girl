"""Check the finished MP4 clock, decode every picture and sample the whole sound mix."""
import argparse
from fractions import Fraction
import json
from pathlib import Path
import subprocess

import numpy as np

from finish import CHAPTERS, END, FPS, ffmpeg


def require(cond, message):
    if not cond:
        raise ValueError(message)


def probe(path, *args):
    return json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", *args, "-of", "json", path]))


def clock(path, size):
    meta = probe(path, "-show_streams", "-show_chapters", "-show_format")
    v, = [s for s in meta["streams"] if s["codec_type"] == "video"]
    a, = [s for s in meta["streams"] if s["codec_type"] == "audio"]
    print(path, path.stat().st_size, "bytes", flush=True)
    for s in (v, a):
        print(s["codec_name"], s["duration"], "seconds from", s["start_time"], flush=True)
        require(abs(float(s["duration"]) - END/FPS) < .025, "Duration mismatch")
        require(abs(float(s["start_time"])) < .001, "Misaligned stream start")
    require((v["width"], v["height"], v["pix_fmt"], v["codec_name"]) ==
            (*size, "yuv420p", "h264"), "Unexpected picture format")
    require(v.get("color_range") == "tv", "Unexpected color range")
    require(v["color_space"] == v["color_primaries"] == v["color_transfer"] == "bt709",
            "Unexpected color description")
    require(Fraction(v["avg_frame_rate"]) == FPS, "Wrong frame rate")
    require((a["codec_name"], a["channels"], a["sample_rate"]) ==
            ("aac", 2, "44100"), "Unexpected sound format")
    require(len(meta["chapters"]) == len(CHAPTERS), "Incomplete chapter map")
    for actual, chapter in zip(meta["chapters"], CHAPTERS):
        require(abs(float(actual["start_time"]) - chapter["from"]/FPS) < .002,
                "Incorrect chapter time")
        require(actual["tags"]["title"] == chapter["name"], "Incorrect chapter title")
    packets = probe(path, "-select_streams", "v:0", "-show_packets",
                    "-show_entries", "packet=pts_time,dts_time")["packets"]
    require(len(packets) == END, "Wrong number of video packets")
    pts = np.sort([float(p["pts_time"]) for p in packets])
    offset = np.abs(pts-np.arange(END)/FPS)
    require(offset.max() < .00001, f"Presentation time error at {offset.argmax()}")
    require(np.all(np.diff([float(p["dts_time"]) for p in packets]) > 0), "Non-monotone DTS")
    print(f"All {END} timestamps and {len(CHAPTERS)} chapter positions match.", flush=True)


def sound(path):
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-xerror", "-i", path,
                                   "-map", "0:a:0", "-f", "f32le", "-"])
    a = np.frombuffer(pcm, "<f4").reshape(-1, 2)
    expected = round(END/FPS*44100)
    require(abs(len(a)-expected) < 1025 and np.isfinite(a).all(), "Wrong audio length or data")
    rms = np.sqrt((a[:len(a)//4410*4410]**2).reshape(-1, 4410, 2).mean(axis=1))
    require(np.all(rms.max(axis=0) > .01), "Missing channel")
    print("Audio peak and quietest 0.1 s RMS in dBFS",
          np.round(20*np.log10([np.abs(a).max(), max(1e-9, rms.mean(axis=1).min())]), 2))


def inspect_frames(path, pieces, report):
    # Measure the image stream after a full error-checked decode. A reduced copy
    # is enough for finding bad joins and changes in large areas of light.
    w, h = 64, 36
    cmd = ["ffmpeg", "-v", "error", "-xerror", "-i", path, "-map", "0:v:0",
           "-vf", f"scale={w}:{h}:flags=area:in_color_matrix=bt709", "-fps_mode", "passthrough",
           "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    colors, steps, changes, flashes, dark = [], [0.], [], [], []
    ring = np.zeros((FPS, h, w), bool)
    travel = np.zeros((h, w), np.int16)
    order = np.zeros((h, w), np.int8)
    linear = np.arange(256, dtype=np.float32)/255
    linear = np.where(linear <= .04045, linear / 12.92, ((linear+.055)/1.055)**2.4)
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as p:
        while True:
            data = p.stdout.read(w*h*3)
            if not data:
                break
            n = len(colors)
            rgb = np.frombuffer(data, np.uint8).reshape(h, w, 3)
            if n:
                steps.append(float(np.abs(rgb.astype(np.int16)-previous).mean()))
            previous = rgb
            colors.append(rgb.mean(axis=(0, 1)))
            if rgb.max() < 12:
                dark.append(n)
            # The project's flash.py turning-point measurement, streamed in a ring buffer.
            lum = linear[rgb] @ np.array([.2126, .7152, .0722], np.float32)
            if not n:
                lo, hi = lum, lum
            lo, hi = np.minimum(lo, lum), np.maximum(hi, lum)
            up = (lum-lo >= .1) & (order <= 0) & (lo < .8)
            down = (hi-lum >= .1) & (order >= 0) & (lum < .8)
            turn = up | down
            order[up], order[down] = 1, -1
            lo, hi = np.where(turn, lum, lo), np.where(turn, lum, hi)
            travel -= ring[n % FPS]
            travel += turn
            ring[n % FPS] = turn
            changes.append(float(turn.mean()))
            flashes.append(float((travel > 6).mean()))
        require(p.wait() == 0 and len(colors) == END, "Incomplete picture decode")
    steps = np.array(steps)
    joins = sorted(int(f.stem.split("_")[0]) for f in pieces.glob("*_V.mkv")) if pieces else []
    scores = [(i, float(steps[i]), float(steps[i]/max(.25, np.median(steps[i-5:i+6]))))
              for i in joins if 5 < i < END-5]
    scores.sort(key=lambda x: -x[2])
    print("Decoded frames", len(colors), "completely dark frames", dark[:30])
    print("Most pronounced joins (frame, mean difference, relative to neighbors)",
          [(i, round(d, 2), round(q, 2)) for i, d, q in scores[:8]])
    print("Largest frame changes", sorted(range(END), key=lambda i: -steps[i])[:15])
    print("Highest share with >6 luminance reversals in 1s", round(max(flashes), 4), "at",
          np.argmax(flashes), "forest", round(max(flashes[975:1200]), 4), flush=True)
    # In ENDLET.LAST_ the lettering, coat and eyes fade at END-4, -3 and -1.
    # The moment each disappears below 12/255 can vary with the encoder.
    require(len(dark) <= 6 and dark == list(range(END-len(dark), END)),
            "Unexpected black frames outside the final title fade")
    high = np.flatnonzero(np.array(flashes) > .25)
    if len(high):
        runs = np.split(high, np.flatnonzero(np.diff(high)>1)+1)
        print("Review high-motion ranges", [(int(g[0]), int(g[-1])) for g in runs])
    if report:
        report.mkdir(exist_ok=True, parents=True)
        data = np.column_stack((np.arange(END), colors, steps, changes, flashes))
        np.savetxt(report/"frames.csv", data, delimiter=",", fmt=["%d"]+["%.5f"]*6,
                   header="frame,red,green,blue,mean_step,turn_share,repeated_turn_share")
        (report/"joins.json").write_text(json.dumps(scores, indent=2))
        for name, first, stride in [("wood", 1048, 8), ("landing", 4915, 12),
                                    ("title", 5352, 13), ("storm", 2385, 17),
                                    ("trees", 404, 3), ("climb", 4688, 1)]:
            ffmpeg("-ss", f"{first/FPS:.6f}", "-i", path, "-vf",
                   f"select='not(mod(n,{stride}))',scale=384:216:in_color_matrix=bt709,tile=4x4:padding=2",
                   "-frames:v", "1", "-q:v", "2", "-update", "1", report/(name+".jpg"))


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("movie", type=Path)
    args.add_argument("--pieces", type=Path)
    args.add_argument("--report", type=Path)
    args.add_argument("--size", default="1920x1080")
    cfg = args.parse_args()
    clock(cfg.movie, tuple(map(int, cfg.size.split("x"))))
    sound(cfg.movie)
    inspect_frames(cfg.movie, cfg.pieces, cfg.report)
