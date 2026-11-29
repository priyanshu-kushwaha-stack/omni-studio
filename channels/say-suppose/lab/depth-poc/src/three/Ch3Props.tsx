// Props for chapter 3: the 13-storey tower the jump clears, a landing dust ring, the ball and its streak, a passenger
// jet, and a few puffy clouds for the sky shots. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, std, type V3} from './setParts';

const towerTex = () =>
  canvasTex(256, 1024, (g) => {
    g.fillStyle = '#9ab8e0';
    g.fillRect(0, 0, 256, 1024);
    for (let f = 0; f < 13; f++) {
      const y = 1024 - (f + 1) * 76;
      g.fillStyle = 'rgba(255,255,255,.55)';
      g.fillRect(0, y + 72, 256, 4);
      for (let c = 0; c < 4; c++) {
        g.fillStyle = (f * 3 + c) % 5 === 0 ? '#ffe2a8' : '#5a6a98';
        g.fillRect(18 + c * 60, y + 14, 40, 48);
      }
    }
  });

// 13 storeys, 2.4 units each (31.2 tall), footprint 4 x 4; storeys labelled by the chapter
export const TOWER_H = 31.2;
export const Tower: React.FC<{p: V3}> = ({p}) => {
  const m = useMemo(() => ({face: std('#ffffff', 0.7, {map: towerTex()}), roof: std('#5a6a98', 0.6), trim: std('#f4eee4', 0.6)}), []);
  return (
    <group position={p}>
      <mesh position={[0, TOWER_H / 2, 0]} material={m.face} castShadow><boxGeometry args={[4, TOWER_H, 4]} /></mesh>
      <B p={[0, TOWER_H + 0.15, 0]} s={[4.2, 0.3, 4.2]} m={m.trim} />
      <B p={[0.8, TOWER_H + 0.9, 0.5]} s={[1.2, 1.2, 1.2]} m={m.roof} />
    </group>
  );
};

// a ring of dust that spreads from a landing point
export const DustRing: React.FC<{p: V3; k: number}> = ({p, k}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({color: '#f2e2d0', roughness: 1, transparent: true, depthWrite: false}), []);
  if (k <= 0 || k >= 1) return null;
  m.opacity = 0.75 * (1 - k);
  return (
    <group position={p}>
      {Array.from({length: 14}, (_, i) => {
        const a = (i / 14) * Math.PI * 2, r = 0.2 + 1.6 * k;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.12 + 0.25 * k, Math.sin(a) * r]} scale={0.25 + 0.5 * k} material={m}>
            <sphereGeometry args={[0.3, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

// a red ball, with an optional streak behind it along -dir
export const Ball: React.FC<{p: V3; streak?: number; dir?: V3; s?: number}> = ({p, streak = 0, dir = [1, 0, 0], s = 1}) => {
  const m = useMemo(() => ({ball: std('#ff4a3a', 0.4, {emissive: '#ff3020', emissiveIntensity: 0.3}), trail: new THREE.MeshBasicMaterial({color: '#fff2c8', transparent: true, opacity: 0.6, toneMapped: false})}), []);
  const d = new THREE.Vector3(...dir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return (
    <group position={p} scale={s}>
      <mesh material={m.ball} castShadow><sphereGeometry args={[0.045, 16, 12]} /></mesh>
      {streak > 0 && (
        <mesh quaternion={q} position={d.clone().multiplyScalar(-streak / 2).toArray() as V3} material={m.trail}>
          <cylinderGeometry args={[0.04, 0.002, streak, 12, 1, true]} />
        </mesh>
      )}
    </group>
  );
};

// a small passenger jet, nose along +x
export const Jet: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r, s = 1}) => {
  const m = useMemo(() => ({body: std('#f6f4f0', 0.35, {metalness: 0.2}), tail: std('#3a6af0', 0.4), glass: std('#2a3a5a', 0.2), engine: std('#c8ccd2', 0.3, {metalness: 0.6})}), []);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.body} castShadow><capsuleGeometry args={[0.32, 3.6, 8, 20]} /></mesh>
      <R p={[0, 0, 0]} s={[1.0, 0.06, 4.2]} m={m.body} rad={0.03} r={[0, 0.35, 0]} />
      <R p={[-1.8, 0.55, 0]} s={[0.7, 0.9, 0.06]} m={m.tail} rad={0.03} r={[0, 0, 0.5]} />
      <R p={[-1.85, 0.1, 0]} s={[0.5, 0.05, 1.5]} m={m.body} rad={0.02} />
      <R p={[1.8, 0.15, 0]} s={[0.25, 0.14, 0.4]} m={m.glass} rad={0.05} />
      {[-0.9, 0.9].map((z) => <mesh key={z} position={[0.3, -0.25, z]} rotation={[0, 0, Math.PI / 2]} material={m.engine}><cylinderGeometry args={[0.16, 0.16, 0.6, 14]} /></mesh>)}
      {Array.from({length: 10}, (_, i) => [-0.33, 0.33].map((z) => <B key={`${i}${z}`} p={[1.2 - i * 0.3, 0.1, z * 0.98]} s={[0.1, 0.1, 0.01]} m={m.glass} cast={false} />))}
    </group>
  );
};

export const Cloud: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
  const m = useMemo(() => std('#ffffff', 0.95, {emissive: '#ffeede', emissiveIntensity: 0.35}), []);
  return (
    <group position={p} scale={s}>
      {[[0, 0, 0, 1], [0.9, -0.15, 0.1, 0.75], [-0.85, -0.2, 0, 0.7], [0.3, 0.45, -0.1, 0.7], [-0.4, 0.35, 0.2, 0.6]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} material={m}><sphereGeometry args={[r, 16, 12]} /></mesh>
      ))}
    </group>
  );
};

const skyTex = () =>
  canvasTex(64, 256, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 256);
    s.addColorStop(0, '#4a76d0');
    s.addColorStop(0.6, '#8ab2ee');
    s.addColorStop(1, '#ffd8b8');
    g.fillStyle = s;
    g.fillRect(0, 0, 64, 256);
  });

// the open sky for the jet shot: a dome, clouds, sunlight
export const SkyScene: React.FC = () => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, toneMapped: false}), []);
  return (
    <>
      <color attach="background" args={['#8ab2ee']} />
      <mesh material={m}><sphereGeometry args={[120, 32, 16]} /></mesh>
      <hemisphereLight args={['#ffffff', '#c8b8d8', 1.1]} />
      <directionalLight position={[-5, 6, 4]} intensity={2.4} color="#fff0d8" />
      <Cloud p={[-6, -3, -14]} s={2.2} />
      <Cloud p={[8, -4, -18]} s={2.8} />
      <Cloud p={[2, 3, -22]} s={2} />
      <Cloud p={[-10, 2, -25]} s={2.5} />
      <Cloud p={[5, -2, 6]} s={1.4} />
    </>
  );
};
