"""Sound for chapter 7 of the muscles film (film time 333.95-411.65 s): the ending. Same rules and synths as ch2-ch6:
narration (film_mix.wav) untouched, beds crossing cuts with ramps, hits in D, faded edges, nothing paid.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/ch7_mix.py <public-dir>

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
import ch4_mix as c4  # noqa: E402

pm, sfx, SR = c2.pm, c2.sfx, c2.SR
T0, T1 = 333.95, 411.65
D2, D4, FS4, A4, D5, FS5, A5 = 73.42, 293.66, 369.99, 440.0, 587.33, 739.99, 880.0


def at(t: float) -> float:
    return t - T0


def hiss(rng: np.random.Generator, dur: float) -> np.ndarray:
    """the brakes letting go: bright air that falls away"""
    n = int(dur * SR)
    x = signal.lfilter(*signal.butter(2, 3000, btype="high", fs=SR), rng.standard_normal(n))
    return pm.norm(x * np.exp(-np.arange(n) / SR * 2.2) * np.minimum(1, np.arange(n) / (0.03 * SR)))


def beds(bus: np.ndarray, rng: np.random.Generator) -> None:
    n = len(bus)
    fb = lambda pts: pm.fade_bed(n, [(at(a), g) for a, g in pts])  # noqa: E731
    # the station: hushed round the ring, out for the arm and the science, back full at the gate weeks later
    bus += 0.035 * sfx.murmur(rng, n / SR, []) * fb(
        [(333.95, 0.25), (335.6, 0.25), (336.2, 0.45), (338.2, 0.2), (348.6, 0.2), (349.0, 0), (353.4, 0), (353.8, 0.25), (355.9, 0.25), (356.4, 0), (384.0, 0), (385.0, 1), (401.0, 1), (402.0, 0.55), (411.65, 0.55)]
    )
    # the arm space and the science, the clinic's hum under the Berlin boy
    bus += 0.04 * pm.night_drone(n) * fb([(348.6, 0), (349.1, 1), (353.4, 1), (353.8, 0), (355.9, 0), (356.6, 0.7), (360.5, 0.7), (360.9, 0), (364.1, 0), (364.5, 0.7), (367.0, 0.7), (367.4, 0), (372.1, 0), (372.6, 1), (382.0, 1), (382.4, 0)])
    bus += 0.02 * c4.hum(rng, n) * fb([(360.5, 0), (361.0, 1), (364.1, 1), (364.5, 0), (367.0, 0), (367.5, 1), (372.1, 1), (372.5, 0)])


def outro(bus: np.ndarray) -> None:
    """the end: a light rising figure in D under the call to action, settling on a held chord"""
    notes = [D4, FS4, A4, D5, A4, FS4, A4, D5, FS5, D5, A4, D5]
    for i, f in enumerate(notes):
        sfx.place(bus, c2.pluck(f, 0.7), at(401.6 + i * 0.55), 0.028)
    sfx.place(bus, pm.bell([D4, FS4, A4, D5], 3.5, 1.0), at(408.2), 0.05)


def spots(bus: np.ndarray, rng: np.random.Generator) -> None:
    # the train stops: a low hit and the brakes' hiss
    sfx.place(bus, pm.low_hit(), at(334.2), 0.1)
    sfx.place(bus, hiss(rng, 1.6), at(334.3), 0.03)
    # the crowd backing away: scuffs
    for t in (335.8, 336.1, 336.35, 336.7, 337.0, 337.3, 337.6):
        sfx.place(bus, c2.scrape(rng, 0.13), at(t), 0.022)
    # the door at your feet: a low dented ring
    sfx.place(bus, pm.bell([D4 / 2, A4 / 2], 2.4, 1.6), at(338.5), 0.035)
    # Gran takes the good hand; "You held me, love.": a warm chord
    sfx.place(bus, pm.bell([D5], 1.4, 2), at(344.0), 0.03)
    sfx.place(bus, pm.bell([D4, FS4, A4], 3.0, 1.0), at(344.8), 0.035)
    # the muscle still pulsing in the arm, pulling on nothing
    for t in np.arange(349.2, 353.4, 1.96):
        sfx.place(bus, sfx.thump(), at(float(t)), 0.035)
    # "Is any of this real?": not a hundred times (low), the pieces (bright)
    sfx.place(bus, pm.swell(0.8, rng, 300, 2500), at(355.6), 0.035)
    sfx.place(bus, c2.pluck(D2 * 2, 1.2), at(357.94), 0.05)
    sfx.place(bus, pm.bell([A5], 1.2, 2.5), at(359.62), 0.03)
    # the cards
    for t in (361.0, 365.4, 367.6, 369.3, 374.4, 402.64, 404.88, 407.98):
        sfx.place(bus, pm.pop(rng), at(t), 0.03)
    # the boy lifts the dumbbells: a small clink
    sfx.place(bus, pm.bell([A5, A5 * 1.5], 0.5, 6), at(369.4), 0.025)
    # the sensors: a soft blip as they ease the muscle off
    sfx.place(bus, sfx.glide(1800, 1200, 0.12), at(377.3), 0.03)
    # weeks later
    sfx.place(bus, pm.swell(1.0, rng, 300, 3000), at(383.5), 0.04)
    # the rice ball pressed into the good hand; it holds: a warm bell
    sfx.place(bus, c2.crunch(rng, 0.2, 400), at(388.9), 0.02)
    sfx.place(bus, pm.bell([D5, A5], 2.0, 1.8), at(391.44), 0.04)
    # two cane taps on the reader, each answered by the gate's chirp
    for t in (393.45, 393.9):
        sfx.place(bus, sfx.tick(700, 0.04), at(t), 0.06)
        sfx.place(bus, sfx.glide(1800, 2400, 0.08), at(t + 0.04), 0.03)
    # the steel handle crumples
    sfx.place(bus, c2.creak(260, 120, 0.5), at(395.9), 0.04)
    sfx.place(bus, c2.crunch(rng, 0.3, 2000), at(396.0), 0.08)
    # "Uh-oh.": two plucks falling
    sfx.place(bus, sfx.whoosh(0.3, rng), at(400.3) - 0.15, 0.04)
    sfx.place(bus, c2.pluck(A4, 0.5), at(400.4), 0.04)
    sfx.place(bus, c2.pluck(D4, 0.8), at(400.62), 0.04)
    outro(bus)
    for t, f in ((341.4, A4), (347.26, FS4), (353.6, D4), (360.82, A4), (372.38, FS4), (379.42, D5), (384.42, A4), (398.04, FS4)):
        sfx.place(bus, c2.pluck(f), at(t), 0.03)


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "film_mix.wav")
    assert sr == SR, sr
    v = voice.astype(np.float64)[int(T0 * SR) : int(T1 * SR)] / 32768.0
    rng = np.random.default_rng(333)
    fx = np.zeros(len(v))
    beds(fx, rng)
    spots(fx, rng)
    # fade the tail into the picture's dip to black
    tail = int(1.2 * SR)
    fx[-tail:] *= np.linspace(1, 0, tail)
    mix = v + fx[:, None]
    mix[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 0.5
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "ch7_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'ch7_mix.wav'}, {len(v) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
