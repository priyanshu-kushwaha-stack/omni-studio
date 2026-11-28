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
import {Figure, LOOKS, type Pose, type V3} from './three/Figure';
import {PlatformSunset, PlatformLights} from './three/PlatformSunset';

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
const SHOTS: Shot[] = [
  // the scenario's own view: down the platform toward the sunset, train on the right; slow push
  {from: 0, to: 3.3, pos: [[-0.35, 1.3, 4.4], [-0.3, 1.22, 3.7]], look: [[0.35, 0.95, -6], [0.3, 0.92, -6]], fov: 46, focus: [-0.35, 0.9, 0.1], bokeh: 1.2},
  // close-up on Gran from beside Scarf: the train windows and the sunset go soft behind her
  {from: 3.3, to: 5.9, pos: [[-0.75, 1.0, 1.35], [-0.68, 0.98, 1.15]], look: [[0.1, 0.96, -0.15], [0.1, 0.96, -0.15]], fov: 30, focus: [0.1, 0.98, -0.15], bokeh: 5},
  // reaction close-up on Scarf from Gran's side: posters, clock and plants soft behind him
  {from: 5.9, to: 8.6, pos: [[0.35, 1.08, 1.0], [0.3, 1.06, 0.85]], look: [[-0.8, 1.06, 0.35], [-0.8, 1.06, 0.35]], fov: 30, focus: [-0.8, 1.08, 0.35], bokeh: 5},
  // front three-quarter two-shot from the train side, low; posters and plants behind them; slow truck
  {from: 8.6, to: 12, pos: [[1.05, 0.72, 2.7], [0.85, 0.74, 2.45]], look: [[-0.55, 0.85, -0.3], [-0.6, 0.85, -0.3]], fov: 38, focus: [-0.35, 0.85, 0.1], bokeh: 1.8},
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
    armR: t < 5.9 ? 0.25 + gest * 0.06 : interpolate(t, [8.7, 9.2], [0.1, 0.35], clamp),
    foreR: t < 5.9 ? -1.55 + gest * 0.2 : interpolate(t, [8.7, 9.2], [-0.1, -1.6], clamp),
    swingR: t < 5.9 ? -0.25 : 0,
    armL: 0.05,
    foreL: -0.15,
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
        <Figure look={LOOKS.scarf} pose={scarf} p={SCARF_AT} ry={0.6} />
        <Figure look={LOOKS.gran} pose={gran} p={GRAN_AT} ry={-0.6} />
        <Figure look={LOOKS.commuterA} pose={{eyes: 'narrow', breathe: Math.sin(t * 1.5), tilt: 0.1, look: [0.4, -0.4], foreR: -1.4, armR: 0.15}} p={[-1.5, 0, -3.6]} ry={0.9} />
        <Figure look={LOOKS.commuterB} pose={{eyes: 'open', blink: t % 2.9 < 0.1 ? 1 : 0, breathe: Math.sin(t * 1.7 + 1), look: [-0.3, 0]}} p={[0.5, 0, -8.5]} ry={2.6} />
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
