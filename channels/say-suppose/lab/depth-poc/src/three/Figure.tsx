// One parametric figure in the benchmark style (option E, v2). Glossy black sphere head with no mouth; every
// expression is in the eyes (oval, wide, narrow, angry, happy, blink, lashes and blush as options). Hair from a small
// library, a capsule body in clothes with shape (collar or hood, cuffs, pockets, buttons), mitten hands with a thumb,
// thin legs and shoes, and a thin warm glow around the silhouette. A character is a short Look spec.
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Jar, RiceBall} from './PilotProps';

export type V3 = [number, number, number];
export type Eyes = 'open' | 'happy' | 'angry' | 'narrow' | 'wide';
export type Pose = {
  eyes: Eyes; blink?: number; tilt?: number; turn?: number; nod?: number;
  armL?: number; armR?: number; foreL?: number; foreR?: number; swingL?: number; swingR?: number;
  breathe?: number; look?: [number, number]; lean?: number;
  // legs: hip swing (negative = thigh forward), knee bend (positive = shin back), body bob, and the seat height in
  // metres when sitting (the body drops so the coat rests on the seat)
  hipL?: number; hipR?: number; kneeL?: number; kneeR?: number; bob?: number; seat?: number;
  // hands: a shape per hand, and what each hand holds (a held prop closes the hand around it)
  handL?: Hand; handR?: Hand; holdL?: Prop; holdR?: Prop;
};
export type Hand = 'open' | 'fist' | 'point' | 'thumb';
export type Prop = 'phone' | 'cup' | 'ticket' | 'jar' | 'rice' | 'ball' | 'cane' | 'dumbbell';

// A walk cycle at a given time: about 1.7 steps a second and 0.8 m/s for these figures, so move the figure 0.8 m per
// second along the way it faces. Arms swing against the legs, the body bobs at each step and leans in a little.
export const walkCycle = (t: number, rate = 1.7, amp = 1): Partial<Pose> => {
  const ph = t * rate * Math.PI, sn = Math.sin(ph), cs = Math.cos(ph);
  return {
    hipL: -0.42 * amp * sn, hipR: 0.42 * amp * sn,
    kneeL: 0.12 + 0.75 * amp * Math.max(0, cs), kneeR: 0.12 + 0.75 * amp * Math.max(0, -cs),
    swingL: 0.38 * amp * sn, swingR: -0.38 * amp * sn, foreL: -0.35, foreR: -0.35, armL: 0.04, armR: 0.04,
    bob: -0.022 * Math.abs(sn), lean: 0.06,
  };
};

// Sitting: thighs level, shins down, a slight lean back, hands resting on the lap. Pass the seat height with it.
export const SIT: Partial<Pose> = {hipL: -1.5, hipR: -1.5, kneeL: 1.5, kneeR: 1.5, lean: -0.06, armL: -0.06, armR: -0.06, swingL: -0.4, swingR: -0.4, foreL: -0.8, foreR: -0.8};
export type Look = {
  coat: string; coatTrim?: string; trousers: string; shoes: string; h: number;
  hair: 'messy' | 'bun' | 'short' | 'long' | 'cap' | 'swoop' | 'curly' | 'beanie'; hairColor: string; hat?: string;
  scarf?: string; skirt?: string; glasses?: string; lashes?: boolean; blush?: boolean; buttons?: string; collar?: boolean; hood?: boolean; pockets?: boolean; socks?: string;
  strings?: string; backpack?: string; sole?: string;
};

const R = 0.21;
const std = (color: string, roughness = 0.8, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness, ...extra});
const SHARED = {
  head: std('#121016', 0.28, {metalness: 0.08}),
  eye: new THREE.MeshBasicMaterial({color: '#fdf8ef'}),
  hand: std('#19151b', 0.45),
  glow: new THREE.MeshBasicMaterial({color: '#ffd2a0', transparent: true, opacity: 0.3, side: THREE.BackSide, depthWrite: false}),
  blush: new THREE.MeshBasicMaterial({color: '#e8798a', transparent: true, opacity: 0.55}),
};

