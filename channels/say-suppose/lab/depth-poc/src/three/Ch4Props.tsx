// Props for chapter 4, the cost: a leg with the calf muscle and heel tendon, a hip where a muscle pulls a chip of bone
// off (both in the arm's night space), the tendon sensors on the arm, and a shirt front for the button close-up.
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {R, canvasTex, std, type V3} from './setParts';

const nightTex = () =>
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

const muscleTex = () =>
  canvasTex(256, 64, (g) => {
    g.fillStyle = '#d8283e';
    g.fillRect(0, 0, 256, 64);
    for (let y = 0; y < 64; y += 4) {
      g.fillStyle = y % 8 ? 'rgba(255,140,150,.35)' : 'rgba(120,0,20,.3)';
      g.fillRect(0, y, 256, 2);
    }
  });

// spindle belly along y, from -L/2 to L/2
const belly = (L: number, r: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    pts.push(new THREE.Vector2(0.02 + r * Math.pow(Math.sin(Math.PI * u), 0.9), (u - 0.5) * L));
  }
  return new THREE.LatheGeometry(pts, 32);
};

const useAnatomy = () =>
  useMemo(
    () => ({
      back: new THREE.MeshBasicMaterial({map: nightTex(), toneMapped: false}),
      bone: std('#f6ecda', 0.35, {emissive: '#fff4e0', emissiveIntensity: 0.12}),
      muscle: new THREE.MeshStandardMaterial({color: '#ffffff', map: muscleTex(), roughness: 0.4, emissive: '#ff2a40', emissiveIntensity: 0.3}),
      tendon: std('#fff6e6', 0.2, {emissive: '#ffe8c8', emissiveIntensity: 0.15}),
      skin: new THREE.MeshStandardMaterial({color: '#ffc8a8', roughness: 0.3, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide}),
    }),
    [],
  );

const NightRoom: React.FC<{m: ReturnType<typeof useAnatomy>; hot: number}> = ({m, hot}) => (
  <>
    <color attach="background" args={['#120e22']} />
    <mesh position={[0, 0, -4]} material={m.back}><planeGeometry args={[24, 13.5]} /></mesh>
    <hemisphereLight args={['#c8b8ff', '#2a1830', 0.6]} />
    <directionalLight position={[1, 3, 2]} intensity={2.4} color="#ffd8b8" />
    <pointLight position={[-1.5, 0.5, -1]} intensity={3} distance={6} color="#7aa8ff" />
    <pointLight position={[0, 0.3, 0.8]} intensity={0.5 + 2.5 * hot} distance={2.2} color="#ff4050" />
  </>
);

// The lower leg, side on, toes to +x: shin bone, heel bone, the calf muscle behind the shin, the heel (Achilles)
// tendon from the calf down to the heel. `pull` shortens and bulges the calf; `strain` heats the tendon red.
export const LegModel: React.FC<{pull: number; strain: number; t: number}> = ({pull, strain, t}) => {
  const m = useAnatomy();
  const geo = useMemo(() => belly(0.5, 0.11), []);
  m.muscle.emissiveIntensity = 0.3 + 1.3 * pull;
  m.tendon.color.set(new THREE.Color('#fff6e6').lerp(new THREE.Color('#ff3a4a'), strain));
  m.tendon.emissive.set(new THREE.Color('#ffe8c8').lerp(new THREE.Color('#ff2030'), strain));
  m.tendon.emissiveIntensity = 0.15 + 1.2 * strain * (0.85 + 0.15 * Math.sin(t * 20));
  const sy = 1 - 0.12 * pull, sr = 1 + 0.3 * pull;
  const calfLow = 0.78 - 0.25 * sy; // bottom of the belly
  const tendonLen = calfLow - 0.1;
  return (
    <>
      <NightRoom m={m} hot={strain} />
      <group position={[0, -0.5, 0]} rotation={[0, -0.35, 0]}>
        {/* shin bone and knee end */}
        <mesh position={[0.02, 0.55, 0]} material={m.bone}><cylinderGeometry args={[0.045, 0.05, 0.85, 16]} /></mesh>
        <mesh position={[0.02, 1.0, 0]} material={m.bone}><sphereGeometry args={[0.08, 16, 12]} /></mesh>
        {/* ankle, heel bone, foot */}
        <mesh position={[0.02, 0.1, 0]} material={m.bone}><sphereGeometry args={[0.06, 16, 12]} /></mesh>
        <R p={[-0.06, 0.05, 0]} s={[0.16, 0.1, 0.1]} m={m.bone} rad={0.045} />
        <R p={[0.2, 0.04, 0]} s={[0.34, 0.05, 0.12]} m={m.bone} rad={0.02} r={[0, 0, -0.12]} />
        {/* calf belly behind the shin */}
        <group position={[-0.1, 0.78, 0]} scale={[sr, sy, sr]}>
          <mesh geometry={geo} material={m.muscle} />
        </group>
        {/* heel tendon: from the calf's lower end to the back of the heel bone */}
        <mesh position={[-0.12, 0.1 + tendonLen / 2, 0]} material={m.tendon}><cylinderGeometry args={[0.018, 0.026, tendonLen, 12]} /></mesh>
        <mesh position={[0, 0.55, 0]} material={m.skin}><capsuleGeometry args={[0.17, 0.75, 8, 24]} /></mesh>
      </group>
    </>
  );
};
// label anchors for the leg (world space)
export const LEG_ANCHORS: Record<string, V3> = {tendon: [-0.11, -0.2, 0.04], calf: [-0.09, 0.28, 0.04]};

