// Option E, v2: the platform moment in the owner's picked set (sunset platform, scenario 1) with the upgraded
// figures. Same beat as every other take: Gran explains, Scarf doubts, then both smile. Shot grammar from the
// reference: two-shot, speaker close-up, reaction close-up, reverse two-shot; 2.6-3.4 s each with a slow move.
// Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';
import {Figure, LEADS, LOOKS, SIT, walkCycle, type Pose, type V3} from './three/Figure';
import {PlatformSunset, PlatformLights, BENCH_SEAT} from './three/PlatformSunset';

const W = 1280, H = 720;
const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const CamRig: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera, gl} = useThree();
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.near = 0.05;
  c.far = 200;
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};

const SCARF_AT: V3 = [-0.8, 0, 0.35], GRAN_AT: V3 = [0.1, 0, -0.15];
const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

type Shot = {from: number; to: number; pos: [V3, V3]; look: [V3, V3]; fov: number; focus: V3; bokeh: number};
// 0.5x look (owner, 2026-11-28): an ultra-wide lens, the camera low and close, so the figures tower a little and the
// set stretches away behind them. Head heights: Scarf about 1.45, Gran about 1.3.
const SHOTS: Shot[] = [
  // down the platform toward the sunset, train on the right; low and wide, slow push
  {from: 0, to: 3.3, pos: [[0.15, 0.62, 2.45], [0.1, 0.6, 2.0]], look: [[-0.1, 1.05, -6], [-0.12, 1.02, -6]], fov: 76, focus: [-0.35, 1.0, 0.1], bokeh: 0.8},
  // close on Gran from just beside Scarf, low, looking up a little
  {from: 3.3, to: 5.9, pos: [[-0.3, 0.92, 0.82], [-0.27, 0.92, 0.7]], look: [[0.05, 1.12, -0.15], [0.05, 1.12, -0.15]], fov: 64, focus: [0.1, 1.28, -0.15], bokeh: 3},
  // close on Scarf from Gran's side, low
  {from: 5.9, to: 8.6, pos: [[0.0, 0.9, 1.0], [-0.04, 0.9, 0.9]], look: [[-0.8, 1.35, 0.35], [-0.8, 1.35, 0.35]], fov: 66, focus: [-0.8, 1.42, 0.35], bokeh: 3},
  // front three-quarter two-shot from the train side, very low and wide; slow truck
  {from: 8.6, to: 12, pos: [[0.75, 0.45, 1.85], [0.6, 0.47, 1.7]], look: [[-0.5, 1.05, -0.3], [-0.55, 1.05, -0.3]], fov: 74, focus: [-0.35, 1.0, 0.1], bokeh: 0.9},
];

const posesAt = (t: number) => {
  const blinkAt = (seed: number) => {
    const ph = (t + seed) % 3.3;
    return ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
  };
  const gest = Math.sin(t * 4.2);
  const gran: Pose = {
    eyes: t < 3.3 ? 'open' : t < 5.9 ? 'wide' : t < 8.6 ? 'open' : 'happy',
    blink: t > 3.3 && t < 5.9 ? 0 : blinkAt(0.7),
    tilt: Math.sin(t * 1.4) * 0.07 + (t > 3.4 && t < 5.8 ? 0.12 : 0),
    nod: t > 3.3 && t < 5.9 ? Math.sin(t * 5) * 0.04 : 0,
    turn: -0.45,
    armR: t < 5.9 ? 0.55 + gest * 0.06 : interpolate(t, [8.7, 9.2], [0.1, 0.4], clamp),
    foreR: t < 5.9 ? -0.9 + gest * 0.2 : interpolate(t, [8.7, 9.2], [-0.1, -1.5], clamp),
    swingR: t < 5.9 ? -0.25 : 0,
    armL: 0.05,
    foreL: -0.15,
    handR: t < 5.9 ? 'point' : t > 8.9 ? 'thumb' : 'open', // points while she explains, thumbs up at the end
    holdL: 'ticket',
    breathe: Math.sin(t * 1.8),
    look: [-0.6, 0.1],
  };
  const scarf: Pose = {
    eyes: t < 5.9 ? 'open' : t < 7.3 ? 'narrow' : t < 8.6 ? 'angry' : 'happy',
    blink: t < 5.9 ? blinkAt(1.9) : 0,
    tilt: t > 5.9 && t < 8.6 ? -0.16 : Math.sin(t * 1.2 + 1) * 0.04,
    turn: 0.45,
    armL: t > 8.8 ? interpolate(t, [8.8, 9.3], [0.05, 0.25], clamp) : 0.05,
    foreL: t > 8.8 ? interpolate(t, [8.8, 9.3], [0, -1.9], clamp) : -0.1,
    armR: 0.05,
    foreR: t > 6.1 && t < 8.6 ? -1.75 : -0.1, // hand to chin while he doubts
    handR: t > 6.1 && t < 8.6 ? 'fist' : 'open',
    swingR: t > 6.1 && t < 8.6 ? -0.2 : 0,
    breathe: Math.sin(t * 1.6 + 2),
    look: [0.6, 0.15],
  };
  return {gran, scarf};
};

const Grain: React.FC<{frame: number}> = ({frame}) => {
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

export const StyleF: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const p = interpolate(t, [shot.from, shot.to], [0, 1], {...clamp, easing: ease});
  const {gran, scarf} = posesAt(t);
  return (
    <AbsoluteFill style={{background: '#2a1d2c'}}>
      <ThreeCanvas width={W} height={H} dpr={1} shadows gl={{antialias: true}}>
        <CamRig pos={lerp3(shot.pos[0], shot.pos[1], p)} look={lerp3(shot.look[0], shot.look[1], p)} fov={shot.fov} />
        <PlatformLights />
        <PlatformSunset />
        {/* the lead: teal hoodie (owner's pick, 2026-11-28) */}
        <Figure look={LEADS.hoodie} pose={scarf} p={SCARF_AT} ry={0.6} />
        <Figure look={LOOKS.gran} pose={gran} p={GRAN_AT} ry={-0.6} />
        {/* a commuter sits on the bench, reading a phone in one hand */}
        <Figure look={LOOKS.commuterA} pose={{...SIT, seat: BENCH_SEAT, eyes: 'narrow', breathe: Math.sin(t * 1.5), tilt: 0.1, look: [0.2, -0.6], armR: 0.12, swingR: -0.35, foreR: -1.55, holdR: 'phone'}} p={[-1.6, 0, -4.93]} ry={0.2} />
        {/* another walks up the platform toward camera at walking pace (0.8 m/s) */}
        <Figure look={LOOKS.commuterB} pose={{...walkCycle(t), eyes: 'open', blink: t % 2.9 < 0.1 ? 1 : 0, look: [-0.2, 0], armR: 0.06, swingR: -0.1, foreR: -1.25, holdR: 'cup'}} p={[0.55, 0, -14 + 0.8 * t]} ry={0} />
        <EffectComposer multisampling={4}>
          <DepthOfField target={shot.focus} focalLength={0.02} bokehScale={shot.bokeh} />
          <Bloom intensity={0.75} luminanceThreshold={0.78} luminanceSmoothing={0.25} mipmapBlur />
          <Vignette offset={0.3} darkness={0.45} />
        </EffectComposer>
      </ThreeCanvas>
      <Grain frame={f} />
    </AbsoluteFill>
  );
};
