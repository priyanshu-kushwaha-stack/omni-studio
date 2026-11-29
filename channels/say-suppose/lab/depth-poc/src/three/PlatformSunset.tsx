// Set: the sunset platform, built from the owner's picked scenario (scenario 1, 2026-11-28).
// The platform runs along -z. The left wall carries posters, a clock, a ticket machine in an alcove, a bin and plants.
// A back wall with two tall windows closes the covered part at z = -5.5, with a bench, a side table with flowers and a
// plant in front of it. The roof ends there; beyond, the platform runs out under the open sunset sky with catenary
// poles. A cream-and-orange train stands on the right along the whole platform. Painted canvases give the posters,
// the departure board, the tiles and the sky. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, rng, std, type V3} from './setParts';
import {PlatformDetail} from './PlatformDetail';
import {PlatformAtmos, CeilingPools} from './PlatformAtmos';

const skyTex = () =>
  canvasTex(2048, 1024, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 1024);
    s.addColorStop(0, '#5a4a8c');
    s.addColorStop(0.35, '#c4709a');
    s.addColorStop(0.62, '#f3a07a');
    s.addColorStop(0.8, '#ffc98a');
    s.addColorStop(1, '#ffd9a0');
    g.fillStyle = s;
    g.fillRect(0, 0, 2048, 1024);
    // soft clouds
    g.fillStyle = 'rgba(255,190,170,.35)';
    [[300, 420, 260, 26], [900, 380, 340, 22], [1500, 450, 300, 30], [1200, 520, 200, 16]].forEach(([x, y, w, h]) => {
      g.beginPath();
      g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      g.fill();
    });
    // low sun
    const sun = g.createRadialGradient(1180, 800, 10, 1180, 800, 260);
    sun.addColorStop(0, 'rgba(255,245,215,1)');
    sun.addColorStop(0.2, 'rgba(255,225,170,.8)');
    sun.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = sun;
    g.fillRect(800, 500, 760, 524);
    // a flat city skyline
    let x = 0, i = 0;
    while (x < 2048) {
      const w = 50 + ((i * 61) % 90), h = 60 + ((i * 89) % 160);
      g.fillStyle = i % 3 ? '#6a4f78' : '#5c4470';
      g.fillRect(x, 1024 - 120 - h, w, h + 120);
      x += w + 6;
      i++;
    }
  });

// floor tiles with a little colour variation per tile, dark grout and scuffs
const tileTex = () =>
  canvasTex(
    1024,
    1024,
    (g) => {
      const r = rng(7);
      g.fillStyle = '#7d6c70';
      g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const v = Math.floor(r() * 14) - 7;
          g.fillStyle = `rgb(${186 + v},${165 + v},${167 + v})`;
          g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
          g.fillStyle = 'rgba(255,255,255,.06)'; // top-left bevel light
          g.fillRect(i * 128 + 3, j * 128 + 3, 122, 5);
          g.fillStyle = 'rgba(60,40,50,.08)';
          g.fillRect(i * 128 + 3, j * 128 + 120, 122, 5);
        }
      for (let k = 0; k < 90; k++) {
        g.fillStyle = `rgba(70,50,60,${0.04 + r() * 0.06})`;
        g.beginPath();
        g.ellipse(r() * 1024, r() * 1024, 4 + r() * 22, 2 + r() * 8, r() * 3, 0, 7);
        g.fill();
      }
    },
    [1.075, 15],
  );

// wall plaster with faint panel seams and a darker band of grime near the floor
const wallTex = (base: [number, number, number], seams: number) =>
  canvasTex(1024, 512, (g) => {
    const r = rng(base[0] + seams);
    g.fillStyle = `rgb(${base.join(',')})`;
    g.fillRect(0, 0, 1024, 512);
    for (let k = 0; k < 1400; k++) {
      g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(60,40,40,.04)';
      g.fillRect(r() * 1024, r() * 512, 2 + r() * 6, 2 + r() * 6);
    }
    for (let i = 1; i < seams; i++) {
      const x = (i / seams) * 1024;
      g.fillStyle = 'rgba(60,40,45,.22)';
      g.fillRect(x - 1, 0, 2, 512);
      g.fillStyle = 'rgba(255,240,230,.12)';
      g.fillRect(x + 1, 0, 2, 512);
    }
    const gr = g.createLinearGradient(0, 380, 0, 512);
    gr.addColorStop(0, 'rgba(50,30,35,0)');
    gr.addColorStop(1, 'rgba(50,30,35,.25)');
    g.fillStyle = gr;
    g.fillRect(0, 380, 1024, 132);
  });

