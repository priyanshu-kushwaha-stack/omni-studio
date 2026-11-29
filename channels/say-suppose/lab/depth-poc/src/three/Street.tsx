// A morning street for chapter 2 (the car lift, the cracked pavement, the stalled bus): a row of bright shopfronts with
// awnings, a pavement with a kerb, a two-lane road, lampposts and a tree, a low warm sun down the street. The road runs
// along x; the pavement is z -2.4..-0.6 and the road z -0.6..3. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, rng, std, type V3} from './setParts';

export const KERB_Z = -0.6;
export const PAVE_Y = 0.1;

const paving = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#d8cfc4';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(120,100,95,.35)';
    g.lineWidth = 2;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
  }, [16, 2.5]);

const asphalt = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#5a5664';
    g.fillRect(0, 0, 256, 256);
    const r = rng(11);
    for (let i = 0; i < 600; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},255,.05)`;
      g.fillRect(r() * 256, r() * 256, 2, 2);
    }
  }, [12, 3]);

const facadeTex = (base: string, trim: string, seed: number) =>
  canvasTex(256, 384, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 384);
    g.fillStyle = trim;
    g.fillRect(0, 0, 256, 14);
    g.fillRect(0, 250, 256, 10);
    const r = rng(seed);
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      const x = 22 + col * 78, y = 40 + row * 100;
      g.fillStyle = '#fbf3e6';
      g.fillRect(x - 5, y - 5, 64, 80);
      g.fillStyle = r() > 0.4 ? '#ffd9a0' : '#7a8ab8';
      g.fillRect(x, y, 54, 70);
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.fillRect(x + 4, y + 4, 12, 62);
    }
    // shop window and door on the ground floor
    g.fillStyle = '#2f2a38';
    g.fillRect(16, 272, 150, 104);
    g.fillStyle = '#ffe2b0';
    g.fillRect(22, 278, 138, 92);
    g.fillStyle = '#3a3040';
    g.fillRect(186, 272, 52, 112);
  });

const signTex = (text: string, bg: string) =>
  canvasTex(256, 64, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#fffaf0';
    g.font = 'bold 38px "Avenir Next", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 128, 34);
  });

const skyTex = () =>
  canvasTex(512, 256, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 256);
    s.addColorStop(0, '#5a86dc');
    s.addColorStop(0.38, '#8ab2ee');
    s.addColorStop(0.5, '#ffd0a8');
    s.addColorStop(0.56, '#ffe6c0');
    s.addColorStop(1, '#e8c8a8');
    g.fillStyle = s;
    g.fillRect(0, 0, 512, 256);
  });

const SHOPS: {x: number; w: number; h: number; base: string; trim: string; awn: string; sign: string}[] = [
  {x: -6.4, w: 2.2, h: 3.4, base: '#f2a65a', trim: '#d8843a', awn: '#ff5a6e', sign: 'BAKERY'},
  {x: -4.2, w: 2.0, h: 4.0, base: '#7fc4b8', trim: '#5aa498', awn: '#ffd23a', sign: 'BOOKS'},
  {x: -2.15, w: 2.1, h: 3.2, base: '#f0d2e0', trim: '#d8a8c0', awn: '#4a7cf0', sign: 'FLOWERS'},
  {x: -0.05, w: 2.1, h: 3.8, base: '#ffd86a', trim: '#e6b840', awn: '#3ac46a', sign: 'CAFE'},
  {x: 2.05, w: 2.1, h: 3.3, base: '#b8a8f0', trim: '#9888d8', awn: '#ff8a1f', sign: 'NOODLES'},
  {x: 4.15, w: 2.1, h: 3.9, base: '#ff9a7a', trim: '#e07858', awn: '#18d4e0', sign: 'GYM'},
  {x: 6.25, w: 2.1, h: 3.5, base: '#9ad08a', trim: '#78b068', awn: '#ff5a6e', sign: 'MARKET'},
];

const Lamppost: React.FC<{p: V3; m: Record<string, THREE.Material>}> = ({p, m}) => (
  <group position={p}>
    <mesh position={[0, 1.2, 0]} material={m.post} castShadow><cylinderGeometry args={[0.035, 0.05, 2.4, 10]} /></mesh>
    <mesh position={[0.18, 2.38, 0]} rotation={[0, 0, Math.PI / 2]} material={m.post}><cylinderGeometry args={[0.025, 0.025, 0.4, 8]} /></mesh>
    <mesh position={[0.36, 2.32, 0]} material={m.lampHead}><sphereGeometry args={[0.09, 14, 10]} /></mesh>
  </group>
);

const Tree: React.FC<{p: V3; m: Record<string, THREE.Material>}> = ({p, m}) => (
  <group position={p}>
    <mesh position={[0, 0.7, 0]} material={m.trunk} castShadow><cylinderGeometry args={[0.06, 0.09, 1.4, 10]} /></mesh>
    {[[0, 1.7, 0, 0.55], [0.3, 1.5, 0.1, 0.4], [-0.28, 1.55, -0.05, 0.42], [0.05, 2.05, 0.05, 0.38]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} material={m.leaves} castShadow><sphereGeometry args={[r, 16, 12]} /></mesh>
    ))}
  </group>
);

export const Street: React.FC = () => {
  const m = useMemo(() => {
    const out: Record<string, THREE.Material> = {
      pave: std('#ffffff', 0.85, {map: paving()}),
      road: std('#ffffff', 0.9, {map: asphalt()}),
      kerb: std('#c8beb4', 0.8),
      line: std('#fff4d8', 0.6, {emissive: '#fff0c8', emissiveIntensity: 0.1}),
      yellow: std('#ffd23a', 0.6),
      post: std('#3a3a48', 0.5, {metalness: 0.3}),
      lampHead: std('#fff2d0', 0.4, {emissive: '#ffe0a0', emissiveIntensity: 0.6}),
      trunk: std('#7a4a2a', 0.8),
      leaves: std('#4ac46a', 0.7, {emissive: '#2a8a4a', emissiveIntensity: 0.08}),
      sky: new THREE.MeshBasicMaterial({map: skyTex(), toneMapped: false, side: THREE.BackSide, fog: false}),
      bin: std('#3ac46a', 0.6),
      bench: std('#c8783e', 0.6),
      far: std('#b88aa8', 0.9, {emissive: '#ffb0a0', emissiveIntensity: 0.15}),
      ground: std('#c8b4a4', 0.95),
    };
    SHOPS.forEach((s, i) => {
      out[`f${i}`] = std('#ffffff', 0.85, {map: facadeTex(s.base, s.trim, i + 5)});
      out[`a${i}`] = std(s.awn, 0.7, {emissive: s.awn, emissiveIntensity: 0.12, side: THREE.DoubleSide});
      out[`s${i}`] = std('#ffffff', 0.6, {map: signTex(s.sign, s.trim)});
    });
    return out;
  }, []);
  return (
    <>
      <color attach="background" args={['#ffd8b0']} />
      {/* a sky dome, so shots that look up (the jump, the throw) still have sky */}
      <mesh material={m.sky}><sphereGeometry args={[90, 32, 16]} /></mesh>
      {/* far skyline in haze at both ends of the street */}
      {[-14, -11, 11, 14].map((x, i) => <B key={x} p={[x, 2.5, -1 + i * 0.3]} s={[2.5, 5 + (i % 2), 4]} m={m.far} cast={false} />)}
      {/* road, lane lines, kerb and pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={m.ground} receiveShadow><circleGeometry args={[85, 48]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.7]} material={m.road} receiveShadow><planeGeometry args={[30, 6.6]} /></mesh>
      {Array.from({length: 14}, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-13 + i * 2, 0.003, 1.2]} material={m.line}><planeGeometry args={[1.0, 0.08]} /></mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, -0.48]} material={m.yellow}><planeGeometry args={[30, 0.06]} /></mesh>
      <B p={[0, PAVE_Y / 2, KERB_Z - 0.05]} s={[30, PAVE_Y, 0.1]} m={m.kerb} cast={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, PAVE_Y, -1.5]} material={m.pave} receiveShadow><planeGeometry args={[30, 1.8]} /></mesh>
      <B p={[0, PAVE_Y / 2 - 0.01, -1.5]} s={[30, PAVE_Y - 0.02, 1.8]} m={m.kerb} cast={false} />
      {/* the far side of the road: a low wall and hedge so wide shots looking back have something */}
      <B p={[0, 0.3, 6.2]} s={[30, 0.6, 0.3]} m={m.kerb} />
      <R p={[0, 0.75, 6.25]} s={[30, 0.5, 0.4]} m={m.leaves} rad={0.15} />
      {/* shopfronts */}
      {SHOPS.map((s, i) => (
        <group key={i} position={[s.x, 0, -2.6]}>
          <R p={[0, s.h / 2, -0.2]} s={[s.w - 0.04, s.h, 0.4]} m={m.kerb} rad={0.02} />
          <mesh position={[0, s.h / 2 + 0.05, 0.005]} material={m[`f${i}`]}><planeGeometry args={[s.w - 0.1, s.h - 0.1]} /></mesh>
          <mesh position={[0, 1.15, 0.28]} rotation={[0.55, 0, 0]} material={m[`a${i}`]} castShadow><planeGeometry args={[s.w - 0.2, 0.7]} /></mesh>
          <mesh position={[0, 1.5, 0.02]} material={m[`s${i}`]}><planeGeometry args={[1.1, 0.27]} /></mesh>
        </group>
      ))}
      <Lamppost p={[-3.2, PAVE_Y, -0.85]} m={m} />
      <Lamppost p={[3.0, PAVE_Y, -0.85]} m={m} />
      <Tree p={[-5.2, PAVE_Y, -1.0]} m={m} />
      <Tree p={[5.6, PAVE_Y, -1.0]} m={m} />
      <R p={[1.4, PAVE_Y + 0.25, -2.15]} s={[0.9, 0.06, 0.3]} m={m.bench} rad={0.02} />
      {[1.05, 1.75].map((x) => <B key={x} p={[x, PAVE_Y + 0.11, -2.15]} s={[0.05, 0.22, 0.28]} m={m.post} />)}
      <mesh position={[-1.4, PAVE_Y + 0.22, -2.1]} material={m.bin} castShadow><cylinderGeometry args={[0.16, 0.13, 0.44, 16]} /></mesh>
    </>
  );
};

export const StreetLights: React.FC = () => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffd2a0', 3.2);
    l.position.set(-6, 4.5, 3.5);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -7; sc.right = 7; sc.top = 6; sc.bottom = -6; sc.near = 0.5; sc.far = 20;
    l.shadow.bias = -0.0005;
    l.shadow.radius = 4;
    l.target.position.set(0, 0, -0.5);
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#cfe0ff', '#8a6a5a', 0.85]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      <pointLight position={[2, 2.2, 2.5]} intensity={0.6} distance={8} decay={1.5} color="#ffb8c8" />
    </>
  );
};

// a small rounded hatchback, length along x (2.0 m), wheels on the ground at y 0
export const Car: React.FC<{p: V3; r?: V3; color?: string}> = ({p, r, color = '#ff5a6e'}) => {
  const m = useMemo(
    () => ({
      body: std(color, 0.35, {metalness: 0.2, emissive: color, emissiveIntensity: 0.08}),
      glass: std('#a8d8f0', 0.1, {metalness: 0.3, emissive: '#88c8f0', emissiveIntensity: 0.15}),
      tyre: std('#26222a', 0.7),
      hub: std('#e8e4dc', 0.3, {metalness: 0.5}),
      light: std('#fff6d0', 0.3, {emissive: '#fff0b0', emissiveIntensity: 0.8}),
      tail: std('#ff3a3a', 0.3, {emissive: '#ff2020', emissiveIntensity: 0.5}),
      trim: std('#3a3440', 0.5),
    }),
    [color],
  );
  return (
    <group position={p} rotation={r}>
      <R p={[0, 0.36, 0]} s={[2.0, 0.42, 0.95]} m={m.body} rad={0.16} />
      <R p={[-0.15, 0.72, 0]} s={[1.2, 0.4, 0.86]} m={m.body} rad={0.16} />
      <R p={[-0.15, 0.74, 0]} s={[1.1, 0.3, 0.88]} m={m.glass} rad={0.1} />
      <R p={[0, 0.2, 0]} s={[2.04, 0.08, 0.97]} m={m.trim} rad={0.04} />
      {[[0.62, 0.48], [0.62, -0.48], [-0.62, 0.48], [-0.62, -0.48]].map(([x, z], i) => (
        <group key={i} position={[x, 0.17, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={m.tyre} castShadow><cylinderGeometry args={[0.17, 0.17, 0.12, 20]} /></mesh>
          <mesh position={[0, z > 0 ? 0.062 : -0.062, 0]} material={m.hub}><cylinderGeometry args={[0.08, 0.08, 0.01, 16]} /></mesh>
        </group>
      ))}
      {[-0.3, 0.3].map((z) => <R key={z} p={[1.0, 0.42, z]} s={[0.04, 0.09, 0.16]} m={m.light} rad={0.02} />)}
      {[-0.32, 0.32].map((z) => <R key={z} p={[-1.0, 0.44, z]} s={[0.04, 0.08, 0.14]} m={m.tail} rad={0.02} />)}
    </group>
  );
};

// a city bus, length along x (4.6 m), with hazard lights that blink when `hazard` is on
export const Bus: React.FC<{p: V3; t: number; hazard?: boolean}> = ({p, t, hazard}) => {
  const m = useMemo(
    () => ({
      body: std('#ffb020', 0.4, {emissive: '#ff9a10', emissiveIntensity: 0.08}),
      stripe: std('#18a4c0', 0.5),
      glass: std('#a8d8f0', 0.1, {metalness: 0.3, emissive: '#88c8f0', emissiveIntensity: 0.12}),
      tyre: std('#26222a', 0.7),
      hub: std('#e8e4dc', 0.3, {metalness: 0.5}),
      lightOn: std('#ffb020', 0.3, {emissive: '#ffa000', emissiveIntensity: 2.5}),
      lightOff: std('#c88a20', 0.4),
      trim: std('#3a3440', 0.5),
    }),
    [],
  );
  const blink = hazard && Math.floor(t * 2.4) % 2 === 0;
  return (
    <group position={p}>
      <R p={[0, 1.0, 0]} s={[4.6, 1.5, 1.2]} m={m.body} rad={0.18} />
      <B p={[0, 0.55, 0.605]} s={[4.4, 0.14, 0.01]} m={m.stripe} cast={false} />
      <B p={[0, 0.55, -0.605]} s={[4.4, 0.14, 0.01]} m={m.stripe} cast={false} />
      {Array.from({length: 6}, (_, i) => (
        <group key={i}>
          <R p={[-1.85 + i * 0.68, 1.25, 0.6]} s={[0.56, 0.5, 0.04]} m={m.glass} rad={0.05} />
          <R p={[-1.85 + i * 0.68, 1.25, -0.6]} s={[0.56, 0.5, 0.04]} m={m.glass} rad={0.05} />
        </group>
      ))}
      <R p={[2.29, 1.2, 0]} s={[0.04, 0.8, 1.0]} m={m.glass} rad={0.05} />
      <R p={[-2.29, 1.25, 0]} s={[0.04, 0.5, 0.9]} m={m.glass} rad={0.05} />
      {[[1.5, 0.6], [1.5, -0.6], [-1.4, 0.6], [-1.4, -0.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0.24, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={m.tyre} castShadow><cylinderGeometry args={[0.24, 0.24, 0.16, 20]} /></mesh>
          <mesh position={[0, z > 0 ? 0.082 : -0.082, 0]} material={m.hub}><cylinderGeometry args={[0.11, 0.11, 0.01, 16]} /></mesh>
        </group>
      ))}
      {[-0.45, 0.45].map((z) => (
        <React.Fragment key={z}>
          <R p={[-2.31, 0.5, z]} s={[0.04, 0.12, 0.16]} m={blink ? m.lightOn : m.lightOff} rad={0.02} />
          <R p={[2.31, 0.5, z]} s={[0.04, 0.12, 0.16]} m={blink ? m.lightOn : m.lightOff} rad={0.02} />
        </React.Fragment>
      ))}
      <R p={[-2.3, 0.3, 0]} s={[0.08, 0.14, 1.22]} m={m.trim} rad={0.03} />
    </group>
  );
};

// cracks spreading through the paving from a point: `k` (0..1) grows them; drawn as a decal just above the pavement
const crackTex = (seed: number) =>
  canvasTex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    const r = rng(seed);
    g.strokeStyle = 'rgba(30,20,24,1)';
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      let a = (i / 11) * Math.PI * 2 + r() * 0.4, x = 256, y = 256, w = 13;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 9; s++) {
        a += (r() - 0.5) * 0.7;
        x += Math.cos(a) * 26;
        y += Math.sin(a) * 26;
        g.lineWidth = w;
        g.lineTo(x, y);
        w = Math.max(3, w * 0.82);
        if (r() > 0.75) {
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(a + 0.9) * 30, y + Math.sin(a + 0.9) * 30);
          g.moveTo(x, y);
        }
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(40,28,30,.45)';
    g.beginPath();
    g.arc(256, 256, 30, 0, Math.PI * 2);
    g.fill();
  });

export const Cracks: React.FC<{p: V3; k: number; size?: number; seed?: number}> = ({p, k, size = 1.6, seed = 4}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({map: crackTex(seed), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), [seed]);
  if (k <= 0) return null;
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={0.15 + 0.85 * k} material={mat}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
};
