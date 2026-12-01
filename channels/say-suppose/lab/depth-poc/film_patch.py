"""apply_patches.py <out-dir> <ranges.txt>: swap re-rendered frame ranges (<out>/patch/Ch_a-b.mp4) into each chapter
render. Originals are kept once as Ch_v1.mp4 and patches always apply to those."""
import os, subprocess, sys
from collections import defaultdict
O, rf = sys.argv[1], sys.argv[2]
ends = {'Pilot': 1740, 'Ch2': 1989, 'Ch3': 2066, 'Ch4': 1496, 'Ch5': 1118, 'Ch6': 1692, 'Ch7': 2331}
rs = defaultdict(list)
for line in open(rf):
    c, r = line.split(); a, b = map(int, r.split('-')); rs[c].append((a, b, r))
for c, lst in rs.items():
    v1 = f'{O}/{c}_v1.mp4'
    if not os.path.exists(v1):
        os.rename(f'{O}/{c}.mp4', v1)
    segs, pos = [], 0
    for a, b, r in sorted(lst):
        if a > pos: segs.append((v1, pos, a))
        segs.append((f'{O}/patch/{c}_{r}.mp4', 0, b - a + 1)); pos = b + 1
    segs.append((v1, pos, ends[c]))
    files = sorted({p for p, _, _ in segs}); idx = {f: i for i, f in enumerate(files)}
    fil = ''.join(f'[{idx[p]}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,format=yuv420p[s{i}];' for i, (p, a, b) in enumerate(segs))
    fil += ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=0[v]'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + sum([['-i', f] for f in files], []) + ['-filter_complex', fil, '-map', '[v]', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-r', '30', f'{O}/{c}.mp4'], check=True)
    n = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', f'{O}/{c}.mp4'], capture_output=True, text=True).stdout.strip()
    print(c, 'frames', n, 'expected', ends[c])
