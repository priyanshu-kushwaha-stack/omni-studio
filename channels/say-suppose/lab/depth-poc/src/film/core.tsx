// What every chapter of the muscles film shares (owner, 2026-11-29: "lets create a final video now complete", chapter by
// chapter): timing helpers, the camera rig, shots with a slow move each, whip pans, dissolves, data cards and grain. The
// pilot keeps its own copy of these; chapters 2+ build on this one. Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';
import type {Pose, V3} from '../three/Figure';

export const W = 1280, H = 720;
export const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], {...clamp, easing: ease});
export const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
export const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};
export const blinkAt = (t: number, seed: number, every = 3.1) => {
  const ph = (t + seed) % every;
  return ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
};
export const tremble = (t: number, a: number) => a * (Math.sin(t * 61) * 0.6 + Math.sin(t * 37 + 1) * 0.4);
// a figure that talks: the head bobs a little while the line plays
export const talking = (t: number, a: number, b: number): Partial<Pose> => (t >= a && t < b ? {tilt: 0.05 * Math.sin(t * 9), lean: 0.03 + 0.02 * Math.sin(t * 5)} : {});

// A 0.5x ultrawide (74° vertical) for shots with many people in them, with a camera move onto the subject (owner,
// 2026-11-29). Other shots pick their own lens.
export const WIDE = 74;

export type Shot<S extends string = string> = {
  from: number; to: number; set: S; pos: [V3, V3]; look: [V3, V3]; fov: number; focus: V3; bokeh: number;
  shake?: number; // handheld drift, metres
  bloom?: [number, number]; // intensity, threshold
  vignette?: number;
};

export const CamRig: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera, gl} = useThree();
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.near = 0.03;
  c.far = 200;
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};

export type Whip = {at: number; dir: 'down' | 'left' | 'right' | 'up'};
export const WHIP_LEN = 0.17;
// signed whip amount at t: rises to 1 into the cut, then falls from -1 back to 0 after it
export const whipAt = (whips: Whip[], t: number) => {
  for (const w of whips) {
    if (t > w.at - WHIP_LEN && t < w.at) return {w, k: Math.pow((t - (w.at - WHIP_LEN)) / WHIP_LEN, 2)};
    if (t >= w.at && t < w.at + WHIP_LEN) return {w, k: -Math.pow(1 - (t - w.at) / WHIP_LEN, 2)};
  }
  return null;
};

export const progress = (shot: Shot, t: number) => interpolate(t, [shot.from, shot.to], [0, 1], {...clamp, easing: ease});

export const camFor = (shot: Shot, t: number, whips: Whip[], shake = 0) => {
  const p = progress(shot, t);
  const sh = shot.shake ?? shake;
  const pos = lerp3(shot.pos[0], shot.pos[1], p);
  const jit: V3 = [pos[0] + Math.sin(t * 1.3) * sh, pos[1] + Math.sin(t * 1.7 + 1) * sh, pos[2]];
  const look = new THREE.Vector3(...lerp3(shot.look[0], shot.look[1], p));
  const wh = whipAt(whips, t);
  if (wh) {
    // swing the aim along the camera's own axis, about 25 degrees at the cut
    const fwd = look.clone().sub(new THREE.Vector3(...jit));
    const dist = fwd.length();
    fwd.normalize();
    const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    const up = right.clone().cross(fwd).normalize();
    const axis = {down: up.clone().multiplyScalar(-1), up, left: right.clone().multiplyScalar(-1), right}[wh.w.dir];
    look.add(axis.multiplyScalar(Math.tan(0.44) * dist * wh.k));
  }
  return {pos: jit, look: look.toArray() as V3};
};

// screen position of a world point for a shot's camera at t (for cards and arrows pinned to the scene)
export const projectAt = (shot: Shot, t: number, world: V3) => {
  const p = progress(shot, t);
  const cam = new THREE.PerspectiveCamera(shot.fov, W / H, 0.03, 200);
  cam.position.set(...lerp3(shot.pos[0], shot.pos[1], p));
  cam.lookAt(new THREE.Vector3(...lerp3(shot.look[0], shot.look[1], p)));
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...world).project(cam);
  return {x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H};
};

export type SceneFn<S extends string> = (shot: Shot<S>, t: number) => React.ReactNode;

// one rendered shot: lights and set from the chapter's scene function, the camera, and the lens effects
const Scene = <S extends string>({shot, t, zoom, whips, scene}: {shot: Shot<S>; t: number; zoom: number; whips: Whip[]; scene: SceneFn<S>}) => {
  const cam = camFor(shot, t, whips);
  const [bi, bt] = shot.bloom ?? [0.75, 0.78];
  return (
    <>
      <CamRig pos={cam.pos} look={cam.look} fov={shot.fov / zoom} />
      {scene(shot, t)}
      <EffectComposer multisampling={4}>
        <DepthOfField target={shot.focus} focalLength={0.02} bokehScale={shot.bokeh} />
        <Bloom intensity={bi} luminanceThreshold={bt} luminanceSmoothing={0.25} mipmapBlur />
        <Vignette offset={0.3} darkness={shot.vignette ?? 0.45} />
      </EffectComposer>
    </>
  );
};

// `zoom` pushes in by narrowing the lens (a CSS transform on the WebGL canvas came out blank in renders)
export const Layer = <S extends string>({shot, t, style, filter, zoom = 1, whips, scene}: {shot: Shot<S>; t: number; style?: React.CSSProperties; filter?: string; zoom?: number; whips: Whip[]; scene: SceneFn<S>}) => (
  <AbsoluteFill style={{...style, filter: filter || undefined}}>
    <ThreeCanvas width={W} height={H} dpr={1} shadows gl={{antialias: true, preserveDrawingBuffer: true}}>
      <Scene shot={shot} t={t} zoom={zoom} whips={whips} scene={scene} />
    </ThreeCanvas>
  </AbsoluteFill>
);