const Eye: React.FC<{side: -1 | 1; pose: Pose; lashes?: boolean}> = ({side, pose, lashes}) => {
  const look = pose.look ?? [0, 0];
  const x = side * 0.078 + look[0] * 0.018, y = -0.004 + look[1] * 0.014;
  const blink = pose.blink ?? 0;
  const e = pose.eyes;
  return (
    <group position={[x, y, R * 0.935]} rotation={[0, side * 0.36, 0]}>
      {e === 'happy' ? (
        <mesh position={[0, -0.006, 0]} material={SHARED.eye}>
          <torusGeometry args={[0.034, 0.009, 8, 20, Math.PI]} />
        </mesh>
      ) : (
        <>
          <mesh scale={[0.036 * (e === 'wide' ? 1.12 : 1), 0.054 * (e === 'narrow' ? 0.32 : e === 'wide' ? 1.22 : 1) * Math.max(0.07, 1 - blink), 0.012]} material={SHARED.eye}>
            <sphereGeometry args={[1, 20, 14]} />
          </mesh>
          {e === 'angry' && (
            <mesh position={[side * -0.01, 0.043, 0.006]} rotation={[0, 0, side * 0.5]} material={SHARED.head}>
              <boxGeometry args={[0.1, 0.046, 0.02]} />
            </mesh>
          )}
        </>
      )}
      {lashes && e !== 'happy' &&
        [-1, 0, 1].map((k) => (
          <mesh key={k} position={[side * 0.012 + k * 0.016, 0.058 * (e === 'narrow' ? 0.4 : 1), 0.004]} rotation={[0, 0, -k * 0.35 - side * 0.25]} material={SHARED.eye}>
            <boxGeometry args={[0.006, 0.026, 0.004]} />
          </mesh>
        ))}
    </group>
  );
};

