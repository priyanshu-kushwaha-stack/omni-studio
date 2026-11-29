"""Sound for chapter 5 of the muscles film (film time 240.3-277.55 s): the heart. Same rules and synths as ch2-ch4:
narration (film_mix.wav) untouched, beds crossing cuts with ramps, hits in D, faded edges, nothing paid.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/ch5_mix.py <public-dir>

Lab code: not the kit.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ch2_mix as c2  # noqa: E402
import ch3_mix as c3  # noqa: E402

pm, sfx, SR = c2.pm, c2.sfx, c2.SR
T0, T1 = 240.3, 277.55
D2, D4, FS4, A4, D5, A5 = 73.42, 293.66, 369.99, 440.0, 587.33, 880.0


def at(t: float) -> float:
    return t - T0


def beds(bus: np.ndarray, rng: np.random.Generator) -> None:
    n = len(bus)
    fb = lambda pts: pm.fade_bed(n, [(at(a), g) for a, g in pts])  # noqa: E731
    # the station in the morning, out through the push into the night
    bus += 0.035 * sfx.murmur(rng, n / SR, []) * fb([(240.3, 0), (240.7, 1), (265.6, 1), (266.6, 0)])
    # the kitchen at night: a low room and the night drone; the street between the inserts is wind
    bus += 0.02 * pm.kitchen_tone(rng, n) * fb([(266.0, 0), (266.8, 1), (271.9, 1), (272.1, 0), (275.1, 0), (275.3, 1), (277.55, 1)])
    bus += 0.035 * pm.night_drone(n) * fb([(266.0, 0), (267.0, 1), (277.55, 1)])
    bus += 0.02 * c3.wind(rng, n) * fb([(271.85, 0), (272.05, 1), (275.1, 1), (275.3, 0)])


def spots(bus: np.ndarray, rng: np.random.Generator) -> None:
    # two cane taps on the reader, each answered by the gate's chirp
    for t in (245.86, 246.3):
        sfx.place(bus, sfx.tick(700, 0.04), at(t), 0.06)
        sfx.place(bus, sfx.glide(1800, 2400, 0.08), at(t + 0.04), 0.03)
    # the rice ball pressed into the palm, then it bursts
    sfx.place(bus, c2.crunch(rng, 0.2, 400), at(248.5), 0.025)
    sfx.place(bus, c2.crunch(rng, 0.35, 600), at(254.4), 0.07)
    sfx.place(bus, pm.low_hit(), at(254.5), 0.06)
    # the steel pillar: a low dented ring as the handprint shows
    sfx.place(bus, pm.bell([D4 / 2, A4 / 2], 2.4, 1.6), at(260.3), 0.05)
    sfx.place(bus, c2.creak(140, 90, 0.7), at(260.25), 0.025)
    # into the night
    sfx.place(bus, pm.swell(0.8, rng, 300, 2500), at(265.6), 0.04)
    sfx.place(bus, pm.bell([D5, A5], 2.2, 1.7), at(266.4), 0.04)
    # the egg cracks, the rice bursts
    sfx.place(bus, c2.crunch(rng, 0.12, 3000), at(269.88), 0.08)
    sfx.place(bus, c2.crunch(rng, 0.3, 600), at(271.1), 0.06)
    # the whips
    for t in (271.97, 275.18):
        sfx.place(bus, sfx.whoosh(0.34, rng), at(t) - 0.17, 0.06)
    # the lamppost groans and folds; the light flickers
    sfx.place(bus, c2.creak(160, 70, 1.0), at(273.2), 0.05)
    sfx.place(bus, pm.low_hit(), at(274.3), 0.12)
    sfx.place(bus, c2.shatter(rng), at(274.35), 0.03)
    # the tally counting up, then "none held" on a low D
    for i in range(14):
        sfx.place(bus, sfx.tick(1500 + 40 * i, 0.03), at(275.25 + i * 0.05), 0.025)
    sfx.place(bus, c2.pluck(D2 * 2, 1.6), at(276.64), 0.06)
    for t, f in ((242.0, A4), (247.74, FS4), (250.42, D5), (256.44, A4), (263.8, D4)):
        sfx.place(bus, c2.pluck(f), at(t), 0.03)


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "film_mix.wav")
    assert sr == SR, sr
    v = voice.astype(np.float64)[int(T0 * SR) : int(T1 * SR)] / 32768.0
    rng = np.random.default_rng(240)
    fx = np.zeros(len(v))
    beds(fx, rng)
    spots(fx, rng)
    mix = v + fx[:, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "ch5_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'ch5_mix.wav'}, {len(v) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
