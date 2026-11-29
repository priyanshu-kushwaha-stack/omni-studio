// The lead's bedroom, early morning (chapter 2, "The alarm. You tap snooze"): bed against the back wall under a window
// of blue-gold dawn, a nightstand with a lamp and the phone, a desk with a chair and a hoodie over it, posters, a rug.
// Same palette rules as the kitchen: warm wood, one saturated wall colour, soft rounded edges. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, rng, std, type V3} from './setParts';

const planks = () =>
  canvasTex(512, 512, (g) => {
    const r = rng(7);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = `hsl(${24 + r() * 8}, ${44 + r() * 10}%, ${50 + r() * 8}%)`;
      g.fillRect(0, i * 64, 512, 64);
      g.fillStyle = 'rgba(70,35,20,.35)';
      g.fillRect(0, i * 64, 512, 2);
      g.fillRect(((i * 197) % 400) + 40, i * 64, 2, 64);
    }
  }, [3, 3]);

const wallTex = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#7fb6d8';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255,255,255,.06)';
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 256);
  }, [4, 2]);

const dawnTex = () =>
  canvasTex(512, 320, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 320);
    s.addColorStop(0, '#6f8fd8');
    s.addColorStop(0.55, '#ffc7a0');
    s.addColorStop(1, '#ffe2b0');
    g.fillStyle = s;
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = '#ffeacc';
    g.beginPath();
    g.arc(360, 250, 34, 0, Math.PI * 2);
    g.fill();
    const r = rng(3);
    for (let i = 0; i < 9; i++) {
      const w = 40 + r() * 60, h = 50 + r() * 110, x = i * 58 - 10;
      g.fillStyle = `rgba(${90 + i * 4},${80 + i * 3},${120 + i * 2},.85)`;
      g.fillRect(x, 320 - h, w, h);
      g.fillStyle = 'rgba(255,224,150,.8)';
      for (let k = 0; k < 6; k++) if (r() > 0.6) g.fillRect(x + 6 + (k % 3) * 12, 320 - h + 10 + Math.floor(k / 3) * 16, 6, 8);
    }
  });

const posterTex = (bg: string, fg: string, kind: number) =>
  canvasTex(200, 280, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 200, 280);
    g.fillStyle = fg;
    if (kind === 0) {
      g.beginPath();
      g.arc(100, 120, 60, 0, Math.PI * 2);
      g.fill();
      g.fillRect(30, 220, 140, 16);
    } else {
      for (let i = 0; i < 5; i++) g.fillRect(30, 40 + i * 44, 140 - i * 20, 24);
    }
  });

const duvetTex = () =>
  canvasTex(128, 128, (g) => {
    g.fillStyle = '#ffd25a';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 128; i += 32) for (let j = 0; j < 128; j += 32) {
      g.beginPath();
      g.arc(i + 16, j + 16, 6, 0, Math.PI * 2);
      g.fill();
    }
  }, [3, 3]);

export const BED_TOP = 0.5;
// where the lead sits up in bed, and the nightstand top with the phone on it
export const BED_SEAT: V3 = [-0.6, 0, -0.95];
export const STAND_TOP: V3 = [0.22, 0.56, -1.2];

