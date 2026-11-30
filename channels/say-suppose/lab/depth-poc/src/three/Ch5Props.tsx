// Props for chapter 5, the heart: the station's ticket gates with a card reader, a steel pillar that takes a handprint,
// a rice ball that bursts, an egg that cracks, a lamppost that folds, a loose cane, and the night sky that covers the
// kitchen window and the street's daytime dome. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, std, type V3} from './setParts';

// a row of ticket gates across the platform at z, cabinets at the given x; the reader on each cabinet glows green
// while `flash` is on
export const GATE_XS = [-2.4, -1.5, -0.6, 0.3];
export const Gates: React.FC<{z: number; flash?: number}> = ({z, flash = 0}) => {
  const m = useMemo(
    () => ({
      cab: std('#e8e4dc', 0.45, {metalness: 0.2}),
      top: std('#3a3640', 0.4),
      paddle: new THREE.MeshStandardMaterial({color: '#ff6a7a', roughness: 0.1, transparent: true, opacity: 0.55, emissive: '#ff4a5a', emissiveIntensity: 0.3}),
      reader: std('#2a2630', 0.3, {emissive: '#3aff8a', emissiveIntensity: 0.4}),
      arrow: std('#3aff8a', 0.4, {emissive: '#3aff8a', emissiveIntensity: 1.2}),
    }),
    [],
  );
  m.reader.emissiveIntensity = 0.4 + 2.5 * flash;
  return (
    <group position={[0, 0, z]}>
      {GATE_XS.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <R p={[0, 0.5, 0]} s={[0.22, 1.0, 0.85]} m={m.cab} rad={0.04} />
          <R p={[0, 1.01, 0]} s={[0.24, 0.03, 0.87]} m={m.top} rad={0.01} />
          <R p={[0.06, 1.035, -0.22]} s={[0.12, 0.02, 0.14]} m={m.reader} rad={0.01} />
          <B p={[0.02, 0.85, -0.43]} s={[0.12, 0.08, 0.005]} m={m.arrow} cast={false} />
          {x < 0.3 && <R p={[0.28, 0.75, -0.05]} s={[0.34, 0.4, 0.02]} m={m.paddle} rad={0.05} cast={false} />}
        </group>
      ))}
    </group>
  );
};

const handprintTex = () =>
  canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const shade = (draw: () => void) => {
      g.fillStyle = 'rgba(30,26,34,.75)';
      draw();
      g.fill();
    };
    shade(() => { g.beginPath(); g.ellipse(128, 160, 50, 58, 0, 0, Math.PI * 2); });
    [[-36, -70, -0.15], [-12, -86, -0.05], [12, -84, 0.05], [34, -70, 0.15]].forEach(([dx, dy, a]) =>
      shade(() => { g.beginPath(); g.ellipse(128 + dx, 160 + dy, 12, 40, a, 0, Math.PI * 2); }));
    shade(() => { g.beginPath(); g.ellipse(70, 150, 12, 34, -0.9, 0, Math.PI * 2); });
    // bright rims where the metal folded
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 4;
    g.beginPath(); g.ellipse(128, 160, 54, 62, 0, 0.3, 2.6); g.stroke();
  });

// a steel pillar (round), with a handprint pressed into it facing -x at height 1.15 when `print` is on
export const Pillar: React.FC<{p: V3; print?: boolean}> = ({p, print}) => {
  const m = useMemo(() => ({steel: std('#b8c0cc', 0.25, {metalness: 0.85}), print: new THREE.MeshStandardMaterial({map: handprintTex(), transparent: true, roughness: 0.4, metalness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2})}), []);
  return (
    <group position={p}>
      <mesh position={[0, 1.8, 0]} material={m.steel} castShadow><cylinderGeometry args={[0.11, 0.11, 3.6, 24]} /></mesh>
      <mesh position={[0, 0.04, 0]} material={m.steel}><cylinderGeometry args={[0.16, 0.17, 0.08, 24]} /></mesh>
      {print && (
        <mesh position={[-0.112, 1.15, 0]} rotation={[0, -Math.PI / 2, 0]} material={m.print}>
          <planeGeometry args={[0.2, 0.2]} />
        </mesh>
      )}
    </group>
  );
};
export const PRINT_AT = (pillar: V3): V3 => [pillar[0] - 0.12, 1.15, pillar[2]];

