// The doctor's room for chapter 4 ("She clips your X-ray to the lightbox"): mint walls, a tiled floor, an exam couch
// with a paper roll, a lightbox on the back wall that holds the forearm X-ray, a desk with a screen, a skeleton poster,
// a sink, a window of evening light. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, std, type V3} from './setParts';

const tiles = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#e8ecea';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#c8d8d4';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 64, j * 64, 64, 64);
    g.strokeStyle = 'rgba(120,140,140,.4)';
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
    }
  }, [6, 6]);

const skeletonTex = () =>
  canvasTex(200, 300, (g) => {
    g.fillStyle = '#3a6a8a';
    g.fillRect(0, 0, 200, 300);
    g.strokeStyle = '#fffaf0';
    g.fillStyle = '#fffaf0';
    g.lineWidth = 6;
    g.beginPath(); g.arc(100, 50, 22, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(100, 72); g.lineTo(100, 180); g.stroke();
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(72, 90 + i * 14); g.lineTo(128, 90 + i * 14); g.stroke(); }
    g.beginPath(); g.moveTo(100, 84); g.lineTo(55, 150); g.moveTo(100, 84); g.lineTo(145, 150); g.stroke();
    g.beginPath(); g.moveTo(100, 180); g.lineTo(70, 280); g.moveTo(100, 180); g.lineTo(130, 280); g.stroke();
    g.font = 'bold 22px "Avenir Next", sans-serif';
    g.textAlign = 'center';
    g.fillText('BONES', 100, 296);
  });

// a forearm X-ray: radius and ulna, the wrist and the hand, glowing on dark film
export const xrayTex = () =>
  canvasTex(360, 480, (g) => {
    g.fillStyle = '#0c1018';
    g.fillRect(0, 0, 360, 480);
    const glow = (draw: () => void, w: number, a: number) => {
      g.strokeStyle = `rgba(220,235,255,${a})`;
      g.lineWidth = w;
      g.lineCap = 'round';
      draw();
    };
    const bones = () => {
      g.beginPath(); g.moveTo(150, 470); g.quadraticCurveTo(140, 330, 150, 200); g.stroke();
      g.beginPath(); g.moveTo(215, 470); g.quadraticCurveTo(225, 330, 205, 200); g.stroke();
    };
    glow(bones, 46, 0.12);
    glow(bones, 26, 0.85);
    // wrist and hand
    g.fillStyle = 'rgba(220,235,255,.8)';
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(150 + (i % 4) * 18, 180 - Math.floor(i / 4) * 18, 9, 0, Math.PI * 2); g.fill(); }
    for (let f = 0; f < 4; f++) {
      g.strokeStyle = 'rgba(220,235,255,.8)';
      g.lineWidth = 10;
      g.beginPath(); g.moveTo(140 + f * 22, 150); g.lineTo(125 + f * 26, 40 + Math.abs(f - 1.5) * 18); g.stroke();
    }
    g.lineWidth = 11;
    g.beginPath(); g.moveTo(130, 175); g.lineTo(85, 115); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.font = 'bold 18px "Avenir Next", sans-serif';
    g.fillText('R', 20, 30);
  });

// where the lightbox's film sits (centre, size), so the chapter can draw the cracks over it
export const FILM: {c: V3; w: number; h: number} = {c: [0.55, 1.45, -1.585], w: 0.42, h: 0.56};
export const COUCH_SEAT: V3 = [-0.85, 0, -0.55];

