// Detail pass on the sunset platform (owner, 2026-11-28: "awaken quality is much better ... much detailed in all
// aspects"). Wall trim and pilasters, roof columns, light housings and conduit, a hanging platform sign, a map, a
// timetable case, a speaker, a camera, an extinguisher, an exit sign, a suitcase, the edge coping with a tactile strip,
// layered skyline cut-outs for parallax, and soft sun beams through the back window. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, rng, std, type V3} from './setParts';

const signTex = () =>
  canvasTex(512, 128, (g) => {
    g.fillStyle = '#1f3550';
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#f6efe2';
    g.beginPath();
    g.arc(64, 64, 42, 0, 7);
    g.fill();
    g.fillStyle = '#1f3550';
    g.font = 'bold 60px sans-serif';
    g.fillText('2', 47, 86);
    g.fillStyle = '#f6efe2';
    g.font = 'bold 46px sans-serif';
    g.fillText('Central', 130, 66);
    g.font = '26px sans-serif';
    g.fillText('Harbour  ·  North Hill', 132, 104);
    g.fillStyle = '#f2c230';
    g.beginPath();
    g.moveTo(470, 44); g.lineTo(500, 64); g.lineTo(470, 84);
    g.fill();
  });

const mapTex = () =>
  canvasTex(384, 256, (g) => {
    g.fillStyle = '#f7f3ea';
    g.fillRect(0, 0, 384, 256);
    g.fillStyle = '#1f3550';
    g.fillRect(0, 0, 384, 36);
    g.fillStyle = '#fff';
    g.font = 'bold 22px sans-serif';
    g.fillText('NETWORK MAP', 14, 26);
    const lines: [string, number[][]][] = [
      ['#e0742c', [[20, 200], [120, 140], [220, 140], [360, 70]]],
      ['#2f6fb0', [[30, 70], [150, 110], [240, 200], [360, 220]]],
      ['#5aa36a', [[190, 50], [190, 240]]],
    ];
    g.lineWidth = 9;
    g.lineCap = 'round';
    lines.forEach(([c, pts]) => {
      g.strokeStyle = c;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      pts.forEach(([x, y]) => {
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
        g.strokeStyle = '#333'; g.lineWidth = 2; g.stroke(); g.lineWidth = 9;
      });
    });
  });

const timetableTex = () =>
  canvasTex(256, 384, (g) => {
    g.fillStyle = '#fbf8f2';
    g.fillRect(0, 0, 256, 384);
    g.fillStyle = '#e0742c';
    g.fillRect(0, 0, 256, 40);
    g.fillStyle = '#fff';
    g.font = 'bold 22px sans-serif';
    g.fillText('TIMETABLE', 16, 28);
    g.fillStyle = '#9a948c';
    for (let r = 0; r < 16; r++) {
      g.fillRect(16, 60 + r * 19, 40, 7);
      g.fillRect(70, 60 + r * 19, 110 + ((r * 37) % 50), 7);
    }
  });

const exitTex = () =>
  canvasTex(256, 96, (g) => {
    g.fillStyle = '#2fa45a';
    g.fillRect(0, 0, 256, 96);
    g.fillStyle = '#fff';
    g.font = 'bold 50px sans-serif';
    g.fillText('EXIT', 92, 66);
    g.fillRect(24, 30, 26, 40);
    g.beginPath(); g.moveTo(54, 30); g.lineTo(80, 50); g.lineTo(54, 70); g.fill();
  });

const tactileTex = () =>
  canvasTex(
    128,
    128,
    (g) => {
      g.fillStyle = '#d9c9a0';
      g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = '#efe2bc';
          g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 9, 0, 7); g.fill();
          g.fillStyle = 'rgba(80,60,40,.25)';
          g.beginPath(); g.arc(18 + i * 32, 18 + j * 32, 9, 0, Math.PI); g.fill();
        }
    },
    [1, 120],
  );

