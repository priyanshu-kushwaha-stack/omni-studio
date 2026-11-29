// Gran's kitchen for the cold-open flashback ("yesterday"), built in code in the same look as the sunset platform:
// evening sun through the window over the sink, a pendant lamp over a round table, teal cabinets, white tiles, a cream
// fridge, shelves of jars, plants. Scale matches the figures (lead about 1.5, counter 0.62).
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, R, canvasTex, rng, std, type V3} from './setParts';

const tilesTex = () =>
  canvasTex(512, 512, (g) => {
    g.fillStyle = '#d8d0c4';
    g.fillRect(0, 0, 512, 512);
    const r = rng(7);
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const v = 238 + Math.floor(r() * 12);
        g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
        g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
      }
  }, [4, 2]);

const planksTex = () =>
  canvasTex(512, 512, (g) => {
    const r = rng(11);
    for (let i = 0; i < 8; i++) {
      const v = r();
      g.fillStyle = `rgb(${168 + v * 26},${112 + v * 18},${72 + v * 12})`;
      g.fillRect(0, i * 64, 512, 64);
      g.fillStyle = 'rgba(70,40,25,.45)';
      g.fillRect(0, i * 64, 512, 3);
      g.fillRect(Math.floor(r() * 512), i * 64, 3, 64);
      g.fillStyle = 'rgba(255,230,200,.08)';
      for (let k = 0; k < 6; k++) g.fillRect(0, i * 64 + 8 + k * 9, 512, 2);
    }
  }, [3, 3]);

