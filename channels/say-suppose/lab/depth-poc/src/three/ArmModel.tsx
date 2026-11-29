// The "only the muscle" beat of the cold open: a stylised forearm floating in a dark night space. Bone, two tendons
// each end, a striped red muscle belly that pulls (shortens and bulges, glowing harder), a see-through skin shell and a
// yellow nerve. `focus` picks which part is lit; the others fade back. Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex} from './setParts';

export type ArmFocus = 'muscle' | 'bone' | 'tendon' | 'skin' | 'all';

const muscleTex = () =>
  canvasTex(256, 64, (g) => {
    g.fillStyle = '#d8283e';
    g.fillRect(0, 0, 256, 64);
    for (let y = 0; y < 64; y += 4) {
      g.fillStyle = y % 8 ? 'rgba(255,140,150,.35)' : 'rgba(120,0,20,.3)';
      g.fillRect(0, y, 256, 2);
    }
  });

const backTex = () =>
  canvasTex(512, 288, (g) => {
    const s = g.createRadialGradient(256, 150, 10, 256, 150, 300);
    s.addColorStop(0, '#3a2a5a');
    s.addColorStop(0.6, '#1c1634');
    s.addColorStop(1, '#0e0b1c');
    g.fillStyle = s;
    g.fillRect(0, 0, 512, 288);
    for (let i = 0; i < 120; i++) {
      const x = (i * 9301 + 49297) % 512, y = (i * 233 + 17) % 288;
      g.fillStyle = `rgba(255,230,200,${0.15 + ((i * 7) % 10) / 25})`;
      g.fillRect(x, y, 1.6, 1.6);
    }
  });

// spindle muscle belly along x, from -L/2 to L/2
const bellyGeo = (L: number, r: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(new THREE.Vector2(0.035 + r * Math.pow(Math.sin(Math.PI * t), 0.9), (t - 0.5) * L));
  }
  const g = new THREE.LatheGeometry(pts, 40);
  g.rotateZ(-Math.PI / 2);
  return g;
};

