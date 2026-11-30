// Chapter 3 of the muscles film (owner, 2026-11-29: chapter by chapter): the jump (40 cm to 40 m, past a 13-storey
// tower, the cousin filming, a 100 km/h landing), the throw (×100 energy is ×10 speed, a lazy toss past a passenger
// jet), a hundred million views by lunch, then the gym: the handshake, the arm wrestle, the snapped table, 510 kg ×14,
// banned from every sport. Film time 121.6-190.45 s; `t` is film time. Lab code: not the kit.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Figure, LEADS, type Look, type Pose, type V3} from './three/Figure';
import {LooseHand} from './three/PilotProps';
import {Street, StreetLights, Cracks} from './three/Street';
import {Gym, GymLights, WrestleTable, Barbell} from './three/Gym';
import {Tower, TOWER_H, DustRing, Ball, Jet, SkyScene} from './three/Ch3Props';
import {COUSIN} from './Ch2';
import {Shots, DataCard, Grain, ramp, blinkAt, tremble, talking, projectAt, shotAt, smooth, ease, W, H, type Shot, type Whip, type Xf} from './film/core';

export const CH3_FROM = 121.6, CH3_TO = 190.45;
export const CH3_SECONDS = CH3_TO - CH3_FROM;

type Set = 'street' | 'sky' | 'gym' | 'clasp';

// the gym's strongest man (voices.yaml "bodybuilder"): a big red tank top, drawn 1.3x wide
export const BODYBUILDER: Look = {coat: '#e8423a', coatTrim: '#c8302a', trousers: '#2a2a3a', shoes: '#ffffff', sole: '#ffffff', h: 1.7, hair: 'short', hairColor: '#1a1418', collar: true};
const BB_SCALE: V3 = [1.3, 1.08, 1.3];

// street staging: the lead jumps from the middle of the road, the cousin films from the near side
const J_LEAD: V3 = [0.5, 0, 1.0], J_COUSIN: V3 = [2.0, 0, 1.75];
const TOWER_AT: V3 = [-11, 0, -5.5];
const APEX = TOWER_H + 0.6;
// gym staging: the table between them
const G_LEAD: V3 = [-0.62, 0, 0.25], G_TABLE: V3 = [0.05, 0, 0.25];
const LIFT_LEAD: V3 = [-0.9, 0, 0.7];

// the lead's height through the jump: launch 128.6, at the top by 131, hanging there while the cousin films, then down
const jumpY = (t: number) => {
  if (t < 128.6) return 0;
  if (t < 139.6) return APEX * ease(Math.min(1, (t - 128.6) / 2.4));
  if (t < 141.36) return APEX * (1 - Math.pow((t - 139.6) / 1.76, 2));
  return 0;
};