const Hair: React.FC<{look: Look; m: THREE.Material}> = ({look, m}) => {
  const cap = (theta: number, sx = 1.06, y = 0.02) => (
    <mesh position={[0, y, -0.012]} scale={[sx, 1, sx]} material={m} castShadow>
      <sphereGeometry args={[R, 36, 18, 0, Math.PI * 2, 0, Math.PI * theta]} />
    </mesh>
  );
  if (look.hair === 'messy') {
    const tufts: number[][] = [[-0.13, 0.13, 0.11, 0.8], [-0.06, 0.18, 0.14, 0.35], [0.03, 0.19, 0.145, -0.1], [0.11, 0.155, 0.12, -0.6], [0.15, 0.1, 0.05, -1.0], [-0.16, 0.1, 0.03, 1.0], [0.07, 0.21, 0.02, -0.4], [-0.07, 0.21, 0.0, 0.4], [0, 0.2, -0.11, 0], [0.12, 0.15, -0.1, -0.6], [-0.12, 0.15, -0.1, 0.6]];
    return (
      <group>
        {cap(0.34)}
        {tufts.map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0.9, 0, r]} scale={[1, 1.5, 0.8]} material={m} castShadow>
            <sphereGeometry args={[0.055, 12, 10]} />
          </mesh>
        ))}
      </group>
    );
  }
  if (look.hair === 'bun') {
    return (
      <group>
        {cap(0.44, 1.08, 0.025)}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.17, 0.03, -0.03]} scale={[0.7, 1, 1]} material={m} castShadow>
            <sphereGeometry args={[0.09, 16, 12]} />
          </mesh>
        ))}
        <mesh position={[0, 0.205, -0.1]} material={m} castShadow>
          <sphereGeometry args={[0.09, 18, 14]} />
        </mesh>
        <mesh position={[0, 0.16, -0.12]} rotation={[0.9, 0, 0]} material={m}>
          <torusGeometry args={[0.06, 0.018, 8, 18]} />
        </mesh>
      </group>
    );
  }
  if (look.hair === 'long') {
    return (
      <group>
        {cap(0.46, 1.08, 0.02)}
        <mesh position={[0, -0.14, -0.06]} scale={[1.1, 1.4, 0.8]} material={m} castShadow>
          <sphereGeometry args={[0.2, 20, 14, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7]} />
        </mesh>
      </group>
    );
  }
  if (look.hair === 'swoop') {
    // a clean cap with one big side-swept fringe and a tuft at the crown
    return (
      <group>
        {cap(0.36, 1.07, 0.02)}
        <mesh position={[0.06, 0.12, 0.13]} rotation={[0.6, 0.25, -0.5]} scale={[1.9, 0.7, 1.0]} material={m} castShadow>
          <sphereGeometry args={[0.105, 20, 14]} />
        </mesh>
        <mesh position={[-0.09, 0.16, 0.07]} rotation={[0.4, 0, 0.5]} scale={[1.2, 0.5, 0.9]} material={m} castShadow>
          <sphereGeometry args={[0.08, 16, 12]} />
        </mesh>
        <mesh position={[0.02, 0.22, -0.04]} rotation={[-0.4, 0, -0.3]} scale={[0.7, 1.2, 0.7]} material={m} castShadow>
          <coneGeometry args={[0.05, 0.12, 12]} />
        </mesh>
      </group>
    );
  }
  if (look.hair === 'curly') {
    const curls: number[][] = [];
    for (let i = 0; i < 26; i++) {
      const th = Math.acos(1 - (i + 0.5) / 26 * 1.15), ph = i * 2.399;
      curls.push([Math.sin(th) * Math.cos(ph) * R * 1.02, Math.cos(th) * R * 1.02 + 0.01, Math.sin(th) * Math.sin(ph) * R * 1.02 - 0.01]);
    }
    return (
      <group>
        {cap(0.42, 1.04, 0.02)}
        {curls.filter(([, , z], i) => z < R * 0.55 || i < 8).map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} material={m} castShadow>
            <sphereGeometry args={[0.048, 12, 10]} />
          </mesh>
        ))}
      </group>
    );
  }
  if (look.hair === 'beanie') {
    const hat = std(look.hat ?? '#d9a03a', 0.95);
    return (
      <group>
        <mesh position={[0, 0.03, -0.01]} scale={[1.1, 1.08, 1.1]} material={hat} castShadow>
          <sphereGeometry args={[R, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.43]} />
        </mesh>
        <mesh position={[0, 0.075, -0.01]} rotation={[Math.PI / 2 + 0.12, 0, 0]} material={hat} castShadow>
          <torusGeometry args={[R * 0.99, 0.035, 10, 36]} />
        </mesh>
        <mesh position={[0, 0.27, -0.03]} material={hat} castShadow>
          <sphereGeometry args={[0.055, 14, 10]} />
        </mesh>
        <mesh position={[-0.15, 0.04, 0.1]} rotation={[0.3, 0, 0.6]} scale={[1, 0.5, 0.6]} material={m}>
          <sphereGeometry args={[0.05, 12, 8]} />
        </mesh>
      </group>
    );
  }
  if (look.hair === 'cap') {
    return (
      <group>
        {cap(0.38, 1.08, 0.03)}
        <mesh position={[0, 0.07, 0.17]} rotation={[0.25, 0, 0]} material={m} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.015, 24, 1, false, -Math.PI / 2, Math.PI]} />
        </mesh>
      </group>
    );
  }
  return cap(0.32);
};

const PROP = {
  phoneBody: std('#ff5a6e', 0.4, {emissive: '#ff5a6e', emissiveIntensity: 0.15}),
  phoneScreen: new THREE.MeshStandardMaterial({color: '#9fd8ff', emissive: '#9fd8ff', emissiveIntensity: 0.9}),
  cup: std('#ffffff', 0.5, {emissive: '#ffffff', emissiveIntensity: 0.12}),
  sleeve: std('#c98a4a', 0.8),
  lid: std('#5a3a2a', 0.5),
  ticket: std('#ffd23a', 0.6, {emissive: '#ffd23a', emissiveIntensity: 0.2}),
  ball: std('#ff4a3a', 0.4, {emissive: '#ff3020', emissiveIntensity: 0.3}),
  cane: std('#8a4a2a', 0.45),
  bell: std('#3a3a44', 0.35, {metalness: 0.5}),
};

