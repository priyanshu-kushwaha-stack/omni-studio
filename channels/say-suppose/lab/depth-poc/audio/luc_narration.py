"""luc_narration.py <cues_b.json> <takes-dir> <luc-dir> <out.wav>: the muscles film's voice track with the narrator in
Luc (paid, owner OK 2026-12-01) on the voice B cue times the picture was cut to. Character lines keep their free local
takes. Each Luc take is trimmed of silence; a take longer than its slot is started up to 0.3 s early when the pause before allows, then sped up by at most 15% (atempo, pitch kept)
and the rest borrows from the pause after it, pushing later lines only as far as needed. Lab code: not the kit."""

import ast, json, subprocess, sys, tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile

SR, FADE, GAP, MAXT, EARLY = 48000, int(0.012 * 48000), 0.05, 1.15, 0.3


def decode(path: Path, tempo: float = 1.0) -> np.ndarray:
    af = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse'
    if tempo > 1.001:
        af += f',atempo={tempo:.4f}'
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-af', af, '-ac', '1', '-ar', str(SR), t.name], check=True)
        _, x = wavfile.read(t.name)
    x = x.astype(np.float32) / 32768.0
    x[:FADE] *= np.linspace(0, 1, FADE); x[-FADE:] *= np.linspace(1, 0, FADE)
    return x


def main(cues_path: str, takes: str, luc: str, out: str) -> None:
    c = json.load(open(cues_path)); dur = c['duration']; cues = c['cues']
    cues = ast.literal_eval(cues) if isinstance(cues, str) else cues
    cues = sorted(cues, key=lambda x: x['start'])
    track = np.zeros(int(dur * SR) + SR, np.float32)
    prev_end, drift, log = 0.0, [], []
    for i, q in enumerate(cues):
        nxt = cues[i + 1]['start'] if i + 1 < len(cues) else dur
        name = q['line']
        start = max(q['start'], prev_end + GAP)
        if name.endswith('narrator'):
            x = decode(Path(luc) / f'{name[:3]}.mp3')
            need = len(x) / SR - (nxt - start - GAP)
            if need > 0:  # start early into the pause before, as far as it allows
                start = max(prev_end + GAP, q['start'] - EARLY, start - need)
            slot = nxt - start - GAP
            if len(x) / SR > slot:
                x = decode(Path(luc) / f'{name[:3]}.mp3', min(MAXT, len(x) / SR / slot))
        else:
            sr, x = wavfile.read(Path(takes) / f'{name}.wav')
            x = x.astype(np.float32); x = (x.mean(1) if x.ndim > 1 else x)
            x /= 32768.0 if np.abs(x).max() > 2 else 1.0
            if sr != SR:
                from scipy.signal import resample_poly
                x = resample_poly(x, SR // 100, sr // 100).astype(np.float32)
            x = x[: int((q['end'] - q['start']) * SR) + FADE]
        a = int(start * SR); track[a:a + len(x)] += x[: len(track) - a]
        prev_end = start + len(x) / SR
        drift.append(abs(start - q['start'])); log.append({'line': name, 'start': round(start, 3), 'end': round(prev_end, 3)})
    track = track[: int(dur * SR)]
    track *= 0.89 / max(1e-6, np.abs(track).max())
    st = np.stack([track, track], 1)
    wavfile.write(out, SR, (st * 32767).astype(np.int16))
    json.dump({'duration': dur, 'cues': log}, open(Path(out).with_suffix('.cues.json'), 'w'), indent=0)
    print(f'wrote {out}; max push {max(drift):.2f}s, lines pushed >0.15s: {sum(d > 0.15 for d in drift)}')


if __name__ == '__main__':
    main(*sys.argv[1:5])
