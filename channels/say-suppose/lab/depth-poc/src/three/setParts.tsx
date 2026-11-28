// Shared building blocks for code-built sets: materials, canvas textures, boxes and bevelled boxes, a seeded random.
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type V3 = [number, number, number];

export const std = (color: string, roughness = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({color, roughness, ...extra});

export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

// deterministic random so every render frame draws the same textures
export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export const B: React.FC<{p: V3; s: V3; m: THREE.Material; cast?: boolean; r?: V3}> = ({p, s, m, cast = true, r}) => (
  <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);

// a box with rounded edges: catches a highlight on every edge, the way the benchmark's props do
export const R: React.FC<{p: V3; s: V3; m: THREE.Material; rad?: number; cast?: boolean; r?: V3}> = ({p, s, m, rad = 0.03, cast = true, r}) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, Math.min(rad, s[0] / 2, s[1] / 2, s[2] / 2)), [s[0], s[1], s[2], rad]);
  return <mesh position={p} rotation={r} geometry={g} material={m} castShadow={cast} receiveShadow />;
};