const SHOTS: Shot<Set>[] = [
  // "But where it gets really crazy is the jump.": the street, the lead looking up
  {from: 121.6, to: 125.07, set: 'street', pos: [[3.6, 1.3, 4.6], [3.1, 1.25, 4.05]], look: [[0.8, 1.05, 0.9], [0.75, 1.1, 0.9]], fov: 48, focus: [0.6, 1.0, 1.0], bokeh: 1.0},
  // "Same legs, same push.": low on the legs, bending
  {from: 125.07, to: 127.73, set: 'street', pos: [[2.5, 0.5, 0.05], [2.35, 0.46, 0.12]], look: [[0.5, 0.5, 1.0], [0.5, 0.42, 1.0]], fov: 40, focus: [0.5, 0.4, 1.0], bokeh: 2.0},
  // "A hundred times the energy.": the launch, the camera tilting up after the lead
  {from: 127.73, to: 129.66, set: 'street', pos: [[2.9, 0.5, 3.7], [2.8, 0.45, 3.6]], look: [[0.5, 0.95, 1.0], [0.5, 14, 1.0]], fov: 52, focus: [0.5, 1.0, 1.0], bokeh: 0.6},
  // "A 40 centimetre hop becomes 40 metres. A 13 storey building.": far and low, the lead level with the tower's roof
  {from: 129.66, to: 134.56, set: 'street', pos: [[16, 1.8, 28], [15, 2.4, 26]], look: [[-3.5, 15, -2.5], [-3.5, 16, -2.5]], fov: 56, focus: [0, 15, 0], bokeh: 0},
  // "Your cousin films the whole thing.": low on the cousin, phone up at the sky
  {from: 134.56, to: 137.05, set: 'street', pos: [[2.75, 0.55, 2.75], [2.68, 0.52, 2.62]], look: [[2.0, 1.25, 1.75], [2.0, 1.3, 1.75]], fov: 44, focus: [2.0, 1.2, 1.75], bokeh: 1.8},
  // "This is going everywhere!": the cousin, thrilled
  {from: 137.05, to: 139.59, set: 'street', pos: [[1.05, 1.0, 2.2], [1.12, 0.98, 2.1]], look: [[2.0, 0.95, 1.75], [2.0, 0.95, 1.75]], fov: 42, focus: [2.0, 0.95, 1.75], bokeh: 2.2},
  // "You come down at a hundred kilometres an hour.": the landing
  {from: 139.59, to: 142.56, set: 'street', pos: [[3.1, 1.05, 4.1], [3.0, 1.0, 3.95]], look: [[0.5, 0.75, 1.0], [0.5, 0.6, 1.0]], fov: 50, focus: [0.5, 0.6, 1.0], bokeh: 0.8},
  // "The throw is stranger. A hundred times the energy is only ten times the speed.": the lead with a ball
  {from: 142.56, to: 147.94, set: 'street', pos: [[1.9, 1.22, 2.75], [1.75, 1.2, 2.55]], look: [[0.5, 1.12, 1.0], [0.5, 1.12, 1.0]], fov: 42, focus: [0.5, 1.15, 1.0], bokeh: 1.8},
  // "A lazy 80 kilometre toss leaves your hand at 800.": side on, the toss
  {from: 147.94, to: 151.63, set: 'street', pos: [[0.4, 1.0, 4.9], [0.55, 1.02, 4.7]], look: [[1.4, 1.5, 1.0], [1.5, 1.6, 1.0]], fov: 50, focus: [0.7, 1.2, 1.0], bokeh: 0.6},
  // "A passenger jet.": up in the sky, the ball streaks past a jet
  {from: 151.63, to: 153.4, set: 'sky', pos: [[0, 0.6, 9], [0.3, 0.6, 8.6]], look: [[0, 0, 0], [0.4, 0, 0]], fov: 45, focus: [0, 0, 0], bokeh: 0},
  // "The fastest pitch ever recorded? 170.": the two of them staring up after it
  {from: 153.4, to: 157.26, set: 'street', pos: [[3.0, 0.65, 3.5], [2.9, 0.62, 3.35]], look: [[1.2, 1.35, 1.25], [1.2, 1.4, 1.25]], fov: 50, focus: [1.3, 1.2, 1.3], bokeh: 0.8},
  // "By lunch, the clip has a hundred million views.": the cousin's phone
  {from: 157.26, to: 160.95, set: 'street', pos: [[2.5, 1.15, 2.3], [2.45, 1.12, 2.22]], look: [[2.0, 1.0, 1.75], [2.0, 1.0, 1.75]], fov: 40, focus: [2.0, 1.0, 1.75], bokeh: 2.5},
  // "The strongest man at the gym wants a handshake.": the gym, he walks over, hand out
  {from: 160.95, to: 163.84, set: 'gym', pos: [[1.9, 1.5, 3.7], [1.65, 1.45, 3.35]], look: [[0.1, 1.0, 0.0], [0.1, 1.0, 0.1]], fov: 50, focus: [0.3, 1.0, 0.2], bokeh: 1.0},
  // "Big fan, mate. Shake on it.": on him, from the lead's side
  {from: 163.84, to: 166.6, set: 'gym', pos: [[-0.55, 1.4, 1.35], [-0.45, 1.38, 1.22]], look: [[0.8, 1.32, 0.25], [0.8, 1.32, 0.25]], fov: 42, focus: [0.8, 1.35, 0.25], bokeh: 2.2},
  // "You don't dare.": the lead, hands behind the back
  {from: 166.6, to: 167.81, set: 'gym', pos: [[0.62, 1.18, 0.72], [0.58, 1.17, 0.68]], look: [[-0.62, 1.1, 0.25], [-0.62, 1.1, 0.25]], fov: 40, focus: [-0.62, 1.15, 0.25], bokeh: 2.4},
  // "Fine. Arm wrestle me, then.": side on to the table, his elbow goes down
  {from: 167.81, to: 170.57, set: 'gym', pos: [[0.05, 1.28, 2.65], [0.05, 1.22, 2.4]], look: [[0.05, 1.05, 0.25], [0.05, 1.05, 0.25]], fov: 44, focus: [0.05, 1.05, 0.25], bokeh: 1.4},
  // "You try to lose gently.": the clasped hands
  {from: 170.57, to: 172.58, set: 'clasp', pos: [[0.38, 1.22, 0.78], [0.34, 1.2, 0.72]], look: [[0.05, 1.08, 0.25], [0.05, 1.08, 0.25]], fov: 36, focus: [0.05, 1.08, 0.25], bokeh: 4},
  // "The table snaps in half and he's the one who's scared.": side on again, the table goes
  {from: 172.58, to: 175.79, set: 'gym', pos: [[0.05, 1.22, 2.45], [0.05, 1.18, 2.6]], look: [[0.05, 0.95, 0.25], [0.05, 0.95, 0.25]], fov: 46, focus: [0.05, 1.0, 0.25], bokeh: 1.2},
  // "Mate, what are you?": on him, scared
  {from: 175.79, to: 177.37, set: 'gym', pos: [[-0.35, 1.48, 1.05], [-0.3, 1.47, 0.98]], look: [[0.95, 1.42, 0.2], [0.95, 1.42, 0.2]], fov: 38, focus: [0.95, 1.45, 0.2], bokeh: 2.6},
  // "Sorry.": the lead winces
  {from: 177.37, to: 178.5, set: 'gym', pos: [[0.58, 1.18, 0.78], [0.55, 1.17, 0.74]], look: [[-0.62, 1.13, 0.25], [-0.62, 1.13, 0.25]], fov: 38, focus: [-0.62, 1.15, 0.25], bokeh: 2.6},
  // "The heaviest deadlift ever is 510 kilos. You're almost 14 of those.": the lead holds his bar up, one hand
  {from: 178.5, to: 184.6, set: 'gym', pos: [[1.0, 1.2, 3.05], [0.85, 1.15, 2.75]], look: [[-0.55, 1.15, 0.45], [-0.55, 1.18, 0.45]], fov: 46, focus: [-0.7, 1.2, 0.6], bokeh: 1.0},
  // "By dinner, every sport on Earth has banned you.": the lead, the sports stamped one by one
  {from: 184.6, to: 187.81, set: 'gym', pos: [[0.15, 1.3, 2.1], [0.1, 1.3, 2.0]], look: [[-0.9, 1.25, 0.7], [-0.9, 1.25, 0.7]], fov: 42, focus: [-0.9, 1.25, 0.7], bokeh: 2.0},
  // "Amazing. And awful.": close on the lead
  {from: 187.81, to: 190.45, set: 'gym', pos: [[-0.42, 1.33, 1.6], [-0.48, 1.33, 1.48]], look: [[-0.9, 1.3, 0.7], [-0.9, 1.31, 0.7]], fov: 38, focus: [-0.9, 1.32, 0.7], bokeh: 2.6},
];

