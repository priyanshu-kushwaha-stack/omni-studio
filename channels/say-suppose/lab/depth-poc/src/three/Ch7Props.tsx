// Props for chapter 7, the ending: the lead's sling (weeks later, at the gate). Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {std, type V3} from './setParts';

const Band: React.FC<{a: V3; b: V3; m: THREE.Material}> = ({a, b, m}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={va.clone().add(vb).multiplyScalar(0.5).toArray() as V3} quaternion={q} material={m} castShadow>
      <boxGeometry args={[0.06, va.distanceTo(vb), 0.014]} />
    </mesh>
  );
};

// a white sling for the left forearm, in the figure's own frame (it faces +z, its left arm is at local -x): a cradle
// under the forearm held level at the waist, and a band up over the right shoulder. Pose the arm with
// SLING_POSE so the forearm lies in it.
export const SLING_POSE = {armL: -0.02, swingL: -0.25, foreL: -1.35, handL: 'open' as const};
export const Sling: React.FC<{p: V3; ry: number; h?: number}> = ({p, ry, h = 1.5}) => {
  const m = useMemo(() => std('#f4f0e8', 0.85), []);
  const k = h / 1.5;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={k}>
      <mesh position={[-0.17, 0.84, 0.15]} rotation={[0.08, 0, 0]} material={m} castShadow>
        <boxGeometry args={[0.13, 0.07, 0.3]} />
      </mesh>
      <Band a={[-0.17, 0.88, 0.28]} b={[0.1, 1.2, 0.15]} m={m} />
      <Band a={[-0.17, 0.88, 0.04]} b={[0.1, 1.2, 0.12]} m={m} />
    </group>
  );
};