// What a hand holds, placed in the hand's frame: -y runs out past the knuckles, +z is "up" when the forearm is
// raised level in front of the body.
const Held: React.FC<{prop: Prop}> = ({prop}) => {
  if (prop === 'jar') return <Jar p={[0, -0.05, 0.05]} r={[Math.PI / 2, 0, 0]} s={1.15} />;
  if (prop === 'rice') return <RiceBall p={[0, -0.04, 0.045]} r={[-0.3, 0, 0]} s={1.1} />;
  if (prop === 'cane')
    return (
      <group position={[0, -0.03, 0.02]}>
        <mesh position={[0, -0.42, 0]} material={PROP.cane} castShadow><cylinderGeometry args={[0.011, 0.011, 0.84, 8]} /></mesh>
        <mesh position={[0, 0.0, 0.035]} rotation={[0, Math.PI / 2, 0]} material={PROP.cane}><torusGeometry args={[0.035, 0.011, 8, 12, Math.PI]} /></mesh>
      </group>
    );
  if (prop === 'dumbbell')
    return (
      <group position={[0, -0.04, 0.0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={PROP.bell} castShadow><cylinderGeometry args={[0.011, 0.011, 0.17, 8]} /></mesh>
        {[-0.075, 0.075].map((y) => <mesh key={y} position={[0, y, 0]} material={PROP.bell} castShadow><cylinderGeometry args={[0.032, 0.032, 0.035, 14]} /></mesh>)}
      </group>
    );
  if (prop === 'ball') return <mesh position={[0, -0.05, 0.03]} material={PROP.ball} castShadow><sphereGeometry args={[0.045, 16, 12]} /></mesh>;
  if (prop === 'phone')
    return (
      <group position={[0, -0.025, 0.03]}>
        <mesh material={PROP.phoneBody} castShadow>
          <boxGeometry args={[0.09, 0.016, 0.17]} />
        </mesh>
        <mesh position={[0, 0.0075, 0]} rotation={[-Math.PI / 2, 0, 0]} material={PROP.phoneScreen}>
          <planeGeometry args={[0.078, 0.15]} />
        </mesh>
      </group>
    );
  if (prop === 'cup')
    return (
      <group position={[0, -0.035, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={1.3}>
        <mesh material={PROP.cup} castShadow>
          <cylinderGeometry args={[0.042, 0.033, 0.13, 18]} />
        </mesh>
        <mesh position={[0, -0.005, 0]} material={PROP.sleeve}>
          <cylinderGeometry args={[0.0405, 0.036, 0.05, 18]} />
        </mesh>
        <mesh position={[0, 0.07, 0]} material={PROP.lid}>
          <cylinderGeometry args={[0.044, 0.044, 0.016, 18]} />
        </mesh>
      </group>
    );
  return (
    <mesh position={[0, -0.08, 0.03]} rotation={[0.2, 0, 0]} material={PROP.ticket} castShadow>
      <boxGeometry args={[0.08, 0.13, 0.006]} />
    </mesh>
  );
};

// Mitten hand with a thumb. 'fist' curls it smaller; 'point' adds a straight index finger; 'thumb' raises the thumb;
// holding a prop closes the hand around it.
const HandShape: React.FC<{side: -1 | 1; shape: Hand; hold?: Prop}> = ({side, shape, hold}) => {
  const closed = shape !== 'open' || !!hold;
  return (
    <group position={[0, -0.23, 0.005]}>
      <mesh scale={closed ? [0.92, 0.86, 0.95] : [1, 1.1, 0.75]} material={SHARED.hand} castShadow>
        <sphereGeometry args={[0.056, 14, 10]} />
      </mesh>
      {shape === 'thumb' ? (
        <mesh position={[-side * 0.03, 0.0, 0.065]} rotation={[Math.PI / 2, 0, 0]} material={SHARED.hand} castShadow>
          <capsuleGeometry args={[0.022, 0.06, 4, 8]} />
        </mesh>
      ) : (
        <mesh position={[-side * (closed ? 0.035 : 0.045), closed ? -0.01 : 0.01, closed ? 0.04 : 0.025]} scale={[0.6, 1, 0.6]} material={SHARED.hand}>
          <sphereGeometry args={[0.03, 10, 8]} />
        </mesh>
      )}
      {shape === 'point' && (
        <mesh position={[0, -0.09, 0.015]} rotation={[0.1, 0, 0]} material={SHARED.hand} castShadow>
          <capsuleGeometry args={[0.021, 0.095, 4, 8]} />
        </mesh>
      )}
      {hold && <Held prop={hold} />}
    </group>
  );
};

const Arm: React.FC<{side: -1 | 1; a: number; fore: number; swing: number; coat: THREE.Material; trim: THREE.Material; y: number; hand?: Hand; hold?: Prop}> = ({side, a, fore, swing, coat, trim, y, hand = 'open', hold}) => (
  <group position={[side * 0.2, y, 0]} rotation={[swing, 0, side * (0.1 + a)]}>
    <mesh position={[0, -0.12, 0]} material={coat} castShadow>
      <capsuleGeometry args={[0.055, 0.17, 4, 12]} />
    </mesh>
    <group position={[0, -0.24, 0]} rotation={[fore, 0, 0]}>
      <mesh position={[0, -0.095, 0]} material={coat} castShadow>
        <capsuleGeometry args={[0.05, 0.14, 4, 12]} />
      </mesh>
      <mesh position={[0, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]} material={trim}>
        <torusGeometry args={[0.045, 0.014, 8, 16]} />
      </mesh>
      <HandShape side={side} shape={hand} hold={hold} />
    </group>
  </group>
);

// A leg jointed at hip, knee and ankle. The foot counter-rotates so it stays level with the floor.
const Leg: React.FC<{side: -1 | 1; hip: number; knee: number; legY: number; r: number; leg: THREE.Material; shoe: THREE.Material; sole: THREE.Material}> = ({side, hip, knee, legY, r, leg, shoe, sole}) => {
  const ankle = 0.045, L1 = (legY - ankle) * 0.48, L2 = legY - ankle - L1;
  return (
    <group position={[side * 0.07, legY, 0]} rotation={[hip, 0, 0]}>
      <mesh position={[0, -L1 / 2, 0]} material={leg} castShadow>
        <capsuleGeometry args={[r, L1 - 0.02, 4, 10]} />
      </mesh>
      <group position={[0, -L1, 0]} rotation={[knee, 0, 0]}>
        <mesh position={[0, -L2 / 2, 0]} material={leg} castShadow>
          <capsuleGeometry args={[r * 0.94, L2 - 0.02, 4, 10]} />
        </mesh>
        <group position={[0, -L2, 0]} rotation={[-(hip + knee), 0, 0]}>
          <mesh position={[0, 0, 0.035]} scale={[1, 0.75, 1.55]} material={shoe} castShadow>
            <sphereGeometry args={[0.056, 14, 10]} />
          </mesh>
          <mesh position={[0, -0.033, 0.035]} scale={[1.05, 0.25, 1.6]} material={sole}>
            <sphereGeometry args={[0.056, 14, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// clothes glow a little in their own colour, so they stay bright under a warm, dim set (owner, 2026-11-28: bright clothes)
const cloth = (c: string, roughness: number) => std(c, roughness, {emissive: c, emissiveIntensity: 0.18});

export const Figure: React.FC<{look: Look; pose: Pose; p: V3; ry: number}> = ({look, pose, p, ry}) => {
  const m = useMemo(
    () => ({
      coat: cloth(look.coat, 0.85),
      trim: cloth(look.coatTrim ?? look.coat, 0.8),
      trousers: cloth(look.trousers, 0.85),
      shoes: std(look.shoes, 0.5),
      sole: std(look.sole ?? '#efe8de', 0.6),
      hair: std(look.hairColor, 0.65),
      scarf: cloth(look.scarf ?? '#000', 0.95),
      skirt: cloth(look.skirt ?? '#000', 0.85),
      glasses: std(look.glasses ?? '#c9933f', 0.3, {metalness: 0.7}),
      buttons: std(look.buttons ?? '#f0e6d6', 0.4),
      socks: std(look.socks ?? look.trousers, 0.85),
    }),
    [look],
  );
  const k = look.h / 1.45; // h is the figure's full height in metres-ish
  const br = pose.breathe ?? 0;
  // tall build (owner, 2026-11-28: 'tall characters a little'): longer legs and body, same head
  const legY = 0.54, torsoY = legY + 0.26, neckY = torsoY + 0.28, headY = neckY + R * 0.93;
  const skirt = !!look.skirt;
  // sitting drops the whole body so the bottom of the coat (0.06 under the hips) rests on the seat
  const drop = pose.seat !== undefined ? legY - (pose.seat / k + 0.06) : -(pose.bob ?? 0);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={k}>
     <group position={[0, -drop, 0]}>
      {[-1, 1].map((s) => (
        <Leg key={s} side={s as -1 | 1} hip={(s < 0 ? pose.hipL : pose.hipR) ?? 0} knee={(s < 0 ? pose.kneeL : pose.kneeR) ?? 0} legY={legY} r={skirt ? 0.034 : 0.05} leg={skirt ? m.socks : m.trousers} shoe={m.shoes} sole={m.sole} />
      ))}
      <group rotation={[pose.lean ?? 0, 0, 0]} scale={[1, 1 + br * 0.012, 1]}>
        {skirt && (
          <mesh position={[0, legY + 0.03, 0]} material={m.skirt} castShadow>
            <cylinderGeometry args={[0.16, 0.23, 0.3, 24]} />
          </mesh>
        )}
        <mesh position={[0, torsoY, 0]} material={m.coat} castShadow>
          <capsuleGeometry args={[0.18, 0.28, 8, 18]} />
        </mesh>
        <mesh position={[0, torsoY / 1.035, 0]} scale={1.035} material={SHARED.glow}>
          <capsuleGeometry args={[0.18, 0.28, 8, 18]} />
        </mesh>
        {/* hem and front placket give the coat a shape */}
        <mesh position={[0, torsoY - 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.trim}>
          <torusGeometry args={[0.165, 0.018, 8, 28]} />
        </mesh>
        <mesh position={[0, torsoY, 0.178]} material={m.trim}>
          <boxGeometry args={[0.022, 0.44, 0.01]} />
        </mesh>
        {look.buttons &&
          [0.12, 0.03, -0.06, -0.15].map((dy) => (
            <mesh key={dy} position={[0.03, torsoY + dy, 0.18]} material={m.buttons}>
              <sphereGeometry args={[0.014, 10, 8]} />
            </mesh>
          ))}
        {look.pockets &&
          [-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.1, torsoY - 0.11, 0.165]} rotation={[0, s * 0.45, 0]} material={m.trim}>
              <boxGeometry args={[0.075, 0.012, 0.012]} />
            </mesh>
          ))}
        {look.collar && !look.scarf && (
          <mesh position={[0, neckY - 0.03, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]} material={m.trim} castShadow>
            <torusGeometry args={[0.11, 0.035, 10, 24]} />
          </mesh>
        )}
        {look.hood && (
          <mesh position={[0, neckY - 0.01, -0.08]} rotation={[Math.PI / 2 - 0.5, 0, 0]} scale={[1, 1, 0.7]} material={m.coat} castShadow>
            <torusGeometry args={[0.13, 0.05, 10, 24]} />
          </mesh>
        )}
        {look.strings &&
          [-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.045, neckY - 0.13, 0.17]} rotation={[0.12, 0, s * 0.05]} material={std(look.strings!, 0.6)}>
              <cylinderGeometry args={[0.007, 0.007, 0.17, 6]} />
            </mesh>
          ))}
        {look.backpack && (
          <group position={[0, torsoY + 0.04, -0.2]}>
            <mesh scale={[1, 1.15, 0.6]} material={std(look.backpack, 0.8)} castShadow>
              <capsuleGeometry args={[0.13, 0.14, 6, 14]} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.1, 0.06, 0.13]} rotation={[0.25, 0, 0]} material={std(look.backpack!, 0.8)}>
                <boxGeometry args={[0.035, 0.36, 0.02]} />
              </mesh>
            ))}
          </group>
        )}
        {look.scarf && (
          <>
            <mesh position={[0, neckY - 0.025, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.scarf} castShadow>
              <torusGeometry args={[0.12, 0.055, 12, 24]} />
            </mesh>
            <mesh position={[0.07, neckY - 0.18, 0.17]} rotation={[0.18, 0.1, -0.1]} material={m.scarf} castShadow>
              <boxGeometry args={[0.075, 0.25, 0.035]} />
            </mesh>
            <mesh position={[0.075, neckY - 0.31, 0.188]} rotation={[0.18, 0.1, -0.1]} material={m.trim}>
              <boxGeometry args={[0.075, 0.02, 0.036]} />
            </mesh>
          </>
        )}
        <Arm side={-1} a={pose.armL ?? 0} fore={pose.foreL ?? 0} swing={pose.swingL ?? 0} coat={m.coat} trim={m.trim} y={torsoY + 0.19} hand={pose.handL} hold={pose.holdL} />
        <Arm side={1} a={pose.armR ?? 0} fore={pose.foreR ?? 0} swing={pose.swingR ?? 0} coat={m.coat} trim={m.trim} y={torsoY + 0.19} hand={pose.handR} hold={pose.holdR} />
        <group position={[0, headY, 0]} rotation={[pose.nod ?? 0, pose.turn ?? 0, pose.tilt ?? 0]}>
          <mesh material={SHARED.head} castShadow>
            <sphereGeometry args={[R, 48, 32]} />
          </mesh>
          <mesh material={SHARED.glow} scale={1.04}>
            <sphereGeometry args={[R, 32, 24]} />
          </mesh>
          <Eye side={-1} pose={pose} lashes={look.lashes} />
          <Eye side={1} pose={pose} lashes={look.lashes} />
          {look.blush &&
            [-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.105, -0.06, R * 0.86]} rotation={[0, s * 0.5, 0]} scale={[0.032, 0.018, 0.005]} material={SHARED.blush}>
                <sphereGeometry args={[1, 14, 10]} />
              </mesh>
            ))}
          <Hair look={look} m={m.hair} />
          {look.glasses &&
            [-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.078, -0.004, R * 0.985]} rotation={[0, s * 0.36, 0]} material={m.glasses}>
                <torusGeometry args={[0.06, 0.0065, 8, 28]} />
              </mesh>
            ))}
          {look.glasses && (
            <mesh position={[0, 0.0, R * 1.0]} material={m.glasses}>
              <boxGeometry args={[0.04, 0.008, 0.008]} />
            </mesh>
          )}
        </group>
      </group>
     </group>
    </group>
  );
};