const WHIPS: Whip[] = [
  {at: 151.63, dir: 'up'},
  {at: 153.4, dir: 'down'},
  {at: 160.95, dir: 'right'},
];
const XFADES: Xf[] = [{at: 184.6, a: 184.35, b: 184.85, kind: 'soft'}];

// ---- poses ----

const leadJumpPose = (t: number): Pose => {
  const crouch = t < 128.6 ? ramp(t, 125.3, 126.9) * (1 - ramp(t, 128.4, 128.6)) : 0;
  const air = t >= 128.6 && t < 141.36;
  const land = t >= 141.36 ? 1 - ramp(t, 141.9, 142.5) : 0;
  const k = Math.max(crouch, land);
  if (air) {
    return {eyes: 'wide', blink: 0, look: [0, 0.4], tilt: 0.05, armL: 0.9, armR: 0.9, foreL: -0.3, foreR: -0.3, swingL: -0.4, swingR: -0.4, hipL: -0.7, hipR: -0.4, kneeL: 1.2, kneeR: 0.9, breathe: 0};
  }
  return {
    eyes: t < 125 ? 'open' : t < 128.6 ? 'narrow' : 'wide', blink: blinkAt(t, 0.4, 2.7),
    look: t < 125 ? [0, 0.5] : [0, -0.2], tilt: 0.03,
    hipL: -0.9 * k, hipR: -0.9 * k, kneeL: 1.5 * k, kneeR: 1.5 * k, bob: -0.32 * k, lean: 0.25 * k,
    armL: 0.06 + 0.2 * k, armR: 0.06 + 0.2 * k, swingL: 0.6 * crouch - 0.3 * land, swingR: 0.6 * crouch - 0.3 * land, foreL: -0.3, foreR: -0.3,
    breathe: Math.sin(t * 3),
  };
};

