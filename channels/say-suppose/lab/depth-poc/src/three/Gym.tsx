// The gym for chapter 3 (the handshake, the arm wrestle, the record deadlift): rubber floor, a mirror wall, racks of
// dumbbells, a bench, a squat rack with a loaded bar, posters, warm ceiling strips, a tall arm-wrestling table in the
// middle (placed by the chapter, since it snaps). Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, std, type V3} from './setParts';

const rubber = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#3a3640';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 3;
    for (let i = 0; i <= 256; i += 128) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(${150 + (i % 3) * 40},${120 + (i % 5) * 20},200,.12)`;
      g.fillRect((i * 97) % 256, (i * 61) % 256, 2, 2);
    }
  }, [6, 6]);

const brick = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#e86a4a';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,240,220,.5)';
    for (let r = 0; r < 8; r++) {
      g.fillRect(0, r * 32, 256, 3);
      for (let c = 0; c < 4; c++) g.fillRect(((c * 64 + (r % 2) * 32) % 256), r * 32, 3, 32);
    }
  }, [5, 2.5]);

const posterTex = (text: string, bg: string) =>
  canvasTex(200, 280, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 200, 280);
    g.fillStyle = '#fffaf0';
    g.font = 'bold 44px "Avenir Next", sans-serif';
    g.textAlign = 'center';
    text.split(' ').forEach((w, i) => g.fillText(w, 100, 90 + i * 56));
  });

export const Plate: React.FC<{p: V3; r: number; m: THREE.Material}> = ({p, r, m}) => (
  <mesh position={p} rotation={[0, 0, Math.PI / 2]} material={m} castShadow><cylinderGeometry args={[r, r, 0.05, 28]} /></mesh>
);

// a loaded barbell, bar along x, centred on its origin
export const Barbell: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r, s = 1}) => {
  const m = useMemo(() => ({bar: std('#d8dce4', 0.2, {metalness: 0.85}), red: std('#e8323a', 0.5), blue: std('#3a6af0', 0.5), black: std('#26222a', 0.6)}), []);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.bar}><cylinderGeometry args={[0.014, 0.014, 1.9, 10]} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Plate p={[sd * 0.6, 0, 0]} r={0.23} m={m.red} />
          <Plate p={[sd * 0.66, 0, 0]} r={0.23} m={m.red} />
          <Plate p={[sd * 0.72, 0, 0]} r={0.2} m={m.blue} />
          <Plate p={[sd * 0.77, 0, 0]} r={0.16} m={m.black} />
        </group>
      ))}
    </group>
  );
};

export const Gym: React.FC = () => {
  const m = useMemo(
    () => ({
      floor: std('#ffffff', 0.9, {map: rubber()}),
      wall: std('#ffffff', 0.85, {map: brick()}),
      wall2: std('#f2e8dc', 0.9),
      mirror: std('#b8c8e0', 0.05, {metalness: 0.9, emissive: '#8898c0', emissiveIntensity: 0.15}),
      steel: std('#c8ccd2', 0.25, {metalness: 0.8}),
      dark: std('#26222a', 0.6),
      bell: std('#3a3640', 0.4, {metalness: 0.4}),
      pad: std('#e8323a', 0.6),
      strip: new THREE.MeshStandardMaterial({color: '#fff6e0', emissive: '#ffe8c0', emissiveIntensity: 3}),
      postA: std('#ffffff', 0.7, {map: posterTex('NO PAIN NO GAIN', '#3a6af0')}),
      postB: std('#ffffff', 0.7, {map: posterTex('LIFT LOUD', '#18b4a0')}),
      yellow: std('#ffd23a', 0.6),
      plant: std('#3ac46a', 0.7),
    }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#2a2430']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={m.floor} receiveShadow><planeGeometry args={[9, 7]} /></mesh>
      {/* back brick wall, mirror strip on the left wall, plain right wall */}
      <B p={[0, 1.6, -2.6]} s={[9, 3.2, 0.1]} m={m.wall} cast={false} />
      <B p={[-4.0, 1.6, 0.5]} s={[0.1, 3.2, 7]} m={m.wall2} cast={false} />
      <mesh position={[-3.94, 1.25, 0.2]} rotation={[0, Math.PI / 2, 0]} material={m.mirror}><planeGeometry args={[4.5, 1.7]} /></mesh>
      <B p={[4.0, 1.6, 0.5]} s={[0.1, 3.2, 7]} m={m.wall2} cast={false} />
      <mesh position={[-1.3, 1.85, -2.54]} material={m.postA}><planeGeometry args={[0.6, 0.84]} /></mesh>
      <mesh position={[1.6, 1.85, -2.54]} material={m.postB}><planeGeometry args={[0.6, 0.84]} /></mesh>
      {/* ceiling light strips */}
      {[-1.5, 0, 1.5].map((z) => <B key={z} p={[0, 3.05, z]} s={[6, 0.04, 0.12]} m={m.strip} cast={false} />)}
      {/* dumbbell rack along the back wall */}
      <group position={[0.1, 0, -2.25]}>
        <R p={[0, 0.35, 0]} s={[2.2, 0.06, 0.4]} m={m.steel} rad={0.02} />
        <R p={[0, 0.7, -0.05]} s={[2.2, 0.06, 0.4]} m={m.steel} rad={0.02} />
        {[-1.05, 1.05].map((x) => <B key={x} p={[x, 0.37, 0]} s={[0.05, 0.74, 0.4]} m={m.dark} />)}
        {Array.from({length: 7}, (_, i) => [0.4, 0.75].map((y) => (
          <group key={`${i}${y}`} position={[-0.9 + i * 0.3, y, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={m.steel}><cylinderGeometry args={[0.012, 0.012, 0.22, 8]} /></mesh>
            {[-0.09, 0.09].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.bell}><cylinderGeometry args={[0.045 + i * 0.004, 0.045 + i * 0.004, 0.05, 6]} /></mesh>)}
          </group>
        )))}
      </group>
      {/* squat rack with a loaded bar, right side */}
      <group position={[2.6, 0, -1.3]}>
        {[[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]].map(([x, z], i) => <B key={i} p={[x, 1.1, z]} s={[0.07, 2.2, 0.07]} m={m.dark} />)}
        <B p={[0, 2.18, -0.4]} s={[1.5, 0.07, 0.07]} m={m.dark} />
        <B p={[0, 2.18, 0.4]} s={[1.5, 0.07, 0.07]} m={m.dark} />
        <Barbell p={[0, 1.35, 0.4]} s={0.95} />
      </group>
      {/* flat bench, left */}
      <group position={[-2.3, 0, -0.6]} rotation={[0, 0.4, 0]}>
        <R p={[0, 0.45, 0]} s={[0.35, 0.1, 1.2]} m={m.pad} rad={0.04} />
        {[-0.45, 0.45].map((z) => <B key={z} p={[0, 0.22, z]} s={[0.3, 0.44, 0.06]} m={m.dark} />)}
      </group>
      {/* kettlebells and a plant by the door */}
      {[[-3.3, -2.0, '#ffd23a'], [-3.0, -2.1, '#e8323a'], [-2.7, -2.0, '#3a6af0']].map(([x, z, c], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, 0.12, 0]} material={std(c as string, 0.5)} castShadow><sphereGeometry args={[0.12, 14, 10]} /></mesh>
          <mesh position={[0, 0.26, 0]} material={m.dark}><torusGeometry args={[0.06, 0.018, 8, 14]} /></mesh>
        </group>
      ))}
      <group position={[3.4, 0, -2.1]}>
        <mesh position={[0, 0.2, 0]} material={m.yellow} castShadow><cylinderGeometry args={[0.18, 0.14, 0.4, 16]} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.sin(i * 1.7) * 0.1, 0.6 + (i % 2) * 0.18, Math.cos(i * 1.7) * 0.1]} material={m.plant} castShadow><sphereGeometry args={[0.18, 10, 8]} /></mesh>)}
      </group>
    </>
  );
};

export const GymLights: React.FC = () => {
  const key = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffe2c0', 2.2);
    l.position.set(2, 4, 3);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sc.near = 0.5; sc.far = 14;
    l.shadow.bias = -0.0005;
    l.shadow.radius = 4;
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#ffe8d8', '#5a4050', 0.8]} />
      <primitive object={key} />
      {[-1.5, 0, 1.5].map((z) => <pointLight key={z} position={[0, 2.9, z]} intensity={1.2} distance={5} decay={1.6} color="#ffe8c8" />)}
      <pointLight position={[-3, 1.4, 1.5]} intensity={0.8} distance={5} decay={1.5} color="#a8c8ff" />
    </>
  );
};

// the tall arm-wrestling table; `snap` (0..1) breaks the top in two, the halves folding down and away
export const WrestleTable: React.FC<{p: V3; snap: number}> = ({p, snap}) => {
  const m = useMemo(() => ({top: std('#c8783e', 0.5), leg: std('#26222a', 0.6), pad: std('#e8323a', 0.6)}), []);
  const half = (sd: -1 | 1) => (
    <group position={[sd * (0.005 + 0.12 * snap), 1.0 - 0.25 * snap, 0]} rotation={[0, 0, -sd * 0.9 * snap]}>
      <R p={[sd * 0.3, 0, 0]} s={[0.6, 0.06, 0.6]} m={m.top} rad={0.02} />
      <R p={[sd * 0.25, 0.04, 0]} s={[0.1, 0.03, 0.12]} m={m.pad} rad={0.01} />
    </group>
  );
  return (
    <group position={p}>
      {half(-1)}
      {half(1)}
      <mesh position={[0, 0.5 - 0.1 * snap, 0]} rotation={[0, 0, 0.3 * snap]} material={m.leg} castShadow><cylinderGeometry args={[0.05, 0.06, 1.0, 12]} /></mesh>
      <mesh position={[0, 0.02, 0]} material={m.leg}><cylinderGeometry args={[0.3, 0.32, 0.04, 20]} /></mesh>
    </group>
  );
};
