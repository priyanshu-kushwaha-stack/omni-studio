// Hand-built shots for "What If Your Muscles Were 100x Stronger?". Every one is a normal sheet shot (set, angle,
// camera, cast, labels in shots.yaml) drawn the way ShotView draws it, plus prop overlays the sheet cannot express:
// the car, jam jar and table halves (pieces on the bodybuilder's parts sheet), the rice ball and cane (library props),
// the train door cut from the platform close plate, cracks and rice-grain bursts. The overlays sit inside the camera
// view, so they move with the plate and the people. Times are film seconds on the voice B clock (shots.yaml).
//
// An overlay in shots.yaml (`overlay:` on the shot, passed through to film.json):
//   {kind: img, src: cast/pieces/bodybuilder_12.png, k: [[t, x, y, w, rot, opacity], ...], front: true}
//   {kind: clip, src: sets/platform/close.png, crop: [x0, y0, x1, y1], k: [[t, x, y, w, rot, opacity, tilt], ...]}
//   {kind: crack, x, y, r, at}            hairline cracks spreading from (x, y)
//   {kind: burst, x, y, at, n, color}     grains flying out from (x, y)
//   {kind: shake, at, to, amp}            extra hand-held shake on the whole view
// x, y are the overlay's centre in frame pixels; w its width; crop is in fractions of the source image.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {View, SetPlate, People, camAt, Z_FLOOR, Labels, Air, Scope, FreezeFrame, keys, IO, OUT} from '@suppose/kit';
import type {Shot, ShotData, FilmData, SetAngle} from '@suppose/kit';

type K = number[];
type Ov = {
  kind: 'img' | 'clip' | 'crack' | 'burst' | 'shake' | 'hole'; // hole: dark doorway at (x, y), r wide, n tall, from `at`
  src?: string;
  k?: K[];
  crop?: [number, number, number, number];
  front?: boolean;
  x?: number;
  y?: number;
  r?: number;
  at?: number;
  to?: number;
  n?: number;
  amp?: number;
  color?: string;
};
type PropShot = ShotData & {overlay?: Ov[]};

// Interpolate keyframe column `i` of `ks` at time t.
const col = (t: number, ks: K[], i: number, dflt: number) =>
  keys(
    t,
    ks.map((r, j) => [r[0], r[i] ?? dflt, j ? IO : undefined] as [number, number, typeof IO | undefined]),
  );

const imgSize: Record<string, [number, number]> = {};
const aspect = (src: string, crop?: Ov['crop']) => {
  // Parts and props are portrait-ish; the clip crops are given in fractions, the plate is 16:9.
  if (crop) return ((crop[3] - crop[1]) * 9) / ((crop[2] - crop[0]) * 16);
  return imgSize[src] ? imgSize[src][1] / imgSize[src][0] : 1;
};

const Placed: React.FC<{ov: Ov; t: number}> = ({ov, t}) => {
  const ks = ov.k ?? [[0, 640, 360, 200, 0, 1, 0]];
  const x = col(t, ks, 1, 640);
  const y = col(t, ks, 2, 360);
  const w = col(t, ks, 3, 200);
  const rot = col(t, ks, 4, 0);
  const o = col(t, ks, 5, 1);
  const tilt = col(t, ks, 6, 0);
  if (o <= 0.001) return null;
  const tf = `translate(-50%, -50%) perspective(900px) rotateX(${tilt}deg) rotate(${rot}deg)`;
  if (ov.kind === 'clip' && ov.crop) {
    const [x0, y0, x1, y1] = ov.crop;
    const full = w / (x1 - x0); // the whole plate's width at this scale
    const h = w * aspect('', ov.crop);
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', opacity: o, transform: tf, transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 14px rgba(20,10,30,.55))'}}>
        <Img src={staticFile(ov.src!)} style={{position: 'absolute', width: full, height: (full * 9) / 16, left: -x0 * full, top: -y0 * ((full * 9) / 16)}} />
      </div>
    );
  }
  return (
    <Img
      src={staticFile(ov.src!)}
      style={{position: 'absolute', left: x, top: y, width: w, opacity: o, transform: tf, filter: 'drop-shadow(0 10px 10px rgba(20,10,30,.45))'}}
    />
  );
};

const Crack: React.FC<{ov: Ov; t: number}> = ({ov, t}) => {
  const p = keys(t, [[ov.at ?? 0, 0], [(ov.at ?? 0) + 0.35, 1, OUT]]);
  if (p <= 0) return null;
  const r = (ov.r ?? 90) * p;
  const arms = [0, 47, 101, 158, 203, 251, 309];
  return (
    <svg width={1280} height={720} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {arms.map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const len = r * (0.6 + 0.4 * ((i * 37) % 10) / 10);
        const mx = ov.x! + Math.cos(rad + 0.2) * len * 0.5;
        const my = ov.y! + Math.sin(rad + 0.2) * len * 0.22;
        const ex = ov.x! + Math.cos(rad) * len;
        const ey = ov.y! + Math.sin(rad) * len * 0.45;
        return <path key={a} d={`M${ov.x} ${ov.y} L${mx} ${my} L${ex} ${ey}`} stroke="#2a1830" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />;
      })}
    </svg>
  );
};