// holding the ball; the lazy underarm toss releases at 150.3
const TOSS = 150.3;
const leadThrowPose = (t: number): Pose => {
  const wind = ramp(t, 149.4, 150.0), toss = ramp(t, 150.0, TOSS + 0.15);
  return {
    eyes: t > TOSS ? 'wide' : 'happy', blink: blinkAt(t, 0.7, 2.9), tilt: 0.04, look: t > TOSS ? [0.5, 0.5] : [0.3, -0.1],
    armR: 0.08, swingR: 0.6 * wind - 1.9 * toss, foreR: -0.4 - 0.4 * (1 - toss), holdR: t < TOSS ? 'ball' : undefined, handR: 'open',
    armL: 0.06, foreL: -0.3, swingL: 0,
    breathe: Math.sin(t * 2.4),
  };
};

const lookUp = (t: number, seed: number): Pose => ({eyes: 'wide', blink: blinkAt(t, seed, 3), look: [0.2, 0.75], tilt: -0.05, lean: -0.06, armL: 0.06, armR: 0.06, foreL: -0.3, foreR: -0.3, breathe: Math.sin(t * 2)});

const cousinStreetPose = (t: number): Pose => {
  const filming = t >= 128 && t < 157.2;
  const lunch = t >= 157.26;
  return {
    eyes: t > 128.6 ? 'wide' : 'happy', blink: blinkAt(t, 1.2, 2.4), tilt: 0.05,
    look: lunch ? [0.1, -0.5] : filming ? [-0.3, 0.7] : [-0.6, 0.1],
    armR: 0.05, swingR: lunch ? -0.6 : filming ? -2.2 : -0.4, foreR: lunch ? -1.6 : filming ? -0.9 : -1.6, holdR: 'phone',
    armL: 0.05 + (t > 137 && t < 139.5 ? 1.0 + 0.3 * Math.sin(t * 12) : 0), foreL: -0.4,
    bob: t > 137 && t < 139.5 ? -0.04 * Math.abs(Math.sin(t * 8)) : 0,
    breathe: Math.sin(t * 2.6),
    ...talking(t, 137.05, 139.29),
  };
};