// Lead-character options (owner, 2026-11-28: "change the main character, make it look like one").
export const LEADS: Record<string, Look> = {
  hoodie: {coat: '#18d4e0', coatTrim: '#10b0c0', trousers: '#3346a8', shoes: '#f2ede4', sole: '#ffffff', h: 1.5, hair: 'swoop', hairColor: '#8a5a34', hood: true, strings: '#f2ede4', pockets: true},
  scarfBright: {coat: '#e2a93a', coatTrim: '#c98f22', trousers: '#33363f', shoes: '#3a3438', sole: '#f2ede4', h: 1.5, hair: 'swoop', hairColor: '#6a4128', scarf: '#5fa23c', collar: true, pockets: true},
  beanie: {coat: '#e2683a', coatTrim: '#c9552c', trousers: '#2f3a4a', shoes: '#e9e4da', sole: '#ffffff', h: 1.5, hair: 'beanie', hairColor: '#3a2618', hat: '#f2c34a', hood: true, strings: '#f2ede4', backpack: '#3e6b8f'},
  curly: {coat: '#f4efe6', coatTrim: '#d8d0c2', trousers: '#4a5a8a', shoes: '#c94a3a', sole: '#ffffff', h: 1.5, hair: 'curly', hairColor: '#5a3622', scarf: '#d9534f', backpack: '#2f6a4a'},
};

export const LOOKS: Record<string, Look> = {
  scarf: {coat: '#36303a', coatTrim: '#2a252d', trousers: '#2a2830', shoes: '#3a3438', h: 1.5, hair: 'messy', hairColor: '#4a3122', scarf: '#64a03c', pockets: true},
  gran: {coat: '#ee4f93', coatTrim: '#cc3a78', trousers: '#2a2224', shoes: '#8a4a2a', h: 1.34, hair: 'bun', hairColor: '#c2bcba', skirt: '#f5b52e', glasses: '#e0a23a', lashes: true, blush: true, buttons: '#fff4e2', socks: '#7fd0ff', collar: true},
  commuterA: {coat: '#ff8a1f', coatTrim: '#e06f10', trousers: '#2f55d0', shoes: '#ffffff', h: 1.55, hair: 'cap', hairColor: '#e8322e', hood: true},
  commuterB: {coat: '#8a5cf0', coatTrim: '#7044d6', trousers: '#2b2b33', shoes: '#30282a', h: 1.42, hair: 'long', hairColor: '#3a2418', lashes: true, collar: true},
};
