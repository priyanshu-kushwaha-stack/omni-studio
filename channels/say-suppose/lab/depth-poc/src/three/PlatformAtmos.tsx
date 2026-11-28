// Reflections and light on the sunset platform (owner, 2026-11-28). A low-resolution mirror sits just under the
// floor, and the floor tiles are slightly see-through, so the sky, the lit train windows and the figures show as soft
// reflections. Sun shafts run in through the back window and the open end, with a warm haze where the sun enters.
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {canvasTex, type V3} from './setParts';

// bright at the sun end (left of the canvas), fading out along the shaft, with soft top and bottom edges
const shaftTex = () =>
  canvasTex(256, 64, (g) => {
    const s = g.createLinearGradient(256, 0, 0, 0);
    s.addColorStop(0, 'rgba(255,205,150,1)');
    s.addColorStop(0.5, 'rgba(255,190,140,.45)');
    s.addColorStop(1, 'rgba(255,180,130,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 64);
    const e = g.createLinearGradient(0, 0, 0, 64);
    e.addColorStop(0, 'rgba(0,0,0,1)');
    e.addColorStop(0.25, 'rgba(0,0,0,0)');
    e.addColorStop(0.75, 'rgba(0,0,0,0)');
    e.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = e;
    g.fillRect(0, 0, 256, 64);
  });

const hazeTex = () =>
  canvasTex(256, 256, (g) => {
    const s = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    s.addColorStop(0, 'rgba(255,200,150,.9)');
    s.addColorStop(0.5, 'rgba(255,180,140,.3)');
    s.addColorStop(1, 'rgba(255,170,130,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, 256, 256);
  });

const glow = (map: THREE.Texture, opacity: number) =>
  new THREE.MeshBasicMaterial({map, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false});

// a shaft lying along the platform (-z is the sun end), tilted down toward the camera side
const Shaft: React.FC<{p: V3; len: number; h: number; tilt: number; m: THREE.Material}> = ({p, len, h, tilt, m}) => (
  <group position={p} rotation={[0, Math.PI / 2, 0]}>
    {[0, Math.PI / 2].map((roll) => (
      <mesh key={roll} rotation={[roll, 0, tilt]} material={m}>
        <planeGeometry args={[len, h]} />
      </mesh>
    ))}
  </group>
);

export const PlatformAtmos: React.FC = () => {
  const mirror = useMemo(() => {
    const r = new Reflector(new THREE.PlaneGeometry(4.3, 60), {color: 0xb8a8b0, textureWidth: 640, textureHeight: 360, clipBias: 0.003});
    r.rotation.x = -Math.PI / 2;
    r.position.set(-0.65, -0.002, -20);
    return r;
  }, []);
  const m = useMemo(() => {
    const shaft = shaftTex(), haze = hazeTex();
    return {window: glow(shaft, 0.55), open: glow(shaft, 0.32), haze: glow(haze, 0.55), hazeSoft: glow(haze, 0.35)};
  }, []);
  return (
    <>
      <primitive object={mirror} />
      {/* shafts through the two panes of the back window, and a wide one from the open end */}
      <Shaft p={[-1.4, 1.55, -4.1]} len={3} h={0.9} tilt={0.22} m={m.window} />
      <Shaft p={[-0.8, 1.55, -4.1]} len={3} h={0.9} tilt={0.22} m={m.window} />
      <Shaft p={[0.55, 1.4, -3.2]} len={6.5} h={1.6} tilt={0.12} m={m.open} />
      {/* warm haze where the sun comes in */}
      <mesh position={[-1.1, 1.9, -5.3]} material={m.haze}><planeGeometry args={[2.2, 2.6]} /></mesh>
      <mesh position={[0.6, 1.5, -6.5]} material={m.hazeSoft}><planeGeometry args={[3.2, 3.2]} /></mesh>
    </>
  );
};

// warm pools under the ceiling panels: spotlights straight down with a wide soft edge
export const CeilingPools: React.FC<{zs: number[]}> = ({zs}) => {
  const spots = useMemo(
    () =>
      zs.map((z) => {
        const s = new THREE.SpotLight('#ffd2a0', 22, 7, 0.6, 0.85, 1.4);
        s.position.set(-0.7, 3.5, z);
        s.target.position.set(-0.7, 0, z + 0.2);
        return s;
      }),
    [zs.join(',')],
  );
  return (
    <>
      {spots.map((s, i) => (
        <React.Fragment key={i}>
          <primitive object={s} />
          <primitive object={s.target} />
        </React.Fragment>
      ))}
    </>
  );
};

// The low sun, seen through the back window from every shot. It is the source for the god-ray post effect: the
// window frame, the walls and the figures block it, so crisp rays stream past their edges toward the camera.
export const makeSun = () => {
  const s = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 16), new THREE.MeshBasicMaterial({color: '#fff0c8', fog: false, toneMapped: false}));
  s.position.set(-7, 7.5, -40);
  return s;
};
