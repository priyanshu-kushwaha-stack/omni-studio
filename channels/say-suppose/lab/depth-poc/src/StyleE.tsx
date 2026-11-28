// Depth POC, option E: the benchmark's look rebuilt in code (three.js through @remotion/three).
// Simple figures: a glossy black sphere head with no mouth, white eyes that carry every expression (oval, happy arc,
// angry slant, narrow, blink), a hair cap, a capsule body in clothes, black mitten hands, and a thin warm glow
// around the silhouette. A small set lit by practicals (a sunset window wall, a hanging lamp, a lit train) with soft
// shadows. Shot grammar from the reference: two-shot, close-up on the speaker, reaction close-up, two-shot again,
// 2-3 s each, slow push-ins, lens blur on close-ups. Everything is code: no paid calls, full control of every shot.
// Throwaway lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';

const W = 1280, H = 720;
type V3 = [number, number, number];
const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- materials ----------
const mat = (color: string, rough = 0.75, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness: rough, ...extra});
const M = {
  head: mat('#141118', 0.32, {metalness: 0.05}),
  eye: new THREE.MeshBasicMaterial({color: '#fbf6ee'}),
  hand: mat('#1a161c', 0.5),
  glow: new THREE.MeshBasicMaterial({color: '#ffcf96', transparent: true, opacity: 0.32, side: THREE.BackSide, depthWrite: false}),
};

// A thin warm halo: the same shape a little larger, back faces only, so only its rim shows around the figure.
const Glow: React.FC<{children: React.ReactNode; s?: number}> = ({children, s = 1.07}) => <group scale={s}>{children}</group>;

type Eyes = 'open' | 'happy' | 'angry' | 'narrow' | 'wide';
type Pose = {eyes: Eyes; blink?: number; tilt?: number; turn?: number; armL?: number; armR?: number; foreR?: number; breathe?: number; look?: [number, number]};

const R = 0.21; // head radius

const EyeShape: React.FC<{side: -1 | 1; eyes: Eyes; blink: number; look: [number, number]}> = ({side, eyes, blink, look}) => {
  const x = side * 0.078 + look[0] * 0.02, y = -0.005 + look[1] * 0.015;
  const z = R * 0.93;
  if (eyes === 'happy') {
    return (
      <mesh position={[x, y - 0.005, z]} rotation={[0, side * 0.35, 0]} material={M.eye}>
        <torusGeometry args={[0.036, 0.009, 8, 20, Math.PI]} />
      </mesh>
    );
  }
  const sy = (eyes === 'narrow' ? 0.35 : eyes === 'wide' ? 1.25 : 1) * Math.max(0.08, 1 - blink);
  return (
    <group position={[x, y, z]} rotation={[0, side * 0.35, 0]}>
      <mesh scale={[0.036 * (eyes === 'wide' ? 1.12 : 1), 0.054 * sy, 0.012]} material={M.eye}>
        <sphereGeometry args={[1, 20, 14]} />
      </mesh>
      {eyes === 'angry' && (
        // a slanted lid: a head-coloured block over the inner top of each eye
        <mesh position={[side * -0.01, 0.042, 0.006]} rotation={[0, 0, side * 0.5]} material={M.head}>
          <boxGeometry args={[0.1, 0.045, 0.02]} />
        </mesh>
      )}
    </group>
  );
};

type Look = {coat: string; trousers: string; shoes: string; hair: 'messy' | 'bun'; hairColor: string; scarf?: string; skirt?: string; glasses?: boolean; h: number};

