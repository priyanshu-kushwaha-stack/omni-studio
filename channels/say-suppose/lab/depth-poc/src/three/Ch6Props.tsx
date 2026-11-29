// Props for chapter 6, the choice: the train's leading door as two sliding leaves that close and then peel open like
// paper, the lit car behind it, and the strap of Gran's cane pinched in the closed seam. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, std, type V3} from './setParts';
import {DoorHole} from './PilotProps';

// the train side faces the platform at x = 1.55; the door opening is 1.4 wide and 2.0 tall, centred on the seam z
export const SIDE_X = 1.54;

// `close` 0 open .. 1 shut; `peel` 0..1 tears both leaves off their outer edges, bottom strips first, like paper
export const TrainDoor: React.FC<{z: number; close: number; peel?: number; gone?: boolean}> = ({z, close, peel = 0, gone}) => {
  const m = useMemo(() => ({leaf: std('#e0742c', 0.5, {metalness: 0.2, side: THREE.DoubleSide}), win: std('#ffe8c8', 0.15, {emissive: '#ffd8a8', emissiveIntensity: 0.5}), edge: std('#3a3036', 0.5), inside: std('#5a3a40', 0.8, {emissive: '#ffd0a0', emissiveIntensity: 0.35})}), []);
  const strips = [0, 1, 2, 3];
  const leaf = (side: -1 | 1) => {
    const slide = 0.62 * (1 - close);
    return (
      <group key={side} position={[0, 0, side * (0.7 + slide)]}>
        {strips.map((i) => {
          const a = side * 1.9 * peel * (0.55 + 0.18 * (3 - i)) * (1 + 0.1 * Math.sin(i * 2.1));
          return (
            <group key={i} position={[0, -0.75 + i * 0.5, 0]} rotation={[0, a, side * 0.12 * peel * (i - 1.5)]}>
              <group position={[0, 0, -side * 0.35]}>
                <B p={[0, 0, 0]} s={[0.025, 0.5, 0.7]} m={m.leaf} cast={false} />
                {i === 2 && <B p={[-0.014, 0.05, 0]} s={[0.01, 0.36, 0.42]} m={m.win} cast={false} />}
                {i === 3 && <B p={[-0.014, -0.1, 0]} s={[0.01, 0.22, 0.42]} m={m.win} cast={false} />}
                <B p={[-0.015, 0, -side * 0.34]} s={[0.012, 0.5, 0.02]} m={m.edge} cast={false} />
              </group>
            </group>
          );
        })}
      </group>
    );
  };
  return (
    <group position={[SIDE_X - 0.025, 1.3, z]}>
      {peel > 0 || gone ? <DoorHole p={[0.015, 0, 0]} /> : <B p={[0.02, 0, 0]} s={[0.01, 2.0, 1.4]} m={m.inside} cast={false} />}
      {!gone && leaf(-1)}
      {!gone && leaf(1)}
    </group>
  );
};

// a thin leather strap between two points
export const Strap: React.FC<{a: V3; b: V3}> = ({a, b}) => {
  const m = useMemo(() => std('#5a2a1a', 0.6), []);
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid.toArray() as V3} quaternion={q} material={m} castShadow>
      <boxGeometry args={[0.018, va.distanceTo(vb), 0.006]} />
    </mesh>
  );
};
