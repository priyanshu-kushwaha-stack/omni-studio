"""Sound for chapter 2 of the muscles film (film time 55.3-121.75 s). Cuts the narration mix (film_mix.wav, untouched)
to the chapter and lays beds and spot effects over it, by the pilot's rules: beds cross cuts with ramps, the next
scene's bed starts before its cut, hits stay in D, every sound has faded edges. Synthesised here or by the channel's
synths (core/engines/suppose/scripts/sfx.py); nothing paid.

    .venv/bin/python channels/say-suppose/lab/depth-poc/audio/ch2_mix.py <public-dir>

Lab code: not the kit.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pilot_mix as pm  # noqa: E402

sfx = pm.sfx
SR = pm.SR
T0, T1 = 55.3, 121.75
D5, FS5, A5, D6 = 587.33, 739.99, 880.0, 1174.66


def at(t: float) -> float:
    """film time -> chapter time"""
    return t - T0


def beep(n_beeps: int = 2) -> np.ndarray:
    """two short alarm beeps, soft square-ish at 1.8 kHz"""
    t = np.arange(int(0.09 * SR)) / SR
    b = np.tanh(3 * np.sin(2 * np.pi * 1800 * t)) * np.minimum(1, t / 0.004) * np.minimum(1, (0.09 - t) / 0.01)
    gap = np.zeros(int(0.06 * SR))
    return np.concatenate([np.concatenate([b, gap]) for _ in range(n_beeps)])


def crunch(rng: np.random.Generator, dur: float = 0.35, lo: float = 1500) -> np.ndarray:
    """plastic and glass giving way: a stutter of high noise grains over a short low knock"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = signal.lfilter(*signal.butter(2, lo, btype="high", fs=SR), rng.standard_normal(n))
    grains = np.zeros(n)
    for _ in range(14):
        s = int(rng.uniform(0, 0.6) * n)
        ln = int(rng.uniform(0.004, 0.02) * SR)
        grains[s : s + ln] += rng.uniform(0.4, 1)
    knock = np.sin(2 * np.pi * 120 * t) * np.exp(-t * 30)
    return pm.norm(noise * grains * np.exp(-t * 6) + 0.8 * knock)