const Figure: React.FC<{look: Look; pose: Pose; p: V3; ry: number}> = ({look, pose, p, ry}) => {
  const coat = useMemo(() => mat(look.coat, 0.85), [look.coat]);
  const trousers = useMemo(() => mat(look.trousers, 0.85), [look.trousers]);
  const shoes = useMemo(() => mat(look.shoes, 0.6), [look.shoes]);
  const hair = useMemo(() => mat(look.hairColor, 0.7), [look.hairColor]);
  const scarf = useMemo(() => mat(look.scarf ?? '#000', 0.9), [look.scarf]);
  const skirt = useMemo(() => mat(look.skirt ?? '#000', 0.85), [look.skirt]);
  const gold = useMemo(() => mat('#c9933f', 0.35, {metalness: 0.6}), []);
  const k = look.h / 1.25;
  const br = pose.breathe ?? 0;
  const legY = 0.42, torsoY = legY + 0.22, neckY = torsoY + 0.24, headY = neckY + R * 0.95;
  const arm = (side: -1 | 1, a: number, fore: number) => (
    <group position={[side * 0.2, torsoY + 0.14, 0]} rotation={[0, 0, side * (0.12 + a)]}>
      <mesh position={[0, -0.11, 0]} material={coat} castShadow>
        <capsuleGeometry args={[0.052, 0.14, 4, 10]} />
      </mesh>
      <group position={[0, -0.21, 0]} rotation={[fore, 0, 0]}>
        <mesh position={[0, -0.08, 0]} material={coat} castShadow>
          <capsuleGeometry args={[0.048, 0.1, 4, 10]} />
        </mesh>
        <mesh position={[0, -0.17, 0.005]} scale={[1, 1.15, 0.8]} material={M.hand} castShadow>
          <sphereGeometry args={[0.055, 14, 10]} />
        </mesh>
      </group>
    </group>
  );
  return (
    <group position={p} rotation={[0, ry, 0]} scale={k}>
      {/* legs */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.065, 0, 0]}>
          <mesh position={[0, legY / 2, 0]} material={look.skirt ? M.hand : trousers} castShadow>
            <capsuleGeometry args={[look.skirt ? 0.03 : 0.045, legY - 0.08, 4, 10]} />
          </mesh>
          <mesh position={[0, 0.03, 0.03]} scale={[1, 0.7, 1.5]} material={shoes} castShadow>
            <sphereGeometry args={[0.05, 12, 10]} />
          </mesh>
        </group>
      ))}
      <group scale={[1, 1 + br * 0.012, 1]}>
        {look.skirt && (
          <mesh position={[0, legY + 0.02, 0]} material={skirt} castShadow>
            <cylinderGeometry args={[0.15, 0.2, 0.22, 20]} />
          </mesh>
        )}
        {/* body */}
        <mesh position={[0, torsoY, 0]} material={coat} castShadow>
          <capsuleGeometry args={[0.19, 0.2, 6, 16]} />
        </mesh>
        <Glow s={1.035}>
          <mesh position={[0, torsoY / 1.035, 0]} material={M.glow}>
            <capsuleGeometry args={[0.19, 0.2, 6, 16]} />
          </mesh>
        </Glow>
        {look.scarf && (
          <>
            <mesh position={[0, neckY - 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={scarf} castShadow>
              <torusGeometry args={[0.12, 0.05, 10, 22]} />
            </mesh>
            <mesh position={[0.06, neckY - 0.17, 0.16]} rotation={[0.15, 0, -0.08]} material={scarf} castShadow>
              <boxGeometry args={[0.07, 0.24, 0.035]} />
            </mesh>
          </>
        )}
        {arm(-1, pose.armL ?? 0, 0)}
        {arm(1, pose.armR ?? 0, pose.foreR ?? 0)}
        {/* head */}
        <group position={[0, headY, 0]} rotation={[0, pose.turn ?? 0, pose.tilt ?? 0]}>
          <mesh material={M.head} castShadow>
            <sphereGeometry args={[R, 40, 30]} />
          </mesh>
          <mesh material={M.glow} scale={1.04}>
            <sphereGeometry args={[R, 32, 24]} />
          </mesh>
          <EyeShape side={-1} eyes={pose.eyes} blink={pose.blink ?? 0} look={pose.look ?? [0, 0]} />
          <EyeShape side={1} eyes={pose.eyes} blink={pose.blink ?? 0} look={pose.look ?? [0, 0]} />
          {look.hair === 'messy' ? (
            <group>
              <mesh position={[0, 0.02, -0.01]} scale={[1.06, 1.0, 1.06]} material={hair} castShadow>
                <sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
              </mesh>
              {[[-0.12, 0.15, 0.1, 0.7], [-0.04, 0.19, 0.13, 0.25], [0.05, 0.19, 0.13, -0.2], [0.13, 0.15, 0.09, -0.7], [0.08, 0.2, -0.02, -0.4], [-0.08, 0.2, -0.03, 0.4], [0, 0.22, -0.1, 0]].map(([x, y, z, r], i) => (
                <mesh key={i} position={[x, y, z]} rotation={[0.7, 0, r]} material={hair} castShadow>
                  <sphereGeometry args={[0.065, 12, 10]} />
                </mesh>
              ))}
            </group>
          ) : (
            <group>
              <mesh position={[0, 0.03, -0.02]} scale={[1.08, 1.0, 1.08]} material={hair} castShadow>
                <sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
              </mesh>
              <mesh position={[0, 0.2, -0.09]} material={hair} castShadow>
                <sphereGeometry args={[0.085, 18, 14]} />
              </mesh>
            </group>
          )}
          {look.glasses &&
            [-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.075, 0.01, R * 0.98]} rotation={[0, s * 0.35, 0]} material={gold}>
                <torusGeometry args={[0.058, 0.006, 8, 24]} />
              </mesh>
            ))}
        </group>
      </group>
    </group>
  );
};