// a rice ball that bursts: `k` 0 whole, 0..0.25 squashes, then grains fly
export const BurstRice: React.FC<{p: V3; k: number; s?: number}> = ({p, k, s = 1}) => {
  const m = useMemo(() => ({rice: std('#fbf7ee', 0.85, {emissive: '#fff8ea', emissiveIntensity: 0.12}), nori: std('#1f2a22', 0.6)}), []);
  const grains = useMemo(() => Array.from({length: 28}, (_, i) => ({a: i * 2.39996, b: (i % 7) * 0.45 - 1.3, sp: 0.6 + (i % 5) * 0.15})), []);
  const squash = Math.min(1, k / 0.25), fly = Math.max(0, (k - 0.25) / 0.75);
  return (
    <group position={p} scale={s}>
      {fly <= 0 ? (
        <>
          <mesh scale={[1 + 0.5 * squash, 1 - 0.45 * squash, 1 + 0.3 * squash]} material={m.rice} castShadow><sphereGeometry args={[0.045, 16, 12]} /></mesh>
          <mesh position={[0, -0.025 * (1 - 0.4 * squash), 0.02]} material={m.nori}><boxGeometry args={[0.04, 0.03, 0.03]} /></mesh>
        </>
      ) : (
        grains.map((g, i) => {
          const d = 0.12 * g.sp * fly;
          return (
            <mesh key={i} position={[Math.cos(g.a) * Math.cos(g.b) * d, Math.sin(g.b) * d - 0.1 * fly * fly, Math.sin(g.a) * Math.cos(g.b) * d]} rotation={[g.a, g.b, 0]} material={m.rice} scale={1 - 0.3 * fly}>
              <capsuleGeometry args={[0.005, 0.01, 2, 6]} />
            </mesh>
          );
        })
      )}
    </group>
  );
};

// an egg; `crack` (0..1) splits the shell and drops the yolk
export const Egg: React.FC<{p: V3; crack: number; s?: number}> = ({p, crack, s = 1}) => {
  const m = useMemo(() => ({shell: std('#fff2e0', 0.5), yolk: std('#ffb020', 0.3, {emissive: '#ff9a10', emissiveIntensity: 0.3}), white: new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.1, transparent: true, opacity: 0.6})}), []);
  const top = useMemo(() => new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const bot = useMemo(() => new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), []);
  return (
    <group position={p} scale={s}>
      <group scale={[1, 1.3, 1]}>
        <mesh geometry={top} material={m.shell} position={[0.02 * crack, 0.025 * crack, 0]} rotation={[0, 0, -0.9 * crack]} castShadow />
        <mesh geometry={bot} material={m.shell} position={[-0.015 * crack, -0.01 * crack, 0]} rotation={[0, 0, 0.5 * crack]} castShadow />
      </group>
      {crack > 0.2 && (
        <group position={[0, -0.03 - 0.06 * crack, 0.01]}>
          <mesh scale={[1.4 * crack, 0.25, 1.4 * crack]} material={m.white}><sphereGeometry args={[0.035, 16, 8]} /></mesh>
          <mesh position={[0, 0.006, 0]} scale={[1, 0.5, 1]} material={m.yolk}><sphereGeometry args={[0.014, 12, 8]} /></mesh>
        </group>
      )}
    </group>
  );
};

