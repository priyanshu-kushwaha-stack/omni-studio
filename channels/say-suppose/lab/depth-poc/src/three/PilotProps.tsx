// Props for the cold-open pilot (owner, 2026-11-29): the train door peeled open like a tin lid, the hole it left in the
// train, the jam jar (lid twists and pops), the rice ball, and loose mitten hands for close inserts.
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, std, type V3} from './setParts';

// door face: orange panel, two windows, a frame line and a handle stripe
const doorTex = () =>
  canvasTex(512, 732, (g) => {
    g.fillStyle = '#e0742c';
    g.fillRect(0, 0, 512, 732);
    g.fillStyle = '#c85f1e';
    g.fillRect(0, 0, 512, 18);
    g.fillRect(0, 714, 512, 18);
    g.fillRect(250, 0, 12, 732);
    for (const x of [40, 290]) {
      g.fillStyle = '#4a4044';
      g.fillRect(x - 8, 120, 198, 300);
      const s = g.createLinearGradient(0, 120, 0, 420);
      s.addColorStop(0, '#ffe2b8');
      s.addColorStop(1, '#f2a070');
      g.fillStyle = s;
      g.fillRect(x, 128, 182, 284);
    }
    g.fillStyle = '#3c3a40';
    g.fillRect(222, 360, 14, 110);
    g.fillRect(276, 360, 14, 110);
  });

// A flat panel whose far end rolls up and back over itself, peeled from one corner (the curl starts nearer on one side).
const peeledGeometry = (L: number, W: number) => {
  const g = new THREE.PlaneGeometry(L, W, 90, 14);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const r = 0.13;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + L / 2, v = pos.getY(i) + W / 2;
    const c = L * (0.5 + 0.18 * (v / W));
    let X = u, Y = 0;
    if (u > c) {
      const a = (u - c) / r;
      X = c + r * Math.sin(a);
      Y = r * (1 - Math.cos(a));
    }
    // a few dents so it reads as torn metal, not a scroll of paper
    Y += 0.012 * Math.sin(u * 9 + v * 4) * Math.min(1, u / 0.3) + (u < c ? 0.02 * Math.sin(v * 3.1) * (u / c) : 0);
    pos.setXYZ(i, X - L / 2, Y, v - W / 2);
  }
  g.computeVertexNormals();
  return g;
};

export const PeeledDoor: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => {
  const {geo, face} = useMemo(() => {
    const t = doorTex();
    t.rotation = Math.PI / 2;
    t.center.set(0.5, 0.5);
    return {
      geo: peeledGeometry(2.0, 1.4),
      face: std('#ffffff', 0.45, {map: t, side: THREE.DoubleSide, metalness: 0.2, emissive: '#e0742c', emissiveIntensity: 0.08}),
    };
  }, []);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={geo} material={face} position={[0, 0.012, 0]} castShadow receiveShadow />
    </group>
  );
};

// the hole in the train where the door was: a flat panel just in front of the train side, painted with the lit
// interior (seats, a pole, a ceiling light) and torn metal at the frame. It faces the platform (-x).
const holeTex = () =>
  canvasTex(280, 400, (g) => {
    g.fillStyle = '#2a1c24';
    g.fillRect(0, 0, 280, 400);
    const s = g.createLinearGradient(0, 0, 0, 400);
    s.addColorStop(0, 'rgba(255,214,160,.55)');
    s.addColorStop(0.5, 'rgba(160,100,90,.25)');
    s.addColorStop(1, 'rgba(40,24,30,.2)');
    g.fillStyle = s;
    g.fillRect(24, 18, 232, 370);
    g.fillStyle = '#fff2d8';
    g.fillRect(60, 22, 160, 8);
    g.fillStyle = '#5a3a44';
    g.fillRect(36, 250, 70, 70);
    g.fillRect(174, 250, 70, 70);
    g.fillStyle = '#d8d2c8';
    g.fillRect(186, 30, 8, 360);
    g.fillStyle = '#b8b0b4';
    for (let i = 0; i < 9; i++) {
      const y = 20 + i * 42;
      g.beginPath();
      g.moveTo(0, y); g.lineTo(26 + (i % 3) * 8, y + 14); g.lineTo(0, y + 30); g.fill();
      g.beginPath();
      g.moveTo(280, y + 10); g.lineTo(254 - (i % 2) * 10, y + 22); g.lineTo(280, y + 38); g.fill();
    }
  });

export const DoorHole: React.FC<{p: V3}> = ({p}) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({map: holeTex(), roughness: 0.8, emissive: '#ffffff', emissiveMap: holeTex(), emissiveIntensity: 0.55}), []);
  return (
    <mesh position={p} rotation={[0, -Math.PI / 2, 0]} material={m}>
      <planeGeometry args={[1.4, 2.0]} />
    </mesh>
  );
};