const SCARF_LOOK: Look = {coat: '#3a3236', trousers: '#2c2a30', shoes: '#d9d4cc', hair: 'messy', hairColor: '#4a3326', scarf: '#5f9a3a', h: 1.25};
const EXTRA_A: Look = {coat: '#c9763a', trousers: '#2f3550', shoes: '#ece6dc', hair: 'messy', hairColor: '#2a1d18', h: 1.3};
const EXTRA_B: Look = {coat: '#4f7fa8', trousers: '#2b2b33', shoes: '#30282a', hair: 'bun', hairColor: '#3a2418', h: 1.18};
const GRAN_LOOK: Look = {coat: '#a0657e', trousers: '#3a2b2a', shoes: '#6a4430', hair: 'bun', hairColor: '#b9b2b0', skirt: '#7a5638', glasses: true, h: 1.12};

// ---------- the set: a platform corner at sunset ----------
const skyline = () => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#3d3a7a');
  sky.addColorStop(0.45, '#c86a8a');
  sky.addColorStop(0.75, '#ffb070');
  sky.addColorStop(1, '#ffd49a');
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255,236,190,.9)';
  g.beginPath();
  g.arc(640, 360, 46, 0, Math.PI * 2);
  g.fill();
  let x = 0, i = 0;
  while (x < 1024) {
    const w = 40 + ((i * 53) % 70), h = 120 + ((i * 97) % 220);
    g.fillStyle = i % 2 ? '#4a3a62' : '#57456e';
    g.fillRect(x, 512 - h, w, h);
    g.fillStyle = 'rgba(255,200,120,.75)';
    for (let wy = 512 - h + 14; wy < 500; wy += 22) for (let wx = x + 8; wx < x + w - 8; wx += 16) if ((wx * 7 + wy * 3 + i) % 5 === 0) g.fillRect(wx, wy, 6, 9);
    x += w + 4;
    i++;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const B: React.FC<{p: V3; s: V3; m: THREE.Material; cast?: boolean; r?: V3}> = ({p, s, m, cast = true, r}) => (
  <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);

const Set: React.FC = () => {
  const m = useMemo(
    () => ({
      floor: mat('#9c7f80', 0.35),
      wall: mat('#cfae98', 0.9),
      wainscot: mat('#6c8a78', 0.8),
      trim: mat('#3a2e30', 0.6),
      frame: mat('#2e2630', 0.5),
      sky: new THREE.MeshBasicMaterial({map: skyline(), toneMapped: false}),
      bench: mat('#8a5a3c', 0.7),
      metal: mat('#3b3640', 0.4, {metalness: 0.4}),
      yellow: mat('#f2c230', 0.6),
      train: mat('#efe4d6', 0.55),
      stripe: mat('#e2702e', 0.6),
      trainWin: new THREE.MeshStandardMaterial({color: '#3a2a22', emissive: '#ffcf86', emissiveIntensity: 1.1}),
      lamp: new THREE.MeshStandardMaterial({color: '#fff3dc', emissive: '#ffd9a0', emissiveIntensity: 4}),
      lampShade: mat('#5f8a7a', 0.6),
      board: mat('#231c20', 0.5),
      boardText: new THREE.MeshStandardMaterial({color: '#ffb000', emissive: '#ffa000', emissiveIntensity: 2.4}),
      poster: new THREE.MeshStandardMaterial({color: '#e8507a', emissive: '#e8507a', emissiveIntensity: 0.35}),
      clockFace: mat('#f6f1e8', 0.5),
    }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#241a2a']} />
      {/* floor with a yellow platform edge on the right, track pit beyond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0, 0]} receiveShadow material={m.floor}>
        <planeGeometry args={[9, 10]} />
      </mesh>
      <B p={[1.75, 0.005, 0]} s={[0.22, 0.01, 10]} m={m.yellow} cast={false} />
      {/* back wall: wainscot, three tall windows on a sunset skyline, clock, poster */}
      <B p={[-1, 0.45, -2.13]} s={[9, 0.9, 0.04]} m={m.wainscot} cast={false} />
      <B p={[-1, 0.92, -2.1]} s={[9, 0.05, 0.06]} m={m.trim} cast={false} />
      <mesh position={[-0.6, 1.95, -2.4]} material={m.sky}>
        <planeGeometry args={[5.4, 2.7]} />
      </mesh>
      {[-2.4, -0.6, 1.2].map((x) => (
        <group key={x}>
          <B p={[x, 1.95, -2.14]} s={[1.6, 1.9, 0.02]} m={new THREE.MeshBasicMaterial({transparent: true, opacity: 0})} cast={false} />
          {/* window frames */}
          <B p={[x, 2.92, -2.12]} s={[1.68, 0.07, 0.08]} m={m.frame} />
          <B p={[x, 0.98, -2.12]} s={[1.68, 0.07, 0.08]} m={m.frame} />
          <B p={[x - 0.81, 1.95, -2.12]} s={[0.07, 2.0, 0.08]} m={m.frame} />
          <B p={[x + 0.81, 1.95, -2.12]} s={[0.07, 2.0, 0.08]} m={m.frame} />
          <B p={[x, 1.95, -2.12]} s={[0.04, 2.0, 0.06]} m={m.frame} />
          <B p={[x, 1.95, -2.12]} s={[1.68, 0.04, 0.06]} m={m.frame} />
        </group>
      ))}
      {/* the wall between windows is solid: two strips that cover the sky plane outside the frames */}
      <B p={[-4.6, 2, -2.16]} s={[2.8, 4, 0.05]} m={m.wall} cast={false} />
      <B p={[3.4, 2, -2.16]} s={[2.8, 4, 0.05]} m={m.wall} cast={false} />
      <B p={[-1.5, 1.95, -2.16]} s={[0.2, 2.1, 0.05]} m={m.wall} cast={false} />
      <B p={[0.3, 1.95, -2.16]} s={[0.2, 2.1, 0.05]} m={m.wall} cast={false} />
      <B p={[-0.6, 3.5, -2.16]} s={[7, 1.1, 0.05]} m={m.wall} cast={false} />
      <B p={[-0.6, 0.47, -2.16]} s={[7, 0.95, 0.05]} m={m.wall} cast={false} />
      <group position={[2.3, 3.25, -2.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.clockFace}>
          <cylinderGeometry args={[0.22, 0.22, 0.04, 32]} />
        </mesh>
        <B p={[0, 0.07, 0.03]} s={[0.02, 0.14, 0.01]} m={m.trim} cast={false} />
        <B p={[0.05, 0, 0.03]} s={[0.1, 0.02, 0.01]} m={m.trim} cast={false} />
      </group>
      <B p={[-3.3, 1.55, -2.08]} s={[0.55, 0.8, 0.02]} m={m.poster} cast={false} />
      {/* bench on the left */}
      <group position={[-2.3, 0, -1.4]}>
        <B p={[0, 0.42, 0]} s={[1.6, 0.06, 0.45]} m={m.bench} />
        <B p={[0, 0.72, -0.2]} s={[1.6, 0.4, 0.05]} m={m.bench} />
        <B p={[-0.7, 0.2, 0]} s={[0.06, 0.4, 0.4]} m={m.metal} />
        <B p={[0.7, 0.2, 0]} s={[0.06, 0.4, 0.4]} m={m.metal} />
      </group>
      {/* the train on the right, lit windows */}
      <group position={[2.75, 0.15, -0.5]}>
        <B p={[0, 1.2, 0]} s={[1.6, 2.6, 9]} m={m.train} />
        <B p={[-0.81, 0.4, 0]} s={[0.02, 0.18, 9]} m={m.stripe} cast={false} />
        {[-3, -1.2, 0.6, 2.4].map((z) => (
          <B key={z} p={[-0.82, 1.5, z]} s={[0.02, 0.75, 1.2]} m={m.trainWin} cast={false} />
        ))}
      </group>
      {/* near pillars: foreground depth layers for the wide shots */}
      <B p={[-1.75, 2, 1.7]} s={[0.4, 4, 0.4]} m={m.wall} />
      <B p={[1.5, 2, 1.75]} s={[0.4, 4, 0.4]} m={m.wall} />
      {/* hanging departure board and a pendant lamp over the two of them */}
      <group position={[0.9, 3.0, -0.9]}>
        <B p={[0, 0, 0]} s={[1.3, 0.38, 0.1]} m={m.board} />
        <B p={[0, 0.05, 0.055]} s={[1.1, 0.07, 0.01]} m={m.boardText} cast={false} />
        <B p={[-0.1, -0.08, 0.055]} s={[0.9, 0.05, 0.01]} m={m.boardText} cast={false} />
        <B p={[-0.5, 0.5, 0]} s={[0.02, 0.6, 0.02]} m={m.metal} cast={false} />
        <B p={[0.5, 0.5, 0]} s={[0.02, 0.6, 0.02]} m={m.metal} cast={false} />
      </group>
      <group position={[-0.3, 2.55, 0.1]}>
        <B p={[0, 0.6, 0]} s={[0.015, 1.2, 0.015]} m={m.metal} cast={false} />
        <mesh material={m.lampShade} castShadow={false}>
          <coneGeometry args={[0.24, 0.2, 24, 1, true]} />
        </mesh>
        <mesh position={[0, -0.07, 0]} material={m.lamp}>
          <sphereGeometry args={[0.06, 16, 12]} />
        </mesh>
      </group>
    </>
  );
};

const Lights: React.FC = () => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffa66a', 3.0);
    l.position.set(-1.5, 3, -6);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 0.5; sc.far = 20;
    l.shadow.bias = -0.0005;
    l.shadow.radius = 6;
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#7a6aa8', '#3a2232', 0.35]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      <pointLight position={[-0.3, 2.42, 0.1]} intensity={9} distance={5} decay={1.5} color="#ffc880" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[2.2, 1.6, -0.5]} intensity={1.6} distance={4} decay={2} color="#ffd08a" />
      <directionalLight position={[2, 2.5, 4]} intensity={0.35} color="#b8c4ff" />
    </>
  );
};

// ---------- camera and shots ----------
const CamRig: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.near = 0.05;
  c.far = 60;
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};

