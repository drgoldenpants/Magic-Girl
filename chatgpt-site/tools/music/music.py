#!/usr/bin/env python3
"""
Two original instrumental loops for the "Magic Delivery" website.

    python music.py pause <outdir>    16 bars, storybook chamber piece -> pause.mp3
    python music.py farm  <outdir>    32 bars, warm lo-fi              -> farm.mp3

Everything is synthesised with numpy/scipy; there are no samples. Seeds are fixed,
so each run gives the same audio.

Timing : 1 beat = 0.6447 s, 4/4, 44100 Hz stereo, E major.
Looping: every buffer is CIRCULAR. Notes, filters, tape wobble and reverb all wrap
         from the end of the loop into its start, so the loop is seamless by design.
MP3    : [last 0.5 s of loop][full loop][first 0.5 s of loop];
         play with loopStart = 0.5, loopEnd = 0.5 + loop length.
"""
import os
import re
import subprocess
import sys
from functools import lru_cache

import numpy as np
from scipy.fft import irfft, next_fast_len, rfft, rfftfreq
from scipy.ndimage import map_coordinates, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, freqz, resample_poly, sosfilt

SR = 44100
BEAT = 0.6447
PAD = 0.5                      # seconds of pre-roll and post-roll in the MP3
TAU = 2 * np.pi

LAME_SCALE = 0.95              # LAME turns CBR <= 128 kbit/s down by this factor; undone before encoding

PIECES = {
    # swing = where the off-beat 8th falls inside the beat (0.5 = straight)
    "pause": dict(bars=16, swing=0.55, seed=1101, lufs=-20.0, kbps=128),
    "farm":  dict(bars=32, swing=0.59, seed=2202, lufs=-21.0, kbps=112),
}


# =====================================================================
# 1. SCORE
# =====================================================================
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def midi(name):
    m = re.fullmatch(r"([A-G])([#b]?)(\d)", name)
    return 12 * (int(m[3]) + 1) + STEP[m[1]] + {"": 0, "#": 1, "b": -1}[m[2]]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


class Score:
    """A flat list of (instrument, beat, length in beats, midi, velocity, pan)."""

    def __init__(self):
        self.notes = []

    def add(self, inst, beat, dur, m, vel, pan=0.0):
        self.notes.append((inst, beat, dur, midi(m) if isinstance(m, str) else m, vel, pan))

    def line(self, inst, bar, text, vel, pan=0.0):
        """One bar (1-based) of melody, 'E5:.5 r:1 ...'; a trailing ! or ? = louder/softer."""
        t = 0.0
        for tok in text.split():
            name, d = tok.split(":")
            acc = {"!": 1.15, "?": 0.75}.get(d[-1], 1.0)
            d = float(d.rstrip("!?"))
            if name != "r":
                self.add(inst, (bar - 1) * 4 + t, d, name, vel * acc, pan)
            t += d
        assert abs(t - 4) < 1e-9, f"bar {bar} of {inst} has {t} beats"


