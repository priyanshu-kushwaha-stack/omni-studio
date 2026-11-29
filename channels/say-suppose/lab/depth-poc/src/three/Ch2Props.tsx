// Props for chapter 2: the phone the thumb goes through, the fork that ties itself in a knot, the bowl that shatters,
// and the tooth beat's night space (a molar, the man standing on it, the truck). Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, std, type V3} from './setParts';
import {Figure, LOOKS, type Pose} from './Figure';

const screenTex = () =>
  canvasTex(150, 300, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 300);
    s.addColorStop(0, '#ff8a5a');
    s.addColorStop(1, '#ff4a7a');
    g.fillStyle = s;
    g.fillRect(0, 0, 150, 300);
    g.fillStyle = '#fffaf0';
    g.font = 'bold 54px "Avenir Next", sans-serif';
    g.textAlign = 'center';
    g.fillText('6:30', 75, 120);
    g.font = 'bold 18px "Avenir Next", sans-serif';
    g.fillText('ALARM', 75, 150);
    g.fillStyle = 'rgba(255,255,255,.9)';
    g.beginPath();
    g.roundRect(25, 220, 100, 36, 18);
    g.fill();
    g.fillStyle = '#ff4a7a';
    g.fillText('SNOOZE', 75, 244);
  });

// a phone lying flat (length along z). `split` (0..1): broken in two across the middle, the halves tipping apart.
// `ring` (0..1): shakes and glows while the alarm goes.
export const Phone: React.FC<{p: V3; ry?: number; split?: number; ring?: number; t?: number; s?: number}> = ({p, ry = 0, split = 0, ring = 0, t = 0, s = 1}) => {
  const m = useMemo(() => ({body: std('#26222e', 0.35, {metalness: 0.4}), screen: new THREE.MeshBasicMaterial({map: screenTex(), toneMapped: false}), dead: std('#14121a', 0.2), crack: std('#fff6e8', 0.4)}), []);
  const buzz = ring > 0 ? 0.004 * ring * Math.sin(t * 90) : 0;
  const half = (side: -1 | 1) => {
    const off = side * split * 0.03;
    return (
      <group position={[0, split * 0.01, off + side * 0.0375]} rotation={[side * -split * 0.35, 0, side * split * 0.15]}>
        <R p={[0, 0.004, 0]} s={[0.075, 0.008, 0.075]} m={m.body} rad={0.003} />
        <mesh position={[0, 0.0085, 0]} rotation={[-Math.PI / 2, 0, 0]} material={split > 0 ? m.dead : m.screen}>
          <planeGeometry args={[0.068, 0.07]} />
        </mesh>
      </group>
    );
  };
  return (
    <group position={[p[0] + buzz, p[1], p[2]]} rotation={[0, ry, 0]} scale={s}>
      {split > 0 ? (
        <>{half(-1)}{half(1)}</>
      ) : (
        <>
          <R p={[0, 0.004, 0]} s={[0.075, 0.008, 0.15]} m={m.body} rad={0.004} />
          <mesh position={[0, 0.0085, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.screen}>
            <planeGeometry args={[0.068, 0.14]} />
          </mesh>
        </>
      )}
    </group>
  );
};

// a fork whose stem winds itself into a loop: `knot` 0 straight, 1 tied. Length along x, tines at +x.
export const Fork: React.FC<{p: V3; r?: V3; knot?: number; s?: number}> = ({p, r, knot = 0, s = 1}) => {
  const m = useMemo(() => std('#e8ecf2', 0.2, {metalness: 0.85}), []);
  const k = Math.round(knot * 40) / 40;
  const stem = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const straight = new THREE.Vector3(-0.1 + u * 0.16, 0, 0);
      // the tied shape: a loop and a half around the stem's middle
      const a = u * Math.PI * 3;
      const tied = new THREE.Vector3(-0.04 + u * 0.06 + 0.025 * Math.sin(a), 0.025 * (1 - Math.cos(a)) * Math.sin(u * Math.PI), 0.02 * Math.sin(a * 0.5) * Math.sin(u * Math.PI));
      pts.push(straight.lerp(tied, k * Math.sin(u * Math.PI) ** 0.6));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.005, 8, false);
  }, [k]);
  const tipX = -0.1 + 0.16 - k * 0.06;
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={stem} material={m} castShadow />
      <group position={[tipX, 0, 0]} rotation={[0, 0, k * 0.8]}>
        <R p={[0.012, 0, 0]} s={[0.025, 0.006, 0.028]} m={m} rad={0.003} />
        {[-0.0105, -0.0035, 0.0035, 0.0105].map((z) => <B key={z} p={[0.04, 0, z]} s={[0.035, 0.004, 0.003]} m={m} />)}
      </group>
    </group>
  );
};