// the bodybuilder: walks in 161.0-162.6, hand out from 162.8; elbow down at 168.9; recoils when the table snaps
const bbAt = (t: number): V3 => {
  const w = ramp(t, 161.0, 162.6);
  const back = ramp(t, 173.2, 173.8);
  return [2.1 + (0.78 - 2.1) * w + 0.35 * back, 0, -0.6 + (0.25 + 0.6) * w];
};
const bbPose = (t: number): Pose => {
  const walking = t > 161.0 && t < 162.6;
  const hand = t > 162.8 && t < 166.7 ? ramp(t, 162.8, 163.2) : 0;
  const elbow = t > 168.8 && t < 173.1 ? ramp(t, 168.8, 169.2) : 0;
  const scared = t > 173.1 && t < 178.5;
  const ph = t * 1.7 * Math.PI;
  return {
    ...(walking ? {hipL: -0.42 * Math.sin(ph), hipR: 0.42 * Math.sin(ph), kneeL: 0.12 + 0.75 * Math.max(0, Math.cos(ph)), kneeR: 0.12 + 0.75 * Math.max(0, -Math.cos(ph))} : {}),
    eyes: scared ? 'wide' : t > 166.6 && t < 170.5 ? 'narrow' : 'happy', blink: scared ? 0 : blinkAt(t, 0.8, 3.2),
    tilt: scared ? -0.1 : 0.05, look: [-0.6, 0], lean: scared ? -0.18 : 0.05,
    armR: 0.15 + (scared ? 0.6 : 0), swingR: -1.3 * hand - 1.2 * elbow - (scared ? 1.2 : 0), foreR: -0.2 * hand - 1.3 * elbow - (scared ? 0.9 : 0.25), handR: hand > 0.5 ? 'open' : 'fist',
    armL: 0.15 + (scared ? 0.6 : 0), swingL: scared ? -1.2 : 0, foreL: scared ? -0.9 : -0.25,
    breathe: Math.sin(t * (scared ? 6 : 2)),
    ...talking(t, 163.84, 166.3), ...talking(t, 167.81, 170.27), ...talking(t, 175.79, 177.07),
  };
};

const leadGymPose = (t: number): Pose => {
  const behind = t > 166.4 && t < 168.8;
  const wrestle = t > 170.0 && t < 173.1;
  const sorry = t > 177.2 && t < 178.6;
  return {
    eyes: sorry ? 'narrow' : t > 166.4 && t < 178.6 ? 'wide' : 'open', blink: wrestle ? 0 : blinkAt(t, 0.3, 2.6),
    tilt: sorry ? 0.12 : 0.03, look: [0.6, sorry ? -0.2 : 0.05],
    armR: behind ? -0.1 : 0.06 + (sorry ? 0.25 : 0), swingR: behind ? 0.55 : wrestle ? -1.2 : sorry ? -1.0 : 0, foreR: behind ? -0.5 : wrestle ? -1.3 : sorry ? -1.4 : -0.2, handR: 'open',
    armL: behind ? -0.1 : 0.06 + (sorry ? 0.25 : 0), swingL: behind ? 0.55 : sorry ? -1.0 : 0, foreL: behind ? -0.5 : sorry ? -1.4 : -0.2, handL: 'open',
    breathe: Math.sin(t * 2.5) + tremble(t, wrestle ? 0.3 : 0),
  };
};

// holding the bar up with one hand (the chapter 2 car lift, same offsets)
const leadLiftPose = (t: number): Pose => ({
  eyes: t > 187.8 ? (t > 189.15 ? 'narrow' : 'happy') : 'happy', blink: blinkAt(t, 0.6, 2.8),
  tilt: t > 189.15 ? -0.1 : 0.05, look: t > 189.15 ? [0.1, -0.45] : t > 184.6 ? [0.1, 0.05] : [0.5, 0.1],
  armR: 0.06, swingR: t < 184.6 ? -3.05 : 0, foreR: t < 184.6 ? 0 : -0.2, handR: 'open',
  armL: 0.06 + (t < 184.6 ? 0.25 : 0), foreL: -0.4,
  breathe: Math.sin(t * 2.5),
});