const gingham = () =>
  canvasTex(128, 128, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(224,40,60,.6)';
    for (let i = 0; i < 8; i += 2) {
      g.fillRect(i * 16, 0, 16, 128);
      g.fillRect(0, i * 16, 128, 16);
    }
  });

// jam jar: glass, red jam, a gingham lid. `twist` turns the lid (radians), `pop` (0..1) lifts and tips it off.
export const Jar: React.FC<{p?: V3; r?: V3; s?: number; twist?: number; pop?: number}> = ({p = [0, 0, 0], r, s = 1, twist = 0, pop = 0}) => {
  const m = useMemo(
    () => ({
      glass: new THREE.MeshStandardMaterial({color: '#f4f8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false}),
      jam: std('#c8203a', 0.25, {emissive: '#a01028', emissiveIntensity: 0.35}),
      lid: std('#ffffff', 0.5, {map: gingham()}),
      label: std('#fff4dc', 0.7),
    }),
    [],
  );
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh material={m.jam} position={[0, -0.008, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.088, 22]} />
      </mesh>
      <mesh material={m.glass}>
        <cylinderGeometry args={[0.056, 0.056, 0.11, 24]} />
      </mesh>
      <mesh material={m.label} position={[0, -0.01, 0]}>
        <cylinderGeometry args={[0.0565, 0.0565, 0.04, 24, 1, true, -0.9, 1.8]} />
      </mesh>
      <group position={[0.02 * pop, 0.064 + 0.09 * pop, 0]} rotation={[0, twist, -0.9 * pop]}>
        <mesh material={m.lid} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.026, 24]} />
        </mesh>
      </group>
    </group>
  );
};

// rice ball: a rounded triangle with a strip of seaweed at the bottom
export const RiceBall: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r, s = 1}) => {
  const {geo, rice, nori} = useMemo(() => {
    const sh = new THREE.Shape();
    const k = 0.05;
    sh.moveTo(0, k);
    sh.quadraticCurveTo(k * 0.15, k * 1.05, k * 0.25, k * 0.85);
    sh.lineTo(k * 0.85, -k * 0.35);
    sh.quadraticCurveTo(k * 1.0, -k * 0.62, k * 0.7, -k * 0.62);
    sh.lineTo(-k * 0.7, -k * 0.62);
    sh.quadraticCurveTo(-k * 1.0, -k * 0.62, -k * 0.85, -k * 0.35);
    sh.lineTo(-k * 0.25, k * 0.85);
    sh.quadraticCurveTo(-k * 0.15, k * 1.05, 0, k);
    const g = new THREE.ExtrudeGeometry(sh, {depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 4, curveSegments: 10});
    g.translate(0, 0, -0.015);
    return {geo: g, rice: std('#fbf7ee', 0.85, {emissive: '#fff8ea', emissiveIntensity: 0.12}), nori: std('#1f2a22', 0.6)};
  }, []);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={geo} material={rice} castShadow />
      <mesh position={[0, -0.022, 0]} material={nori}>
        <boxGeometry args={[0.042, 0.05, 0.058]} />
      </mesh>
    </group>
  );
};

// a mitten hand with a sleeve, for close inserts; `close` (0..1) curls it; the sleeve runs back along -z of the group
export const LooseHand: React.FC<{p: V3; r?: V3; coat: string; side?: -1 | 1; close?: number; s?: number}> = ({p, r, coat, side = 1, close = 0, s = 1}) => {
  const m = useMemo(() => ({hand: std('#19151b', 0.45), coat: std(coat, 0.85, {emissive: coat, emissiveIntensity: 0.18})}), [coat]);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh scale={[1, 0.75 - 0.1 * close, 1.15 - 0.2 * close]} material={m.hand} castShadow>
        <sphereGeometry args={[0.056, 18, 14]} />
      </mesh>
      <mesh position={[side * (0.05 - 0.015 * close), 0.01 + 0.02 * close, -0.01 + 0.02 * close]} scale={[0.6, 0.6, 1]} material={m.hand} castShadow>
        <sphereGeometry args={[0.03, 12, 10]} />
      </mesh>
      <mesh position={[0, 0, -0.07]} rotation={[Math.PI / 2, 0, 0]} material={m.coat}>
        <torusGeometry args={[0.045, 0.014, 8, 18]} />
      </mesh>
      <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]} material={m.coat} castShadow>
        <capsuleGeometry args={[0.05, 0.14, 4, 12]} />
      </mesh>
    </group>
  );
};