// The hip, front three-quarter: a pelvis wing, the thigh bone, a muscle from the thigh up to the front of the hip.
// `chip` (0..1): the muscle tears a chip of bone off its anchor and it flies down along the muscle.
export const HipModel: React.FC<{chip: number; t: number}> = ({chip, t}) => {
  const m = useAnatomy();
  const geo = useMemo(() => belly(0.62, 0.07), []);
  const wing = useMemo(() => {
    const g = new THREE.SphereGeometry(0.34, 32, 20, 0, Math.PI * 1.2, 0, Math.PI * 0.7);
    g.scale(1, 0.85, 0.35);
    return g;
  }, []);
  const anchor = new THREE.Vector3(0.18, 0.28, 0.12);
  const low = new THREE.Vector3(0.05, -0.55, 0.15);
  const dir = low.clone().sub(anchor).normalize();
  const fly = anchor.clone().add(dir.clone().multiplyScalar(0.35 * chip)).add(new THREE.Vector3(0.12 * chip, 0, 0.1 * chip));
  const top = chip > 0 ? fly : anchor;
  const mid = top.clone().add(low).multiplyScalar(0.5);
  const len = top.distanceTo(low) - 0.08;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(low).normalize());
  m.muscle.emissiveIntensity = 0.6 + 1.2 * (chip > 0 ? 1 - chip : 0.8 + 0.2 * Math.sin(t * 9));
  return (
    <>
      <NightRoom m={m} hot={chip > 0 ? 1 - chip : 0.4} />
      <group rotation={[0.1, -0.5, 0]}>
        <mesh position={[0, 0.15, 0]} rotation={[0, -0.6, 0]} material={m.bone}><primitive object={wing} attach="geometry" /></mesh>
        <mesh position={[-0.05, -0.05, 0.02]} material={m.bone}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
        <mesh position={[0.0, -0.45, 0.04]} rotation={[0, 0, 0.12]} material={m.bone}><cylinderGeometry args={[0.045, 0.05, 0.8, 16]} /></mesh>
        {/* the bony knob the muscle hangs from, and the chip that comes away with it */}
        <mesh position={top.toArray() as V3} material={m.bone}><sphereGeometry args={[0.04, 12, 10]} /></mesh>
        {chip > 0 && <mesh position={anchor.toArray() as V3} material={m.tendon}><sphereGeometry args={[0.028, 10, 8]} /></mesh>}
        <mesh position={mid.toArray() as V3} quaternion={q} scale={[1, len / 0.62, 1]} material={m.muscle}><primitive object={geo} attach="geometry" /></mesh>
      </group>
    </>
  );
};
export const HIP_CHIP: V3 = [0.18, 0.28, 0.12];

// tendon sensors on the arm (in the arm model's own frame): four glowing beads on the tendons
export const ARM_SENSORS: V3[] = [[-0.6, 0.06, 0.06], [-0.62, 0.05, -0.02], [0.6, 0.06, 0.06], [0.62, 0.05, -0.02]];
export const Sensors: React.FC<{glow: number; tilt: THREE.Euler}> = ({glow, tilt}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: '#7affd0', toneMapped: false, transparent: true}), []);
  mat.opacity = 0.25 + 0.75 * glow;
  return (
    <group rotation={tilt}>
      {ARM_SENSORS.map((p, i) => (
        <mesh key={i} position={p} material={mat} scale={0.8 + 0.6 * glow}><sphereGeometry args={[0.022, 12, 10]} /></mesh>
      ))}
    </group>
  );
};

// a shirt front, facing +z, with a button placket; `pop` (0..1) sends the top button flying off
export const ShirtFront: React.FC<{p: V3; pop: number; s?: number}> = ({p, pop, s = 1}) => {
  const m = useMemo(() => ({cloth: std('#f6f4ee', 0.85), placket: std('#ebe8e0', 0.85), button: std('#8a90a8', 0.4), hole: std('#2a2630', 0.6)}), []);
  return (
    <group position={p} scale={s}>
      <R p={[-0.08, 0, 0]} s={[0.2, 0.42, 0.03]} m={m.cloth} rad={0.012} />
      <R p={[0.09, 0.0, 0.004]} s={[0.18, 0.42, 0.03]} m={m.cloth} rad={0.012} r={[0, 0.06, 0]} />
      <R p={[0.0, 0, 0.018]} s={[0.035, 0.42, 0.01]} m={m.placket} rad={0.004} />
      {[0.14, 0.02, -0.1].map((y, i) => (
        <group key={y}>
          <mesh position={[-0.035, y, 0.022]} rotation={[0, 0, Math.PI / 2]} material={m.hole}><capsuleGeometry args={[0.004, 0.018, 4, 8]} /></mesh>
          {(i > 0 || pop <= 0) && <mesh position={[0, y, 0.025]} rotation={[Math.PI / 2, 0, 0]} material={m.button}><cylinderGeometry args={[0.011, 0.011, 0.005, 14]} /></mesh>}
        </group>
      ))}
      {pop > 0 && (
        <mesh position={[0.18 * pop, 0.14 + 0.12 * pop - 0.25 * pop * pop, 0.025 + 0.15 * pop]} rotation={[Math.PI / 2 + 8 * pop, 3 * pop, 0]} material={m.button}><cylinderGeometry args={[0.011, 0.011, 0.005, 14]} /></mesh>
      )}
    </group>
  );
};