// a cereal bowl. `burst` (0..1): it breaks into eight shards that slide out across the table, and the cereal scatters.
export const Bowl: React.FC<{p: V3; burst?: number; s?: number}> = ({p, burst = 0, s = 1}) => {
  const m = useMemo(() => ({bowl: std('#5fa8e8', 0.35, {side: THREE.DoubleSide, emissive: '#3a88d0', emissiveIntensity: 0.1}), milk: std('#fffaf2', 0.4), flake: std('#f2b84a', 0.6)}), []);
  const prof = useMemo(() => {
    const pts = [new THREE.Vector2(0.001, 0), new THREE.Vector2(0.03, 0), new THREE.Vector2(0.034, 0.004), new THREE.Vector2(0.055, 0.025), new THREE.Vector2(0.068, 0.05), new THREE.Vector2(0.07, 0.054)];
    return pts;
  }, []);
  const whole = useMemo(() => new THREE.LatheGeometry(prof, 32), [prof]);
  const shards = useMemo(() => Array.from({length: 8}, (_, i) => new THREE.LatheGeometry(prof, 5, (i / 8) * Math.PI * 2, Math.PI / 4.4)), [prof]);
  const flakes = useMemo(() => Array.from({length: 14}, (_, i) => ({a: i * 2.4, r: 0.01 + (i % 4) * 0.012, y: 0.04 + (i % 3) * 0.006})), []);
  return (
    <group position={p} scale={s}>
      {burst <= 0 ? (
        <>
          <mesh geometry={whole} material={m.bowl} castShadow />
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.milk}><circleGeometry args={[0.062, 28]} /></mesh>
        </>
      ) : (
        shards.map((g, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.3, d = 0.07 * burst * (0.7 + (i % 3) * 0.2);
          return <mesh key={i} geometry={g} material={m.bowl} position={[Math.cos(a) * d, 0, -Math.sin(a) * d]} rotation={[Math.sin(a) * 0.6 * burst, 0, Math.cos(a) * 0.6 * burst]} castShadow />;
        })
      )}
      {flakes.map((f, i) => {
        const d = burst * (0.05 + (i % 5) * 0.02);
        return (
          <mesh key={i} position={[Math.cos(f.a) * (f.r + d), burst > 0 ? 0.006 : f.y, Math.sin(f.a) * (f.r + d)]} rotation={[f.a, f.a * 2, 0]} material={m.flake}>
            <boxGeometry args={[0.014, 0.004, 0.012]} />
          </mesh>
        );
      })}
    </group>
  );
};

const nightTex = () =>
  canvasTex(512, 288, (g) => {
    const s = g.createRadialGradient(256, 150, 10, 256, 150, 300);
    s.addColorStop(0, '#3a2a5a');
    s.addColorStop(0.6, '#1c1634');
    s.addColorStop(1, '#0e0b1c');
    g.fillStyle = s;
    g.fillRect(0, 0, 512, 288);
    for (let i = 0; i < 120; i++) {
      const x = (i * 9301 + 49297) % 512, y = (i * 233 + 17) % 288;
      g.fillStyle = `rgba(255,230,200,${0.15 + ((i * 7) % 10) / 25})`;
      g.fillRect(x, y, 1.6, 1.6);
    }
  });

// a molar: rounded crown with four cusps and two roots; centred on the origin, the chewing surface at y ~0.33
const molarGeo = () => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const y = -0.02 + u * 0.32;
    const r = 0.17 + 0.07 * Math.pow(Math.sin(Math.PI * (0.1 + 0.55 * u)), 0.7);
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(0.18, 0.31), new THREE.Vector2(0.001, 0.31));
  return new THREE.LatheGeometry(pts, 40);
};