const SCARF_AT: V3 = [-0.42, 0, 0.15], GRAN_AT: V3 = [0.42, 0, -0.05];
const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

type Shot = {from: number; to: number; pos: [V3, V3]; look: [V3, V3]; fov: number; focus?: V3; bokeh?: number};
const SHOTS: Shot[] = [
  // two-shot, 3/4 from Scarf's side, slow push
  {from: 0, to: 3.2, pos: [[-1.1, 1.05, 3.4], [-0.95, 1.0, 3.0]], look: [[0.1, 0.85, -0.3], [0.1, 0.85, -0.3]], fov: 36, focus: [0, 0.9, 0], bokeh: 1.5},
  // close-up on Gran as she explains
  {from: 3.2, to: 5.8, pos: [[-0.35, 1.02, 1.25], [-0.3, 1.0, 1.08]], look: [[0.42, 0.95, -0.05], [0.42, 0.95, -0.05]], fov: 30, focus: [0.42, 0.98, -0.05], bokeh: 5},
  // reaction close-up on Scarf
  {from: 5.8, to: 8.6, pos: [[0.35, 1.12, 1.35], [0.3, 1.1, 1.18]], look: [[-0.42, 1.05, 0.15], [-0.42, 1.05, 0.15]], fov: 30, focus: [-0.42, 1.08, 0.15], bokeh: 5},
  // wider two-shot from the other side, lower, slow truck
  {from: 8.6, to: 12, pos: [[1.6, 0.75, 2.9], [1.25, 0.78, 2.8]], look: [[-0.1, 0.85, -0.2], [-0.15, 0.85, -0.2]], fov: 38, focus: [0, 0.85, 0], bokeh: 1.5},
];

