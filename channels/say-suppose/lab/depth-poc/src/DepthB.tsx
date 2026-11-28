// Depth POC, option B: a real 3D set (three.js through @remotion/three) with our 2D cast composited in it.
// The platform is built from primitives: floor, pillars, a train with lit windows, ceiling light strips, a far wall
// of sunrise windows, and a crowd of simple 3D figures. A low sun behind the set throws long pillar shadows toward
// the camera (now: from the side windows, across the floor); fog gives haze; bloom, depth of field and a vignette finish it. Scarf and Gran are the kit's cut-out
// puppets, placed at world positions: the same camera projects their feet and heads, so their size and place always
// agree with the set. A second canvas draws only the near foreground (a pillar) in front of them.
// Throwaway lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette, Noise} from '@react-three/postprocessing';
import {Person, personH} from '@suppose/kit';
import type {CastMember, PersonPose} from '@suppose/kit';
import castJson from './cast.json';

const cast = castJson as unknown as Record<string, CastMember>;
const W = 1280, H = 720;
const ease = Easing.bezier(0.45, 0, 0.25, 1);
type V3 = [number, number, number];
type Shot = {pos: V3; look: V3; fov: number; focus: V3};

const makeCam = (s: Shot) => {
  const c = new THREE.PerspectiveCamera(s.fov, W / H, 0.1, 200);
  c.position.set(...s.pos);
  c.lookAt(new THREE.Vector3(...s.look));
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return c;
};
const project = (c: THREE.PerspectiveCamera, p: V3) => {
  const v = new THREE.Vector3(...p).project(c);
  const d = new THREE.Vector3(...p).distanceTo(c.position);
  return {x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, d};
};

// Drive the R3F camera from the shot (frame-exact, no useFrame).
const CamRig: React.FC<{shot: Shot}> = ({shot}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = shot.fov;
  c.near = 0.1;
  c.far = 200;
  c.position.set(...shot.pos);
  c.lookAt(new THREE.Vector3(...shot.look));
  c.updateProjectionMatrix();
  return null;
};

// ---------- the set ----------
const TILE = '#ecd2bd', WALL = '#d8b9b0', PILLAR = '#e6cfc0', TRAIN = '#e4d2bf', STRIPE = '#e2702e', WARM = '#ffcf8a';

const Box: React.FC<{p: V3; s: V3; c: string; e?: string; ei?: number; cast?: boolean}> = ({p, s, c, e, ei = 0, cast = true}) => (
  <mesh position={p} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} emissive={e ?? '#000'} emissiveIntensity={ei} roughness={0.85} />
  </mesh>
);

const Train: React.FC = () => {
  const cars = [];
  for (let z = 14; z > -60; z -= 15) {
    cars.push(
      <group key={z} position={[4.6, 0, z - 7]}>
        <Box p={[0, 0.6, 0]} s={[2.6, 3.0, 14.4]} c={TRAIN} />
        <Box p={[-1.31, -0.25, 0]} s={[0.02, 0.35, 14.4]} c={STRIPE} />
        {[-5, -2, 1, 4].map((wz) => (
          <Box key={wz} p={[-1.32, 1.05, wz]} s={[0.02, 0.9, 2.0]} c="#3a2a24" e={WARM} ei={1.6} cast={false} />
        ))}
        {[-6.4, -0.5, 5.6].map((dz) => (
          <Box key={dz} p={[-1.32, 0.55, dz]} s={[0.03, 2.2, 1.3]} c="#d7c8b8" />
        ))}
      </group>,
    );
  }
  return <>{cars}</>;
};

const Pillars: React.FC<{only?: 'near' | 'far'}> = ({only}) => {
  const ps: V3[] = [];
  for (let z = 10; z > -60; z -= 8) ps.push([-2.6, 1.9, z], [2.2, 1.9, z]);
  return (
    <>
      {ps.map((p, i) => (
        <Box key={i} p={p} s={[0.9, 5.0, 0.9]} c={PILLAR} />
      ))}
    </>
  );
};

