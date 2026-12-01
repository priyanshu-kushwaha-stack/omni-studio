"""music_mix.py <film_full.wav> <voice.wav> <cues.json> <out.wav>: lays music cues under the finished film mix.

Each cue in cues.json is {"file", "start" or "end" (film seconds; "end" pins the cue's last sample there), "fade_in",
"fade_out", "gain_db"}. Each cue is first brought to -16 LUFS, then sits at gain_db and ducks 9 dB under the voice track (attack 60 ms, release 450 ms),
so narration stays clear. The result is brought back to the input's loudness (-16 LUFS film). Lab code: not the kit.
"""

import json
import subprocess
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d

SR = 48000
DUCK_DB, ATTACK, RELEASE = -9.0, 0.06, 0.45


def load(path):
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def duck_curve(voice):
    """1.0 where nobody speaks, DUCK_DB down while a voice line plays, with smooth attack and release."""
    mono = np.abs(voice).max(axis=1)
    hop = SR // 100
    env = maximum_filter1d(mono[: len(mono) // hop * hop].reshape(-1, hop).max(axis=1), size=15)
    active = (env > 10 ** (-38 / 20)).astype(float)
    g = np.empty_like(active)
    lo, cur = 10 ** (DUCK_DB / 20), 1.0
    a, r = 1 - np.exp(-1 / (ATTACK * 100)), 1 - np.exp(-1 / (RELEASE * 100))
    for i, on in enumerate(active):
        tgt = lo if on else 1.0
        cur += (tgt - cur) * (a if tgt < cur else r)
        g[i] = cur
    return np.interp(np.arange(len(voice)) / hop, np.arange(len(g)), g)


def lufs(x):
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
        input=x.astype(np.float32).tobytes(),
        capture_output=True,
    ).stderr.decode()
    return float(p.rsplit("I:", 1)[1].split("LUFS")[0])


def main():
    film_p, voice_p, cues_p, out_p = sys.argv[1:5]
    film, voice = load(film_p), load(voice_p)
    voice = np.pad(voice, ((0, max(0, len(film) - len(voice))), (0, 0)))[: len(film)]
    music = np.zeros_like(film)
    for c in json.load(open(cues_p)):
        m = load(c["file"])
        m *= 10 ** ((-16 - lufs(m)) / 20)  # every cue starts at -16 LUFS, so gain_db is relative to the film
        fi, fo = int(c.get("fade_in", 0.5) * SR), int(c.get("fade_out", 1.5) * SR)
        env = np.ones(len(m))
        env[:fi] = np.linspace(0, 1, fi)
        env[len(m) - fo :] = np.linspace(1, 0, fo)
        m = m * env[:, None] * 10 ** (c.get("gain_db", -9) / 20)
        s = int(c["start"] * SR) if "start" in c else int(c["end"] * SR) - len(m)
        if s < 0:
            m, s = m[-s:], 0
        e = min(len(film), s + len(m))
        music[s:e] += m[: e - s]
    target = lufs(film)
    mix = film + music * duck_curve(voice)[:, None]
    mix *= 10 ** ((target - lufs(mix)) / 20)
    peak = np.abs(mix).max()
    if peak > 0.97:
        mix *= 0.97 / peak
    wavfile.write(out_p, SR, mix.astype(np.float32))
    print(f"wrote {out_p}: {len(mix) / SR:.1f} s, {lufs(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main()