const posesAt = (t: number) => {
  const blinkAt = (seed: number) => {
    const ph = (t + seed) % 3.3;
    return ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
  };
  const talk = (on: boolean) => (on ? Math.sin(t * 6.2) * 0.12 + 0.35 : 0);
  // Gran explains (0-5.8), Scarf doubts (5.8-8), then gets it and smiles (8+)
  const gran: Pose = {
    eyes: t < 3.2 ? 'open' : t < 5.8 ? 'wide' : t < 8.6 ? 'open' : 'happy',
    blink: blinkAt(0.7),
    tilt: Math.sin(t * 1.4) * 0.08 + (t > 3.4 && t < 5.6 ? 0.12 : 0),
    turn: -0.5,
    armR: t < 6 ? 0.35 + talk(true) * 0.5 : interpolate(t, [8.6, 9.2], [0.15, 0.5], clamp),
    foreR: t < 6 ? -1.45 + Math.sin(t * 4) * 0.18 : interpolate(t, [8.6, 9.2], [0, -1.7], clamp),
    armL: 0.05,
    breathe: Math.sin(t * 1.8),
    look: [-0.6, 0.1],
  };
  const scarf: Pose = {
    eyes: t < 5.8 ? 'open' : t < 7.2 ? 'narrow' : t < 8.6 ? 'angry' : 'happy',
    blink: t < 5.8 ? blinkAt(1.9) : 0,
    tilt: t > 5.8 && t < 8.6 ? -0.15 : Math.sin(t * 1.2 + 1) * 0.05,
    turn: 0.5,
    armL: t > 8.8 ? interpolate(t, [8.8, 9.4], [0.05, 0.6], clamp) : 0.05,
    armR: 0.05,
    foreR: t > 6 && t < 8.6 ? -1.4 : 0,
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

export const StyleE: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const p = interpolate(t, [shot.from, shot.to], [0, 1], {...clamp, easing: ease});
  const {gran, scarf} = posesAt(t);
  return (
    <AbsoluteFill style={{background: '#241a2a'}}>
      <ThreeCanvas width={W} height={H} dpr={1} shadows gl={{antialias: true}}>
        <CamRig pos={lerp3(shot.pos[0], shot.pos[1], p)} look={lerp3(shot.look[0], shot.look[1], p)} fov={shot.fov} />
        <Lights />
        <Set />
        <Figure look={SCARF_LOOK} pose={scarf} p={SCARF_AT} ry={0.55} />
        <Figure look={GRAN_LOOK} pose={gran} p={GRAN_AT} ry={-0.55} />
        <Figure look={EXTRA_A} pose={{eyes: 'narrow', breathe: Math.sin(t * 1.5), tilt: 0.1, look: [0.5, -0.4], foreR: -1.3, armR: 0.2}} p={[-2.7, 0, -1.55]} ry={0.4} />
        <Figure look={EXTRA_B} pose={{eyes: 'open', blink: (t % 2.9) < 0.1 ? 1 : 0, breathe: Math.sin(t * 1.7 + 1), look: [-0.4, 0]}} p={[-1.55, 0, -1.75]} ry={-0.3} />
        <EffectComposer multisampling={4}>
          <DepthOfField target={shot.focus ?? [0, 0.9, 0]} focalLength={0.02} bokehScale={shot.bokeh ?? 2} />
          <Bloom intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.25} mipmapBlur />
          <Vignette offset={0.3} darkness={0.5} />
        </EffectComposer>
      </ThreeCanvas>
      <Grain frame={f} />
    </AbsoluteFill>
  );
};