// ceiling tiles in a light grid
const ceilTex = () =>
  canvasTex(
    512,
    512,
    (g) => {
      g.fillStyle = '#5e4e58';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = (i * 3 + j) % 5 ? '#94808c' : '#8d7985';
          g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120);
          g.fillStyle = 'rgba(50,35,45,.12)';
          for (let d = 0; d < 30; d++) g.fillRect(i * 128 + 10 + ((d * 37) % 108), j * 128 + 10 + ((d * 53) % 108), 2, 2);
        }
    },
    [2, 4],
  );

// the view into a car: warm ceiling light, seat backs and a few heads
const trainWinTex = () =>
  canvasTex(256, 192, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 192);
    s.addColorStop(0, '#ffe7b8');
    s.addColorStop(0.5, '#ffcf8a');
    s.addColorStop(1, '#c88a5a');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 192);
    g.fillStyle = 'rgba(255,250,230,.9)';
    g.fillRect(0, 8, 256, 10);
    g.fillStyle = 'rgba(170,90,70,.75)';
    for (let x = 6; x < 256; x += 42) {
      g.beginPath();
      g.moveTo(x, 192); g.lineTo(x + 2, 150); g.quadraticCurveTo(x + 15, 140, x + 28, 150); g.lineTo(x + 30, 192);
      g.fill();
    }
    g.fillStyle = 'rgba(58,42,46,.8)';
    g.beginPath(); g.arc(104, 140, 11, 0, 7); g.fill();
    g.fillStyle = '#6a5a5e';
    g.fillRect(0, 40, 256, 4); // luggage rack
  });

const posterTex = (kind: 0 | 1 | 2) =>
  canvasTex(256, 384, (g) => {
    const bg = ['#f4e6c8', '#e9eef4', '#fbe2d6'][kind];
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 384);
    g.fillStyle = ['#d9534f', '#2f6fb0', '#e07a2e'][kind];
    g.fillRect(0, 0, 256, 70);
    g.fillStyle = '#fff';
    g.font = 'bold 34px sans-serif';
    g.fillText(['VISIT', 'CITY', 'SALE'][kind], 20, 48);
    if (kind === 0) {
      g.fillStyle = '#7fb0d8'; g.fillRect(16, 90, 224, 160);
      g.fillStyle = '#f3c24a'; g.beginPath(); g.arc(180, 130, 26, 0, 7); g.fill();
      g.fillStyle = '#5f9a5a'; g.beginPath(); g.moveTo(16, 250); g.lineTo(110, 160); g.lineTo(200, 250); g.fill();
      g.fillStyle = '#333'; g.font = '20px sans-serif'; g.fillText('by train', 20, 300);
    } else if (kind === 1) {
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = ['#2f6fb0', '#e07a2e', '#5aa36a'][(r + c) % 3]; g.fillRect(20 + c * 75, 95 + r * 60, 60, 40); }
    } else {
      g.fillStyle = '#c96a3a'; g.beginPath(); g.ellipse(128, 190, 80, 60, 0, 0, 7); g.fill();
      g.fillStyle = '#333'; g.font = 'bold 44px sans-serif'; g.fillText('-50%', 60, 320);
    }
  });

const boardTex = () =>
  canvasTex(512, 160, (g) => {
    g.fillStyle = '#16100e';
    g.fillRect(0, 0, 512, 160);
    g.fillStyle = '#ffb21a';
    g.font = 'bold 30px monospace';
    ['08:15  CENTRAL     2', '08:24  HARBOUR     2', '08:31  NORTH HILL  1'].forEach((l, i) => g.fillText(l, 18, 44 + i * 44));
  });