// a skyline cut-out with lit windows; the transparent canvas lets the layers behind show through
const skylineTex = (seed: number, color: string, lit: string, maxH: number) =>
  canvasTex(2048, 512, (g) => {
    const r = rng(seed);
    let x = 0;
    while (x < 2048) {
      const w = 60 + r() * 120, h = 80 + r() * maxH;
      g.fillStyle = color;
      g.fillRect(x, 512 - h, w, h);
      if (r() > 0.6) g.fillRect(x + w * 0.4, 512 - h - 30, 6, 30); // antenna
      g.fillStyle = lit;
      for (let wy = 512 - h + 14; wy < 500; wy += 22)
        for (let wx = x + 8; wx < x + w - 12; wx += 18) if (r() > 0.72) g.fillRect(wx, wy, 8, 10);
      x += w + 4 + r() * 30;
    }
  });

const beamTex = () =>
  canvasTex(64, 256, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 256);
    s.addColorStop(0, 'rgba(255,214,160,0.9)');
    s.addColorStop(1, 'rgba(255,214,160,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, 64, 256);
    const e = g.createLinearGradient(0, 0, 64, 0); // soft side edges
    e.addColorStop(0, 'rgba(0,0,0,1)');
    e.addColorStop(0.25, 'rgba(0,0,0,0)');
    e.addColorStop(0.75, 'rgba(0,0,0,0)');
    e.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = e;
    g.fillRect(0, 0, 64, 256);
  });

const Speaker: React.FC<{p: V3; m: Record<string, THREE.Material>}> = ({p, m}) => (
  <group position={p} rotation={[0, Math.PI / 2, 0]}>
    <R p={[0, 0, 0.08]} s={[0.22, 0.3, 0.14]} m={m.metalLight} rad={0.03} />
    <mesh position={[0, 0, 0.152]} material={m.dark}>
      <circleGeometry args={[0.08, 20]} />
    </mesh>
  </group>
);