// A crowd figure in the benchmark style: capsule body, sphere head.
const Figure: React.FC<{p: V3; c: string; h?: number}> = ({p, c, h = 1.6}) => (
  <group position={p}>
    <mesh position={[0, h * 0.36, 0]} castShadow>
      <capsuleGeometry args={[h * 0.13, h * 0.42, 4, 12]} />
      <meshStandardMaterial color={c} roughness={0.8} />
    </mesh>
    <mesh position={[0, h * 0.84, 0]} castShadow>
      <sphereGeometry args={[h * 0.13, 20, 16]} />
      <meshStandardMaterial color="#2a2024" roughness={0.6} />
    </mesh>
  </group>
);

const CROWD: [number, number, string][] = [
  [-1.2, -7, '#5b6f9a'], [0.6, -8.5, '#c9a46a'], [-0.2, -11, '#7a8f6a'], [1.4, -12.5, '#9a5b6f'], [-1.8, -14, '#d9d0c0'],
  [0.4, -16, '#6a7a9a'], [1.2, -19, '#b07a5a'], [-0.9, -21, '#5a5a6a'], [0.9, -24, '#c0a080'], [-1.5, -27, '#7a6a9a'],
  [-3.6, -9, '#8a7060'], [-4.2, -15, '#607080'],
];

const Set: React.FC<{sunAt: V3}> = ({sunAt}) => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffcf98', 2.6);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120;
    l.shadow.bias = -0.0004;
    l.shadow.radius = 4;
    return l;
  }, []);
  sun.position.set(...sunAt);
  sun.target.position.set(0, 0, 0);
  sun.target.updateMatrixWorld();
  return (
    <>
      <color attach="background" args={['#3b2a44']} />
      <fog attach="fog" args={['#f0c8b4', 16, 85]} />
      <hemisphereLight args={['#c8d4f0', '#8a6060', 1.0]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      {/* floor, tactile strip, track pit */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0, -20]} receiveShadow>
        <planeGeometry args={[10, 100]} />
        <meshStandardMaterial color={TILE} roughness={0.28} metalness={0.05} />
      </mesh>
      <Box p={[2.75, 0.01, -20]} s={[0.4, 0.02, 100]} c="#f0c020" e="#f0a000" ei={0.3} cast={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, -1.2, -20]} receiveShadow>
        <planeGeometry args={[4.5, 100]} />
        <meshStandardMaterial color="#3a2a30" />
      </mesh>
      <Box p={[3.0, -0.6, -20]} s={[0.1, 1.2, 100]} c="#8a7070" cast={false} />
      {/* ceiling and its light strips */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.4, -20]}>
        <planeGeometry args={[16, 100]} />
        <meshStandardMaterial color="#8a6a7a" />
      </mesh>
      {Array.from({length: 14}, (_, i) => (
        <Box key={i} p={[-0.2, 4.3, 8 - i * 5]} s={[3.2, 0.06, 0.25]} c="#fff" e="#ffe7c4" ei={3} cast={false} />
      ))}
      {/* left wall with lit windows, far end wall of sunrise glass */}
      <Box p={[-7, 2.2, -20]} s={[0.3, 4.4, 100]} c={WALL} cast={false} />
      {Array.from({length: 10}, (_, i) => (
        <Box key={i} p={[-6.84, 2.4, 6 - i * 7]} s={[0.05, 1.8, 3.6]} c="#fff" e="#ffcf9a" ei={0.9} cast={false} />
      ))}
      <Box p={[0, 2.2, -62]} s={[18, 6, 0.3]} c="#fff" e="#ffb27a" ei={2.2} cast={false} />
      {/* hanging departure board */}
      <group position={[-0.2, 3.3, -3]}>
        <Box p={[0, 0, 0]} s={[2.4, 0.7, 0.12]} c="#2a1e1a" />
        <Box p={[0, 0.05, 0.07]} s={[2.1, 0.12, 0.01]} c="#ffb000" e="#ffa000" ei={2.5} cast={false} />
        <Box p={[0, -0.18, 0.07]} s={[2.1, 0.08, 0.01]} c="#ffb000" e="#ffa000" ei={2.0} cast={false} />
        <Box p={[-0.9, 0.55, 0]} s={[0.04, 0.5, 0.04]} c="#222" />
        <Box p={[0.9, 0.55, 0]} s={[0.04, 0.5, 0.04]} c="#222" />
      </group>
      {/* benches */}
      {[-5, -18].map((z) => (
        <group key={z} position={[-5.4, 0, z]}>
          <Box p={[0, 0.45, 0]} s={[0.6, 0.08, 2.2]} c="#8a5a3a" />
          <Box p={[-0.25, 0.75, 0]} s={[0.08, 0.5, 2.2]} c="#8a5a3a" />
          <Box p={[0, 0.22, -0.9]} s={[0.5, 0.44, 0.08]} c="#444" />
          <Box p={[0, 0.22, 0.9]} s={[0.5, 0.44, 0.08]} c="#444" />
        </group>
      ))}
      <Pillars />
      <Train />
      {CROWD.map(([x, z, c], i) => (
        <Figure key={i} p={[x, 0, z]} c={c} h={1.5 + ((i * 37) % 10) / 40} />
      ))}
    </>
  );
};