// a lamppost whose upper half folds over at 1.0 m when hugged (`fold` 0..1)
export const FoldingLamppost: React.FC<{p: V3; fold: number; t: number}> = ({p, fold, t}) => {
  const m = useMemo(() => ({post: std('#3a3a48', 0.5, {metalness: 0.3}), head: std('#fff2d0', 0.4, {emissive: '#ffe0a0', emissiveIntensity: 2.2})}), []);
  const flick = fold > 0.9 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 17)) : 1;
  m.head.emissiveIntensity = 2.2 * flick;
  return (
    <group position={p}>
      <mesh position={[0, 0.5, 0]} material={m.post} castShadow><cylinderGeometry args={[0.04, 0.05, 1.0, 10]} /></mesh>
      <group position={[0, 1.0, 0]} rotation={[-1.9 * fold, 0, 0]}>
        <mesh position={[0, 0.7, 0]} material={m.post} castShadow><cylinderGeometry args={[0.035, 0.04, 1.4, 10]} /></mesh>
        <mesh position={[0.18, 1.38, 0]} rotation={[0, 0, Math.PI / 2]} material={m.post}><cylinderGeometry args={[0.025, 0.025, 0.4, 8]} /></mesh>
        <mesh position={[0.36, 1.32, 0]} material={m.head}><sphereGeometry args={[0.09, 14, 10]} /></mesh>
        <pointLight position={[0.36, 1.2, 0]} intensity={2.2 * flick} distance={4} decay={1.6} color="#ffd8a0" />
      </group>
    </group>
  );
};

// a loose cane (for the gate close-up), hook at the top, standing on its tip at p. `crush` 0..1 crumples the hook
// into a kinked knot (chapter 7: Gran's grip)
export const Cane: React.FC<{p: V3; r?: V3; crush?: number}> = ({p, r, crush = 0}) => {
  const m = useMemo(() => std('#8a4a2a', 0.45), []);
  const c = crush;
  return (
    <group position={p} rotation={r}>
      <mesh position={[0, 0.42 - 0.02 * c, 0]} material={m} castShadow><cylinderGeometry args={[0.011, 0.011, 0.84 - 0.04 * c, 8]} /></mesh>
      {c <= 0 ? (
        <mesh position={[0.035, 0.84, 0]} material={m}><torusGeometry args={[0.035, 0.011, 8, 12, Math.PI]} /></mesh>
      ) : (
        <group position={[0.01, 0.8, 0]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0.012 * Math.sin(i * 2.3) * (1 + c), 0.012 * i * (1 - 0.45 * c), 0.01 * Math.cos(i * 1.7) * c]} rotation={[c * Math.sin(i * 1.9), c * 0.8 * i, c * Math.cos(i * 2.7)]} material={m}>
              <torusGeometry args={[0.035 * (1 - 0.55 * c), 0.012, 6, 10, Math.PI * (1 - 0.3 * c)]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// night: a dark sphere inside the street's day dome, and a plane over the kitchen window
export const NightDome: React.FC = () => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({color: '#161a3a', side: THREE.BackSide, fog: false}), []);
  return <mesh material={m}><sphereGeometry args={[80, 24, 12]} /></mesh>;
};
export const NightWindow: React.FC = () => {
  const m = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        toneMapped: false,
        map: canvasTex(256, 128, (g) => {
          g.fillStyle = '#141a3a';
          g.fillRect(0, 0, 256, 128);
          for (let i = 0; i < 40; i++) {
            g.fillStyle = `rgba(255,240,210,${0.3 + (i % 5) / 8})`;
            g.fillRect((i * 97) % 256, (i * 41) % 90, 1.5, 1.5);
          }
          g.fillStyle = '#fff4d8';
          g.beginPath(); g.arc(190, 30, 12, 0, Math.PI * 2); g.fill();
        }),
      }),
    [],
  );
  return <mesh position={[-0.6, 1.35, -2.0]} material={m}><planeGeometry args={[3, 1.8]} /></mesh>;
};

export const NightKitchenLights: React.FC = () => (
  <>
    <hemisphereLight args={['#5a6aa8', '#2a1a2a', 0.45]} />
    <pointLight position={[-0.2, 1.88, -0.35]} intensity={3.2} distance={4} decay={1.5} color="#ffd090" castShadow shadow-bias={-0.004} shadow-normalBias={0.02} />
    <pointLight position={[1.2, 1.4, 1.6]} intensity={0.4} distance={5} decay={1.5} color="#7a88d8" />
  </>
);

export const NightStreetLights: React.FC = () => (
  <>
    <hemisphereLight args={['#4a5a98', '#1a1420', 0.3]} />
    <directionalLight position={[-4, 6, 3]} intensity={0.5} color="#8898e0" />
  </>
);