export const Clinic: React.FC<{film: number}> = ({film}) => {
  const m = useMemo(
    () => ({
      floor: std('#ffffff', 0.5, {map: tiles()}),
      wall: std('#a8dcc8', 0.9),
      wall2: std('#f2ede4', 0.9),
      couch: std('#4a8ad8', 0.5),
      paper: std('#fbf8f0', 0.9),
      steel: std('#c8ccd2', 0.25, {metalness: 0.8}),
      wood: std('#c8925a', 0.5),
      dark: std('#2a2630', 0.5),
      screen: std('#2a3a5a', 0.3, {emissive: '#4a8ad8', emissiveIntensity: 0.5}),
      box: std('#f4f4f0', 0.4),
      light: new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#e8f4ff', emissiveIntensity: 2.2}),
      film: new THREE.MeshBasicMaterial({map: xrayTex(), toneMapped: false}),
      poster: std('#ffffff', 0.7, {map: skeletonTex()}),
      sky: new THREE.MeshBasicMaterial({color: '#ffb890', toneMapped: false}),
      frame: std('#fbf6ee', 0.5),
      plant: std('#3ac46a', 0.7),
      pot: std('#ffffff', 0.5),
      red: std('#e8423a', 0.5),
    }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#2a3038']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={m.floor} receiveShadow><planeGeometry args={[5, 5]} /></mesh>
      <B p={[0, 1.4, -1.65]} s={[5, 2.8, 0.1]} m={m.wall} cast={false} />
      <B p={[-2.3, 1.4, 0.5]} s={[0.1, 2.8, 5]} m={m.wall2} cast={false} />
      <B p={[2.3, 1.4, 0.5]} s={[0.1, 2.8, 5]} m={m.wall2} cast={false} />
      {/* window on the left wall */}
      <mesh position={[-2.24, 1.5, 0.6]} rotation={[0, Math.PI / 2, 0]} material={m.sky}><planeGeometry args={[1.0, 0.8]} /></mesh>
      {[1.1, 1.9].map((y) => <B key={y} p={[-2.22, y, 0.6]} s={[0.06, 0.05, 1.06]} m={m.frame} />)}
      {[0.08, 1.12].map((z) => <B key={z} p={[-2.22, 1.5, z]} s={[0.06, 0.85, 0.05]} m={m.frame} />)}
      {/* lightbox with the film (slides in from above as `film` goes 0 -> 1) */}
      <R p={[0.55, 1.45, -1.62]} s={[0.62, 0.74, 0.05]} m={m.box} rad={0.02} />
      <mesh position={[0.55, 1.45, -1.593]} material={m.light}><planeGeometry args={[0.54, 0.66]} /></mesh>
      {film > 0 && (
        <mesh position={[FILM.c[0], FILM.c[1] + 0.5 * (1 - film), FILM.c[2]]} material={m.film}><planeGeometry args={[FILM.w, FILM.h]} /></mesh>
      )}
      <R p={[0.55, 1.83, -1.58]} s={[0.12, 0.03, 0.03]} m={m.dark} rad={0.01} />
      <mesh position={[-0.45, 1.6, -1.594]} material={m.poster}><planeGeometry args={[0.42, 0.63]} /></mesh>
      {/* exam couch with a paper roll and a step */}
      <group position={[-0.85, 0, -0.75]}>
        <R p={[0, 0.62, 0]} s={[0.62, 0.12, 1.5]} m={m.couch} rad={0.04} />
        <R p={[0, 0.69, 0.05]} s={[0.5, 0.015, 1.35]} m={m.paper} rad={0.005} />
        <R p={[0, 0.75, -0.62]} s={[0.6, 0.18, 0.3]} m={m.couch} rad={0.05} r={[0.35, 0, 0]} />
        {[[-0.25, -0.65], [0.25, -0.65], [-0.25, 0.65], [0.25, 0.65]].map(([x, z], i) => <B key={i} p={[x, 0.28, z]} s={[0.04, 0.56, 0.04]} m={m.steel} />)}
        <mesh position={[0, 0.66, 0.82]} rotation={[0, 0, Math.PI / 2]} material={m.paper}><cylinderGeometry args={[0.07, 0.07, 0.5, 16]} /></mesh>
        <R p={[0.45, 0.12, 0.35]} s={[0.3, 0.24, 0.35]} m={m.dark} rad={0.02} />
      </group>
      {/* desk with a screen, a cup of pens; a stool; a sink with a red bin */}
      <R p={[1.65, 0.74, -1.2]} s={[1.1, 0.05, 0.65]} m={m.wood} rad={0.015} />
      {[[1.15, -1.45], [2.15, -1.45], [1.15, -0.95], [2.15, -0.95]].map(([x, z], i) => <B key={i} p={[x, 0.36, z]} s={[0.04, 0.72, 0.04]} m={m.dark} />)}
      <R p={[1.75, 1.0, -1.38]} s={[0.5, 0.32, 0.03]} m={m.dark} rad={0.02} />
      <mesh position={[1.75, 1.0, -1.36]} material={m.screen}><planeGeometry args={[0.46, 0.28]} /></mesh>
      <mesh position={[1.35, 0.82, -1.1]} material={m.red}><cylinderGeometry args={[0.04, 0.035, 0.1, 12]} /></mesh>
      <group position={[0.35, 0, -0.35]}>
        <mesh position={[0, 0.5, 0]} material={m.couch}><cylinderGeometry args={[0.17, 0.17, 0.06, 20]} /></mesh>
        <mesh position={[0, 0.25, 0]} material={m.steel}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} /></mesh>
        <mesh position={[0, 0.03, 0]} material={m.dark}><cylinderGeometry args={[0.2, 0.22, 0.04, 16]} /></mesh>
      </group>
      <R p={[-1.85, 0.85, -1.45]} s={[0.6, 0.06, 0.35]} m={m.box} rad={0.02} />
      <R p={[-1.85, 0.42, -1.45]} s={[0.55, 0.8, 0.32]} m={m.box} rad={0.02} />
      <mesh position={[-1.85, 0.99, -1.55]} material={m.steel}><cylinderGeometry args={[0.012, 0.012, 0.22, 8]} /></mesh>
      <group position={[2.0, 0, 0.8]}>
        <mesh position={[0, 0.2, 0]} material={m.pot} castShadow><cylinderGeometry args={[0.16, 0.13, 0.4, 16]} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.sin(i * 1.7) * 0.1, 0.6 + (i % 2) * 0.18, Math.cos(i * 1.7) * 0.1]} material={m.plant} castShadow><sphereGeometry args={[0.17, 10, 8]} /></mesh>)}
      </group>
    </>
  );
};

export const ClinicLights: React.FC = () => {
  const key = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffd8b8', 2.0);
    l.position.set(-4, 3, 1.5);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 0.5; sc.far = 12;
    l.shadow.bias = -0.0005;
    l.shadow.radius = 4;
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#eaf6ff', '#5a6a70', 0.85]} />
      <primitive object={key} />
      <pointLight position={[0.55, 1.45, -1.3]} intensity={1.4} distance={2.5} decay={1.6} color="#e8f4ff" />
      <pointLight position={[0, 2.5, 0.5]} intensity={1.0} distance={6} decay={1.5} color="#fff4e8" />
    </>
  );
};
