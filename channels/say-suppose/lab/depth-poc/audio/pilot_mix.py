"""Sound across the pilot's cuts (owner, 2026-11-29: "improve on the transitions"). Lays beds and hits over the
narration mix (pilot.wav, untouched) and writes pilot_mix.wav next to it. The rules are the owner-references ones:
the next scene's sound starts 0.5-1.5 s before its cut (SD4), no bed starts or stops hard on a cut, and a short
musical hit in one key (D) glues each scene change (SD11). Every sound is synthesised here or by the channel's
own synths (core/engines/suppose/scripts/sfx.py); nothing paid, no library files.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/pilot_mix.py <public-dir>

Lab code: not the kit.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[5]
sys.path.insert(0, str(ROOT / "core/engines/suppose/scripts"))
import sfx  # noqa: E402

SR = sfx.SR
# every ambience bed (rooms, drones, wind, hum, traffic) goes through fade_bed; BED_DB lowers them all at once (owner, 2026-12-02: -10 dB, the old 0 dB read as background noise)
BED_GAIN = 10 ** (float(os.environ.get("BED_DB", "-10")) / 20)
D2, A2, D4, FS4, A4, D5, A5 = 73.42, 110.0, 293.66, 369.99, 440.0, 587.33, 880.0


def fade_bed(n: int, pts: list[tuple[float, float]]) -> np.ndarray:
    """A gain curve through (time, gain) points, linear between them."""
    t = np.arange(n) / SR
    ts, gs = zip(*pts, strict=True)
    return np.interp(t, ts, gs) * BED_GAIN


def pink(rng: np.random.Generator, n: int) -> np.ndarray:
    return signal.lfilter(
        [0.049922035, -0.095993537, 0.050612699, -0.004408786],
        [1, -2.494956002, 2.017265875, -0.522189400],
        rng.standard_normal(n),
    )


def norm(x: np.ndarray) -> np.ndarray:
    return x / (np.abs(x).max() + 1e-9)


def kitchen_tone(rng: np.random.Generator, n: int) -> np.ndarray:
    """Warm room: low pink hum, a fridge's 100 Hz drone and a kettle simmer that breathes."""
    t = np.arange(n) / SR
    room = signal.lfilter(*signal.butter(2, 700, fs=SR), pink(rng, n))
    fridge = 0.25 * np.sin(2 * np.pi * 100 * t) + 0.1 * np.sin(2 * np.pi * 200 * t)
    simmer = signal.lfilter(*signal.butter(2, [1800, 4200], btype="band", fs=SR), rng.standard_normal(n))
    simmer *= 0.55 + 0.45 * np.sin(2 * np.pi * 0.35 * t) ** 2
    return norm(norm(room) + 0.35 * fridge + 0.3 * norm(simmer))


def night_drone(n: int) -> np.ndarray:
    """Low D and A under the arm, slowly swelling."""
    t = np.arange(n) / SR
    d = np.sin(2 * np.pi * D2 * t) + 0.6 * np.sin(2 * np.pi * A2 * t + 0.4) + 0.25 * np.sin(2 * np.pi * D2 * 2 * t)
    return norm(d * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t)))


def bell(freqs: list[float], dur: float, decay: float) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    x = sum(np.sin(2 * np.pi * f * t) * (0.7**i) + 0.2 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 6) for i, f in enumerate(freqs))
    attack = np.minimum(1, t / 0.006)
    return norm(x * np.exp(-t * decay) * attack)


def swell(dur: float, rng: np.random.Generator, lo: float, hi: float) -> np.ndarray:
    """A reversed-cymbal style rise into a cut: band noise, growing."""
    n = int(dur * SR)
    x = signal.lfilter(*signal.butter(2, [lo, hi], btype="band", fs=SR), rng.standard_normal(n))
    return norm(x) * np.linspace(0, 1, n) ** 2.5


def low_hit() -> np.ndarray:
    t = np.arange(int(1.6 * SR)) / SR
    f = D2 * (1 + 0.6 * np.exp(-t * 14))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) + 0.4 * np.sin(2 * np.pi * A2 * t) * np.exp(-t * 3)
    return norm(x * np.minimum(1, t / 0.004))


def pop(rng: np.random.Generator) -> np.ndarray:
    t = np.arange(int(0.09 * SR)) / SR
    tone = np.sin(2 * np.pi * (700 - 2500 * t) * t) * np.exp(-t * 55)
    burst = signal.lfilter(*signal.butter(2, 2500, btype="high", fs=SR), rng.standard_normal(len(t))) * np.exp(-t * 120)
    return norm(tone + 0.5 * burst)


def build(n: int) -> np.ndarray:
    rng = np.random.default_rng(29)
    bus = np.zeros(n)
    # platform: station murmur from the start, out across the dive into the memory; back in ahead of the flare cut
    murmur = sfx.murmur(rng, n / SR, [])
    bus += 0.035 * murmur * fade_bed(n, [(0, 0), (0.6, 1), (22.3, 1), (23.2, 0), (52.0, 0), (52.75, 1), (57.6, 1), (58, 0)])
    # kitchen room tone pre-laps the memory by a second and leaves through the hand shot
    bus += 0.03 * kitchen_tone(rng, n) * fade_bed(n, [(0, 0), (21.9, 0), (22.9, 1), (36.4, 1), (37.3, 0)])
    # night drone under the arm: in during the match dissolve, out under the flare
    bus += 0.05 * night_drone(n) * fade_bed(n, [(0, 0), (36.8, 0), (37.6, 1), (52.4, 1), (53.0, 0)])
    # hits in D. Into the memory: a soft high bell with a swell; out of it: a low hit; back: a bright chord on the flare
    sfx.place(bus, swell(0.9, rng, 2500, 7000), 22.0, 0.05)
    sfx.place(bus, bell([D5, A5], 2.6, 1.6), 22.9, 0.09)
    sfx.place(bus, swell(0.7, rng, 200, 1200), 36.5, 0.06)
    sfx.place(bus, low_hit(), 37.2, 0.16)
    sfx.place(bus, swell(0.5, rng, 1500, 6000), 52.2, 0.06)
    sfx.place(bus, bell([D4, FS4, A4, D5], 2.4, 1.9), 52.7, 0.1)
    # the two whip pans, and the jar's pop
    for at in (10.8, 18.6):
        sfx.place(bus, sfx.whoosh(0.34, rng), at - 0.17, 0.07)
    sfx.place(bus, pop(rng), 31.74, 0.12)
    return bus


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "pilot.wav")
    assert sr == SR, sr
    scale = 32768.0 if voice.dtype == np.int16 else 1.0
    v = voice.astype(np.float64) / scale
    if v.ndim == 1:
        v = v[:, None]
    fx = build(len(v))
    mix = v + fx[:, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "pilot_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'pilot_mix.wav'}, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