const Camera: React.FC<{p: V3; m: Record<string, THREE.Material>}> = ({p, m}) => (
  <group position={p}>
    <B p={[0.1, 0, 0]} s={[0.2, 0.03, 0.03]} m={m.metalLight} />
    <group position={[0.24, -0.05, 0]} rotation={[0, 0, -0.35]}>
      <R p={[0, 0, 0]} s={[0.24, 0.1, 0.1]} m={m.metalLight} rad={0.03} />
      <mesh position={[0.125, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.dark}>
        <cylinderGeometry args={[0.035, 0.035, 0.02, 16]} />
      </mesh>
    </group>
  </group>
);

const Extinguisher: React.FC<{p: V3; m: Record<string, THREE.Material>}> = ({p, m}) => (
  <group position={p}>
    <mesh position={[0, 0.3, 0]} material={m.red} castShadow>
      <cylinderGeometry args={[0.075, 0.075, 0.46, 20]} />
    </mesh>
    <mesh position={[0, 0.54, 0]} material={m.red}>
      <sphereGeometry args={[0.075, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
    <B p={[0, 0.62, 0]} s={[0.03, 0.06, 0.03]} m={m.dark} />
    <B p={[0.04, 0.64, 0]} s={[0.1, 0.02, 0.03]} m={m.dark} />
    <B p={[-0.07, 0.95, 0]} s={[0.01, 0.2, 0.2]} m={m.redSign} cast={false} />
  </group>
);

const Suitcase: React.FC<{p: V3; ry: number; m: Record<string, THREE.Material>}> = ({p, ry, m}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <R p={[0, 0.3, 0]} s={[0.4, 0.52, 0.22]} m={m.case} rad={0.05} />
    {[-0.1, 0.1].map((x) => <B key={x} p={[x, 0.3, 0.113]} s={[0.02, 0.5, 0.01]} m={m.caseDark} cast={false} />)}
    <B p={[0, 0.6, 0]} s={[0.16, 0.03, 0.04]} m={m.dark} />
    {[-0.14, 0.14].map((x) => (
      <mesh key={x} position={[x, 0.03, 0.06]} rotation={[0, 0, Math.PI / 2]} material={m.dark}>
        <cylinderGeometry args={[0.03, 0.03, 0.03, 12]} />
      </mesh>
    ))}
  </group>
);

export const PlatformDetail: React.FC = () => {
  const m = useMemo(() => {
    const beam = new THREE.MeshBasicMaterial({map: beamTex(), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
    return {
      skirting: std('#4a3d42', 0.55),
      cornice: std('#d2bfb2', 0.7),
      pilaster: std('#a68d82', 0.85),
      column: std('#cdbcae', 0.6),
      columnBase: std('#5a4c52', 0.5),
      conduit: std('#8e8a8e', 0.4, {metalness: 0.4}),
      housing: std('#3c3438', 0.5),
      metalLight: std('#c9c4c0', 0.4, {metalness: 0.3}),
      dark: std('#262024', 0.5),
      red: std('#cf3a2e', 0.35),
      redSign: std('#fff', 0.6, {map: canvasTex(64, 64, (g) => { g.fillStyle = '#cf3a2e'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.fillText('F', 20, 48); })}),
      sign: std('#fff', 0.5, {map: signTex(), emissive: '#ffffff', emissiveMap: signTex(), emissiveIntensity: 0.35}),
      map: std('#fff', 0.6, {map: mapTex()}),
      timetable: std('#fff', 0.6, {map: timetableTex()}),
      glass: new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12}),
      exit: new THREE.MeshStandardMaterial({color: '#fff', map: exitTex(), emissive: '#ffffff', emissiveMap: exitTex(), emissiveIntensity: 1.4}),
      coping: std('#cfc3b6', 0.6),
      white: std('#f3eee6', 0.5),
      tactile: std('#fff', 0.7, {map: tactileTex()}),
      case: std('#3f6f8f', 0.45),
      caseDark: std('#2d5470', 0.5),
      skyNear: new THREE.MeshBasicMaterial({map: skylineTex(11, '#7a5878', '#ffd28a', 200), transparent: true, alphaTest: 0.5}),
      skyMid: new THREE.MeshBasicMaterial({map: skylineTex(23, '#946a8c', '#ffe0a8', 300), transparent: true, alphaTest: 0.5}),
      skyFar: new THREE.MeshBasicMaterial({map: skylineTex(37, '#b07f9c', '#ffe9c0', 260), transparent: true, alphaTest: 0.5}),
      beam,
    };
  }, []);

  return (
    <>
      {/* left wall: skirting, cornice, pilasters, conduit along the top */}
      <B p={[-2.755, 0.07, -1.2]} s={[0.05, 0.14, 8.6]} m={m.skirting} cast={false} />
      <B p={[-2.75, 3.5, -1.2]} s={[0.07, 0.1, 8.6]} m={m.cornice} cast={false} />
      {[0.55, -2.35, -4.7].map((z) => (
        <R key={z} p={[-2.73, 1.8, z]} s={[0.1, 3.6, 0.22]} m={m.pilaster} rad={0.02} cast={false} />
      ))}
      <mesh position={[-2.7, 3.32, -1.2]} rotation={[Math.PI / 2, 0, 0]} material={m.conduit}>
        <cylinderGeometry args={[0.025, 0.025, 8.6, 10]} />
      </mesh>
      {[-4.9, -2.9, -0.9, 1.1, 3.0].map((z) => <B key={z} p={[-2.71, 3.32, z]} s={[0.05, 0.07, 0.03]} m={m.conduit} cast={false} />)}
      {/* back wall skirting, a deeper window sill and an exit sign */}
      <B p={[-1.5, 0.07, -5.42]} s={[2.7, 0.14, 0.04]} m={m.skirting} cast={false} />
      <B p={[-1.1, 0.82, -5.38]} s={[1.3, 0.04, 0.2]} m={m.cornice} />
      <group position={[-2.2, 2.85, -5.42]}>
        <B p={[0, 0, 0]} s={[0.5, 0.2, 0.04]} m={m.dark} cast={false} />
        <mesh position={[0, 0, 0.021]} material={m.exit}><planeGeometry args={[0.46, 0.17]} /></mesh>
      </group>
      {/* roof columns at the platform edge, with a base and a cap */}
      {[-5.35, 3.0].map((z) => (
        <group key={z} position={[1.15, 0, z]}>
          <R p={[0, 1.78, 0]} s={[0.26, 3.56, 0.26]} m={m.column} rad={0.04} />
          <R p={[0, 0.1, 0]} s={[0.34, 0.2, 0.34]} m={m.columnBase} rad={0.03} />
          <R p={[0, 3.45, 0]} s={[0.34, 0.12, 0.34]} m={m.columnBase} rad={0.03} />
        </group>
      ))}
      {/* housings around the light panels */}
      {[1.8, -1.0, -3.8].map((z) => (
        <group key={z} position={[-0.7, 3.565, z]}>
          {[-0.2, 0.2].map((x) => <B key={x} p={[x, 0, 0]} s={[0.05, 0.06, 1.08]} m={m.housing} cast={false} />)}
          {[-0.52, 0.52].map((dz) => <B key={dz} p={[0, 0, dz]} s={[0.45, 0.06, 0.05]} m={m.housing} cast={false} />)}
        </group>
      ))}
      {/* hanging platform sign */}
      <group position={[-0.75, 3.02, -2.35]}>
        {[-0.5, 0.5].map((x) => <B key={x} p={[x, 0.3, 0]} s={[0.02, 0.5, 0.02]} m={m.dark} cast={false} />)}
        <R p={[0, 0, 0]} s={[1.3, 0.34, 0.06]} m={m.dark} rad={0.02} />
        <mesh position={[0, 0, 0.032]} material={m.sign}><planeGeometry args={[1.24, 0.3]} /></mesh>
        <mesh position={[0, 0, -0.032]} rotation={[0, Math.PI, 0]} material={m.sign}><planeGeometry args={[1.24, 0.3]} /></mesh>
      </group>
      {/* left wall props: network map, timetable case, speaker, camera, extinguisher */}
      <group position={[-2.75, 1.85, 2.6]} rotation={[0, Math.PI / 2, 0]}>
        <B p={[0, 0, 0]} s={[0.76, 0.52, 0.03]} m={m.dark} cast={false} />
        <mesh position={[0, 0, 0.016]} material={m.map}><planeGeometry args={[0.7, 0.46]} /></mesh>
      </group>
      <group position={[-2.74, 1.6, -3.0]} rotation={[0, Math.PI / 2, 0]}>
        <R p={[0, 0, 0]} s={[0.42, 0.6, 0.05]} m={m.metalLight} rad={0.015} cast={false} />
        <mesh position={[0, 0, 0.027]} material={m.timetable}><planeGeometry args={[0.36, 0.54]} /></mesh>
        <mesh position={[0, 0, 0.03]} material={m.glass}><planeGeometry args={[0.38, 0.56]} /></mesh>
      </group>
      <Speaker p={[-2.85, 3.05, -2.35]} m={m} />
      <Camera p={[-2.77, 3.15, 1.15]} m={m} />
      <Extinguisher p={[-2.62, 0, -4.25]} m={m} />
      <Suitcase p={[-1.05, 0, -4.55]} ry={0.35} m={m} />
      {/* platform edge: pale coping, white edge line, tactile strip inside the yellow line */}
      <B p={[1.3, 0.006, -20]} s={[0.3, 0.012, 60]} m={m.coping} cast={false} />
      <B p={[1.44, 0.014, -20]} s={[0.03, 0.01, 60]} m={m.white} cast={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.86, 0.006, -20]} material={m.tactile} receiveShadow>
        <planeGeometry args={[0.36, 60]} />
      </mesh>
      {/* skyline cut-outs in three layers, so the city slides behind the platform as the camera moves */}
      <mesh position={[-4, 0.5, -26]} material={m.skyNear}><planeGeometry args={[40, 10]} /></mesh>
      <mesh position={[4, 2.0, -38]} material={m.skyMid}><planeGeometry args={[60, 15]} /></mesh>
      <mesh position={[0, 3.0, -52]} material={m.skyFar}><planeGeometry args={[80, 20]} /></mesh>
      {/* soft sun beams through the back window */}
      {[-0.25, 0.25].map((k) => (
        <mesh key={k} position={[-1.1 + k, 1.25, -4.4]} rotation={[-1.18, k * 0.6, 0]} material={m.beam}>
          <planeGeometry args={[0.9, 2.6]} />
        </mesh>
      ))}
    </>
  );
};
