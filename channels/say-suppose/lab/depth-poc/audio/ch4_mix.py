"""Sound for chapter 4 of the muscles film (film time 190.45-240.3 s): the cost. Same rules and synths as ch2/ch3:
narration (film_mix.wav) untouched, beds crossing cuts with ramps, hits in D, faded edges, nothing paid.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/ch4_mix.py <public-dir>

Lab code: not the kit.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ch2_mix as c2  # noqa: E402
import ch3_mix as c3  # noqa: E402

pm, sfx, SR = c2.pm, c2.sfx, c2.SR
T0, T1 = 190.45, 240.3
D2, D4, A4, D5, FS5, A5 = 73.42, 293.66, 440.0, 587.33, 739.99, 880.0


def at(t: float) -> float:
    return t - T0


def hum(rng: np.random.Generator, n: int) -> np.ndarray:
    """a clinic: fluorescent 120 Hz hum over a soft room"""
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 120 * t) + 0.3 * np.sin(2 * np.pi * 240 * t)
    room = signal.lfilter(*signal.butter(2, 900, fs=SR), pm.pink(rng, n))
    return pm.norm(0.35 * x + pm.norm(room))


def static(rng: np.random.Generator, dur: float) -> np.ndarray:
    """a failing signal: crackle that comes and goes"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = signal.lfilter(*signal.butter(2, 2000, btype="high", fs=SR), rng.standard_normal(n))
    gate = (np.abs(np.sin(2 * np.pi * 23 * t) * np.sin(2 * np.pi * 7 * t)) > 0.5).astype(float)
    return pm.norm(x * signal.lfilter(*signal.butter(1, 60, fs=SR), gate))


def wobble(dur: float) -> np.ndarray:
    """a low note that shakes"""
    t = np.arange(int(dur * SR)) / SR
    x = np.sin(2 * np.pi * D2 * 2 * t * (1 + 0.01 * np.sin(2 * np.pi * 11 * t))) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
    return pm.norm(x * np.sin(np.pi * t / dur) ** 0.5)


def beds(bus: np.ndarray, rng: np.random.Generator) -> None:
    n = len(bus)
    fb = lambda pts: pm.fade_bed(n, [(at(a), g) for a, g in pts])  # noqa: E731
    bus += 0.02 * pm.kitchen_tone(rng, n) * fb([(190.45, 0), (190.8, 1), (193.2, 1), (193.5, 0), (235.3, 0), (235.8, 1), (240.3, 1)])
    bus += 0.018 * c3.fit(c2.birds(rng, n / SR), n) * fb([(235.3, 0), (235.8, 1), (240.3, 1)])
    bus += 0.025 * hum(rng, n) * fb([(193.1, 0), (193.6, 1), (210.9, 1), (211.5, 0)])
    bus += 0.045 * pm.night_drone(n) * fb([(210.8, 0), (211.6, 1), (235.3, 1), (235.9, 0)])


def spots(bus: np.ndarray, rng: np.random.Generator) -> None:
    sfx.place(bus, sfx.whoosh(0.34, rng), at(193.37) - 0.17, 0.06)
    # the film clipped up, the cracks
    sfx.place(bus, sfx.tick(900, 0.05), at(196.45), 0.06)
    sfx.place(bus, sfx.thump(), at(196.5), 0.04)
    sfx.place(bus, c2.crunch(rng, 1.8, 3500), at(198.0), 0.03)
    sfx.place(bus, c2.pluck(D2 * 2, 2.5), at(198.42), 0.07)
    # into the body: a swell and a bell
    sfx.place(bus, pm.swell(0.6, rng, 2500, 7000), at(210.6), 0.04)
    sfx.place(bus, pm.bell([D5, A5], 2.0, 1.8), at(211.17), 0.05)
    # the tendon straining as the muscle goes to x100
    sfx.place(bus, c2.creak(180, 420, 2.0), at(216.1), 0.04)
    # a chip of bone torn off
    sfx.place(bus, c2.crunch(rng, 0.25, 3000), at(221.6), 0.12)
    sfx.place(bus, sfx.tick(2400, 0.04), at(221.62), 0.05)
    # the sensors pulsing, then failing
    tt = 223.6
    while tt < 228.5:
        sfx.place(bus, c2.pluck(A5 * 2, 0.25), at(tt), 0.015)
        tt += np.pi / 2
    sfx.place(bus, static(rng, 2.8), at(228.8), 0.025)
    # the tremble
    sfx.place(bus, wobble(3.8), at(231.7), 0.06)
    # the button pings off
    sfx.place(bus, pm.bell([A5 * 2], 0.6, 6), at(239.2), 0.05)
    sfx.place(bus, sfx.tick(3000, 0.03), at(239.6), 0.03)
    for t, f in ((213.12, A5), (217.22, D5), (221.5, FS5), (225.42, A5), (229.78, D5), (232.94, A5), (237.16, D5)):
        sfx.place(bus, c2.pluck(f), at(t), 0.035)


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "film_mix.wav")
    assert sr == SR, sr
    v = voice.astype(np.float64)[int(T0 * SR) : int(T1 * SR)] / 32768.0
    rng = np.random.default_rng(190)
    fx = np.zeros(len(v))
    beds(fx, rng)
    spots(fx, rng)
    mix = v + fx[:, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "ch4_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'ch4_mix.wav'}, {len(v) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