// The tooth beat in the arm's night space: a big molar, a man who lands standing on one cusp (`man` 0..1), then a truck
// that drops onto it (`truck` 0..1). `glow` lights the tooth (the "your teeth are still teeth" moment).
export const ToothSpace: React.FC<{t: number; man: number; truck: number; glow: number}> = ({t, man, truck, glow}) => {
  const m = useMemo(
    () => ({
      back: new THREE.MeshBasicMaterial({map: nightTex(), toneMapped: false}),
      tooth: std('#fbf4e6', 0.3, {emissive: '#fff4e0', emissiveIntensity: 0.12}),
      gum: std('#ff7a8a', 0.5, {emissive: '#e04a60', emissiveIntensity: 0.25}),
      geo: molarGeo(),
      truck: std('#4a7cf0', 0.4, {emissive: '#3a64d0', emissiveIntensity: 0.1}),
      box: std('#f2ede4', 0.5),
      tyre: std('#26222a', 0.7),
      glass: std('#a8d8f0', 0.1, {emissive: '#88c8f0', emissiveIntensity: 0.2}),
    }),
    [],
  );
  m.tooth.emissiveIntensity = 0.12 + 0.6 * glow;
  const manPose: Pose = {eyes: 'wide', armL: 0.5, armR: 0.5, foreL: -0.4, foreR: -0.4, breathe: Math.sin(t * 3), tilt: Math.sin(t * 2) * 0.05};
  const drop = (k: number) => (1 - k) * (1 - k);
  return (
    <>
      <color attach="background" args={['#120e22']} />
      <mesh position={[0, 0, -4]} material={m.back}><planeGeometry args={[24, 13.5]} /></mesh>
      <hemisphereLight args={['#c8b8ff', '#2a1830', 0.6]} />
      <directionalLight position={[1, 3, 2]} intensity={2.4} color="#ffd8b8" />
      <pointLight position={[-1.5, 0.5, -1]} intensity={3} distance={6} color="#7aa8ff" />
      <pointLight position={[0, 0.8, 0.8]} intensity={0.5 + 2 * glow} distance={2.5} color="#fff0d0" />
      <group rotation={[0.15, -0.3, 0]}>
        <mesh geometry={m.geo} material={m.tooth} />
        {[[-0.09, -0.08], [0.09, -0.08], [-0.09, 0.08], [0.09, 0.08]].map(([x, z], i) => (
          <mesh key={i} position={[x * 1.15, 0.31, z * 1.15]} scale={[1, 0.55, 1]} material={m.tooth}><sphereGeometry args={[0.1, 20, 14]} /></mesh>
        ))}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 0.1, -0.24, 0]} rotation={[Math.PI, 0, -sd * 0.14]} material={m.tooth}><coneGeometry args={[0.085, 0.48, 18]} /></mesh>
        ))}
        {/* the man stands on the front-left cusp, about 1/5 size */}
        {man > 0 && truck < 0.5 && (
          <group position={[-0.1, 0.36 + 0.6 * drop(man), 0.09]} scale={0.14}>
            <Figure look={LOOKS.commuterA} pose={manPose} p={[0, 0, 0]} ry={0.3} />
          </group>
        )}
        {/* the truck drops onto the crown */}
        {truck > 0 && (
          <group position={[0, 0.4 + 1.2 * drop(truck), 0]} rotation={[0, 0.5, 0]} scale={0.32}>
            <R p={[-0.25, 0.55, 0]} s={[1.2, 0.8, 0.7]} m={m.box} rad={0.06} />
            <R p={[0.55, 0.42, 0]} s={[0.45, 0.6, 0.66]} m={m.truck} rad={0.08} />
            <R p={[0.7, 0.55, 0]} s={[0.1, 0.25, 0.56]} m={m.glass} rad={0.03} />
            {[[0.5, 0.33], [0.5, -0.33], [-0.5, 0.33], [-0.5, -0.33]].map(([x, z], i) => (
              <mesh key={i} position={[x, 0.13, z]} rotation={[Math.PI / 2, 0, 0]} material={m.tyre}><cylinderGeometry args={[0.13, 0.13, 0.1, 16]} /></mesh>
            ))}
          </group>
        )}
      </group>
    </>
  );
};
// where the man and the truck stand, in world space (for the cards' leader lines)
export const TOOTH_TOP: V3 = [0, 0.42, 0];