const wallTex = () =>
  canvasTex(256, 256, (g) => {
    g.fillStyle = '#f2dcc2';
    g.fillRect(0, 0, 256, 256);
    const r = rng(3);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? '255,240,220' : '200,160,130'},.06)`;
      g.fillRect(r() * 256, r() * 256, 3, 3);
    }
  }, [3, 2]);

const skyTex = () =>
  canvasTex(256, 256, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 256);
    s.addColorStop(0, '#8a6ab8');
    s.addColorStop(0.45, '#f08a8a');
    s.addColorStop(0.75, '#ffc27a');
    s.addColorStop(1, '#ffe0a0');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#6a4a6a';
    const r = rng(5);
    let x = 0;
    while (x < 256) {
      const w = 18 + r() * 30, h = 30 + r() * 60;
      g.fillRect(x, 256 - h, w, h);
      x += w + 2;
    }
    g.fillStyle = 'rgba(255,220,150,.9)';
    for (let i = 0; i < 30; i++) g.fillRect(r() * 256, 200 + r() * 50, 3, 4);
  });

const calendarTex = () =>
  canvasTex(128, 180, (g) => {
    g.fillStyle = '#fffaf0';
    g.fillRect(0, 0, 128, 180);
    g.fillStyle = '#e0503c';
    g.fillRect(0, 0, 128, 40);
    g.fillStyle = '#5fb3a8';
    g.fillRect(14, 50, 100, 50);
    g.fillStyle = '#8a8070';
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) g.fillRect(12 + x * 18, 112 + y * 16, 10, 8);
  });

const Jarlet: React.FC<{p: V3; c: string; h?: number}> = ({p, c, h = 0.12}) => {
  const m = useMemo(() => ({glass: new THREE.MeshStandardMaterial({color: '#ffffff', transparent: true, opacity: 0.3, roughness: 0.05}), fill: std(c, 0.5, {emissive: c, emissiveIntensity: 0.15}), lid: std('#d8a040', 0.4, {metalness: 0.4})}), [c]);
  return (
    <group position={p}>
      <mesh position={[0, h * 0.4, 0]} material={m.fill}><cylinderGeometry args={[0.042, 0.042, h * 0.75, 14]} /></mesh>
      <mesh position={[0, h / 2, 0]} material={m.glass}><cylinderGeometry args={[0.048, 0.048, h, 14]} /></mesh>
      <mesh position={[0, h + 0.01, 0]} material={m.lid}><cylinderGeometry args={[0.05, 0.05, 0.02, 14]} /></mesh>
    </group>
  );
};

const Plant: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
  const m = useMemo(() => ({pot: std('#c8663a', 0.7), leaf: std('#4a9a50', 0.6, {emissive: '#2a6a30', emissiveIntensity: 0.15})}), []);
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.06, 0]} material={m.pot} castShadow><cylinderGeometry args={[0.07, 0.055, 0.12, 14]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[Math.sin(i * 1.1) * 0.05, 0.17 + (i % 3) * 0.04, Math.cos(i * 1.1) * 0.05]} rotation={[Math.cos(i) * 0.6, i, Math.sin(i) * 0.6]} scale={[1, 0.35, 0.6]} material={m.leaf} castShadow>
          <sphereGeometry args={[0.07, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
};

const Chair: React.FC<{p: V3; ry: number; m: THREE.Material}> = ({p, ry, m}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <R p={[0, 0.33, 0]} s={[0.36, 0.04, 0.36]} m={m} rad={0.015} />
    {[-0.15, 0.15].map((x) => [-0.15, 0.15].map((z) => <B key={`${x}${z}`} p={[x, 0.16, z]} s={[0.035, 0.32, 0.035]} m={m} />))}
    {[-0.15, 0.15].map((x) => <B key={x} p={[x, 0.55, -0.16]} s={[0.035, 0.45, 0.035]} m={m} />)}
    {[0.5, 0.7].map((y) => <R key={y} p={[0, y, -0.16]} s={[0.34, 0.06, 0.03]} m={m} rad={0.012} />)}
  </group>
);

export const Kitchen: React.FC = () => {
  const m = useMemo(
    () => ({
      floor: std('#ffffff', 0.55, {map: planksTex()}),
      wall: std('#ffffff', 0.9, {map: wallTex()}),
      tiles: std('#ffffff', 0.35, {map: tilesTex()}),
      cab: std('#4fb0a2', 0.6, {emissive: '#2f8a7e', emissiveIntensity: 0.12}),
      cabEdge: std('#3e9688', 0.6),
      top: std('#c9925a', 0.45),
      knob: std('#e8c070', 0.3, {metalness: 0.6}),
      steel: std('#c8ccd2', 0.25, {metalness: 0.8}),
      stove: std('#2a2628', 0.5),
      kettle: std('#e8423a', 0.3, {emissive: '#c02020', emissiveIntensity: 0.15}),
      fridge: std('#f4ead6', 0.4, {emissive: '#fff0dc', emissiveIntensity: 0.05}),
      frame: std('#f8f2e8', 0.5),
      sky: new THREE.MeshBasicMaterial({map: skyTex(), toneMapped: false}),
      curtain: std('#ffcf4a', 0.9, {emissive: '#ffb020', emissiveIntensity: 0.25, side: THREE.DoubleSide}),
      wood: std('#a8683e', 0.55),
      cloth: std('#ffffff', 0.9, {map: canvasTex(64, 64, (g) => { g.fillStyle = '#fff6ea'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(232,80,90,.5)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 8, 64); g.fillRect(0, i, 64, 8); } }, [6, 6])}),
      shade: std('#ffd06a', 0.5, {side: THREE.DoubleSide, emissive: '#ffb84a', emissiveIntensity: 0.4}),
      bulb: new THREE.MeshStandardMaterial({color: '#fff6e0', emissive: '#ffe8b8', emissiveIntensity: 4}),
      plate: std('#ffffff', 0.35),
      rice: std('#fbf7ee', 0.85),
      rug: std('#e86a5a', 0.95, {emissive: '#c84a3a', emissiveIntensity: 0.1}),
      cal: std('#ffffff', 0.7, {map: calendarTex()}),
      clockFace: std('#fffaf0', 0.4),
      dark: std('#2a2226', 0.5),
      flower: std('#ff8a9a', 0.6, {emissive: '#ff6080', emissiveIntensity: 0.2}),
      mug: std('#5f8ad8', 0.4),
    }),
    [],
  );
  // window in the back wall over the sink: x -1.1..-0.1, y 0.95..1.75
  return (
    <>
      <color attach="background" args={['#3a2430']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} material={m.floor} receiveShadow>
        <planeGeometry args={[4.6, 4.6]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.004, 0.45]} material={m.rug} receiveShadow>
        <circleGeometry args={[0.95, 40]} />
      </mesh>
      {/* back wall around the window, left wall, right wall */}
      <B p={[-1.7, 1.3, -1.65]} s={[1.2, 2.6, 0.1]} m={m.wall} cast={false} />
      <B p={[0.95, 1.3, -1.65]} s={[2.1, 2.6, 0.1]} m={m.wall} cast={false} />
      <B p={[-0.6, 0.475, -1.65]} s={[1.0, 0.95, 0.1]} m={m.wall} cast={false} />
      <B p={[-0.6, 2.18, -1.65]} s={[1.0, 0.85, 0.1]} m={m.wall} cast={false} />
      <B p={[-2.25, 1.3, 0.6]} s={[0.1, 2.6, 4.6]} m={m.wall} cast={false} />
      <B p={[2.05, 1.3, 0.2]} s={[0.1, 2.6, 3.8]} m={m.wall} cast={false} />
      <mesh position={[-0.6, 1.35, -1.594]} material={m.tiles}>
        <planeGeometry args={[3.2, 0.7]} />
      </mesh>
      {/* window frame, cross bars, sill and curtains; sky and rooftops outside */}
      {[[-0.6, 0.95, 1.06, 0.05], [-0.6, 1.75, 1.06, 0.05]].map(([x, y, w, h], i) => <B key={i} p={[x, y, -1.6]} s={[w, h, 0.12]} m={m.frame} />)}
      {[-1.1, -0.6, -0.1].map((x) => <B key={x} p={[x, 1.35, -1.6]} s={[0.05, 0.85, 0.12]} m={m.frame} />)}
      <B p={[-0.6, 1.35, -1.6]} s={[1.0, 0.035, 0.08]} m={m.frame} />
      <mesh position={[-0.6, 1.2, -3.2]} material={m.sky}>
        <planeGeometry args={[5, 3]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-0.6 + s * 0.62, 1.42, -1.52]} rotation={[0, 0, 0]} scale={[1, 1, 1]} material={m.curtain} castShadow>
          <cylinderGeometry args={[0.1, 0.16, 0.8, 16, 1, true, 0, Math.PI]} />
        </mesh>
      ))}
      <B p={[-0.6, 1.8, -1.5]} s={[1.5, 0.025, 0.025]} m={m.steel} />
      <Plant p={[-0.95, 0.975, -1.54]} s={0.8} />
      <Jarlet p={[-0.3, 0.975, -1.55]} c="#ff9a3a" h={0.1} />
      {/* counter: lower cabinets, worktop, sink, stove with kettle */}
      <R p={[-0.55, 0.3, -1.36]} s={[3.1, 0.6, 0.48]} m={m.cab} rad={0.02} />
      {[-1.85, -1.33, -0.81, -0.29, 0.23, 0.75].map((x) => (
        <group key={x}>
          <B p={[x, 0.31, -1.115]} s={[0.47, 0.5, 0.012]} m={m.cabEdge} cast={false} />
          <R p={[x + 0.17, 0.48, -1.1]} s={[0.025, 0.09, 0.025]} m={m.knob} rad={0.01} />
        </group>
      ))}
      <R p={[-0.55, 0.625, -1.34]} s={[3.16, 0.05, 0.54]} m={m.top} rad={0.015} />
      <B p={[-0.6, 0.64, -1.35]} s={[0.55, 0.02, 0.36]} m={m.steel} cast={false} />
      <group position={[-0.6, 0.65, -1.5]}>
        <mesh position={[0, 0.14, 0]} material={m.steel}><cylinderGeometry args={[0.014, 0.014, 0.28, 8]} /></mesh>
        <mesh position={[0, 0.27, 0.07]} rotation={[Math.PI / 2, 0, 0]} material={m.steel}><cylinderGeometry args={[0.012, 0.012, 0.15, 8]} /></mesh>
      </group>
      <B p={[0.55, 0.655, -1.34]} s={[0.6, 0.03, 0.44]} m={m.stove} />
      {[[0.42, -1.25], [0.68, -1.25], [0.42, -1.45], [0.68, -1.45]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.672, z]} rotation={[Math.PI / 2, 0, 0]} material={m.steel}><torusGeometry args={[0.06, 0.008, 6, 20]} /></mesh>
      ))}
      <group position={[0.42, 0.67, -1.25]}>
        <mesh position={[0, 0.09, 0]} scale={[1, 0.85, 1]} material={m.kettle} castShadow><sphereGeometry args={[0.1, 20, 14]} /></mesh>
        <mesh position={[0.1, 0.1, 0]} rotation={[0, 0, -0.8]} material={m.kettle}><cylinderGeometry args={[0.014, 0.022, 0.12, 8]} /></mesh>
        <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={m.dark}><torusGeometry args={[0.06, 0.011, 8, 16, Math.PI]} /></mesh>
      </group>
      <Jarlet p={[-1.6, 0.65, -1.45]} c="#e83a5a" />
      <Jarlet p={[-1.48, 0.65, -1.5]} c="#f2c23a" h={0.15} />
      <Jarlet p={[-1.36, 0.65, -1.45]} c="#7ac85a" h={0.1} />
      <mesh position={[-0.05, 0.7, -1.3]} material={m.mug} castShadow><cylinderGeometry args={[0.04, 0.035, 0.09, 14]} /></mesh>
      {/* upper cabinets and an open shelf of plates */}
      <R p={[-1.7, 1.55, -1.45]} s={[1.0, 0.6, 0.3]} m={m.cab} rad={0.02} />
      <R p={[0.65, 1.55, -1.45]} s={[1.1, 0.6, 0.3]} m={m.cab} rad={0.02} />
      {[-1.95, -1.45, 0.38, 0.92].map((x) => (
        <group key={x}>
          <B p={[x, 1.55, -1.295]} s={[0.46, 0.52, 0.012]} m={m.cabEdge} cast={false} />
          <R p={[x + (x < 0 ? 0.17 : -0.17), 1.36, -1.285]} s={[0.025, 0.08, 0.025]} m={m.knob} rad={0.01} />
        </group>
      ))}
      <B p={[-1.7, 1.18, -1.47]} s={[1.0, 0.025, 0.26]} m={m.wood} />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-2.0 + i * 0.09, 1.25, -1.48]} rotation={[0.2, 0, 0]} material={i % 2 ? m.plate : m.mug}><cylinderGeometry args={[0.06, 0.06, 0.012, 20]} /></mesh>
      ))}
      {/* fridge */}
      <R p={[1.55, 0.85, -1.25]} s={[0.72, 1.7, 0.62]} m={m.fridge} rad={0.08} />
      <B p={[1.55, 1.12, -0.935]} s={[0.7, 0.012, 0.012]} m={m.dark} cast={false} />
      <R p={[1.26, 1.35, -0.92]} s={[0.03, 0.3, 0.04]} m={m.steel} rad={0.012} />
      <R p={[1.26, 0.75, -0.92]} s={[0.03, 0.4, 0.04]} m={m.steel} rad={0.012} />
      {[[1.62, 1.45, '#ff5a6e'], [1.75, 1.3, '#4ab0ff'], [1.5, 0.6, '#ffd23a']].map(([x, y, c], i) => (
        <mesh key={i} position={[x as number, y as number, -0.935]} material={std(c as string, 0.5)}><boxGeometry args={[0.06, 0.06, 0.012]} /></mesh>
      ))}
      {/* right wall: calendar and clock; left wall: framed picture and plant */}
      <mesh position={[2.0, 1.45, 0.3]} rotation={[0, -Math.PI / 2, 0]} material={m.cal}><planeGeometry args={[0.32, 0.45]} /></mesh>
      <group position={[2.0, 1.95, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.clockFace}><cylinderGeometry args={[0.15, 0.15, 0.03, 28]} /></mesh>
        <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={m.dark}><torusGeometry args={[0.15, 0.015, 8, 28]} /></mesh>
        <B p={[0, 0.05, 0.025]} s={[0.012, 0.1, 0.006]} m={m.dark} cast={false} />
        <B p={[0.035, 0, 0.025]} s={[0.07, 0.012, 0.006]} m={m.dark} cast={false} />
      </group>
      <B p={[-2.19, 1.5, 0.4]} s={[0.02, 0.5, 0.65]} m={m.wood} cast={false} />
      <mesh position={[-2.175, 1.5, 0.4]} rotation={[0, Math.PI / 2, 0]} material={m.sky}><planeGeometry args={[0.55, 0.4]} /></mesh>
      <Plant p={[-1.95, 0, 1.4]} s={2.2} />
      {/* round table with a cloth, a plate of rice balls, flowers; chairs */}
      <group position={[-0.2, 0, -0.35]}>
        <mesh position={[0, 0.52, 0]} material={m.wood} castShadow receiveShadow><cylinderGeometry args={[0.45, 0.45, 0.04, 40]} /></mesh>
        <mesh position={[0, 0.535, 0]} material={m.cloth} receiveShadow><cylinderGeometry args={[0.38, 0.38, 0.01, 40]} /></mesh>
        <mesh position={[0, 0.26, 0]} material={m.wood} castShadow><cylinderGeometry args={[0.05, 0.08, 0.5, 14]} /></mesh>
        <mesh position={[0, 0.02, 0]} material={m.wood}><cylinderGeometry args={[0.22, 0.24, 0.04, 24]} /></mesh>
        <mesh position={[0.12, 0.55, 0.05]} material={m.plate} castShadow><cylinderGeometry args={[0.12, 0.1, 0.02, 24]} /></mesh>
        {[[0.09, 0.03], [0.16, 0.08], [0.1, 0.1]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.585, z]} scale={[1, 0.8, 0.6]} rotation={[0, i, 0]} material={m.rice} castShadow><sphereGeometry args={[0.04, 12, 10]} /></mesh>
        ))}
        <mesh position={[-0.15, 0.6, -0.12]} material={m.plate} castShadow><cylinderGeometry args={[0.035, 0.045, 0.13, 14]} /></mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-0.15 + Math.sin(i * 1.6) * 0.035, 0.7 + (i % 2) * 0.03, -0.12 + Math.cos(i * 1.6) * 0.035]} material={m.flower}><sphereGeometry args={[0.028, 10, 8]} /></mesh>
        ))}
      </group>
      <Chair p={[-0.25, 0, -0.95]} ry={0.1} m={m.wood} />
      <Chair p={[-1.05, 0, -0.4]} ry={1.3} m={m.wood} />
      {/* pendant lamp over the table */}
      <group position={[-0.2, 2.0, -0.35]}>
        <mesh position={[0, 0.35, 0]} material={m.dark}><cylinderGeometry args={[0.006, 0.006, 0.7, 6]} /></mesh>
        <mesh material={m.shade} castShadow><coneGeometry args={[0.22, 0.18, 28, 1, true]} /></mesh>
        <mesh position={[0, -0.06, 0]} material={m.bulb}><sphereGeometry args={[0.05, 14, 10]} /></mesh>
      </group>
    </>
  );
};

export const KitchenLights: React.FC = () => {
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffb27a', 3.4);
    l.position.set(-1.4, 2.6, -5);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 0.5; sc.far = 14;
    l.shadow.bias = -0.0005;
    l.shadow.radius = 4;
    l.target.position.set(0, 0, 1);
    return l;
  }, []);
  return (
    <>
      <hemisphereLight args={['#ffe0c8', '#6a4050', 0.75]} />
      <primitive object={sun} />
      <primitive object={sun.target} />
      <pointLight position={[-0.2, 1.88, -0.35]} intensity={2.4} distance={4} decay={1.5} color="#ffd8a0" castShadow />
      <pointLight position={[1.2, 1.4, 1.6]} intensity={0.9} distance={5} decay={1.5} color="#c8a8e8" />
      <pointLight position={[-0.6, 1.3, -1.2]} intensity={0.8} distance={2.5} decay={2} color="#ffb070" />
    </>
  );
};