// ---- scenes ----

const scene = (shot: Shot<Set>, t: number) => {
  switch (shot.set) {
    case 'street': {
      const y = jumpY(t);
      const tossT = t - TOSS;
      const ballP: V3 | null = tossT > 0 && tossT < 0.5 ? [J_LEAD[0] + 0.3 + 40 * tossT, 1.0 + 24 * tossT, J_LEAD[2]] : null;
      return (
        <>
          <StreetLights />
          <Street />
          <Tower p={TOWER_AT} />
          <Figure look={LEADS.hoodie} pose={t < 142.56 ? leadJumpPose(t) : t < 153.4 ? leadThrowPose(t) : lookUp(t, 0.4)} p={[J_LEAD[0], y, J_LEAD[2]]} ry={t < 142.56 ? 0.6 : 1.1} />
          {t > 139.6 && t < 141.36 && y > 0.5 && (
            <mesh position={[J_LEAD[0], y + 1.6, J_LEAD[2]]}>
              <cylinderGeometry args={[0.25, 0.02, 2.4, 12, 1, true]} />
              <meshBasicMaterial color="#fff6e8" transparent opacity={0.35} />
            </mesh>
          )}
          <Figure look={COUSIN} pose={cousinStreetPose(t)} p={J_COUSIN} ry={-1.2} />
          <Cracks p={[J_LEAD[0], 0.004, J_LEAD[2]]} k={t > 141.36 ? ramp(t, 141.36, 141.8) : ramp(t, 128.6, 128.9) * 0.6} size={3.2} seed={t > 141.36 ? 12 : 5} />
          <DustRing p={[J_LEAD[0], 0, J_LEAD[2]]} k={t > 141.36 ? (t - 141.36) / 1.1 : (t - 128.6) / 0.9} />
          {ballP && <Ball p={ballP} streak={1.4} dir={[40, 24, 0]} />}
        </>
      );
    }
    case 'sky': {
      const bx = -14 + 40 * Math.max(0, t - 152.05);
      return (
        <>
          <SkyScene />
          <Jet p={[-1.2 + 0.5 * (t - 151.63), -0.3, -1.2]} r={[0.05, 0.12, 0.04]} s={0.9} />
          {t > 152.05 && bx < 16 && <Ball p={[bx, 0.4 + 0.02 * (bx + 14), 1.6]} streak={4} dir={[1, 0.02, 0]} s={1.6} />}
        </>
      );
    }
    case 'gym':
    case 'clasp': {
      const snap = ramp(t, 173.05, 173.35);
      const lifting = t >= 178.5;
      const lleadP = lifting ? LIFT_LEAD : G_LEAD;
      return (
        <>
          <GymLights />
          <Gym />
          {!lifting && <WrestleTable p={G_TABLE} snap={snap} />}
          {lifting && <WrestleTable p={[G_TABLE[0] + 0.4, 0, G_TABLE[2] - 0.6]} snap={1} />}
          {shot.set === 'gym' && <Figure look={LEADS.hoodie} pose={lifting ? leadLiftPose(t) : leadGymPose(t)} p={lleadP} ry={lifting ? 0.35 : Math.PI / 2 - 0.1} />}
          {shot.set === 'gym' && (
            <group position={lifting ? [1.0, 0, 0.0] : bbAt(t)} rotation={[0, lifting ? -0.9 : -Math.PI / 2 + 0.1, 0]} scale={BB_SCALE}>
              <Figure look={BODYBUILDER} pose={lifting ? {...bbPose(174), eyes: 'wide', blink: 0, look: [-0.3, 0.4]} : bbPose(t)} p={[0, 0, 0]} ry={0} />
            </group>
          )}
          {lifting && t < 184.6 && <Barbell p={[LIFT_LEAD[0] + 0.12, 1.38, LIFT_LEAD[2]]} r={[0, 0.35, 0.04 * Math.sin(t * 2)]} s={1} />}
          {shot.set === 'clasp' && (() => {
            const w = 0.015 * Math.sin(t * 7) + tremble(t, 0.004);
            return (
              <group position={[G_TABLE[0], 1.07, G_TABLE[2]]} rotation={[0, 0, w]}>
                {/* each forearm comes up from its elbow on the table; the fists meet in the middle */}
                <group position={[-0.03, 0.12, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <LooseHand p={[0, 0, 0]} r={[-0.9, 0, 0]} coat={LEADS.hoodie.coat} close={0.9} s={1.1} />
                </group>
                <group position={[0.045, 0.13, 0.005]} rotation={[0, -Math.PI / 2, 0]}>
                  <LooseHand p={[0, 0, 0]} r={[-0.9, 0, 0]} coat={BODYBUILDER.coat} side={-1} close={0.9} s={1.45} />
                </group>
              </group>
            );
          })()}
        </>
      );
    }
  }
};

// ---- overlays ----

const Dimension: React.FC<{t: number}> = ({t}) => {
  if (t < 129.86 || t > 134.56) return null;
  const shot = shotAt(SHOTS, t);
  const g = projectAt(shot, t, [J_LEAD[0] + 1.5, 0, J_LEAD[2]]);
  const top = projectAt(shot, t, [J_LEAD[0] + 1.5, APEX, J_LEAD[2]]);
  const k = ramp(t, 129.86, 130.6);
  const yTop = g.y + (top.y - g.y) * k;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={g.x} y1={g.y} x2={top.x} y2={yTop} stroke="#fff6e8" strokeWidth={4} />
        <line x1={g.x - 14} y1={g.y} x2={g.x + 14} y2={g.y} stroke="#fff6e8" strokeWidth={4} />
        <line x1={top.x - 14} y1={yTop} x2={top.x + 14} y2={yTop} stroke="#fff6e8" strokeWidth={4} opacity={k} />
      </svg>
      <DataCard t={t} at={129.86} x={g.x + 170} y={g.y - 60} title="A NORMAL HOP" value="40 cm" />
      <DataCard t={t} at={131.42} x={top.x + 170} y={Math.max(90, yTop + 40)} title="YOUR HOP" value="40 m" hot />
      <DataCard t={t} at={132.83} x={top.x + 170} y={Math.max(90, yTop + 40) + 130} title="ABOUT" value="13 storeys" />
    </>
  );
};

// the cousin's phone at lunch: the clip and its view count running up to a hundred million
const Views: React.FC<{t: number}> = ({t}) => {
  if (t < 157.6 || t > 160.95) return null;
  const k = ramp(t, 157.6, 158.0) * ramp(t, 160.6, 160.95, 1, 0);
  const n = Math.round(1e8 * Math.pow(ramp(t, 158.4, 160.0), 2.2));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: k}}>
      <div style={{transform: `translateY(${(1 - k) * 60}px)`, width: 300, height: 560, borderRadius: 42, background: '#1e1a24', padding: 14, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 30, background: 'linear-gradient(180deg,#8ab2ee 0%,#ffd0a8 70%,#e8c8a8 100%)', position: 'relative', overflow: 'hidden', fontFamily: '"Avenir Next", sans-serif', fontWeight: 800}}>
          <div style={{position: 'absolute', left: 130, top: 120, width: 18, height: 30, borderRadius: 9, background: '#18d4e0'}} />
          <div style={{position: 'absolute', left: 128, top: 104, width: 22, height: 22, borderRadius: 11, background: '#121016'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 170, height: 70, background: '#9ab8e0'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '18px 18px 26px', background: 'rgba(20,16,24,.82)', color: '#fffaf0'}}>
            <div style={{fontSize: 17, opacity: 0.85}}>my cousin jumped OVER a building??</div>
            <div style={{fontSize: 40, marginTop: 6, color: '#ffd23a', fontVariantNumeric: 'tabular-nums'}}>{n.toLocaleString('en-US')}</div>
            <div style={{fontSize: 15, letterSpacing: 2, opacity: 0.8}}>VIEWS</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SPORTS = ['FOOTBALL', 'TENNIS', 'BOXING', 'BASKETBALL', 'JAVELIN', 'ARM WRESTLING'];