def creak(f0: float, f1: float, dur: float) -> np.ndarray:
    """metal bending: a slow, wobbly glide with a rough edge"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.geomspace(f0, f1, n) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.4 * np.sin(2 * ph + 0.3) + 0.2 * np.sign(np.sin(3 * ph))
    return pm.norm(x * np.sin(np.pi * t / dur) ** 0.6)


def shatter(rng: np.random.Generator) -> np.ndarray:
    """ceramic breaking: a crack, then tinkling pieces"""
    x = crunch(rng, 0.25, 2500)
    tail = np.zeros(int(1.2 * SR))
    for _ in range(18):
        f = rng.uniform(2500, 6500)
        d = int(rng.uniform(0.04, 0.12) * SR)
        tt = np.arange(d) / SR
        s = int(rng.uniform(0.02, 1.0) * SR)
        tail[s : s + d] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 40) * rng.uniform(0.2, 0.6)
    out = np.zeros(len(tail))
    out[: len(x)] += x
    return pm.norm(out + tail)


def birds(rng: np.random.Generator, length: float) -> np.ndarray:
    """a few distant chirps"""
    n = int(length * SR)
    out = np.zeros(n)
    tt = 0.3
    while tt < length - 0.5:
        d = int(rng.uniform(0.05, 0.12) * SR)
        t = np.arange(d) / SR
        f = rng.uniform(2800, 4200) + 1500 * np.sin(np.pi * t / t[-1])
        chirp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1])
        for k in range(int(rng.integers(1, 4))):
            s = int((tt + k * 0.15) * SR)
            if s + d < n:
                out[s : s + d] += chirp
        tt += rng.uniform(0.8, 2.2)
    return pm.norm(out)


def traffic(rng: np.random.Generator, n: int) -> np.ndarray:
    """a street a block away: brown rumble and the odd passing swell"""
    t = np.arange(n) / SR
    brown = np.cumsum(rng.standard_normal(n))
    brown = signal.lfilter(*signal.butter(2, [40, 500], btype="band", fs=SR), brown)
    swell = 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t) ** 2
    return pm.norm(pm.norm(brown) * swell + 0.3 * pm.norm(pm.pink(rng, n)))


def engine(n: int) -> np.ndarray:
    """a bus idling, its hazards ticking"""
    t = np.arange(n) / SR
    rumble = np.sin(2 * np.pi * 38 * t) + 0.5 * np.sin(2 * np.pi * 76 * t + 0.4) + 0.25 * np.sin(2 * np.pi * 114 * t)
    rumble *= 0.75 + 0.25 * np.sin(2 * np.pi * 6.5 * t)
    clicks = np.zeros(n)
    for k in range(int(n / SR * 2.4)):
        s = int(k / 2.4 * SR)
        d = int(0.012 * SR)
        if s + d < n:
            clicks[s : s + d] += np.sin(2 * np.pi * 2200 * np.arange(d) / SR) * np.exp(-np.arange(d) / SR * 300)
    return pm.norm(pm.norm(rumble) + 0.25 * clicks)


def scrape(rng: np.random.Generator, dur: float) -> np.ndarray:
    """rubber soles skidding: band noise that stutters"""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = signal.lfilter(*signal.butter(2, [600, 3000], btype="band", fs=SR), rng.standard_normal(n))
    return pm.norm(x * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / dur) ** 0.5)


def pluck(f: float, dur: float = 0.6) -> np.ndarray:
    t = np.arange(int(dur * SR)) / SR
    return pm.norm((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 7) * np.minimum(1, t / 0.004))


def beds(bus: np.ndarray, rng: np.random.Generator) -> None:
    n = len(bus)
    fb = lambda pts: pm.fade_bed(n, [(at(a), g) for a, g in pts])  # noqa: E731
    bus += 0.02 * birds(rng, n / SR) * fb([(55.3, 0), (55.8, 1), (64.9, 1), (65.5, 0)])
    room = pm.kitchen_tone(rng, n)
    bus += 0.025 * room * fb([(55.3, 0), (55.8, 0.6), (64.9, 0.6), (65.1, 0), (65.15, 0), (65.4, 1), (76.9, 1), (77.5, 0), (86.9, 0), (87.5, 1), (89.8, 1), (90.2, 0)])
    bus += 0.045 * pm.night_drone(n) * fb([(76.8, 0), (77.6, 1), (86.9, 1), (87.6, 0)])
    bus += 0.03 * traffic(rng, n) * fb([(89.7, 0), (90.2, 1), (121.3, 1), (121.75, 0)])
    bus += 0.012 * birds(rng, n / SR) * fb([(89.7, 0), (90.2, 1), (110.4, 1), (110.8, 0.5), (121.75, 0.5)])
    bus += 0.04 * engine(n) * fb([(110.3, 0), (110.8, 1), (121.3, 1), (121.75, 0)])


def spots(bus: np.ndarray, rng: np.random.Generator) -> None:
    # alarm until the thumb goes through, then the crunch
    tt = 55.5
    while tt < 58.45:
        sfx.place(bus, beep(), at(tt), 0.035)
        tt += 0.55
    sfx.place(bus, crunch(rng), at(58.64), 0.14)
    # whips
    for w in (65.32, 90.03, 110.6):
        sfx.place(bus, sfx.whoosh(0.34, rng), at(w) - 0.17, 0.07)
    # fork twisting, bowl shattering
    sfx.place(bus, creak(900, 420, 1.3), at(67.1), 0.035)
    sfx.place(bus, shatter(rng), at(69.92), 0.12)
    # the tooth: in on a swell, the man lands, the truck lands, the tooth glows
    sfx.place(bus, pm.swell(0.6, rng, 2500, 7000), at(76.7), 0.04)
    sfx.place(bus, pm.bell([D5, A5], 2.0, 1.8), at(77.27), 0.06)
    sfx.place(bus, sfx.thump(), at(81.35), 0.06)
    sfx.place(bus, pm.low_hit(), at(84.8), 0.15)
    sfx.place(bus, crunch(rng, 0.3, 800), at(84.8), 0.05)
    sfx.place(bus, pm.bell([D5, FS5, A5], 2.2, 1.6), at(85.7), 0.05)
    # chewing, very carefully
    for c in (88.0, 88.85, 89.6):
        sfx.place(bus, crunch(rng, 0.08, 3000), at(c), 0.025)
    # the car groans up, the pavement goes
    sfx.place(bus, creak(160, 110, 1.1), at(97.9), 0.05)
    sfx.place(bus, pm.low_hit(), at(101.22), 0.18)
    sfx.place(bus, crunch(rng, 0.6, 400), at(101.22), 0.09)
    # feet slide on the road
    sfx.place(bus, scrape(rng, 1.4), at(114.2), 0.06)
    # a soft pluck as each number card or force arrow lands; the hundred-times ones lower
    for t, f in ((60.45, A5), (64.16, D5), (90.23, A5), (93.98, D5), (96.44, FS5), (103.58, D5), (116.2, A5), (117.0, D5), (118.6, FS5)):
        sfx.place(bus, pluck(f), at(t), 0.035)


def main(public: Path) -> None:
    sr, voice = wavfile.read(public / "film_mix.wav")
    assert sr == SR, sr
    v = voice.astype(np.float64) / 32768.0
    v = v[int(T0 * SR) : int(T1 * SR)]
    rng = np.random.default_rng(55)
    fx = np.zeros(len(v))
    beds(fx, rng)
    spots(fx, rng)
    mix = v + fx[:, None]
    peak = np.abs(mix).max()
    if peak > 0.89:
        mix *= 0.89 / peak
    wavfile.write(public / "ch2_mix.wav", SR, (mix * 32767).astype(np.int16))
    print(f"wrote {public / 'ch2_mix.wav'}, {len(v) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
