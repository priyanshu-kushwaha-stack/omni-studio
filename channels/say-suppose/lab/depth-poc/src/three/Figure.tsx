// One parametric figure in the benchmark style (option E, v2). Glossy black sphere head with no mouth; every
// expression is in the eyes (oval, wide, narrow, angry, happy, blink, lashes and blush as options). Hair from a small
// library, a capsule body in clothes with shape (collar or hood, cuffs, pockets, buttons), mitten hands with a thumb,
// thin legs and shoes, and a thin warm glow around the silhouette. A character is a short Look spec.
// Lab code: not the kit.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type V3 = [number, number, number];
export type Eyes = 'open' | 'happy' | 'angry' | 'narrow' | 'wide';
export type Pose = {
  eyes: Eyes; blink?: number; tilt?: number; turn?: number; nod?: number;
  armL?: number; armR?: number; foreL?: number; foreR?: number; swingL?: number; swingR?: number;
  breathe?: number; look?: [number, number]; lean?: number;
};
export type Look = {
  coat: string; coatTrim?: string; trousers: string; shoes: string; h: number;
  hair: 'messy' | 'bun' | 'short' | 'long' | 'cap'; hairColor: string;
  scarf?: string; skirt?: string; glasses?: string; lashes?: boolean; blush?: boolean; buttons?: string; collar?: boolean; hood?: boolean; pockets?: boolean; socks?: string;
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

const Arm: React.FC<{side: -1 | 1; a: number; fore: number; swing: number; coat: THREE.Material; trim: THREE.Material; y: number}> = ({side, a, fore, swing, coat, trim, y}) => (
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
      <group position={[0, -0.23, 0.005]}>
        <mesh scale={[1, 1.1, 0.75]} material={SHARED.hand} castShadow>
          <sphereGeometry args={[0.056, 14, 10]} />
        </mesh>
        <mesh position={[-side * 0.045, 0.01, 0.025]} scale={[0.6, 1, 0.6]} material={SHARED.hand}>
          <sphereGeometry args={[0.03, 10, 8]} />
        </mesh>
      </group>
    </group>
  </group>
);

export const Figure: React.FC<{look: Look; pose: Pose; p: V3; ry: number}> = ({look, pose, p, ry}) => {
  const m = useMemo(
    () => ({
      coat: std(look.coat, 0.85),
      trim: std(look.coatTrim ?? look.coat, 0.8),
      trousers: std(look.trousers, 0.85),
      shoes: std(look.shoes, 0.5),
      sole: std('#efe8de', 0.6),
      hair: std(look.hairColor, 0.65),
      scarf: std(look.scarf ?? '#000', 0.95),
      skirt: std(look.skirt ?? '#000', 0.85),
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
  return (
    <group position={p} rotation={[0, ry, 0]} scale={k}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.07, 0, 0]}>
          <mesh position={[0, legY / 2 + 0.03, 0]} material={skirt ? m.socks : m.trousers} castShadow>
            <capsuleGeometry args={[skirt ? 0.034 : 0.05, legY - 0.1, 4, 10]} />
          </mesh>
          <mesh position={[0, 0.045, 0.035]} scale={[1, 0.75, 1.55]} material={m.shoes} castShadow>
            <sphereGeometry args={[0.056, 14, 10]} />
          </mesh>
          <mesh position={[0, 0.012, 0.035]} scale={[1.05, 0.25, 1.6]} material={m.sole}>
            <sphereGeometry args={[0.056, 14, 8]} />
          </mesh>
        </group>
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
        <Arm side={-1} a={pose.armL ?? 0} fore={pose.foreL ?? 0} swing={pose.swingL ?? 0} coat={m.coat} trim={m.trim} y={torsoY + 0.19} />
        <Arm side={1} a={pose.armR ?? 0} fore={pose.foreR ?? 0} swing={pose.swingR ?? 0} coat={m.coat} trim={m.trim} y={torsoY + 0.19} />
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
  );
};

export const LOOKS: Record<string, Look> = {
  scarf: {coat: '#36303a', coatTrim: '#2a252d', trousers: '#2a2830', shoes: '#3a3438', h: 1.5, hair: 'messy', hairColor: '#4a3122', scarf: '#64a03c', pockets: true},
  gran: {coat: '#a3647f', coatTrim: '#8a4f68', trousers: '#2a2224', shoes: '#6a4430', h: 1.34, hair: 'bun', hairColor: '#c2bcba', skirt: '#7a5638', glasses: '#c9933f', lashes: true, blush: true, buttons: '#f3e7d8', socks: '#8a5a6a', collar: true},
  commuterA: {coat: '#d07a3a', coatTrim: '#b5622a', trousers: '#2f3550', shoes: '#ece6dc', h: 1.55, hair: 'cap', hairColor: '#2f4a7a', hood: true},
  commuterB: {coat: '#4f7fa8', coatTrim: '#3d6a8f', trousers: '#2b2b33', shoes: '#30282a', h: 1.42, hair: 'long', hairColor: '#3a2418', lashes: true, collar: true},
};
