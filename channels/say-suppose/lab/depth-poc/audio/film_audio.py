"""film_audio.py <public-dir> <out.wav>: the full muscles film's sound, the pilot mix then each chapter mix, each cut
or padded to its chapter's exact frame count so the sound cannot drift from film_splice.py's picture. Lab code."""
import sys
import numpy as np
from scipy.io import wavfile
P, out = sys.argv[1:3]
parts = [('pilot_mix', 1659), ('ch2_mix', 1989), ('ch3_mix', 2066), ('ch4_mix', 1496), ('ch5_mix', 1118), ('ch6_mix', 1692), ('ch7_mix', 2331)]
SR, chunks = 48000, []
for name, frames in parts:
    sr, x = wavfile.read(f'{P}/{name}.wav'); assert sr == SR, (name, sr)
    n = int(round(frames / 30 * SR)); x = x[:n]
    chunks.append(np.pad(x, ((0, n - len(x)), (0, 0))))
wavfile.write(out, SR, np.concatenate(chunks)); print(out, sum(len(c) for c in chunks) / SR)
