"""Sound for chapter 3 of the muscles film (film time 121.6-190.45 s): the jump, the throw, the views, the gym. Same
rules and synths as ch2_mix.py: the narration (film_mix.wav) untouched, beds that cross cuts with ramps, hits in D,
faded edges, nothing paid.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/ch3_mix.py <public-dir>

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

pm, sfx, SR = c2.pm, c2.sfx, c2.SR
T0, T1 = 121.6, 190.45
D4, FS4, A4, D5, FS5, A5 = 293.66, 369.99, 440.0, 587.33, 739.99, 880.0


def at(t: float) -> float:
    return t - T0


def fit(x: np.ndarray, n: int) -> np.ndarray:
    """pad or trim a sound to n samples"""
    return np.pad(x, (0, max(0, n - len(x))))[:n]


def wind(rng: np.random.Generator, n: int) -> np.ndarray:
    """air rushing past: band noise that breathes"""
    t = np.arange(n) / SR
    x = signal.lfilter(*signal.butter(2, [300, 2500], btype="band", fs=SR), rng.standard_normal(n))
    return pm.norm(x * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t)))


def gym_beat(n: int) -> np.ndarray:
    """music through the gym's speakers, next room: a soft kick at 100 bpm and a low bass note"""
    out = np.zeros(n)
    step = int(SR * 60 / 100)
    k = np.arange(int(0.18 * SR)) / SR
    kick = np.sin(2 * np.pi * (55 + 60 * np.exp(-k * 30)) * k) * np.exp(-k * 14)
    for s in range(0, n - len(kick), step):
        out[s : s + len(kick)] += kick
    t = np.arange(n) / SR
    bass = 0.25 * np.sin(2 * np.pi * 73.42 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * (100 / 60) * t) ** 2)
    return pm.norm(signal.lfilter(*signal.butter(2, 400, fs=SR), out + bass))


def boom() -> np.ndarray:
    """a soft sonic crack for the ball"""
    t = np.arange(int(0.5 * SR)) / SR
    return pm.norm(np.sin(2 * np.pi * 60 * t) * np.exp(-t * 9) + 0.5 * np.sign(np.sin(2 * np.pi * 30 * t)) * np.exp(-t * 40))


def jet(n_sec: float, rng: np.random.Generator) -> np.ndarray:
    n = int(n_sec * SR)
    t = np.arange(n) / SR
    x = signal.lfilter(*signal.butter(2, [150, 900], btype="band", fs=SR), rng.standard_normal(n)) + 0.3 * np.sin(2 * np.pi * 220 * t)
    return pm.norm(x * np.sin(np.pi * t / n_sec))


def beds(bus: np.ndarray, rng: np.random.Generator) -> None:
    n = len(bus)
    fb = lambda pts: pm.fade_bed(n, [(at(a), g) for a, g in pts])  # noqa: E731
    bus += 0.03 * c2.traffic(rng, n) * fb([(121.6, 0), (122.0, 1), (151.4, 1), (151.7, 0.2), (153.3, 0.2), (153.6, 1), (160.6, 1), (161.1, 0)])
    bus += 0.012 * fit(c2.birds(rng, n / SR), n) * fb([(121.6, 0), (122.0, 1), (160.6, 1), (161.0, 0)])
    w = wind(rng, n)
    bus += 0.05 * w * fb([(128.6, 0), (129.0, 1), (134.3, 1), (134.7, 0.25), (139.4, 0.25), (139.8, 1), (141.3, 1.4), (141.4, 0)])
    bus += 0.03 * gym_beat(n) * fb([(160.5, 0), (161.1, 1), (172.9, 1), (173.15, 0.2), (176.0, 0.2), (177.0, 1), (190.0, 1), (190.45, 0)])
    bus += 0.02 * pm.kitchen_tone(rng, n) * fb([(160.5, 0), (161.1, 1), (190.45, 1)])


def spots(bus: np.ndarray, rng: np.random.Generator) -> None:
    # the jump: a rising swell into the push, a low boom at launch, the landing
    sfx.place(bus, pm.swell(2.4, rng, 120, 900), at(126.2), 0.07)
    sfx.place(bus, pm.low_hit(), at(128.6), 0.16)
    sfx.place(bus, sfx.whoosh(0.6, rng), at(128.55), 0.08)
    sfx.place(bus, pm.swell(1.6, rng, 600, 4000), at(139.75), 0.05)
    sfx.place(bus, pm.low_hit(), at(141.36), 0.2)
    sfx.place(bus, c2.crunch(rng, 0.6, 400), at(141.36), 0.1)
    # the throw: the toss, a soft crack, the jet, the ball streaking past
    sfx.place(bus, sfx.whoosh(0.3, rng), at(150.2), 0.08)
    sfx.place(bus, boom(), at(150.36), 0.06)
    sfx.place(bus, jet(1.9, rng), at(151.55), 0.05)
    sfx.place(bus, sfx.whoosh(0.4, rng), at(151.95), 0.08)
    for w in (151.63, 153.4, 160.95):
        sfx.place(bus, sfx.whoosh(0.34, rng), at(w) - 0.17, 0.06)
    # the view counter: ticks speeding up, a ding at a hundred million
    tt, gap = 158.4, 0.16
    while tt < 160.0:
        sfx.place(bus, sfx.tick(1500, 0.03), at(tt), 0.025)
        tt += gap
        gap = max(0.035, gap * 0.86)
    sfx.place(bus, pm.bell([A5, D5 * 2], 1.6, 2.2), at(160.0), 0.05)
    # the gym: his elbow down, the strain, the table snapping, the bar
    sfx.place(bus, sfx.thump(), at(169.0), 0.09)
    sfx.place(bus, c2.creak(220, 160, 1.9), at(170.6), 0.035)
    sfx.place(bus, c2.crunch(rng, 0.5, 600), at(173.1), 0.16)
    sfx.place(bus, pm.low_hit(), at(173.1), 0.1)
    sfx.place(bus, sfx.thump(), at(178.6), 0.07)
    # a stamp for each sport
    for i in range(6):
        sfx.place(bus, sfx.thump(), at(185.2 + i * 0.3), 0.06)
    # "Amazing." "And awful."
    sfx.place(bus, pm.bell([D5, FS5, A5], 1.6, 2.0), at(188.0), 0.045)
    sfx.place(bus, c2.pluck(D4, 1.2), at(189.2), 0.05)
    # number cards
    for t, f in ((129.86, A5), (131.42, D5), (132.83, FS5), (140.66, D5), (144.76, D5), (146.28, A5), (148.5, A5), (150.76, D5), (152.14, FS5), (155.8, A5), (180.36, A5), (183.02, D5)):
        sfx.place(bus, c2.pluck(f), at(t), 0.035)


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "film_mix.wav")
    assert sr == SR, sr
    v = voice.astype(np.float64)[int(T0 * SR) : int(T1 * SR)] / 32768.0
    rng = np.random.default_rng(121)
    fx = np.zeros(len(v))
    beds(fx, rng)
    spots(fx, rng)
    mix = v + fx[:, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "ch3_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'ch3_mix.wav'}, {len(v) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