const machineTex = () =>
  canvasTex(256, 512, (g) => {
    g.fillStyle = '#4c5658';
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = '#bfe8ff'; g.fillRect(40, 40, 120, 70);
    g.fillStyle = '#d8d0c4';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) g.fillRect(50 + c * 38, 150 + r * 34, 26, 20);
    g.fillStyle = '#e8b04a'; g.fillRect(185, 150, 40, 120);
    g.fillStyle = '#222'; g.fillRect(60, 330, 140, 30);
  });

const Plant: React.FC<{p: V3; s?: number; pot: THREE.Material; leaf: THREE.Material}> = ({p, s = 1, pot, leaf}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.17, 0]} material={pot} castShadow receiveShadow>
      <cylinderGeometry args={[0.17, 0.12, 0.34, 20]} />
    </mesh>
    <mesh position={[0, 0.345, 0]} rotation={[Math.PI / 2, 0, 0]} material={pot}>
      <torusGeometry args={[0.17, 0.02, 8, 20]} />
    </mesh>
    {Array.from({length: 9}, (_, i) => {
      const a = (i / 9) * Math.PI * 2, tilt = 0.5 + (i % 3) * 0.2;
      return (
        <mesh key={i} position={[Math.sin(a) * 0.08, 0.55 + (i % 3) * 0.06, Math.cos(a) * 0.08]} rotation={[Math.cos(a) * tilt, 0, -Math.sin(a) * tilt]} scale={[0.07, 0.24, 0.02]} material={leaf} castShadow>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      );
    })}
  </group>
);

const Clock: React.FC<{p: V3; r?: V3; s?: number; face: THREE.Material; rim: THREE.Material; hand: THREE.Material}> = ({p, r, s = 1, face, rim, hand}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={face}>
      <cylinderGeometry args={[0.2, 0.2, 0.03, 32]} />
    </mesh>
    <mesh material={rim}>
      <torusGeometry args={[0.2, 0.025, 8, 32]} />
    </mesh>
    <B p={[0, 0.06, 0.02]} s={[0.014, 0.12, 0.008]} m={hand} cast={false} />
    <B p={[0.045, -0.02, 0.022]} s={[0.1, 0.012, 0.008]} m={hand} cast={false} r={[0, 0, -0.5]} />
    {Array.from({length: 12}, (_, i) => (
      <B key={i} p={[Math.sin((i / 12) * 6.283) * 0.16, Math.cos((i / 12) * 6.283) * 0.16, 0.017]} s={[0.012, 0.03, 0.005]} m={hand} cast={false} r={[0, 0, -(i / 12) * 6.283]} />
    ))}
  </group>
);

// seat height suits the figures' short legs, so a sitting figure's feet reach the floor
export const BENCH_SEAT = 0.3225;
const Bench: React.FC<{p: V3; ry?: number; wood: THREE.Material; metal: THREE.Material}> = ({p, ry = 0, wood, metal}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1, 2].map((i) => <B key={i} p={[0, 0.3, -0.12 + i * 0.12]} s={[1.5, 0.045, 0.1]} m={wood} />)}
    {[0, 1].map((i) => <B key={i} p={[0, 0.52 + i * 0.13, -0.24]} s={[1.5, 0.09, 0.035]} m={wood} r={[-0.15, 0, 0]} />)}
    {[-0.62, 0.62].map((x) => (
      <group key={x}>
        <B p={[x, 0.14, 0.08]} s={[0.04, 0.28, 0.04]} m={metal} />
        <B p={[x, 0.35, -0.21]} s={[0.04, 0.7, 0.04]} m={metal} r={[-0.15, 0, 0]} />
        <B p={[x, 0.03, -0.06]} s={[0.04, 0.04, 0.36]} m={metal} />
      </group>
    ))}
  </group>
);