def compose_pause():
    """A (1-4)  A' (5-8)  B (9-12)  A'' (13-16)."""
    s = Score()
    # --- harmony: two half-bar slots per bar -> pizzicato voicing, low to high
    P = {
        "E69":   "G#3 C#4 E4", "E6b": "G#3 B3 E4",  "C#m9": "G#3 B3 E4",  "C#m": "G#3 C#4 E4",
        "F#m7":  "A3 C#4 E4",  "B9":  "A3 D#4 F#4", "B13":  "A3 D#4 G#4", "G#7": "F#3 C4 D#4",
        "E9":    "G#3 D4 F#4", "Amaj9": "B3 C#4 E4", "Am6": "C4 E4 F#4",  "G#m7": "B3 D#4 F#4",
        "C#7":   "B3 F4 G#4",  "F#9": "A#3 C#4 E4", "B9s": "A3 C#4 F#4",
    }
    prog = ["E69 E6b", "C#m9 C#m", "F#m7 F#m7", "B9 B9",
            "E69 E6b", "G#7 C#m", "F#m7 B13", "E69 E9",
            "Amaj9 Amaj9", "Am6 Am6", "G#m7 C#7", "F#m7 B13",
            "E69 E6b", "G#7 C#m", "F#9 B9", "E6b B9s"]
    for b, pair in enumerate(prog):
        sec = b // 4
        for h, ch in enumerate(pair.split()):
            n1, n2, n3 = P[ch].split()
            t = b * 4 + h * 2
            if sec == 2:                                   # B: flowing broken chords
                for k, n in enumerate((n1, n2, n3, n2)):
                    s.add("pizz", t + k * .5, .5, n, [.62, .42, .52, .40][k], -.35)
            else:                                          # off-beat "hop"
                v = [.62, .70, 0, .78][sec]
                s.add("pizz", t + 1, .5, n1, v, -.38)
                s.add("pizz", t + 1, .5, n2, v * .9, -.30)
                if (b + h) % 2 == 0 or sec == 3:
                    s.add("pizz", t + 1.5, .5, n3, v * .72, -.24)
                if sec == 3 and h == 0:
                    s.add("pizz", t + .5, .5, n3, v * .5, -.24)
    # --- upright bass
    bass = ["E2:1.5 r:.5 B2:1 r:1", "C#2:1.5 r:.5 G#2:1 r:1", "F#2:1.5 r:.5 C#2:1 r:1", "B1:1.5 r:.5 F#2:1 D#2:1?",
            "E2:1.5 r:.5 B2:1 r:1", "C2:1.5 r:.5 C#2:1 E2:1?", "F#2:1.5 r:.5 B1:1 D#2:1?", "E2:1.5 r:.5 E2:1 G#2:1?",
            "A2:2 E2:1.5 r:.5", "A2:2 E2:1.5 r:.5", "G#2:2 C#2:1.5 r:.5", "F#2:2 B1:1 D#2:1?",
            "E2:1.5 r:.5 B2:1 r:1", "C2:1.5 r:.5 C#2:1 E2:1?", "F#2:1.5 r:.5 B1:1 D#2:1?", "E2:1.5 r:.5 B1:1 D#2:1?"]
    for b, t in enumerate(bass):
        s.line("bass", b + 1, t, [.75, .8, .7, .85][b // 4], .05)
    # --- music box: the 2-bar motif is a hop up a fifth, a chromatic wobble, a glide down
    box = {
        1: "E5:.5! B5:.5! r:.5 A#5:.5? B5:1 G#5:.5 F#5:.5?",
        2: "G#5:1.5! E5:.5 C#5:1 r:.5 B4:.5?",
        3: "C#5:.5 A5:.5! r:.5 G#5:.5? A5:1 F#5:.5 E5:.5?",
        4: "F#5:1.5! G#5:.5 D#5:1 r:.5 B4:.5?",
        5: "E5:.5 B5:.5! r:.5 A#5:.5? B5:.5 C#6:.5! B5:.5 G#5:.5?",
        6: "C6:1 D#6:1! C#6:1.5 G#5:.5?",
        7: "A5:.5 C#6:.5! r:.5 A5:.5? G#5:1 F#5:.5 D#5:.5?",
        8: "E5:2! r:.5 G#5:.5? B5:.5? D6:.5",
        9: "r:2 r:.5 B5:.5? E6:.5 C#6:.5?",
        10: "r:2 r:.5 A5:.5? C6:.5 E6:.5?",
        11: "r:4",
        12: "r:2 r:.5 B4:.5? C#5:.5? D#5:.5",
        13: "E5:.5 B5:.5! r:.5 A#5:.5? B5:.5 E6:.5! B5:.5 G#5:.5?",
        14: "F#5:.5 D#6:.5! r:.5 C6:.5? C#6:1 G#5:.5 E5:.5?",
        15: "A#5:.5 C#6:.5! r:.5 A#5:.5? A5:.5! G#5:.5 F#5:.5 D#5:.5?",
        16: "E5:1! B4:.5? G#5:.5 E5:1 r:.5 B4:.5?",
    }
    for b, t in box.items():
        s.line("box", b, t, [.74, .80, .55, .85][(b - 1) // 4], .08)
    # --- flute: takes the tune in B, floats underneath in A''
    flute = {
        8: "r:3 r:.5 E5:.5?",
        9: "C#5:1.5 E5:.5 G#5:2!", 10: "F#5:1.5 E5:.5 C5:1.5 r:.5",
        11: "B4:.5? D#5:.5 F#5:1! F5:1.5 G#5:.5", 12: "A5:1.5! G#5:.5 F#5:1.5? r:.5",
        13: "B4:1.5? C#5:.5? B4:2?", 14: "C5:2? C#5:1? E5:1?",
        15: "C#5:2? B4:1? A4:1?", 16: "G#4:2? r:2",
    }
    for b, t in flute.items():
        s.line("flute", b, t, .85 if b < 13 else .70, -.15)
    # --- clarinet: guide-tone countermelody
    clar = {
        4: "r:2 r:.5 F#4:.5? A4:1?", 5: "G#4:2 B4:1 G#4:1?", 6: "F#4:2 E4:1 G#4:1?",
        7: "A4:2 G#4:1 F#4:1?", 8: "G#4:2.5 r:1.5",
        11: "D#4:2? B3:2?", 12: "C#4:2? D#4:1.5? r:.5",
        15: "E4:2? D#4:2?", 16: "B3:2? r:2",
    }
    for b, t in clar.items():
        s.line("clar", b, t, .75, .32)
    # --- glockenspiel sparkles
    for b, t in {2: "r:3 E6:1?", 4: "r:2 F#6:.5? B6:1.5?", 6: "r:3 G#6:1?", 8: "r:1 B6:.5? G#6:2.5?",
                 10: "r:3 A6:1?", 12: "r:2 F#6:1? D#6:1?", 13: "E6:1? r:3", 14: "r:2 G#6:2?",
                 16: "r:2 C#6:2?"}.items():
        s.line("glock", b, t, .6, -.45)
    # --- very light brushes
    for b in range(16):
        sec = b // 4
        for q in range(4):
            if q % 2 and sec in (1, 3):
                s.add("brush", b * 4 + q, .5, 60, .55, .15)
            if sec != 0 or b >= 2:
                s.add("shaker", b * 4 + q + .5, .25, 60, [.35, .5, .4, .6][sec] * (1 if q % 2 else .8), .4)
    return s


def compose_farm():
    """Four 8-bar phrases: tune / tune with higher answer / nylon-guitar middle / return."""
    s = Score()
    V = {   # chord: (bass root, bass fifth, Rhodes voicing)
        "Emaj9": ("E2", "B1", "G#3 B3 D#4 F#4"), "C#m7": ("C#2", "G#2", "E3 B3 E4 G#4"),
        "Amaj9": ("A2", "E2", "G#3 C#4 E4 B4"),  "B9s": ("B1", "F#2", "A3 C#4 E4 F#4"),
        "G#m7": ("G#2", "D#2", "F#3 B3 D#4 G#4"), "F#m9": ("F#2", "C#2", "A3 C#4 E4 G#4"),
        "C#9": ("C#2", "G#2", "F3 B3 D#4 G#4"),  "B13": ("B1", "F#2", "A3 C#4 D#4 G#4"),
        "Am6": ("A2", "E2", "A3 C4 E4 F#4"),
    }
    prog = ("Emaj9 C#m7 Amaj9 B9s Emaj9 G#m7 F#m9 B9s "
            "Emaj9 C#m7 Amaj9 B9s G#m7 C#9 F#m9 B13 "
            "Amaj9 Am6 G#m7 C#m7 F#m9 B9s Emaj9 B13 "
            "Emaj9 C#m7 Amaj9 Am6 G#m7 C#m7 F#m9 B9s").split()
    comp = [[(0, 2.3, 1), (2.5, 1.4, .62)], [(0, 3.8, 1)],
            [(0, 1.4, .95), (1.5, 2.4, .7)], [(0, 2.8, 1), (3, .9, .5)]]
    for b, ch in enumerate(prog):
        root, fifth, voicing = V[ch]
        sec, t = b // 8, b * 4
        pat = comp[1] if sec == 2 else comp[[0, 1, 2, 3, 0, 2, 0, 1][b % 8]]
        for k, (o, d, v) in enumerate(pat):
            notes = voicing.split()[1 if k else 0:]        # restrikes leave out the lowest note
            for i, n in enumerate(notes):
                s.add("rhodes", t + o + .018 * i, d - .018 * i, n, v * (.72 - .03 * i), -.12 + .08 * i)
        # bass
        s.add("rbass", t, 1.45 if sec != 2 else 2.4, root, .85)
        if sec != 2:
            if b % 2 == 0:
                s.add("rbass", t + 1.5, .8, root, .5)
            s.add("rbass", t + 2.5, 1.2, fifth, .65)
        else:
            s.add("rbass", t + 3, .9, fifth, .5)
        # drums: enter gently, half-time in the middle phrase
        if sec == 2:
            s.add("kick", t, .5, 36, .65)
            s.add("rim", t + 2, .5, 60, .55, .12)
        else:
            s.add("kick", t, .5, 36, .8)
            s.add("kick", t + 2.5, .5, 36, .55)
            if b % 4 == 3:
                s.add("kick", t + 1.5, .5, 36, .35)
            s.add("rim", t + 1, .5, 60, .55, .12)
            s.add("rim", t + 3, .5, 60, .65, .12)
            if b % 8 == 7:
                s.add("rim", t + 3.5, .5, 60, .22, .12)
        if sec != 2 and b >= 4 or b >= 20 and sec == 2:
            for q in range(8):
                if sec == 2 and q % 2 == 0:
                    continue
                v = (.50 if q % 2 else .34) * (.7 if sec == 2 else 1)
                s.add("hat", t + q * .5, .25, 60, v, -.3)
    # --- felt piano tune (sparse)
    piano = {
        1: "r:1 B4:.5? D#5:.5 F#5:2!", 2: "E5:1.5 C#5:.5? B4:2",
        3: "r:1 C#5:.5? E5:.5 G#5:2!", 4: "F#5:1.5 E5:.5? C#5:2",
        5: "r:1 B4:.5? D#5:.5 G#5:1.5! F#5:.5?", 6: "D#5:3 r:1",
        7: "r:1 G#4:.5? C#5:.5 E5:1.5! C#5:.5?", 8: "B4:2 r:2",
        9: "r:1 B4:.5? D#5:.5 F#5:1.5! G#5:.5?", 10: "E5:2 r:.5 B4:.5? E5:.5? G#5:.5",
        11: "r:1 C#5:.5? E5:.5 B5:1.5! G#5:.5?", 12: "F#5:3 r:1",
        13: "r:.5 D#5:.5? F#5:.5 G#5:.5! F#5:1 D#5:1?", 14: "F5:1.5! D#5:.5? B4:2",
        15: "r:1 C#5:.5? E5:.5 G#5:1.5! E5:.5?", 16: "D#5:2 r:2",
        20: "r:2 G#5:.5? B5:1.5?", 23: "r:2 B5:.5? F#5:1.5?",
        25: "r:1 B4:.5? D#5:.5 F#5:1.5! B5:.5", 26: "G#5:1.5! E5:.5? B4:2",
        27: "r:1 C#5:.5? E5:.5 G#5:2!", 28: "F#5:1.5 E5:.5? C5:2",
        29: "r:1 B4:.5? D#5:.5 F#5:1! D#5:1?", 30: "E5:1.5 B4:.5? G#4:2?",
        31: "r:1 G#4:.5? C#5:.5 E5:2", 32: "B4:2? r:2",
    }
    for b, t in piano.items():
        s.line("piano", b, t, .72 if not 17 <= b <= 24 else .5, .15)
    # --- nylon guitar: answers, then the lead in bars 17-24
    gtr = {
        6: "r:1.5 F#4:.5? B4:.5? D#5:1.5?", 8: "r:2 E4:.5? F#4:.5? A4:.5 C#5:.5?",
        12: "r:2 A4:.5? C#5:.5? E5:1?", 16: "r:2 F#4:.5? G#4:.5? B4:.5 D#5:.5?",
        17: "r:.5 E4:.5? B4:.5 C#5:.5 E5:1.5! C#5:.5?", 18: "r:.5 E4:.5? A4:.5 C5:.5 E5:1.5! F#5:.5",
        19: "D#5:1.5! B4:.5? F#4:1 B4:1?", 20: "E5:1.5! B4:.5? G#4:2",
        21: "r:.5 C#4:.5? E4:.5 G#4:.5 C#5:1.5! E5:.5?", 22: "F#5:1.5! E5:.5? C#5:1 B4:1?",
        23: "D#5:1.5! B4:.5? G#4:2", 24: "r:2 F#4:.5? G#4:.5? B4:.5 D#5:.5",
        28: "r:2.5 E4:.5? A4:1?", 32: "r:2 E4:.5? F#4:.5? A4:.5? B4:.5?",
    }
    for b, t in gtr.items():
        s.line("nylon", b, t, .8 if 17 <= b <= 24 else .6, -.32)
    return s


# =====================================================================
# 2. INSTRUMENTS   each returns a mono float array for one note
# =====================================================================
def tvec(sec):
    return np.arange(int(sec * SR)) / SR


def partials(t, f0, ratios, amps, decays, rng=None):
    """Sum of exponentially decaying sine partials (anything above 15 kHz is skipped)."""
    out = np.zeros_like(t)
    for r, a, d in zip(ratios, amps, decays):
        if f0 * r < 15000 and a > 1e-5:
            ph = 0.0 if rng is None else rng.uniform(0, TAU)
            out += a * np.exp(-t / d) * np.sin(TAU * f0 * r * t + ph)
    return out


def fade(x, a, r=0.02):
    """Raised-cosine attack and release (seconds) to avoid clicks."""
    na, nr = max(2, int(a * SR)), max(2, int(r * SR))
    x[:na] *= .5 - .5 * np.cos(np.pi * np.arange(na) / na)
    x[-nr:] *= .5 + .5 * np.cos(np.pi * np.arange(nr) / nr)
    return x


def damp(x, t, at, tau):
    """Finger/felt damper: extra exponential decay after `at` seconds."""
    return x * np.where(t > at, np.exp(-np.maximum(t - at, 0) / tau), 1.0)


@lru_cache(None)
def noise_band(lo, hi, n, seed):
    x = np.random.default_rng(seed).standard_normal(n + 2000)
    x = sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)[2000:]
    return x / np.sqrt(np.mean(x ** 2))


def i_box(f, dur, v, rng):
    """Music box / celesta: pure fundamental, weak octave partials, fast metallic tine."""
    t = tvec(2.4)
    k = (660 / f) ** .5
    x = partials(t, f, [1, 1.0012, 2.003, 3.01, 4.02, 6.27],
                 [.75, .25, .32 * v, .10 * v, .20 * v, .09 * v],
                 [.85 * k, 1.1 * k, .5 * k, .32, .24, .07])
    x += .035 * v * noise_band(1800, 5000, len(t), 5) * np.exp(-t / .006)
    return fade(damp(x, t, max(dur * BEAT, .3) + .1, .22), .0022, .1)


def i_glock(f, dur, v, rng):
    t = tvec(2.6)
    x = partials(t, f, [1, 1.0009, 2.76, 5.40], [.7, .3, .12 * v, .03 * v], [.9, 1.2, .18, .05])
    return fade(x, .003, .2)


def pluck(f, t, pos, nmax, tilt, t0, damping, inharm, rng, detune=0.0):
    """Modal plucked string: comb from the pluck position, faster decay for high modes."""
    n = np.arange(1, nmax + 1)
    a = np.abs(np.sin(np.pi * n * pos)) / n ** tilt
    return partials(t, f * 2 ** (detune / 1200), n * np.sqrt(1 + inharm * n ** 2), a / a.max(),
                    t0 / (1 + damping * n ** 1.5), rng)


def i_pizz(f, dur, v, rng):
    """Small pizzicato section: three players, slightly apart in time and pitch."""
    t = tvec(.9)
    out = np.zeros_like(t)
    for cents in (-6, 1, 7):
        x = pluck(f, t, .23, 11, 1.40 - .25 * v, .30 * (220 / f) ** .4, .30, 2e-4, rng, cents)
        d = int(rng.uniform(0, .007) * SR)
        out[d:] += fade(x, .0025, .05)[:len(t) - d]
    body = noise_band(180, 700, len(t), 6) * np.exp(-t / .012)
    return fade(out / 3 + .10 * body, .001, .05)


def i_nylon(f, dur, v, rng):
    t = tvec(2.2)
    x = pluck(f, t, .28, 14, 1.55 - .25 * v, 1.0 * (330 / f) ** .5, .16, 6e-5, rng)
    x += .30 * pluck(f, t, .28, 5, 1.8, 1.4 * (330 / f) ** .5, .2, 6e-5, rng, 2.5)
    x += .06 * noise_band(150, 900, len(t), 7) * np.exp(-t / .014)
    return fade(damp(x, t, dur * BEAT + .15, .28), .003, .1)


def i_bass(f, dur, v, rng):
    """Upright bass, light pizzicato; a tiny pitch settle at the start."""
    t = tvec(1.6)
    ph = TAU * f * (t + .0004 * (1 - np.exp(-t / .03)))
    out = np.zeros_like(t)
    for n, a, d in ((1, 1, .55), (2, .50, .38), (3, .22, .22), (4, .10, .14), (5, .05, .09)):
        out += a * np.exp(-t / d) * np.sin(n * ph)
    out += .05 * noise_band(200, 900, len(t), 8) * np.exp(-t / .015)
    return fade(damp(out, t, dur * BEAT, .07), .006, .1)


def i_rbass(f, dur, v, rng):
    """Mellow round electric bass: nearly a sine with a warm second harmonic."""
    t = tvec(min(dur * BEAT + .35, 2.6))
    x = sum(a * np.exp(-t / d) * np.sin(TAU * f * n * t)
            for n, a, d in ((1, 1, 1.5), (2, .34, .8), (3, .12, .35), (4, .04, .2)))
    return fade(damp(x, t, dur * BEAT, .06), .010, .1)


def i_rhodes(f, dur, v, rng):
    """Electric piano: gentle FM whose brightness falls away, plus a very soft tine."""
    t = tvec(min(dur * BEAT + .6, 4.0))
    idx = (.25 + .75 * v) * np.exp(-t / .45) + .12
    x = np.sin(TAU * f * t + idx * np.sin(TAU * f * 1.0005 * t)) * np.exp(-t / (1.9 * (260 / f) ** .4))
    x += .22 * np.sin(TAU * f * .9992 * t) * np.exp(-t / 2.6)
    x += .025 * v * np.sin(TAU * min(f * 14.02, 5200) * t) * np.exp(-t / .05)
    return fade(damp(x, t, dur * BEAT, .13), .005, .1)


def i_piano(f, dur, v, rng):
    """Felt piano: few soft partials, two slightly detuned strings, two-stage decay, felt thump."""
    t = tvec(3.2)
    n = np.arange(1, 10)
    r = n * np.sqrt(1 + 3.5e-4 * n ** 2)
    a = np.exp(-(n - 1) * f / (1100 + 1100 * v)) / n ** .9
    d = 1.3 * (330 / f) ** .5 / (1 + .28 * (n - 1))
    x = .55 * partials(t, f, r, a, d * .45, rng) + .5 * partials(t, f * 1.0006, r, a, d * 1.4, rng)
    x += .035 * noise_band(120, 600, len(t), 9) * np.exp(-t / .02)
    return fade(damp(x, t, dur * BEAT + .25, .30), .006, .2)


def wind(f, dur, v, rng, harm, breath, vib, att):
    t = tvec(dur * BEAT + .10)
    vd = np.clip((t - .22) / .35, 0, 1)                      # vibrato arrives late
    rate = rng.uniform(4.7, 5.3)
    lfo = np.sin(TAU * rate * t + rng.uniform(0, TAU))
    scoop = -.006 * np.exp(-t / .03)                         # small rise into the note
    ph = TAU * np.cumsum(f * (1 + vib * vd * lfo + scoop)) / SR
    x = sum(a * np.sin(n * ph + n) for n, a in harm if f * n < 12000)
    env = np.minimum(1, t / att) ** 1.3 * (1 - .22 * np.clip(t / (dur * BEAT), 0, 1))
    env *= 1 + .10 * vd * lfo
    air = noise_band(500, 3500, len(t), 10 + int(f) % 7)
    x = x * env + breath * air * env * (1 + 1.5 * np.exp(-t / .04))
    return fade(x, .012, .12)


def i_flute(f, dur, v, rng):
    return wind(f, dur, v, rng, ((1, 1), (2, .28 * v), (3, .10 * v), (4, .03 * v)), .016, .0042, .075)


def i_clar(f, dur, v, rng):
    return wind(f, dur, v, rng, ((1, 1), (2, .04), (3, .30 * v), (5, .10 * v), (7, .03 * v)), .010, .0018, .06)


def i_kick(f, dur, v, rng):
    t = tvec(.45)
    ph = TAU * (54 * t + 45 * .028 * (1 - np.exp(-t / .028)))
    return fade(np.sin(ph) * np.exp(-t / .11) + .02 * noise_band(300, 1200, len(t), 20) * np.exp(-t / .008), .003, .1)


def i_rim(f, dur, v, rng):
    """Brushed snare with a hint of rim."""
    t = tvec(.4)
    g = rng.integers(21, 25)
    x = .5 * noise_band(700, 3800, len(t), int(g)) * (np.exp(-t / .055) * .8 + np.exp(-t / .012) * .6)
    x += .45 * np.sin(TAU * 205 * t) * np.exp(-t / .045) + .25 * np.sin(TAU * 520 * t) * np.exp(-t / .016)
    return fade(x, .004, .1)


def i_hat(f, dur, v, rng):
    t = tvec(.16)
    return fade(noise_band(4500, 8500, len(t), int(rng.integers(30, 36))) * np.exp(-t / .022), .002, .04)


def i_brush(f, dur, v, rng):
    t = tvec(.4)
    env = (t / .035) * np.exp(1 - t / .035) * .7 + .5 * np.exp(-t / .03)
    return fade(noise_band(1200, 5000, len(t), int(rng.integers(40, 44))) * env, .006, .1)


def i_shaker(f, dur, v, rng):
    t = tvec(.18)
    return fade(noise_band(3800, 8000, len(t), int(rng.integers(50, 55))) * (t / .018) * np.exp(1 - t / .018), .004, .05)


INST = {k[2:]: v for k, v in list(globals().items()) if k.startswith("i_")}

# Mix: loudness of each instrument while it plays (LUFS, relative), and reverb send.
MIX = {
    "pause": dict(box=(-20, .30), glock=(-31, .5), pizz=(-26, .28), flute=(-22.5, .40), clar=(-26, .36),
                  bass=(-25, .10), brush=(-37, .2), shaker=(-41, .15)),
    "farm": dict(piano=(-21, .32), rhodes=(-23.5, .22), nylon=(-23, .32), rbass=(-24, .03),
                 kick=(-29, .03), rim=(-31, .16), hat=(-39, .08)),
}
# humanisation: standard deviation of the timing offset in ms
JIT = dict(box=2.5, glock=4, pizz=4, flute=6, clar=6, bass=3, brush=4, shaker=4,
           piano=5, rhodes=3, nylon=6, rbass=3, kick=1.5, rim=3, hat=3)
LEAD = dict(flute=.030, clar=.025, brush=.015, shaker=.012, rbass=.003)   # slow attacks start early


# =====================================================================
# 3. CIRCULAR DSP
# =====================================================================
def swing_beat(b, s):
    i = np.floor(b)
    f = b - i
    return i + (f * 2 * s if f <= .5 else s + (f - .5) * 2 * (1 - s))


def add_wrapped(buf, x, start):
    """Mix mono/stereo x into the circular buffer at sample `start` (may be negative)."""
    n = buf.shape[1]
    start %= n
    first = min(x.shape[1], n - start)
    buf[:, start:start + first] += x[:, :first]
    if first < x.shape[1]:
        buf[:, :x.shape[1] - first] += x[:, first:]


def circ_filter(x, gain):
    """Zero-phase circular filter; gain(f) gives the magnitude at f Hz."""
    X = rfft(x, axis=-1)
    return irfft(X * gain(rfftfreq(x.shape[-1], 1 / SR)), x.shape[-1], axis=-1)


def k_gain(f):
    """Magnitude of the ITU-R BS.1770 K-weighting filter."""
    w = TAU * np.minimum(f, 23999) / 48000
    _, h1 = freqz([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], w)
    _, h2 = freqz([1, -2, 1], [1, -1.99004745483398, .99007225036621], w)
    return np.abs(h1 * h2)


def loudness(x, rel=-10.0):
    """Gated loudness (LUFS) of a circular stereo buffer; `rel` = relative gate in LU."""
    y = circ_filter(x, k_gain)
    h = int(.1 * SR)
    p = np.sum(y[:, :y.shape[1] // h * h].reshape(2, -1, h) ** 2, axis=0).mean(axis=1)
    p = (p + np.roll(p, 1) + np.roll(p, 2) + np.roll(p, 3)) / 4
    l = -.691 + 10 * np.log10(p + 1e-12)
    p = p[l > -70]
    g = -.691 + 10 * np.log10(p.mean()) + rel
    return -.691 + 10 * np.log10(p[-.691 + 10 * np.log10(p) > g].mean())


def reverb(x, rt, predelay, seed, lo_cut=180.0, hi_cut=5200.0):
    """Circular convolution with decaying stereo noise; the high bands die away sooner."""
    n = x.shape[1]
    t = tvec(rt * 1.3)
    rng = np.random.default_rng(seed)
    ir = np.zeros((2, n))
    p = int(predelay * SR)
    edges = [120, 350, 900, 2200, 4500, 8000]
    for lo, hi, k in zip(edges[:-1], edges[1:], (1.0, 1.0, .85, .6, .38)):
        sos = butter(2, [lo, hi], "band", fs=SR, output="sos")
        ir[:, p:p + len(t)] += sosfilt(sos, rng.standard_normal((2, len(t))), axis=1) * 10 ** (-3 * t / (rt * k))
    ir[:, p:p + len(t)] *= 1 - .8 * np.exp(-t / .012)       # diffuse onset
    for _ in range(7):                                      # a few early reflections
        d = int(rng.uniform(.008, .045) * SR)
        ir[rng.integers(0, 2), d] += rng.uniform(2, 5)
    ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))
    y = irfft(rfft(x, axis=1) * rfft(ir, axis=1), n, axis=1)
    return circ_filter(y, lambda f: 1 / np.sqrt(1 + (lo_cut / np.maximum(f, 1)) ** 4) / np.sqrt(1 + (f / hi_cut) ** 4))


def tape_wobble(x, cents, rate, seed):
    """Slow pitch drift + slight flutter; whole LFO cycles per loop keep it seamless."""
    n = x.shape[1]
    ph = TAU * np.arange(n) / n
    secs = n / SR
    rng = np.random.default_rng(seed)
    delay = np.zeros(n)
    for r, c in ((rate, cents), (rate * .37, cents * .5), (rate * 1.7, cents * .3), (6.1, cents * .12)):
        cyc = max(1, round(r * secs))
        amp = (2 ** (c / 1200) - 1) / (TAU * cyc / secs)      # seconds of delay for +-c cents
        delay += amp * np.sin(cyc * ph + rng.uniform(0, TAU))
    pos = np.arange(n) + delay * SR
    return np.stack([map_coordinates(ch, [pos], order=3, mode="grid-wrap") for ch in x])


def vinyl(n, seed):
    """Faint periodic hiss and tiny soft crackles."""
    rng = np.random.default_rng(seed)
    hiss = circ_filter(rng.standard_normal((2, n)),
                       lambda f: (f / 400) / (1 + (f / 400) ** 2) ** .75 / (1 + (f / 5000) ** 4) ** .5)
    hiss /= np.sqrt(np.mean(hiss ** 2))
    pops = np.zeros((2, n))
    k = int(n / SR * 2.2)
    pops[rng.integers(0, 2, k), rng.integers(0, n, k)] = rng.exponential(1, k) * rng.choice([-1, 1], k)
    pops = circ_filter(pops, lambda f: (f / 900) / (1 + (f / 900) ** 2) / (1 + (f / 3500) ** 4) ** .5)
    pops *= 5 / np.abs(pops).max()
    return hiss * 10 ** (-60 / 20) + pops * 10 ** (-54 / 20)


def limit(x, ceiling_db):
    """Transparent circular look-ahead limiter working on 4x oversampled peaks."""
    thr = 10 ** (ceiling_db / 20)
    n = x.shape[1]
    ext = np.concatenate([x[:, -64:], x, x[:, :64]], axis=1)
    up = np.abs(resample_poly(ext, 4, 1, axis=1)).max(axis=0)[256:256 + 4 * n].reshape(n, 4).max(axis=1)
    g = np.minimum(1, thr / np.maximum(up, 1e-9))
    w = int(.012 * SR) | 1
    g = uniform_filter1d(minimum_filter1d(g, w, mode="wrap"), w, mode="wrap")
    return x * g, 20 * np.log10(g.min())


# =====================================================================
# 4. RENDER
# =====================================================================
def loop_samples(piece):
    return round(PIECES[piece]["bars"] * 4 * BEAT * SR)


def choke_time(notes, i):
    """Beats until the same melodic instrument plays a semitone neighbour (within 2 beats), else None.
    The ringing note is then damped, so chromatic steps never smear into each other."""
    inst, beat, _, m = notes[i][:4]
    if inst not in ("box", "piano", "nylon"):
        return None
    gaps = [q[1] - beat for q in notes if q[0] == inst and abs(q[3] - m) == 1 and 0 < q[1] - beat <= 2]
    return min(gaps, default=None)


def render(piece):
    cfg = PIECES[piece]
    n = loop_samples(piece)
    rng = np.random.default_rng(cfg["seed"])
    score = compose_pause() if piece == "pause" else compose_farm()
    buses = {k: np.zeros((2, n)) for k in MIX[piece]}
    for i, (inst, beat, dur, m, vel, pan) in enumerate(score.notes):
        jit = np.clip(rng.normal(0, JIT[inst]), -2 * JIT[inst], 2 * JIT[inst]) / 1000
        if beat == 0:
            jit = 0.0                                       # bar 1 beat 1 is exact
        v = float(np.clip(vel * rng.normal(1, .05), .1, 1.1))
        x = INST[inst](hz(m), dur, v, rng) * v ** 1.4
        ck = choke_time(score.notes, i)
        if ck is not None:
            x = damp(x, np.arange(len(x)) / SR, ck * BEAT - .01, .05)
        a = (np.clip(pan, -1, 1) + 1) * np.pi / 4           # equal-power pan
        st = np.stack([x * np.cos(a), x * np.sin(a)])
        t = swing_beat(beat, cfg["swing"]) * BEAT + jit - LEAD.get(inst, 0)
        add_wrapped(buses[inst], st, int(round(t * SR)))
    dry, send = np.zeros((2, n)), np.zeros((2, n))
    for k, (target, wet) in MIX[piece].items():
        b = buses[k]
        if piece == "farm" and k in ("piano", "rhodes", "nylon"):
            b = tape_wobble(b, 7, .42, 77)                  # same tape for all three
        b = b * 10 ** ((target - loudness(b, -15.0)) / 20)
        dry += b
        send += wet * b
    if piece == "pause":
        mix = dry + reverb(send, 1.9, .018, 901) * 1.1
        tone = lambda f: 1 / np.sqrt(1 + (38 / np.maximum(f, .1)) ** 8) / np.sqrt(1 + (f / 9500) ** 4)
    else:
        mix = dry + reverb(send, 1.6, .014, 902)
        tone = lambda f: 1 / np.sqrt(1 + (36 / np.maximum(f, .1)) ** 8) / np.sqrt(1 + (f / 5200) ** 4)
    mix = circ_filter(mix, tone)
    if piece == "farm":
        mix += vinyl(n, 903) * 10 ** ((loudness(mix) + 21) / 20)
        mix = np.tanh(mix * 1.6) / 1.6                      # hint of tape saturation
    mix -= mix.mean(axis=1, keepdims=True)
    for _ in range(3):                                      # settle loudness against the limiter
        mix = mix * 10 ** ((cfg["lufs"] - loudness(mix)) / 20)
        mix, gr = limit(mix, -4.0)
    print(f"{piece}: {n} samples, {loudness(mix):.2f} LUFS (own meter), last limiter pass {gr:.2f} dB")
    return mix


def write_mp3(loop, path, kbps, seed):
    p = int(PAD * SR)
    full = np.concatenate([loop[:, -p:], loop, loop[:, :p]], axis=1).T
    full = full / LAME_SCALE
    dither = np.random.default_rng(seed).triangular(-1, 0, 1, full.shape)
    pcm = np.clip(np.round(full * 32767 + dither), -32768, 32767).astype("<i2")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-f", "s16le", "-ar", str(SR), "-ac", "2",
                    "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", "-map_metadata", "-1", path],
                   input=pcm.tobytes(), check=True)


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in PIECES:
        sys.exit(__doc__)
    name, out = sys.argv[1:]
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, name + ".mp3")
    write_mp3(render(name), path, PIECES[name]["kbps"], 9)
    L = PIECES[name]["bars"] * 4 * BEAT
    print(f"{path}: {os.path.getsize(path)} bytes, loopStart {PAD}, loopEnd {PAD + L:.4f}")