const Banned: React.FC<{t: number}> = ({t}) => {
  if (t < 184.9 || t > 187.9) return null;
  const out = ramp(t, 187.5, 187.9, 1, 0);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'flex-end', paddingRight: 70, opacity: out}}>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
        {SPORTS.map((s, i) => {
          const at = 185.0 + i * 0.3, k = ramp(t, at, at + 0.15), st = ramp(t, at + 0.2, at + 0.32);
          return (
            <div key={s} style={{position: 'relative', width: 200, padding: '18px 10px', borderRadius: 16, background: 'rgba(255,248,236,.95)', textAlign: 'center', fontFamily: '"Avenir Next", sans-serif', fontWeight: 800, fontSize: 20, color: '#231a2c', letterSpacing: 1.5, opacity: k, transform: `scale(${0.85 + 0.15 * k})`, boxShadow: '0 6px 20px rgba(0,0,0,.3)'}}>
              {s}
              {st > 0 && <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `rotate(-12deg) scale(${1.6 - 0.6 * st})`, opacity: st}}><span style={{border: '4px solid #e8263c', color: '#e8263c', borderRadius: 8, padding: '2px 12px', fontSize: 26, letterSpacing: 3, background: 'rgba(255,248,236,.7)'}}>BANNED</span></div>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Cards: React.FC<{t: number}> = ({t}) => (
  <>
    <DataCard t={t} at={140.66} until={142.4} x={980} y={150} title="LANDING SPEED" value="≈ 100 km/h" hot />
    <DataCard t={t} at={144.76} until={147.8} x={320} y={150} title="ENERGY" value="×100" hot />
    <DataCard t={t} at={146.28} until={147.8} x={320} y={310} title="SPEED" value="×10" note="speed only grows with the square root" />
    <DataCard t={t} at={148.5} until={151.5} x={300} y={140} title="A LAZY TOSS" value="80 km/h" />
    <DataCard t={t} at={150.76} until={151.5} x={980} y={140} title="LEAVES YOUR HAND AT" value="800 km/h" hot />
    <DataCard t={t} at={152.14} until={153.3} x={980} y={140} title="A PASSENGER JET" value="≈ 800 km/h" />
    <DataCard t={t} at={155.8} until={157.1} x={300} y={150} title="FASTEST PITCH EVER" value="170 km/h" />
    <DataCard t={t} at={180.36} until={184.4} x={980} y={150} title="HEAVIEST DEADLIFT EVER" value="510 kg" />
    <DataCard t={t} at={183.02} until={184.4} x={980} y={300} title="YOU" value="×14" hot />
  </>
);

export const Ch3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = CH3_FROM + f / fps;
  // the full film splices chapters together: renders with {noDip: true} leave out the fade to and from black
  const dip = getInputProps().noDip ? 0 : ramp(t, CH3_FROM, CH3_FROM + 0.4, 1, 0) + ramp(t, CH3_TO - 0.35, CH3_TO);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('ch3_mix.wav')} />
      <Shots t={t} shots={SHOTS} whips={WHIPS} xfades={XFADES} scene={scene} />
      <Dimension t={t} />
      <Cards t={t} />
      <Views t={t} />
      <Banned t={t} />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: smooth(Math.min(1, dip))}} />
    </AbsoluteFill>
  );
};
