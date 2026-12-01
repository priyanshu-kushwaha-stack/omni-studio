"""Sound for chapter 6 of the muscles film (film time 277.55-333.95 s): the choice. Same rules and synths as ch2-ch5:
narration (film_mix.wav) untouched, beds crossing cuts with ramps, hits in D, faded edges, nothing paid.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/ch6_mix.py <public-dir>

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
T0, T1 = 277.55, 333.95
D2, D4, FS4, A4, D5, A5 = 73.42, 293.66, 369.99, 440.0, 587.33, 880.0


def at(t: float) -> float:
    return t - T0


def rumble(rng: np.random.Generator, n: int) -> np.ndarray:
    """the train rolling: low noise with wheel clacks that speed up, then slow under the choice"""
    lo = signal.lfilter(*signal.butter(2, 180, fs=SR), pm.pink(rng, n))
    x = pm.norm(lo)
    clack, tt, gap = sfx.thump(), 289.6, 0.9
    while tt < T1 - 0.5:
        sfx.place(x, clack, at(tt), 0.6)
        gap = max(0.32, gap * 0.9) if tt < 295.2 else min(1.4, gap * 1.06)
        tt += gap
    return pm.norm(x)


def beds(bus: np.ndarray, rng: np.random.Generator) -> None:
    n = len(bus)
    fb = lambda pts: pm.fade_bed(n, [(at(a), g) for a, g in pts])  # noqa: E731
    # the station murmur, thinning to a hush once the crowd stops to watch; out under the arm and the night table
    bus += 0.035 * sfx.murmur(rng, n / SR, []) * fb(
        [(277.55, 0), (277.95, 1), (286.0, 1), (288.0, 0.35), (298.7, 0.35), (299.2, 0), (313.7, 0), (314.2, 0.3), (315.6, 0.3), (316.4, 0), (325.3, 0), (327.6, 0), (328.0, 0.25), (333.95, 0.25)]
    )
    bus += 0.05 * rumble(rng, n) * fb([(289.4, 0), (290.2, 1), (298.7, 1), (299.1, 0), (304.5, 0), (304.9, 0.6), (310.8, 0.6), (311.1, 0), (313.6, 0), (314.0, 0.6), (324.9, 0.6), (325.3, 0), (327.6, 0), (328.0, 0.3), (330.5, 0)])
    # the night space for the arm, the kitchen for the tally
    bus += 0.045 * pm.night_drone(n) * fb([(298.7, 0), (299.2, 1), (304.4, 1), (304.9, 0), (325.0, 0), (325.4, 1), (327.6, 1), (328.0, 0)])
    bus += 0.02 * pm.kitchen_tone(rng, n) * fb([(310.8, 0), (311.2, 1), (313.5, 1), (313.9, 0)])


def spots(bus: np.ndarray, rng: np.random.Generator) -> None:
    # the door chime and the leaves thudding shut on the strap
    sfx.place(bus, pm.bell([A5, FS4 * 2], 0.9, 3), at(284.9), 0.04)
    sfx.place(bus, sfx.thump(), at(285.95), 0.12)
    sfx.place(bus, c2.creak(300, 220, 0.4), at(286.0), 0.03)
    # the strap pulls taut as it rolls
    sfx.place(bus, c2.creak(180, 260, 1.2), at(289.4), 0.04)
    sfx.place(bus, sfx.whoosh(0.34, rng), at(289.2) - 0.17, 0.06)
    # feet scuffing
    for t in (295.4, 295.75, 296.05, 296.5):
        sfx.place(bus, c2.scrape(rng, 0.15), at(t), 0.03)
    # the hypothetical tear: strain, then a wet snap
    sfx.place(bus, c2.creak(150, 420, 2.4), at(300.0), 0.04)
    sfx.place(bus, c2.crunch(rng, 0.2, 1200), at(302.65), 0.1)
    sfx.place(bus, pm.low_hit(), at(302.7), 0.08)
    # the wrist and the rice ball: a soft bell
    sfx.place(bus, pm.bell([D5], 1.6, 2), at(307.9), 0.035)
    # 41 burst, none held: a low D
    sfx.place(bus, c2.pluck(D2 * 2, 1.4), at(312.54), 0.06)
    # the choice: whips, a held breath, then the hit as the hand goes on the door
    for t in (316.0, 317.05):
        sfx.place(bus, sfx.whoosh(0.3, rng), at(t) - 0.15, 0.05)
    sfx.place(bus, pm.swell(1.4, rng, 200, 1500), at(318.6), 0.05)
    sfx.place(bus, sfx.thump(), at(320.7), 0.1)
    # steel peeling like paper: a long tearing scrape and a groan, the brakes
    sfx.place(bus, c2.scrape(rng, 1.8), at(322.9), 0.08)
    sfx.place(bus, c2.creak(120, 60, 1.8), at(322.9), 0.06)
    sfx.place(bus, c3.boom(), at(324.6), 0.08)
    # the tendon lets go
    sfx.place(bus, c2.crunch(rng, 0.25, 900), at(325.75), 0.12)
    sfx.place(bus, pm.low_hit(), at(325.8), 0.12)
    # the hand closes gently, and nothing bursts: a warm chord
    sfx.place(bus, pm.swell(1.0, rng, 1500, 6000), at(330.6), 0.03)
    sfx.place(bus, pm.bell([D4, FS4, A4, D5], 3.0, 1.2), at(331.2), 0.07)
    # cinematic review: no plucks from 313.7 on, the crowd hush drops out before the choice
    for t, f in ((280.44, A4), (282.72, FS4), (297.18, D5), (304.78, A4)):
        sfx.place(bus, c2.pluck(f), at(t), 0.03)


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "film_mix.wav")
    assert sr == SR, sr
    v = voice.astype(np.float64)[int(T0 * SR) : int(T1 * SR)] / 32768.0
    rng = np.random.default_rng(277)
    fx = np.zeros(len(v))
    beds(fx, rng)
    spots(fx, rng)
    mix = v + fx[:, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "ch6_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'ch6_mix.wav'}, {len(v) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