const TrainCar: React.FC<{z: number; m: Record<string, THREE.Material>; skip?: number}> = ({z, m, skip}) => {
  const L = 14;
  const wins = [-5.4, -3.6, 3.6, 5.4], doors = [-1.6, 1.6].filter((d) => d !== skip);
  return (
    <group position={[2.65, 0.3, z]}>
      <R p={[0, 1.15, 0]} s={[2.2, 2.3, L]} m={m.body} rad={0.1} />
      <mesh position={[0, 2.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.32]} material={m.body} castShadow>
        <cylinderGeometry args={[1.1, 1.1, L, 32, 1, false, 0, Math.PI]} />
      </mesh>
      <B p={[-1.105, 0.62, 0]} s={[0.01, 0.26, L]} m={m.stripe} cast={false} />
      <B p={[-1.105, 0.12, 0]} s={[0.01, 0.12, L]} m={m.under} cast={false} />
      {wins.map((wz) => (
        <group key={wz} position={[-1.11, 1.45, wz]}>
          <B p={[0, 0, 0]} s={[0.02, 0.95, 1.35]} m={m.frame} cast={false} />
          <B p={[-0.005, 0, 0]} s={[0.02, 0.83, 1.23]} m={m.win} cast={false} />
        </group>
      ))}
      {doors.map((dz) => (
        <group key={dz} position={[-1.11, 1.0, dz]}>
          <B p={[0, 0, 0]} s={[0.02, 2.0, 1.4]} m={m.door} cast={false} />
          <B p={[-0.006, 0, 0]} s={[0.02, 2.0, 0.025]} m={m.frame} cast={false} />
          {[-0.33, 0.33].map((k) => <B key={k} p={[-0.008, 0.35, k]} s={[0.02, 0.8, 0.42]} m={m.win} cast={false} />)}
        </group>
      ))}
      <B p={[-1.12, 0.45, 0.6]} s={[0.01, 0.12, 0.18]} m={m.lamp} cast={false} />
      {/* small parts: roof units, vents, door handles, car number, step, gangway bellows, underframe boxes */}
      {[-4.5, 4.5].map((uz) => <R key={uz} p={[0, 2.72, uz]} s={[1.3, 0.22, 2.2]} m={m.roofBox} rad={0.06} />)}
      {[-4.5, 4.5].map((uz) => [-0.4, 0, 0.4].map((k) => <B key={`${uz}${k}`} p={[-0.66, 2.72, uz + k]} s={[0.02, 0.12, 0.28]} m={m.vent} cast={false} />))}
      {[-6.6, 6.6].map((vz) => [0, 1, 2, 3].map((k) => <B key={`${vz}${k}`} p={[-1.112, 0.95 - k * 0.07, vz]} s={[0.01, 0.025, 0.5]} m={m.vent} cast={false} />))}
      {doors.map((dz) => [-0.06, 0.06].map((k) => <B key={`${dz}${k}`} p={[-1.13, 1.0, dz + k]} s={[0.02, 0.3, 0.025]} m={m.metal} cast={false} />))}
      {doors.map((dz) => <B key={`s${dz}`} p={[-1.15, -0.02, dz]} s={[0.12, 0.05, 1.3]} m={m.metal} />)}
      <B p={[-1.112, 1.98, -4.5]} s={[0.01, 0.14, 0.5]} m={m.frame} cast={false} />
      {[-7.05, 7.05].map((gz) => <R key={gz} p={[0, 1.25, gz]} s={[1.7, 2.2, 0.2]} m={m.rubber} rad={0.05} />)}
      {[-3, 0, 3].map((bz) => <R key={bz} p={[-0.2, -0.12, bz]} s={[1.4, 0.3, 1.6]} m={m.under} rad={0.03} />)}
      {/* pantograph */}
      <group position={[0, 2.68, -2]}>
        <B p={[0, 0.25, 0]} s={[0.04, 0.6, 0.04]} m={m.metal} r={[0, 0, 0.6]} />
        <B p={[0, 0.25, 0]} s={[0.04, 0.6, 0.04]} m={m.metal} r={[0, 0, -0.6]} />
        <B p={[0, 0.5, 0]} s={[0.9, 0.03, 0.06]} m={m.metal} />
      </group>
    </group>
  );
};