const Burst: React.FC<{ov: Ov; t: number}> = ({ov, t}) => {
  const lt = t - (ov.at ?? 0);
  if (lt < 0 || lt > 1.4) return null;
  const n = ov.n ?? 26;
  return (
    <svg width={1280} height={720} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + i * 0.37;
        const v = 140 + ((i * 53) % 90);
        const x = ov.x! + Math.cos(a) * v * lt;
        const y = ov.y! + Math.sin(a) * v * lt * 0.8 + 260 * lt * lt;
        return <ellipse key={i} cx={x} cy={y} rx={4} ry={6} transform={`rotate(${i * 29} ${x} ${y})`} fill={ov.color ?? '#fbf6ea'} stroke="#c9b9a0" strokeWidth={0.8} opacity={1 - lt / 1.4} />;
      })}
    </svg>
  );
};

const shakeAt = (ovs: Ov[], t: number) => {
  let dx = 0;
  let dy = 0;
  for (const s of ovs) {
    if (s.kind !== 'shake' || t < (s.at ?? 0) || t > (s.to ?? (s.at ?? 0) + 0.6)) continue;
    const fade = 1 - (t - s.at!) / ((s.to ?? s.at! + 0.6) - s.at!);
    dx += Math.sin(t * 91) * (s.amp ?? 8) * fade;
    dy += Math.cos(t * 77) * (s.amp ?? 8) * 0.6 * fade;
  }
  return [dx, dy];
};

const Layer: React.FC<{ovs: Ov[]; t: number; front: boolean}> = ({ovs, t, front}) => (
  <>
    {ovs.map((ov, i) => {
      if (ov.kind === 'hole')
        return front || t < (ov.at ?? 0) ? null : (
          <div key={i} style={{position: 'absolute', left: ov.x! - ov.r! / 2, top: ov.y! - ov.n! / 2, width: ov.r, height: ov.n, borderRadius: 10, background: 'linear-gradient(#140c1c, #2a1c34)', boxShadow: 'inset 0 0 30px #000'}} />
        );
      if (ov.kind === 'crack') return front ? null : <Crack key={i} ov={ov} t={t} />;
      if (ov.kind === 'burst') return front ? <Burst key={i} ov={ov} t={t} /> : null;
      if (ov.kind === 'img' || ov.kind === 'clip') return Boolean(ov.front) === front ? <Placed key={i} ov={ov} t={t} /> : null;
      return null;
    })}
  </>
);

const Scene: React.FC<{shot: PropShot; film: FilmData; angle: SetAngle; t: number}> = ({shot, film, angle, t}) => {
  const ovs = shot.overlay ?? [];
  const l = (t - shot.from) / Math.max(1e-6, shot.to - shot.from);
  const cam = camAt(shot.camera ?? {move: 'still'}, l, t);
  const z = Math.min(angle.bounds?.zmax ?? Infinity, Math.max(Z_FLOOR, cam.z));
  const [sx, sy] = shakeAt(ovs, t);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) rotate(${cam.roll}deg) scale(${1 + Math.abs(cam.roll) * 0.03})`}}>
        <View z={z} fx={cam.fx} fy={cam.fy} k={angle.parallax} bg={<SetPlate angle={angle} />}>
          <Layer ovs={ovs} t={t} front={false} />
          <People shot={shot} film={film} angle={angle} t={t} />
          <Layer ovs={ovs} t={t} front />
        </View>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// The shot that holds film time t (custom shots get the film, not their own entry).
const current = (film: FilmData, t: number): PropShot | undefined =>
  (film.shots as PropShot[]).find((s) => s.custom && t >= s.from - 1e-6 && t < s.to + 1e-6);

export const Props: Shot = ({t, film}) => {
  const shot = current(film, t);
  if (!shot) return null;
  const angle = film.sets?.[shot.set ?? '']?.angles?.[shot.angle ?? ''];
  if (!angle) return null;
  const scene = <Scene shot={shot} film={film} angle={angle} t={shot.type === 'freeze' ? shot.from : t} />;
  return (
    <>
      {shot.type === 'freeze' ? <FreezeFrame t={t} t0={shot.from} t1={shot.to} badge={shot.badge}>{scene}</FreezeFrame> : scene}
      <Air shot={shot} t={t} />
      <Labels shot={shot} t={t} />
      <Scope shot={shot} t={t} />
    </>
  );
};

// Natural sizes (px) of the overlay sources, so a width gives the right height.
Object.assign(imgSize, {
  'cast/pieces/bodybuilder_12.png': [468, 301],
  'cast/pieces/bodybuilder_13.png': [152, 232],
  'cast/pieces/bodybuilder_7.png': [206, 364],
  'cast/pieces/bodybuilder_8.png': [200, 364],
  'props/rice.png': [257, 232],
  'props/cane.png': [114, 558],
  'props/phone.png': [123, 215],
});