// `tear` (0..1): the front tendon at the wrist end lets go of the bone and springs back toward the muscle, red
export const ArmModel: React.FC<{focus: ArmFocus; pull: number; t: number; tear?: number}> = ({focus, pull, t, tear = 0}) => {
  const m = useMemo(
    () => ({
      bone: new THREE.MeshStandardMaterial({color: '#f6ecda', roughness: 0.35, emissive: '#fff4e0', emissiveIntensity: 0.1, transparent: true}),
      tendon: new THREE.MeshStandardMaterial({color: '#fff6e6', roughness: 0.2, metalness: 0.1, emissive: '#ffe8c8', emissiveIntensity: 0.1, transparent: true}),
      muscle: new THREE.MeshStandardMaterial({color: '#ffffff', map: muscleTex(), roughness: 0.4, emissive: '#ff2a40', emissiveIntensity: 0.2, transparent: true}),
      skin: new THREE.MeshStandardMaterial({color: '#ffc8a8', roughness: 0.3, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide}),
      nerve: new THREE.MeshStandardMaterial({color: '#ffe06a', emissive: '#ffd040', emissiveIntensity: 0.6, transparent: true}),
      torn: new THREE.MeshStandardMaterial({color: '#ff4a5a', roughness: 0.3, emissive: '#ff2030', emissiveIntensity: 1.4}),
      back: new THREE.MeshBasicMaterial({map: backTex(), toneMapped: false}),
      belly: bellyGeo(0.95, 0.19),
      nerveGeo: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(Array.from({length: 9}, (_, i) => new THREE.Vector3(-0.75 + i * 0.19, 0.24 + Math.sin(i * 1.4) * 0.025, 0.1 + Math.cos(i * 1.1) * 0.03))),
        80, 0.008, 6, false,
      ),
    }),
    [],
  );
  const lit = (part: ArmFocus) => focus === 'all' || focus === part;
  // non-focus parts fade back; the muscle goes see-through when the bone or tendons are the subject
  m.bone.opacity = lit('bone') ? 1 : 0.55;
  m.bone.emissiveIntensity = focus === 'bone' ? 0.55 + 0.1 * Math.sin(t * 6) : 0.1;
  m.tendon.opacity = lit('tendon') ? 1 : 0.55;
  m.tendon.emissiveIntensity = focus === 'tendon' ? 0.7 + 0.1 * Math.sin(t * 6) : 0.1;
  m.muscle.opacity = focus === 'bone' || focus === 'tendon' ? 0.2 : focus === 'skin' ? 0.55 : 1;
  m.muscle.emissiveIntensity = 0.15 + 1.4 * pull;
  m.skin.opacity = focus === 'skin' ? 0.32 : 0.1;
  m.nerve.opacity = focus === 'skin' || focus === 'all' ? 1 : 0.35;
  m.nerve.emissiveIntensity = focus === 'skin' ? 1.4 : 0.5;
  const sx = 1 - 0.1 * pull, sr = 1 + 0.28 * pull;
  return (
    <>
      <color attach="background" args={['#120e22']} />
      <mesh position={[0, 0, -4]} material={m.back}>
        <planeGeometry args={[16, 9]} />
      </mesh>
      <hemisphereLight args={['#c8b8ff', '#2a1830', 0.6]} />
      <directionalLight position={[1, 3, 2]} intensity={2.4} color="#ffd8b8" />
      <pointLight position={[-1.5, 0.5, -1]} intensity={3} distance={6} color="#7aa8ff" />
      <pointLight position={[0, 0.2, 0.7]} intensity={0.6 + 2.5 * pull} distance={2} color="#ff4050" />
      <group rotation={[0.1, -0.25, 0.05]}>
        {/* bone with knobbly ends */}
        <mesh material={m.bone} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.07, 1.5, 20]} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.78, 0, 0]}>
            <mesh material={m.bone} position={[0, 0.04, 0.03]}><sphereGeometry args={[0.1, 20, 14]} /></mesh>
            <mesh material={m.bone} position={[0, -0.04, -0.04]}><sphereGeometry args={[0.09, 20, 14]} /></mesh>
          </group>
        ))}
        {/* muscle belly: shortens and bulges as it pulls */}
        <group position={[-0.03, 0.03, 0]} scale={[sx, sr, sr]}>
          <mesh geometry={m.belly} material={m.muscle} />
        </group>
        {/* tendons from the muscle ends to the bone ends */}
        {[-1, 1].map((s) =>
          [-0.03, 0.04].map((z) => {
            const torn = tear > 0 && s > 0 && z > 0;
            const x0 = s * 0.47 * sx - 0.03, x1 = torn ? 0.74 - 0.2 * tear : s * 0.74, len = Math.abs(x1 - x0);
            return (
              <group key={`${s}${z}`}>
                <mesh material={torn ? m.torn : m.tendon} position={[(x0 + x1) / 2, 0.035 + (torn ? 0.04 * tear : 0), z + (torn ? 0.03 * tear : 0)]} rotation={[0, 0, Math.PI / 2 + (torn ? 0.15 * tear : 0)]}>
                  <cylinderGeometry args={[0.022, 0.03, len, 10]} />
                </mesh>
                {torn && <mesh material={m.torn} position={[x1, 0.035 + 0.06 * tear, z + 0.03 * tear]} scale={[1.2, 0.8, 1.2]}><sphereGeometry args={[0.03, 10, 8]} /></mesh>}
              </group>
            );
          }),
        )}
        <mesh geometry={m.nerveGeo} material={m.nerve} />
        {/* skin shell */}
        <mesh material={m.skin} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.3, 1.35, 8, 32]} />
        </mesh>
      </group>
    </>
  );
};

// label anchors in the model's frame (before the group's tilt is applied by the caller's projection)
export const ARM_ANCHORS: Record<string, [number, number, number]> = {
  muscle: [-0.05, 0.24, 0.05],
  bone: [0.8, 0.12, 0.03],
  tendon: [0.6, 0.06, 0.04],
  skin: [-0.45, 0.3, 0.12],
  nerve: [0.15, 0.27, 0.11],
};
export const ARM_TILT = new THREE.Euler(0.1, -0.25, 0.05);