// A dissolve between two shots. 'soft': plain crossfade with a little blur; 'push': the outgoing shot keeps pushing in
// and blooms out while the next one surfaces (into a memory or a diagram space).
export type Xf = {at: number; a: number; b: number; kind: 'soft' | 'push'};

export const Shots = <S extends string>({t, shots, whips, xfades, scene}: {t: number; shots: Shot<S>[]; whips: Whip[]; xfades: Xf[]; scene: SceneFn<S>}) => {
  const at = (x: number) => shots.find((s) => x >= s.from && x < s.to) ?? shots[shots.length - 1];
  const xf = xfades.find((x) => t >= x.a && t < x.b);
  if (!xf) {
    const wh = whipAt(whips, t);
    const blur = wh ? 26 * Math.abs(wh.k) : 0;
    const vertical = wh && (wh.w.dir === 'down' || wh.w.dir === 'up');
    return (
      <>
        {wh && (
          <svg width={0} height={0} style={{position: 'absolute'}}>
            <filter id="whip" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation={vertical ? `0 ${blur}` : `${blur} 0`} />
            </filter>
          </svg>
        )}
        <Layer shot={at(t)} t={t} filter={wh ? 'url(#whip)' : undefined} whips={whips} scene={scene} />
      </>
    );
  }
  const out = at(xf.at - 0.001), inn = at(xf.at);
  const k = smooth((t - xf.a) / (xf.b - xf.a));
  if (xf.kind === 'push') {
    return (
      <>
        <Layer shot={out} t={t} zoom={1 + 0.3 * k} filter={`blur(${10 * k}px) brightness(${1 + 0.4 * k})`} whips={whips} scene={scene} />
        <Layer shot={inn} t={t} style={{opacity: k}} zoom={1.06 - 0.06 * k} filter={`blur(${9 * (1 - k)}px)`} whips={whips} scene={scene} />
      </>
    );
  }
  return (
    <>
      <Layer shot={out} t={t} filter={`blur(${4 * k}px)`} whips={whips} scene={scene} />
      <Layer shot={inn} t={t} style={{opacity: k}} filter={`blur(${4 * (1 - k)}px)`} whips={whips} scene={scene} />
    </>
  );
};

export const shotAt = <S extends string>(shots: Shot<S>[], t: number) => shots.find((s) => t >= s.from && t < s.to) ?? shots[shots.length - 1];

const FONT = '"Avenir Next", "Helvetica Neue", sans-serif';

// A data card in the pilot's label style: a small caption over a big number. `hot` is the hundred-times number (red).
export const DataCard: React.FC<{t: number; at: number; until?: number; x: number; y: number; title: string; value: string; hot?: boolean; note?: string}> = ({t, at, until, x, y, title, value, hot, note}) => {
  if (t < at || (until !== undefined && t > until + 0.3)) return null;
  const k = ramp(t, at, at + 0.25) * (until !== undefined ? ramp(t, until, until + 0.3, 1, 0) : 1);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * k})`, opacity: k,
        padding: '12px 22px 14px', borderRadius: 22, background: 'rgba(255,248,236,.95)', boxShadow: '0 8px 26px rgba(0,0,0,.35)',
        fontFamily: FONT, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap',
      }}
    >
      <div style={{fontSize: 18, letterSpacing: 2, color: '#6a5a6a'}}>{title}</div>
      <div style={{fontSize: 46, color: hot ? '#e8263c' : '#231a2c', lineHeight: 1.05}}>{value}</div>
      {note && <div style={{fontSize: 16, color: '#8a7a8a', marginTop: 2}}>{note}</div>}
    </div>
  );
};

// A pill pinned to a point in the scene, with a leader line (the arm labels' style)
export const Pin: React.FC<{t: number; at: number; until?: number; x: number; y: number; dx: number; dy: number; name: string; mult?: string; hot?: boolean}> = ({t, at, until, x, y, dx, dy, name, mult, hot}) => {
  if (t < at || (until !== undefined && t > until + 0.3)) return null;
  const k = ramp(t, at, at + 0.25) * (until !== undefined ? ramp(t, until, until + 0.3, 1, 0) : 1);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k}}>
        <line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke="#fff6e8" strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={x} cy={y} r={6} fill={hot ? '#ff4a5a' : '#fff6e8'} stroke="#fff6e8" strokeWidth={2} />
      </svg>
      <div
        style={{
          position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * k})`, opacity: k,
          display: 'flex', gap: 10, alignItems: 'baseline', padding: '8px 16px', borderRadius: 999, background: 'rgba(255,248,236,.94)',
          boxShadow: '0 6px 20px rgba(0,0,0,.35)', fontFamily: FONT, fontWeight: 800, whiteSpace: 'nowrap',
        }}
      >
        <span style={{fontSize: 24, color: '#231a2c', letterSpacing: 1.5}}>{name}</span>
        {mult && <span style={{fontSize: 30, color: hot ? '#e8263c' : '#5a8a7a'}}>{mult}</span>}
      </div>
    </>
  );
};

export const Grain: React.FC<{frame: number}> = ({frame}) => {
  const seed = (frame * 7919) % 997;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.06, mixBlendMode: 'overlay'}}>
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#g${seed})`} />
    </svg>
  );
};