// ---------- the cast, projected ----------
const talk = (t: number, on: boolean, seed: number): PersonPose => ({
  big: true,
  headTilt: Math.sin(t * 1.3 + seed) * 3 + (on ? Math.sin(t * 5.1) * 2 : 0),
  mouth: on ? Math.max(0, Math.sin(t * 11 + seed) * 0.5 + Math.sin(t * 7.3) * 0.3) : 0,
  smile: on ? 0.4 : 0.2,
  bob: Math.sin(t * 1.6 + seed) * 2,
  lid: (t + seed) % 3.7 < 0.12 ? 0.9 : 0,
});

const Actor: React.FC<{cam: THREE.PerspectiveCamera; who: string; at: V3; height: number; pose: PersonPose; focusD: number; blurK?: number; dark?: number}> = ({cam, who, at, height, pose, focusD, blurK = 2.2, dark = 0}) => {
  const m = cast[who];
  const foot = project(cam, at);
  const head = project(cam, [at[0], at[1] + height, at[2]]);
  const hpx = foot.y - head.y;
  const s = hpx / personH(m);
  const blur = Math.min(12, Math.abs(foot.d - focusD) * blurK);
  const haze = Math.min(0.5, Math.max(0, (foot.d - 10) / 60)); // the same fog the set gets
  return (
    <AbsoluteFill style={{filter: `blur(${blur.toFixed(2)}px) brightness(${1 - dark})`}}>
      {/* contact shadow + the sun's long shadow toward camera (sun is behind the set) */}
      <div style={{position: 'absolute', left: foot.x - hpx * 0.16, top: foot.y - hpx * 0.03, width: hpx * 0.32, height: hpx * 0.06, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(50,25,45,.6), transparent 70%)'}} />
      <div style={{position: 'absolute', left: foot.x - hpx * 0.07, top: foot.y - hpx * 0.01, width: hpx * 0.14, height: hpx * 0.55, background: 'linear-gradient(to bottom, rgba(60,30,55,.38), transparent)', filter: `blur(${hpx * 0.02}px)`, transform: 'skewX(-62deg) scaleY(0.25)', transformOrigin: '50% 0'}} />
      <div style={{filter: `sepia(.12) saturate(1.05) drop-shadow(-3px 0 0 rgba(255,220,160,.85)) drop-shadow(0 0 5px rgba(255,200,140,.3))`}}>
        <Person parts={m} x={foot.x} y={foot.y} s={s} p={pose} />
      </div>
      <AbsoluteFill style={{background: `rgba(240,200,180,${haze})`, mixBlendMode: 'screen', pointerEvents: 'none', maskImage: 'none'}} />
    </AbsoluteFill>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => {
  const seed = (frame * 7919) % 997;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay'}}>
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#g${seed})`} />
    </svg>
  );
};

const ShotView: React.FC<{shot: Shot; children: (cam: THREE.PerspectiveCamera, focusD: number) => React.ReactNode; near?: React.ReactNode; bokeh?: number}> = ({shot, children, near, bokeh = 3}) => {
  const f = useCurrentFrame();
  const cam = makeCam(shot);
  const focusD = new THREE.Vector3(...shot.focus).distanceTo(cam.position);
  return (
    <AbsoluteFill style={{background: '#3b2a44'}}>
      <ThreeCanvas width={W} height={H} shadows gl={{antialias: true}} dpr={1}>
        <CamRig shot={shot} />
        <Set sunAt={[-30, 13, -8]} />
        <EffectComposer multisampling={4}>
          <DepthOfField target={shot.focus} focalLength={0.03} bokehScale={bokeh} />
          <Bloom intensity={0.6} luminanceThreshold={0.9} luminanceSmoothing={0.3} mipmapBlur />
          <Vignette offset={0.3} darkness={0.45} />
        </EffectComposer>
      </ThreeCanvas>
      {children(cam, focusD)}
      {near && (
        <AbsoluteFill style={{filter: 'blur(10px) brightness(.55)'}}>
          <ThreeCanvas width={W} height={H} gl={{alpha: true, antialias: true}} dpr={1}>
            <CamRig shot={shot} />
            <hemisphereLight args={['#d6e2ff', '#a07a70', 1.2]} />
            <directionalLight position={[-30, 13, -8]} intensity={2} color="#ffd6a0" />
            {near}
          </ThreeCanvas>
        </AbsoluteFill>
      )}
      <Grain frame={f} />
    </AbsoluteFill>
  );
};

const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
const SCARF: V3 = [-0.7, 0, 0.4], GRAN: V3 = [0.7, 0, -0.9];

// Shot 1: wide 3/4 two-shot. Truck right with a slight push; a near pillar crosses the left of frame.
const Wide: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const p = interpolate(t, [0, 6], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const shot: Shot = {pos: lerp3([-3.4, 1.45, 5.0], [-2.0, 1.35, 4.3], p), look: lerp3([0.1, 0.95, -0.8], [0.3, 0.95, -0.6], p), fov: 34, focus: [0, 0.9, -0.3]};
  return (
    <ShotView shot={shot} bokeh={2.5} near={<Box p={[-3.3, 1.9, 2.6]} s={[0.6, 5, 0.6]} c={PILLAR} />}>
      {(cam, fd) => (
        <>
          <Actor cam={cam} who="gran" at={GRAN} height={1.42} pose={{...talk(t, t > 0.6 && t < 3.6, 1), turn: -0.6}} focusD={fd} />
          <Actor cam={cam} who="scarf" at={SCARF} height={1.62} pose={{...talk(t, t > 3.8, 3), turn: 0.6, pupil: [0.6, -0.1]}} focusD={fd} />
        </>
      )}
    </ShotView>
  );
};

// Shot 2: low 3/4 close on Gran over Scarf's shoulder, slow arc so the set behind slides the other way.
const Close: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const p = interpolate(t, [0, 5.5], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const a = interpolate(p, [0, 1], [-0.32, -0.12]);
  const r = 3.0 - 0.3 * p;
  const pos: V3 = [GRAN[0] + Math.sin(a) * r - 0.3, 1.05, GRAN[2] + Math.cos(a) * r];
  const shot: Shot = {pos, look: [GRAN[0] - 0.05, 1.0, GRAN[2]], fov: 30, focus: [GRAN[0], 1.1, GRAN[2]]};
  return (
    <ShotView shot={shot} bokeh={6}>
      {(cam, fd) => (
        <>
          <Actor cam={cam} who="gran" at={GRAN} height={1.42} pose={{...talk(t, true, 1), turn: -0.45, pupil: [-0.6, -0.2]}} focusD={fd} />
          <Actor cam={cam} who="scarf" at={[GRAN[0] - 0.85, 0, GRAN[2] + 1.6]} height={1.62} pose={{...talk(t, false, 3), eyes: 0, turn: 0.9}} focusD={fd} blurK={6} dark={0.7} />
        </>
      )}
    </ShotView>
  );
};

export const DepthB: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={Math.round(6.5 * fps)}>
        <Wide />
      </Sequence>
      <Sequence from={Math.round(6.5 * fps)}>
        <Close />
      </Sequence>
    </AbsoluteFill>
  );
};