export const Bedroom: React.FC = () => {
  const m = useMemo(
    () => ({
      floor: std('#ffffff', 0.55, {map: planks()}),
      wall: std('#ffffff', 0.9, {map: wallTex()}),
      wood: std('#b87444', 0.5),
      woodDark: std('#8a5232', 0.5),
      sheet: std('#fff6ea', 0.9),
      duvet: std('#ffffff', 0.85, {map: duvetTex()}),
      pillow: std('#ffffff', 0.9, {emissive: '#fff4e4', emissiveIntensity: 0.05}),
      dawn: new THREE.MeshBasicMaterial({map: dawnTex(), toneMapped: false}),
      frame: std('#fbf6ee', 0.5),
      rug: std('#ff7a6a', 0.95, {emissive: '#d04a3a', emissiveIntensity: 0.08}),
      lampShade: std('#ffb84a', 0.5, {side: THREE.DoubleSide, emissive: '#ffa030', emissiveIntensity: 0.6}),
      bulb: new THREE.MeshStandardMaterial({color: '#fff6e0', emissive: '#ffe8b8', emissiveIntensity: 3}),
      dark: std('#2a2226', 0.5),
      posterA: std('#ffffff', 0.7, {map: posterTex('#ff5a6e', '#ffe2a0', 0)}),
      posterB: std('#ffffff', 0.7, {map: posterTex('#3a3a8a', '#7ae0d0', 1)}),
      hoodie: std('#18d4e0', 0.85, {emissive: '#10b0c0', emissiveIntensity: 0.15}),
      book: std('#4a7cf0', 0.6),
      book2: std('#ffd23a', 0.6),
      plant: std('#3ac46a', 0.7),
      pot: std('#e8723a', 0.6),
      curtain: std('#ffffff', 0.9, {emissive: '#ffe8d0', emissiveIntensity: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 0.85}),
    }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#2a2a40']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={m.floor} receiveShadow>
        <planeGeometry args={[4.6, 4.6]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.004, 0.6]} material={m.rug} receiveShadow>
        <circleGeometry args={[0.85, 40]} />
      </mesh>
      {/* back wall with the window over the bed (x -1.3..0.1, y 1.05..1.95); side walls */}
      <B p={[-1.85, 1.3, -1.65]} s={[1.1, 2.6, 0.1]} m={m.wall} cast={false} />
      <B p={[1.1, 1.3, -1.65]} s={[2.0, 2.6, 0.1]} m={m.wall} cast={false} />
      <B p={[-0.6, 0.525, -1.65]} s={[1.4, 1.05, 0.1]} m={m.wall} cast={false} />
      <B p={[-0.6, 2.28, -1.65]} s={[1.4, 0.65, 0.1]} m={m.wall} cast={false} />
      <B p={[-2.35, 1.3, 0.5]} s={[0.1, 2.6, 4.6]} m={m.wall} cast={false} />
      <B p={[2.1, 1.3, 0.3]} s={[0.1, 2.6, 4.0]} m={m.wall} cast={false} />
      <mesh position={[-0.6, 1.5, -3.0]} material={m.dawn}>
        <planeGeometry args={[4.2, 2.6]} />
      </mesh>
      {[1.05, 1.95].map((y) => <B key={y} p={[-0.6, y, -1.6]} s={[1.46, 0.05, 0.12]} m={m.frame} />)}
      {[-1.3, -0.6, 0.1].map((x) => <B key={x} p={[x, 1.5, -1.6]} s={[0.05, 0.95, 0.12]} m={m.frame} />)}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-0.6 + s * 0.82, 1.5, -1.53]} material={m.curtain}>
          <cylinderGeometry args={[0.1, 0.15, 1.0, 16, 1, true, 0, Math.PI]} />
        </mesh>
      ))}
      {/* bed: frame, mattress, headboard, pillows, a rumpled duvet from the knees down */}
      <R p={[-0.6, 0.18, -0.65]} s={[1.1, 0.24, 2.0]} m={m.wood} rad={0.03} />
      <R p={[-0.6, 0.38, -0.65]} s={[1.02, 0.2, 1.92]} m={m.sheet} rad={0.06} />
      <R p={[-0.6, 0.62, -1.62]} s={[1.14, 0.75, 0.08]} m={m.woodDark} rad={0.03} />
      <R p={[-0.85, 0.55, -1.42]} s={[0.42, 0.14, 0.26]} m={m.pillow} rad={0.06} />
      <R p={[-0.35, 0.55, -1.42]} s={[0.42, 0.14, 0.26]} m={m.pillow} rad={0.06} />
      <R p={[-0.6, 0.53, -0.25]} s={[1.08, 0.14, 1.15]} m={m.duvet} rad={0.06} />
      <R p={[-0.65, 0.6, -0.55]} s={[0.6, 0.12, 0.45]} m={m.duvet} rad={0.06} r={[0, 0.2, 0]} />
      {/* nightstand with lamp, books; the phone is placed by the chapter */}
      <R p={[0.22, 0.27, -1.25]} s={[0.46, 0.54, 0.4]} m={m.wood} rad={0.02} />
      <B p={[0.22, 0.3, -1.045]} s={[0.4, 0.012, 0.012]} m={m.woodDark} cast={false} />
      <group position={[0.36, 0.56, -1.36]}>
        <mesh position={[0, 0.02, 0]} material={m.dark}><cylinderGeometry args={[0.06, 0.07, 0.03, 16]} /></mesh>
        <mesh position={[0, 0.15, 0]} material={m.dark}><cylinderGeometry args={[0.01, 0.01, 0.25, 8]} /></mesh>
        <mesh position={[0, 0.3, 0]} material={m.lampShade} castShadow><coneGeometry args={[0.12, 0.14, 24, 1, true]} /></mesh>
        <mesh position={[0, 0.27, 0]} material={m.bulb}><sphereGeometry args={[0.03, 10, 8]} /></mesh>
      </group>
      <R p={[0.09, 0.575, -1.35]} s={[0.16, 0.03, 0.12]} m={m.book} rad={0.008} />
      <R p={[0.1, 0.6, -1.35]} s={[0.14, 0.025, 0.11]} m={m.book2} rad={0.008} />
      {/* desk and chair with a hoodie over it, on the right wall */}
      <R p={[1.6, 0.72, -0.9]} s={[0.7, 0.04, 1.2]} m={m.wood} rad={0.015} />
      {[[1.3, -1.45], [1.9, -1.45], [1.3, -0.35], [1.9, -0.35]].map(([x, z], i) => <B key={i} p={[x, 0.36, z]} s={[0.04, 0.72, 0.04]} m={m.woodDark} />)}
      <group position={[1.15, 0, -0.75]} rotation={[0, Math.PI / 2 + 0.3, 0]}>
        <R p={[0, 0.42, 0]} s={[0.4, 0.05, 0.4]} m={m.woodDark} rad={0.02} />
        {[-0.17, 0.17].map((x) => [-0.17, 0.17].map((z) => <B key={`${x}${z}`} p={[x, 0.2, z]} s={[0.035, 0.4, 0.035]} m={m.woodDark} />))}
        <R p={[0, 0.7, -0.18]} s={[0.4, 0.5, 0.04]} m={m.woodDark} rad={0.02} />
        <R p={[0, 0.78, -0.2]} s={[0.44, 0.34, 0.1]} m={m.hoodie} rad={0.05} />
      </group>
      <R p={[1.75, 0.9, -1.3]} s={[0.3, 0.3, 0.04]} m={m.dark} rad={0.02} />
      <R p={[1.55, 0.76, -1.0]} s={[0.25, 0.04, 0.32]} m={m.book2} rad={0.01} />
      {/* posters, a shelf and a plant */}
      <mesh position={[0.75, 1.55, -1.594]} rotation={[0, 0, 0.04]} material={m.posterA}><planeGeometry args={[0.45, 0.62]} /></mesh>
      <mesh position={[2.044, 1.5, -0.3]} rotation={[0, -Math.PI / 2, -0.03]} material={m.posterB}><planeGeometry args={[0.5, 0.7]} /></mesh>
      <B p={[-1.9, 1.55, -1.5]} s={[0.7, 0.03, 0.22]} m={m.wood} />
      {[0, 1, 2, 3, 4].map((i) => <R key={i} p={[-2.15 + i * 0.07, 1.67, -1.5]} s={[0.05, 0.2 - (i % 2) * 0.04, 0.16]} m={i % 2 ? m.book : m.book2} rad={0.008} />)}
      <group position={[-1.9, 0, 0.9]}>
        <mesh position={[0, 0.16, 0]} material={m.pot} castShadow><cylinderGeometry args={[0.15, 0.12, 0.32, 18]} /></mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.sin(i * 1.3) * 0.08, 0.5 + (i % 2) * 0.15, Math.cos(i * 1.3) * 0.08]} rotation={[Math.sin(i) * 0.5, i, Math.cos(i) * 0.5]} material={m.plant} castShadow>
            <sphereGeometry args={[0.13, 10, 8]} />
          </mesh>
        ))}
      </group>
    </>
  );
};

export const BedroomLights: React.FC<{lamp?: number}> = ({lamp = 1}) => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffd0a8', 2.6);
    l.position.set(-0.8, 2.4, -5);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 0.5; sc.far = 14;
    l.shadow.bias = -0.0005;
    l.shadow.radius = 4;
    l.target.position.set(-0.4, 0, 0.5);
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#c8d8ff', '#6a4a60', 0.7]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      <pointLight position={[0.36, 0.85, -1.36]} intensity={1.8 * lamp} distance={3} decay={1.5} color="#ffc070" castShadow />
      <pointLight position={[1.0, 1.6, 1.4]} intensity={0.8} distance={5} decay={1.5} color="#b8a8f0" />
    </>
  );
};