// trainZ slides the whole train along z (chapter 6: it rolls); hideDoor drops the leading door of the first car (world
// z 0.4 + trainZ) so a scene can draw its own door there
export const PlatformSunset: React.FC<{trainZ?: number; hideDoor?: boolean}> = ({trainZ = 0, hideDoor = false}) => {
  const m = useMemo(() => {
    const tiles = tileTex();
    return {
      // slightly see-through so the mirror under it shows as a soft reflection
      floor: std('#ffffff', 0.26, {map: tiles, transparent: true, opacity: 0.74}),
      edge: std('#9a8a8a', 0.6),
      track: std('#3a2a30', 0.9),
      yellow: std('#f2c230', 0.55),
      wallLow: std('#ffffff', 0.8, {map: wallTex([127, 138, 130], 7)}),
      wall: std('#ffffff', 0.9, {map: wallTex([179, 154, 142], 1)}),
      wallLeft: std('#ffffff', 0.9, {map: wallTex([179, 154, 142], 7)}),
      wallDark: std('#ffffff', 0.9, {map: wallTex([142, 120, 112], 1)}),
      ceiling: std('#ffffff', 0.9, {map: ceilTex()}),
      beam: std('#6e5c66', 0.8),
      frame: std('#3a3036', 0.5),
      sky: new THREE.MeshBasicMaterial({map: skyTex(), toneMapped: false, fog: false}),
      glass: new THREE.MeshBasicMaterial({color: '#ffc7a0', transparent: true, opacity: 0.08}),
      wood: std('#9a5f3a', 0.6),
      metal: std('#3c3a40', 0.4, {metalness: 0.5}),
      pot: std('#b8653a', 0.7),
      leaf: std('#3f8a46', 0.6),
      clockFace: std('#f6f2ea', 0.5),
      clockRim: std('#2a2428', 0.4),
      p0: std('#fff', 0.7, {map: posterTex(0)}),
      p1: std('#fff', 0.7, {map: posterTex(1)}),
      p2: std('#fff', 0.7, {map: posterTex(2)}),
      board: new THREE.MeshStandardMaterial({color: '#fff', map: boardTex(), emissive: '#ffffff', emissiveMap: boardTex(), emissiveIntensity: 1.6}),
      machine: std('#fff', 0.6, {map: machineTex(), emissive: '#203038', emissiveIntensity: 0.2}),
      bin: std('#7c868a', 0.5),
      lightPanel: new THREE.MeshStandardMaterial({color: '#fff6e6', emissive: '#fff0d8', emissiveIntensity: 3.2}),
      vase: std('#e8e2d8', 0.4),
      flower: std('#f08a6a', 0.6),
      train: {
        body: std('#ece2d2', 0.5),
        stripe: std('#e0742c', 0.55),
        under: std('#3a3236', 0.7),
        frame: std('#4a4044', 0.5),
        door: std('#e0742c', 0.55),
        win: new THREE.MeshStandardMaterial({color: '#ffffff', map: trainWinTex(), emissive: '#ffffff', emissiveMap: trainWinTex(), emissiveIntensity: 0.85, roughness: 0.15}),
        roofBox: std('#d8cfc2', 0.6),
        vent: std('#8a8288', 0.5),
        rubber: std('#2a2428', 0.8),
        lamp: new THREE.MeshStandardMaterial({color: '#ff9a6a', emissive: '#ff8a5a', emissiveIntensity: 1.5}),
        metal: std('#3c3a40', 0.4, {metalness: 0.5}),
      } as Record<string, THREE.Material>,
    };
  }, []);
  return (
    <>
      <color attach="background" args={['#c4709a']} />
      <fog attach="fog" args={['#e8a08e', 18, 70]} />
      {/* sky far behind, wide enough for every angle */}
      <mesh position={[0, 6, -70]} material={m.sky}>
        <planeGeometry args={[200, 60]} />
      </mesh>
      <mesh position={[-40, 6, -10]} rotation={[0, Math.PI / 2, 0]} material={m.sky}>
        <planeGeometry args={[160, 60]} />
      </mesh>
      {/* platform: tiles, edge, yellow lines, track bed */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.65, 0, -20]} receiveShadow material={m.floor}>
        <planeGeometry args={[4.3, 60]} />
      </mesh>
      <B p={[1.45, -0.3, -20]} s={[0.1, 0.6, 60]} m={m.edge} cast={false} />
      <B p={[1.1, 0.004, -20]} s={[0.12, 0.008, 60]} m={m.yellow} cast={false} />
      <B p={[-2.0, 0.004, -2]} s={[0.1, 0.008, 12]} m={m.yellow} cast={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, -0.6, -20]} material={m.track}>
        <planeGeometry args={[4, 60]} />
      </mesh>
      {/* left wall with a lower dado, posters, clock, alcove with ticket machine */}
      <B p={[-2.85, 1.8, -1.2]} s={[0.15, 3.6, 8.6]} m={m.wallLeft} cast={false} />
      <B p={[-2.76, 0.5, -1.2]} s={[0.04, 1.0, 8.6]} m={m.wallLow} cast={false} />
      <B p={[-2.74, 1.0, -1.2]} s={[0.05, 0.05, 8.6]} m={m.frame} cast={false} />
      <B p={[-2.76, 2.25, 1.6]} s={[0.02, 1.15, 0.78]} m={m.p0} cast={false} />
      <B p={[-2.76, 1.35, 1.6]} s={[0.02, 0.5, 0.78]} m={m.p2} cast={false} />
      <B p={[-2.76, 2.0, -3.6]} s={[0.02, 0.9, 0.6]} m={m.p1} cast={false} />
      <Clock p={[-2.74, 2.55, -0.2]} r={[0, Math.PI / 2, 0]} face={m.clockFace} rim={m.clockRim} hand={m.clockRim} />
      <B p={[-2.7, 1.4, -1.4]} s={[0.2, 2.6, 1.0]} m={m.wallDark} cast={false} />
      <group position={[-2.45, 0, -1.4]}>
        <B p={[0, 0.85, 0]} s={[0.42, 1.7, 0.6]} m={m.machine} r={[0, Math.PI / 2, 0]} />
      </group>
      <B p={[-2.45, 0.38, -2.25]} s={[0.32, 0.76, 0.32]} m={m.bin} />
      <Plant p={[-2.35, 0, 0.6]} s={1.1} pot={m.pot} leaf={m.leaf} />
      <Plant p={[-2.4, 0, 2.9]} s={1.3} pot={m.pot} leaf={m.leaf} />
      {/* back wall of the covered part: two tall windows onto the sunset, bench, table with flowers, plant */}
      <B p={[-2.2, 1.8, -5.5]} s={[1.3, 3.6, 0.15]} m={m.wall} cast={false} />
      <B p={[-0.35, 1.8, -5.5]} s={[0.3, 3.6, 0.15]} m={m.wall} cast={false} />
      <B p={[-1.1, 0.4, -5.5]} s={[1.2, 0.8, 0.15]} m={m.wall} cast={false} />
      <B p={[-1.1, 3.3, -5.5]} s={[1.2, 0.6, 0.15]} m={m.wall} cast={false} />
      <B p={[-1.1, 0.8, -5.44]} s={[1.24, 0.05, 0.1]} m={m.frame} />
      <B p={[-1.1, 3.0, -5.44]} s={[1.24, 0.05, 0.1]} m={m.frame} />
      <B p={[-1.1, 1.9, -5.44]} s={[0.05, 2.2, 0.1]} m={m.frame} />
      <B p={[-1.7, 1.9, -5.44]} s={[0.05, 2.2, 0.1]} m={m.frame} />
      <B p={[-0.5, 1.9, -5.44]} s={[0.05, 2.2, 0.1]} m={m.frame} />
      <mesh position={[-1.1, 1.9, -5.5]} material={m.glass}>
        <planeGeometry args={[1.2, 2.2]} />
      </mesh>
      <Bench p={[-1.9, 0, -4.9]} wood={m.wood} metal={m.metal} />
      <group position={[-0.75, 0, -5.0]}>
        <mesh position={[0, 0.55, 0]} material={m.wood} castShadow><cylinderGeometry args={[0.22, 0.22, 0.04, 20]} /></mesh>
        {[0, 1, 2].map((i) => <B key={i} p={[Math.sin(i * 2.1) * 0.13, 0.27, Math.cos(i * 2.1) * 0.13]} s={[0.035, 0.54, 0.035]} m={m.wood} />)}
        <mesh position={[0, 0.67, 0]} material={m.vase} castShadow><cylinderGeometry args={[0.05, 0.06, 0.2, 14]} /></mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.sin(i * 1.3) * 0.06, 0.84 + (i % 2) * 0.05, Math.cos(i * 1.3) * 0.06]} material={m.flower}><sphereGeometry args={[0.035, 10, 8]} /></mesh>
        ))}
      </group>
      <Plant p={[0.0, 0, -5.0]} s={1.25} pot={m.pot} leaf={m.leaf} />
      {/* roof: ceiling panels with grid, beams, light panels, roof edge */}
      <B p={[-0.7, 3.62, -1.2]} s={[4.5, 0.08, 8.6]} m={m.ceiling} cast={false} />
      {[-4.5, -2.5, -0.5, 1.5].map((z) => <B key={z} p={[-0.7, 3.56, z]} s={[4.5, 0.04, 0.05]} m={m.beam} cast={false} />)}
      {[-1.6, 0.2].map((x) => <B key={x} p={[x, 3.56, -1.2]} s={[0.05, 0.04, 8.6]} m={m.beam} cast={false} />)}
      {[1.8, -1.0, -3.8].map((z) => <B key={z} p={[-0.7, 3.55, z]} s={[0.35, 0.05, 1.0]} m={m.lightPanel} cast={false} />)}
      <B p={[-0.7, 3.45, -5.6]} s={[4.6, 0.3, 0.3]} m={m.beam} />
      {/* departure board and its clock on the roof edge */}
      <group position={[0.15, 2.85, -5.3]}>
        <B p={[0, 0, 0]} s={[1.3, 0.42, 0.12]} m={m.frame} />
        <mesh position={[0, 0, 0.065]} material={m.board}><planeGeometry args={[1.22, 0.36]} /></mesh>
        {[-0.5, 0.5].map((x) => <B key={x} p={[x, 0.4, 0]} s={[0.025, 0.4, 0.025]} m={m.metal} cast={false} />)}
      </group>
      <Clock p={[0.15, 2.35, -5.25]} s={0.6} face={m.clockFace} rim={m.clockRim} hand={m.clockRim} />
      {/* open platform beyond, catenary poles and wires over the train */}
      {[-10, -20, -30, -40].map((z) => (
        <group key={z}>
          <B p={[1.25, 2.6, z]} s={[0.12, 5.2, 0.12]} m={m.metal} />
          <B p={[2.4, 4.9, z]} s={[2.4, 0.08, 0.08]} m={m.metal} />
          <B p={[-1.0, 0.45, z + 4]} s={[1.2, 0.08, 0.35]} m={m.wood} />
        </group>
      ))}
      <mesh position={[2.65, 4.75, -20]} rotation={[Math.PI / 2, 0, 0]} material={m.metal}>
        <cylinderGeometry args={[0.012, 0.012, 60, 6]} />
      </mesh>
      <PlatformDetail />
      <PlatformAtmos />
      {/* train */}
      {[2, -12.4, -26.8, -41.2].map((z) => <TrainCar key={z} z={z + trainZ} m={m.train} skip={hideDoor && z === 2 ? -1.6 : undefined} />)}
    </>
  );
};

// warm sun from the open end, ceiling light panels, a purple fill
export const PlatformLights: React.FC = () => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffad78', 3.2);
    l.position.set(1.5, 3.2, -24);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 1; sc.far = 50;
    l.shadow.bias = -0.0004;
    l.shadow.radius = 5;
    l.target.position.set(-0.5, 0, 0);
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#b39ad0', '#5a3a4a', 0.45]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      {[1.8, -1.0, -3.8].map((z) => (
        <pointLight key={z} position={[-0.7, 3.3, z]} intensity={1.2} distance={6} decay={1.6} color="#ffd9b0" />
      ))}
      <CeilingPools zs={[1.8, -1.0, -3.8]} />
      <pointLight position={[1.3, 1.6, 0]} intensity={1.2} distance={3.5} decay={2} color="#ffcf8a" />
    </>
  );
};
