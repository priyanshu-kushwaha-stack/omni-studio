"""film_splice.py <out-dir>: the full muscles film from the chapter renders (Pilot.mp4, Ch2-Ch7.mp4 in <out-dir>), with
the join frames re-rendered with {noDip: true} (<out-dir>/join/) swapped in so no join dips to black, over
<out-dir>/film_full.wav (the chapter mixes, each fitted to its frame count). Lab code: not the kit."""
import subprocess, sys
O = sys.argv[1]
J = O + '/join/'
parts = [(O + '/Pilot.mp4', 0, 1659)]
tails = {'Ch2': (1978, 1989), 'Ch3': (2052, 2066), 'Ch4': (1482, 1496), 'Ch5': (1104, 1118), 'Ch6': (1678, 1692)}
ends = {'Ch2': 1989, 'Ch3': 2066, 'Ch4': 1496, 'Ch5': 1118, 'Ch6': 1692, 'Ch7': 2331}
for c in ['Ch2', 'Ch3', 'Ch4', 'Ch5', 'Ch6', 'Ch7']:
    parts.append((J + f'{c}_0-14.mp4', 0, 15))
    if c in tails:
        a, b = tails[c]
        parts.append((O + f'/{c}.mp4', 15, a))
        parts.append((J + f'{c}_{a}-{b - 1}.mp4', 0, b - a))
    else:
        parts.append((O + f'/{c}.mp4', 15, ends[c]))
files = sorted({p for p, _, _ in parts})
idx = {f: i for i, f in enumerate(files)}
fil = ''.join(f'[{idx[p]}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,format=yuv420p[s{i}];' for i, (p, a, b) in enumerate(parts))
fil += ''.join(f'[s{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=0[v]'
total = sum(b - a for _, a, b in parts)
print('frames', total, total / 30)
cmd = ['ffmpeg', '-loglevel', 'error', '-y'] + sum([['-i', f] for f in files], []) + ['-i', O + '/film_full.wav', '-filter_complex', fil, '-map', '[v]', '-map', f'{len(files)}:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', O + '/MusclesFilm.mp4']
subprocess.run(cmd, check=True)
