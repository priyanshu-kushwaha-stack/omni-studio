// Chapter 7 of the muscles film (owner, 2026-11-30: "Start chapter 7"): the ending. The train stops, the crowd backs
// into the cold open's ring, the torn door lies at the lead's feet. Gran walks in and takes the good hand: "You held me,
// love." The strength is still in the arm; nothing ties it to the bone. Then what is real: the Berlin boy (2004) and
// the tendon sensors working in you now. Weeks later at the gate, a rice ball that holds, and Gran's cane handle
// crumples in her fingers. Uh-oh. Film time 333.95-411.65 s. Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Figure, LEADS, LOOKS, walkCycle, type Look, type Pose, type V3} from './three/Figure';
import {LooseHand, RiceBall, PeeledDoor} from './three/PilotProps';
import {PlatformSunset, PlatformLights} from './three/PlatformSunset';
import {ArmModel, ARM_TILT} from './three/ArmModel';
import {Clinic, ClinicLights} from './three/Clinic';
import {Sensors} from './three/Ch4Props';
import {Gates, Pillar, Cane} from './three/Ch5Props';
import {TrainDoor} from './three/Ch6Props';
import {Sling, SLING_POSE} from './three/Ch7Props';
import {Shots, DataCard, Grain, ramp, lerp3, blinkAt, tremble, talking, smooth, WIDE, type Shot, type Whip, type Xf} from './film/core';

export const CH7_FROM = 333.95, CH7_TO = 411.65;
export const CH7_SECONDS = CH7_TO - CH7_FROM;

type Set = 'ring' | 'hands' | 'arm' | 'real' | 'clinic' | 'muscle' | 'sensors' | 'gate' | 'palm' | 'cane' | 'crush';

const NIGHT = {bloom: [1.1, 0.6] as [number, number], vignette: 0.6};

// ---- the ring (the cold open's layout: the lead at LEAD_AT, the torn door on the floor, the hole at z 0.4) ----
const LEAD_AT: V3 = [-0.6, 0, 0.45], RING_C: V3 = [0.05, 0, 0.45];
const GRAN_RING: V3 = [-0.1, 0, 0.8];
const HANDS_AT: V3 = [-0.33, 0.95, 0.62];

const leadP = (t: number): V3 => lerp3([0.9, 0, 1.2], LEAD_AT, ramp(t, 335.7, 338.0));
const leadRy = (t: number) => (t < 342.4 ? 1.85 - 0.62 * ramp(t, 335.6, 336.2) : 1.23 - 0.24 * ramp(t, 342.4, 343.0));

// Gran stands where she was caught, by the hole; at 341.3 she walks round the door into the ring, to the lead
const G0: V3 = [1.2, 0, 0.75], G1: V3 = [0.45, 0, 1.2];
const granP = (t: number): V3 => {
  if (t < 342.3) return lerp3(G0, G1, ramp(t, 341.3, 342.3));
  return lerp3(G1, GRAN_RING, ramp(t, 342.3, 343.4));
};
const granRy = (t: number) => {
  const p = granP(t), l = leadP(t);
  const face = Math.atan2(l[0] - p[0], l[2] - p[2]);
  if (t < 341.3 || t > 343.4) return face;
  const a = Math.atan2(G1[0] - G0[0], G1[2] - G0[2]), b = Math.atan2(GRAN_RING[0] - G1[0], GRAN_RING[2] - G1[2]);
  return a + (b - a) * ramp(t, 342.1, 342.5);
};

const leadRingPose = (t: number): Pose => {
  const backing = t > 335.7 && t < 338.0;
  const look = ramp(t, 338.9, 339.4) * (1 - ramp(t, 341.4, 341.9));
  const given = ramp(t, 343.3, 343.8);
  const study = t > 381 ? ramp(t, 382.3, 382.8) : 0;
  const tr = tremble(t, 0.05 * look);
  const held = t < 335.6 ? 1 - ramp(t, 334.6, 335.4) : 0;
  return {
    ...(backing ? walkCycle(t, 2.0, 0.7) : {}),
    eyes: t > 348.0 ? 'happy' : t > 347.2 ? 'open' : 'wide', blink: t > 338 && t < 341.5 ? 0 : blinkAt(t, 0.4, 2.7),
    tilt: Math.sin(t * 1.1) * 0.04 + tremble(t, 0.01), lean: 0.02,
    look: t < 338.3 ? [-0.2, -0.2] : t < 340.0 ? [0.3, -0.75] : t < 341.6 ? [0.1, -0.5] : study > 0 ? [0.25, -0.45] : [0, -0.15],
    // the left arm hangs: nothing ties the muscle to the bone
    armL: 0.02, swingL: 0.12, foreL: -0.05, handL: 'open',
    armR: 0.06 + tr, swingR: -1.0 * held - 0.6 * look - 0.85 * given * (1 - study) - 0.7 * study, foreR: -0.5 * held - 1.6 * look - 0.35 * given * (1 - study) - 1.5 * study + tr * 2, handR: study > 0 && Math.sin(t * 3) > 0.3 ? 'fist' : 'open',
    breathe: Math.sin(t * (t < 341 ? 3.2 : 2)),
  };
};

const granRingPose = (t: number): Pose => {
  const walking = t > 341.3 && t < 343.4;
  const take = ramp(t, 343.3, 343.9);
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    eyes: t > 344.4 ? 'happy' : 'open', blink: blinkAt(t, 0.5, 3.1),
    tilt: t > 344.4 ? 0.12 + 0.04 * Math.sin(t * 1.5) : -0.05, look: [0, 0.15],
    armR: 0.05, swingR: -0.9 * take, foreR: -0.25 - 0.25 * take, handR: 'open',
    armL: 0.05, swingL: 0, foreL: -0.4, holdL: 'cane',
    breathe: Math.sin(t * 1.6),
    ...talking(t, 344.82, 346.3), ...talking(t, 347.26, 348.2),
  };
};

// the pilot's eleven faces, backing out to the ring from a step closer in
const CROWD_LOOKS: Look[] = [
  {...LOOKS.commuterA},
  {...LOOKS.commuterB},
  {...LEADS.beanie},
  {...LEADS.curly},
  {...LEADS.scarfBright},
  {...LOOKS.commuterA, coat: '#3ac46a', coatTrim: '#2aa458', hairColor: '#2a2a3a', hair: 'short', trousers: '#2b2b33'},
  {...LOOKS.commuterB, coat: '#ffd23a', coatTrim: '#e6b820', hair: 'bun', hairColor: '#6a4128', h: 1.38},
  {...LEADS.beanie, coat: '#4a7cf0', coatTrim: '#3a64d0', hat: '#ff5a6e', backpack: '#f2c34a'},
  {...LOOKS.commuterB, coat: '#ff6a9a', coatTrim: '#e05080', hair: 'curly', hairColor: '#1a1418', h: 1.48},
  {...LEADS.curly, coat: '#a46af0', coatTrim: '#8a50d6', scarf: '#ffd23a', trousers: '#2f3a4a'},
  {...LOOKS.commuterA, coat: '#f05a3a', coatTrim: '#d0482a', hair: 'long', hairColor: '#e8c070', h: 1.44},
];
const CROWD = CROWD_LOOKS.map((look, i) => {
  const back = i >= 9;
  const ang = ((back ? [150, 205][i - 9] : [72, 102, 132, 158, 184, 210, 236, 262, 288][i]) * Math.PI) / 180;
  return {look, ang, r: back ? 2.25 : 1.72, i};
});
const crowdP = (c: (typeof CROWD)[number], t: number): V3 => {
  const r = c.r - 0.55 * (1 - ramp(t, 335.7, 338.0));
  return [RING_C[0] + r * Math.cos(c.ang), 0, RING_C[2] + r * Math.sin(c.ang)];
};
const crowdPose = (i: number, t: number): Pose => {
  const backing = t > 335.7 && t < 338.0;
  const soft = t > 347.5 && i % 2 === 0;
  const base: Pose = {...(backing ? walkCycle(t + i * 0.3, 1.8, 0.5) : {}), eyes: soft ? 'happy' : 'wide', blink: blinkAt(t, i * 0.7, 3.4 + (i % 3) * 0.5), breathe: Math.sin(t * 1.7 + i), lean: -0.05, look: [0, -0.15], tilt: Math.sin(t * 0.9 + i) * 0.04};
  if (i === 1 || i === 6) return {...base, armR: 0.12, swingR: -0.25, foreR: -1.65, holdR: 'phone', look: [0, 0]};
  if (i === 3) return {...base, armL: 0.05, foreL: soft ? -1.2 : -2.35, swingL: -0.3, handL: 'open'};
  if (i === 4 || i === 8) return {...base, armL: 0.45, armR: 0.45, foreL: -0.6, foreR: -0.6, lean: -0.1};
  if (i === 7) return {...base, eyes: 'narrow', armR: 0.05, foreR: -1.6, holdR: 'cup'};
  return base;
};

// ---- the clinic: the Berlin boy, four and a half, two 3 kg dumbbells held straight out ----
const BOY: Look = {...LEADS.curly, h: 1.1, coat: '#7ad06a', coatTrim: '#5ab84a', hair: 'messy', hairColor: '#e0c070', scarf: undefined, backpack: undefined, trousers: '#3a4a7a'};
const DOCTOR: Look = {coat: '#f6f6f2', coatTrim: '#dcdcd6', trousers: '#3a4a6a', shoes: '#2a2630', h: 1.5, hair: 'bun', hairColor: '#4a2a1a', glasses: '#3a3a48', lashes: true, collar: true, buttons: '#9aa0b0', pockets: true};
const BOY_AT: V3 = [-0.3, 0, -0.35], BOY_RY = 0.7;
const DOC_AT: V3 = [0.5, 0, -0.95];
const boyPose = (t: number): Pose => {
  const lift = ramp(t, 368.7, 369.5);
  return {
    eyes: lift > 0.5 ? 'happy' : 'open', blink: blinkAt(t, 0.2, 2.6), tilt: 0.06 * Math.sin(t * 1.3), look: [0, 0.1],
    armL: 0.04, swingL: -1.5 * lift, foreL: -0.1 * (1 - lift), holdL: 'dumbbell',
    armR: 0.04, swingR: -1.5 * lift, foreR: -0.1 * (1 - lift), holdR: 'dumbbell',
    breathe: Math.sin(t * 2),
  };
};

// ---- the gate, weeks later (chapter 5's layout) ----
const GATE_Z = 2.4;
const GRAN_AT: V3 = [-1.05, 0, 1.6], LEAD5_AT: V3 = [-0.45, 0, 1.42];
const GRAN_RY = 2.03, LEAD5_RY = -1.1;
const PILLAR: V3 = [0.12, 0, 1.38];
const INS: V3 = [-0.75, 0.98, 1.55];
const READER: V3 = [-1.44, 1.045, GATE_Z - 0.22];
const CANE_HAND: V3 = [-1.25, 0.95, 1.68];
// where the cane's hook ends up (0.84 from the tip toward CANE_HAND): her hand moves there for the crumple
const HOOK: V3 = [-1.15, 0.94, 1.41];
const gateWalk = (t: number) => ramp(t, 384.4, 387.0);
const granGateP = (t: number): V3 => (t < 387.0 ? [-1.2, 0, -1.3 + (GRAN_AT[2] + 1.3) * gateWalk(t)] : GRAN_AT);
const leadGateP = (t: number): V3 => (t < 387.0 ? [-0.82, 0, -1.3 + (GRAN_AT[2] + 1.3) * gateWalk(t)] : LEAD5_AT);

const granGatePose = (t: number): Pose => {
  const walking = t > 384.4 && t < 387.0;
  const down = t > 398.0 && t < 399.2;
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    eyes: down ? 'wide' : t > 400.4 ? 'happy' : t > 399.2 ? 'open' : 'happy', blink: down ? 0 : blinkAt(t, 0.5, 3.1),
    tilt: t > 400.4 ? 0.16 + 0.04 * Math.sin(t * 2) : 0.1, look: t < 387 ? [0.3, 0.1] : down ? [0.15, -0.55] : [0.5, 0.05],
    armR: 0.05, swingR: down ? -0.5 : 0, foreR: down ? -1.1 : -0.25, holdR: 'cane',
    armL: 0.05, swingL: 0, foreL: -0.3, handL: 'open',
    breathe: Math.sin(t * 1.6),
  };
};
const leadGatePose = (t: number): Pose => {
  const walking = t > 384.4 && t < 387.0;
  const laugh = t > 401.5;
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    eyes: t > 400.3 && t < 401.5 ? 'wide' : 'happy', blink: blinkAt(t, 0.9, 2.7),
    tilt: laugh ? 0.08 * Math.sin(t * 7) : 0.04, look: [-0.4, 0], lean: laugh ? 0.04 : 0,
    ...SLING_POSE,
    armR: 0.06, swingR: 0, foreR: -0.25,
    breathe: Math.sin(t * (laugh ? 6 : 2.2)),
  };
};

const WALKERS: {look: Look; x: number; z0: number; dir: 1 | -1; sp: number}[] = [
  {look: LOOKS.commuterA, x: -2.0, z0: -4.5, dir: 1, sp: 0.75},
  {look: LOOKS.commuterB, x: -1.85, z0: 0.5, dir: -1, sp: 0.7},
  {look: LEADS.beanie, x: -0.1, z0: -2.0, dir: 1, sp: 0.8},
  {look: LEADS.curly, x: 0.75, z0: 1.0, dir: -1, sp: 0.72},
  {look: {...LOOKS.commuterA, coat: '#3ac46a', coatTrim: '#2aa458', hair: 'short', hairColor: '#2a2a3a'}, x: -2.0, z0: -1.0, dir: 1, sp: 0.78},
  {look: {...LOOKS.commuterB, coat: '#ffd23a', coatTrim: '#e6b820', hair: 'bun', hairColor: '#6a4128'}, x: 0.75, z0: 1.4, dir: 1, sp: 0.7},
  {look: {...LEADS.beanie, coat: '#4a7cf0', coatTrim: '#3a64d0', hat: '#ff5a6e'}, x: -1.85, z0: -3.2, dir: -1, sp: 0.76},
  {look: {...LOOKS.commuterB, coat: '#ff6a9a', coatTrim: '#e05080', hair: 'curly', hairColor: '#1a1418'}, x: 1.0, z0: -3.5, dir: -1, sp: 0.74},
];
const walkerP = (w: (typeof WALKERS)[number], t: number): V3 => {
  const span = 6.6, z = (((w.z0 + 4.8 + w.dir * w.sp * (t - 380)) % span) + span) % span - 4.8;
  return [w.x, 0, z];
};

// ---- the arm: torn (the tendon recoiled), the muscle still pulsing; then whole again for the real anatomy ----
const armTorn = (t: number) => t < 356;
const armPull = (t: number) => {
  if (t < 356) return 0.35 + 0.25 * Math.max(0, Math.sin(t * 3.2));
  if (t < 364) return 0.15;
  if (t < 368) return 0.15 + 0.55 * ramp(t, 365.0, 366.6);
  if (t < 379.3) return 0.1 + 0.55 * ramp(t, 375.6, 377.2) * (1 - ramp(t, 377.4, 378.4, 0, 0.75));
  return 0.25 + 0.05 * Math.sin(t * 4);
};
const sensorGlow = (t: number) => {
  if (t < 376.1) return 0.55 + 0.35 * Math.max(0, Math.sin(t * 4));
  if (t < 379.3) return 0.6 + 0.4 * ramp(t, 376.6, 377.4);
  return 0.85 + 0.15 * Math.max(0, Math.sin(t * 5));
};

// ---- shots ----
const SHOTS: Shot<Set>[] = [
  // "The train stops.": wide from the crowd's side, the torn door, the jolt
  {from: 333.95, to: 335.6, set: 'ring', pos: [[1.0, 1.65, -2.7], [0.95, 1.6, -2.45]], look: [[0.85, 1.0, 1.0], [0.85, 1.0, 1.0]], fov: WIDE, focus: [1.0, 1.0, 0.9], bokeh: 0.5, shake: 0.004},
  // "The crowd backs away into a circle.": high, the ring opening up (the cold open's first frame)
  {from: 335.6, to: 338.3, set: 'ring', pos: [[-0.4, 2.6, 3.6], [-0.5, 2.3, 2.8]], look: [[0.05, 0.3, 0.45], [0.0, 0.5, 0.45]], fov: WIDE, focus: RING_C, bokeh: 0.4},
  // "The door at your feet,": down past the lead to the door on the floor
  {from: 338.3, to: 340.0, set: 'ring', pos: [[-1.4, 1.8, 1.2], [-1.3, 1.85, 1.1]], look: [[-0.5, 1.15, 0.45], [0.45, 0.1, 0.5]], fov: WIDE, focus: [0.3, 0.15, 0.5], bokeh: 0.8},
  // "what did I do?": the lead, close, staring at their hand
  {from: 340.0, to: 341.3, set: 'ring', pos: [[0.5, 1.3, 0.8], [0.42, 1.3, 0.76]], look: [[-0.6, 1.2, 0.45], [-0.6, 1.22, 0.45]], fov: 44, focus: [-0.55, 1.33, 0.48], bokeh: 4},
  // "Then Gran walks into the circle": high over the ring, Gran coming round the door
  {from: 341.3, to: 343.5, set: 'ring', pos: [[-1.6, 2.3, 2.5], [-1.5, 2.2, 2.3]], look: [[0.4, 0.8, 0.8], [0.1, 0.8, 0.75]], fov: 50, focus: [0.2, 0.9, 0.8], bokeh: 0.8},
  // "and takes your good hand.": insert, her hand closing over theirs
  {from: 343.5, to: 345.5, set: 'hands', pos: [[-0.55, 1.32, 0.9], [-0.52, 1.28, 0.86]], look: [HANDS_AT, HANDS_AT], fov: 34, focus: HANDS_AT, bokeh: 4},
  // "You held me, love. You held me.": Gran, over the lead's shoulder
  {from: 345.5, to: 347.1, set: 'ring', pos: [[-0.34, 1.2, -0.12], [-0.32, 1.2, -0.06]], look: [[-0.1, 1.12, 0.8], [-0.1, 1.12, 0.8]], fov: 40, focus: [-0.1, 1.17, 0.78], bokeh: 3},
  // (the second "You held me."): the lead, over Gran's shoulder, softening
  {from: 347.1, to: 348.8, set: 'ring', pos: [[0.4, 1.3, 0.35], [0.35, 1.3, 0.36]], look: [[-0.6, 1.28, 0.45], [-0.6, 1.28, 0.45]], fov: 38, focus: [-0.58, 1.32, 0.47], bokeh: 3},
  // "The strength is still in that arm.": low on the limp left arm, still in the ring (cinematic review: stay in the world)
  {from: 348.8, to: 351.0, set: 'ring', pos: [[-1.05, 0.88, 1.2], [-1.0, 0.84, 1.08]], look: [[-0.72, 0.68, 0.63], [-0.72, 0.68, 0.63]], fov: 40, focus: [-0.72, 0.68, 0.63], bokeh: 3},
  // "Nothing ties it to the bone anymore.": the torn tendon end
  {from: 351.0, to: 353.5, set: 'arm', pos: [[0.95, 0.12, 0.85], [0.9, 0.11, 0.8]], look: [[0.58, 0.03, 0], [0.6, 0.03, 0]], fov: 38, focus: [0.6, 0.05, 0.03], bokeh: 1.4, ...NIGHT},
  // "You spent it once on her.": the two of them, craning up to the ring
  {from: 353.5, to: 356.1, set: 'ring', pos: [[0.75, 1.3, 1.75], [0.6, 2.55, 3.4]], look: [[-0.35, 1.05, 0.6], [-0.2, 0.3, 0.55]], fov: 48, focus: [-0.35, 1.0, 0.6], bokeh: 1.0},
  // "Is any of this real? Not a hundred times, but the pieces are.": the whole arm, plain
  {from: 356.1, to: 360.7, set: 'real', pos: [[0.0, 0.35, 1.9], [0.0, 0.42, 2.35]], look: [[0, 0.04, 0], [0, 0.04, 0]], fov: 42, focus: [0, 0.1, 0], bokeh: 0.4},
  // "In 2004, doctors described a boy in Berlin.": the clinic, the boy and the doctor
  {from: 360.7, to: 364.3, set: 'clinic', pos: [[1.65, 1.5, 2.2], [1.5, 1.45, 2.0]], look: [[-0.2, 0.9, -0.7], [-0.2, 0.9, -0.7]], fov: 48, focus: [-0.25, 0.8, -0.45], bokeh: 1.2},
  // "He was born without the gene that limits muscle growth.": the muscle, growing
  {from: 364.3, to: 367.2, set: 'muscle', pos: [[0.2, 0.32, 1.05], [0.08, 0.3, 0.95]], look: [[-0.05, 0.08, 0], [-0.05, 0.08, 0]], fov: 40, focus: [-0.05, 0.12, 0.1], bokeh: 1.5},
  // "At four and a half, he held two three-kilo dumbbells, arms straight out.": the boy
  {from: 367.2, to: 372.3, set: 'clinic', pos: [[0.72, 0.9, 0.87], [0.6, 0.88, 0.74]], look: [[-0.3, 0.72, -0.35], [-0.3, 0.74, -0.35]], fov: 44, focus: [-0.3, 0.75, -0.35], bokeh: 1.8},
  // "And those tendon sensors? You have them right now, telling your muscles to ease off before they pull too hard.":
  {from: 372.3, to: 379.3, set: 'sensors', pos: [[1.05, 0.26, 1.12], [0.92, 0.22, 1.0]], look: [[0.42, 0.03, 0], [0.45, 0.03, 0]], fov: 40, focus: [0.55, 0.04, 0.03], bokeh: 1.2, ...NIGHT},
  // "You're stronger than you're allowed to feel.": pulled back, the whole arm held in check
  {from: 379.3, to: 382.1, set: 'sensors', pos: [[0.65, 0.42, 1.95], [0.5, 0.38, 1.7]], look: [[0, 0.03, 0], [0, 0.04, 0]], fov: 42, focus: [0, 0.08, 0], bokeh: 0.5, ...NIGHT},
  // "So how strong are you really?": the lead looks at their good hand
  {from: 382.1, to: 384.3, set: 'ring', pos: [[0.37, 1.25, -0.12], [0.3, 1.25, -0.08]], look: [[-0.5, 1.15, 0.5], [-0.5, 1.15, 0.5]], fov: 36, focus: [-0.5, 1.15, 0.5], bokeh: 2.5},
  // "Weeks later, arm in a sling, back at the gate,": wide over the gates, the two of them walking up
  {from: 384.3, to: 387.3, set: 'gate', pos: [[0.45, 1.75, 3.7], [0.05, 1.55, 3.1]], look: [[-0.9, 0.95, -0.6], [-1.0, 1.0, 0.6]], fov: WIDE, focus: [-1.0, 1.0, 0.4], bokeh: 0.6},
  // "Gran presses a rice ball into your good hand and it holds.": the hands
  {from: 387.3, to: 392.6, set: 'palm', pos: [[-0.6, 1.12, 2.08], [-0.63, 1.1, 2.0]], look: [[-0.76, 0.96, 1.55], [-0.76, 0.96, 1.55]], fov: 36, focus: [-0.76, 0.97, 1.55], bokeh: 4},
  // "Then she taps her cane twice": the reader
  {from: 392.6, to: 394.8, set: 'cane', pos: [[-0.62, 1.2, 1.78], [-0.66, 1.18, 1.82]], look: [[-1.36, 1.0, 1.95], [-1.36, 1.0, 1.95]], fov: 40, focus: [-1.38, 1.02, 2.0], bokeh: 2.2},
  // "and the steel handle crumples in her fingers.": close on her hand
  {from: 394.8, to: 398.0, set: 'crush', pos: [[-0.85, 1.09, 1.73], [-0.9, 1.06, 1.66]], look: [HOOK, HOOK], fov: 34, focus: HOOK, bokeh: 4},
  // "She looks at it. She looks at you.": Gran, close
  {from: 398.0, to: 400.3, set: 'gate', pos: [[-0.42, 1.16, 0.98], [-0.47, 1.16, 1.03]], look: [[-1.05, 1.1, 1.6], [-1.05, 1.1, 1.6]], fov: 36, focus: [-1.05, 1.12, 1.6], bokeh: 3},
  // "Uh-oh.": the lead
  {from: 400.3, to: 401.3, set: 'gate', pos: [[-1.25, 1.42, 1.9], [-1.22, 1.41, 1.88]], look: [[-0.45, 1.3, 1.42], [-0.45, 1.3, 1.42]], fov: 36, focus: [-0.45, 1.32, 1.42], bokeh: 3},
  // "What do you think? Tell us the first thing you would lift.": the two of them at the gate, laughing
  {from: 401.3, to: 405.0, set: 'gate', pos: [[-0.6, 1.3, 0.1], [-0.7, 1.32, 0.3]], look: [[-0.75, 1.05, 1.5], [-0.75, 1.05, 1.5]], fov: 46, focus: [-0.75, 1.0, 1.5], bokeh: 1.2},
  // "And which body parts should we supercharge next? Hit like and subscribe": craning away over the gates
  {from: 405.0, to: 411.65, set: 'gate', pos: [[0.3, 1.5, 3.2], [0.8, 2.5, 5.2]], look: [[-0.8, 0.95, 1.4], [-0.7, 0.8, 1.2]], fov: 46, focus: [-0.75, 1.0, 1.5], bokeh: 0.6},
];

const WHIPS: Whip[] = [{at: 400.3, dir: 'right'}];
const XFADES: Xf[] = [
  {at: 348.8, a: 348.4, b: 349.2, kind: 'soft'},
  {at: 353.5, a: 353.25, b: 353.75, kind: 'push'},
  {at: 356.1, a: 355.8, b: 356.4, kind: 'soft'},
  {at: 360.7, a: 360.45, b: 360.95, kind: 'soft'},
  {at: 364.3, a: 364.05, b: 364.55, kind: 'push'},
  {at: 367.2, a: 366.95, b: 367.45, kind: 'push'},
  {at: 372.3, a: 372.05, b: 372.55, kind: 'soft'},
  {at: 382.1, a: 381.85, b: 382.35, kind: 'soft'},
  {at: 384.3, a: 383.9, b: 384.7, kind: 'soft'},
  {at: 405.0, a: 404.6, b: 405.4, kind: 'soft'},
];

const ringWorld = (shot: Shot<Set>, t: number) => (
  <>
    <PlatformLights />
    <PlatformSunset trainZ={0} hideDoor />
    <TrainDoor z={0.4} close={1} gone />
    <PeeledDoor p={[0.45, 0, 0.5]} ry={0.18} s={0.8} />
    <pointLight position={[0.3, 2.3, 0.8]} intensity={2.4} distance={5.5} decay={1.4} color="#ffe2c8" />
    {shot.set === 'ring' && (
      <>
        <Figure look={LEADS.hoodie} pose={leadRingPose(t)} p={leadP(t)} ry={leadRy(t)} />
        <Figure look={LOOKS.gran} pose={granRingPose(t)} p={granP(t)} ry={granRy(t)} />
        {CROWD.map((c) => {
          const p = crowdP(c, t);
          return <Figure key={c.i} look={c.look} pose={crowdPose(c.i, t)} p={p} ry={Math.atan2(RING_C[0] - p[0], RING_C[2] - p[2])} />;
        })}
      </>
    )}
    {shot.set === 'hands' && (
      <>
        {/* the lead's good hand, palm up, sleeve back toward the lead; Gran's hand comes down over it */}
        <LooseHand p={HANDS_AT} r={[0, 0.985, Math.PI]} coat={LEADS.hoodie.coat} close={ramp(t, 344.0, 344.5, 0.15, 0.45)} s={1.0} />
        <LooseHand p={[HANDS_AT[0] + 0.03, HANDS_AT[1] + 0.05 + 0.08 * (1 - ramp(t, 343.6, 344.1)), HANDS_AT[2] + 0.02]} r={[0, -2.16, 0]} coat={LOOKS.gran.coat} side={-1} close={ramp(t, 343.9, 344.4, 0.1, 0.55)} s={0.85} />
      </>
    )}
  </>
);

const gateWorld = (shot: Shot<Set>, t: number) => {
  const taps = [393.45, 393.9];
  const bump = taps.reduce((a, at) => a + Math.max(0, 1 - Math.abs(t - at) / 0.12), 0);
  const flash = taps.reduce((a, at) => a + (t > at && t < at + 0.35 ? 1 - (t - at) / 0.35 : 0), 0);
  const figures = shot.set === 'gate';
  return (
    <>
      <PlatformLights />
      <PlatformSunset />
      <Gates z={GATE_Z} flash={flash} />
      <Pillar p={PILLAR} print />
      {figures && (
        <>
          <Figure look={LOOKS.gran} pose={granGatePose(t)} p={granGateP(t)} ry={t < 387 ? 0 : GRAN_RY} />
          <Figure look={LEADS.hoodie} pose={leadGatePose(t)} p={leadGateP(t)} ry={t < 387 ? 0 : LEAD5_RY} />
          <Sling p={leadGateP(t)} ry={t < 387 ? 0 : LEAD5_RY} />
          {WALKERS.map((w, i) => (
            <Figure key={i} look={w.look} pose={{...walkCycle(t + i * 0.37, 1.7, 1), eyes: 'open', blink: blinkAt(t, i * 0.6, 3.3), breathe: 0}} p={walkerP(w, t)} ry={w.dir > 0 ? 0 : Math.PI} />
          ))}
        </>
      )}
      {(shot.set === 'cane' || shot.set === 'crush') && (() => {
        const lift = shot.set === 'cane' ? 0.05 * (1 - Math.min(1, bump)) : 0.05;
        const tip = new THREE.Vector3(READER[0], READER[1] + 0.01 + lift, READER[2]);
        const hand = new THREE.Vector3(...CANE_HAND);
        const grip = shot.set === 'crush' ? new THREE.Vector3(...HOOK) : hand;
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), hand.clone().sub(tip).normalize());
        const e = new THREE.Euler().setFromQuaternion(q);
        const crush = shot.set === 'crush' ? ramp(t, 395.9, 396.5) : 0;
        return (
          <>
            <Cane p={tip.toArray() as V3} r={[e.x, e.y, e.z]} crush={crush} />
            <LooseHand p={[grip.x, grip.y + 0.01, grip.z]} r={[0.2, 0.25, 0]} coat={LOOKS.gran.coat} close={0.85 + 0.15 * crush} s={1.0} />
          </>
        );
      })()}
      {shot.set === 'palm' && (() => {
        const down = ramp(t, 388.6, 389.3), away = ramp(t, 389.7, 390.5);
        const gh: V3 = [INS[0] + 0.1 + 0.25 * away, INS[1] + 0.13 - 0.07 * down + 0.05 * away, INS[2] - 0.01];
        const resting = t >= 389.3;
        const hold = ramp(t, 390.9, 391.5);
        return (
          <>
            <LooseHand p={[INS[0] - 0.06, INS[1] - 0.04, INS[2]]} r={[0, Math.PI / 2, 0.15]} coat={LEADS.hoodie.coat} close={0.4 * hold} s={1.3} />
            <LooseHand p={gh} r={[0, -Math.PI / 2, -0.1]} coat={LOOKS.gran.coat} side={-1} close={resting ? 0.2 : 0.6} s={1.3} />
            <RiceBall p={resting ? [INS[0] - 0.04, INS[1] + 0.03, INS[2] + 0.01] : [gh[0] - 0.05, gh[1] - 0.03, gh[2] + 0.01]} s={1.3 * (1 - 0.03 * hold)} r={[0, 0.25, 0]} />
          </>
        );
      })()}
    </>
  );
};

const scene = (shot: Shot<Set>, t: number) => {
  switch (shot.set) {
    case 'arm':
      return <ArmModel focus={t < 351 ? 'muscle' : 'tendon'} pull={armPull(t)} t={t} tear={armTorn(t) ? 1 : 0} />;
    case 'real':
      return <ArmModel focus="all" pull={armPull(t)} t={t} />;
    case 'muscle':
      return <ArmModel focus="muscle" pull={armPull(t)} t={t} />;
    case 'sensors':
      return (
        <>
          <ArmModel focus="tendon" pull={armPull(t)} t={t} />
          <Sensors glow={sensorGlow(t)} tilt={ARM_TILT} />
        </>
      );
    case 'clinic':
      return (
        <>
          <ClinicLights />
          <Clinic film={0} />
          <Figure look={BOY} pose={boyPose(t)} p={BOY_AT} ry={BOY_RY} />
          <Figure look={DOCTOR} pose={{eyes: 'happy', blink: blinkAt(t, 0.7, 3.0), tilt: 0.08, look: [0.2, -0.3], armR: 0.06, foreR: -1.4, swingR: -0.3, holdR: 'ticket', breathe: Math.sin(t * 1.5)}} p={DOC_AT} ry={-0.93} />
        </>
      );
    case 'gate':
    case 'palm':
    case 'cane':
    case 'crush':
      return gateWorld(shot, t);
    default:
      return ringWorld(shot, t);
  }
};

export const Ch7: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = CH7_FROM + f / fps;
  // the full film splices chapters together: renders with {noDip: true} leave out the fade to and from black
  const dip = getInputProps().noDip ? 0 : ramp(t, CH7_FROM, CH7_FROM + 0.4, 1, 0) + ramp(t, CH7_TO - 1.2, CH7_TO);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('ch7_mix.wav')} />
      <Shots t={t} shots={SHOTS} whips={WHIPS} xfades={XFADES} scene={scene} />
      <DataCard t={t} at={357.94} until={359.6} x={640} y={150} title="100× STRONGER" value="not real" hot />
      <DataCard t={t} at={359.62} until={360.5} x={640} y={150} title="THE PIECES" value="real" />
      <DataCard t={t} at={361.0} until={364.1} x={1000} y={140} title="BERLIN" value="2004" />
      <DataCard t={t} at={365.4} until={367.0} x={360} y={150} title="MYOSTATIN GENE" value="missing" note="the brake on muscle growth" />
      <DataCard t={t} at={367.6} until={369.3} x={860} y={150} title="AGE" value="4½" />
      <DataCard t={t} at={369.3} until={372.0} x={860} y={150} title="EACH HAND" value="3 kg" note="age 4½" />
      <DataCard t={t} at={374.4} until={379.0} x={360} y={150} title="TENDON SENSORS" value="on right now" />
      <EndCard t={t} />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: smooth(Math.min(1, dip))}} />
    </AbsoluteFill>
  );
};

// The ending (owner, 2026-12-01: "improve the end video a little"): no cards over the crowd. The first question sits
// low under the two of them laughing; then, as the camera cranes away, the frame darkens from below into an end card
// in the title's type: the question, then like + subscribe, then the fade.
const EndCard: React.FC<{t: number}> = ({t}) => {
  if (t < 402.4) return null;
  const font = '"Avenir Next", "Helvetica Neue", sans-serif';
  const q1 = ramp(t, 402.5, 402.9) * ramp(t, 404.6, 404.95, 1, 0);
  const scrim = ramp(t, 405.0, 406.2);
  const q2 = ramp(t, 404.9, 405.4), sub = ramp(t, 407.9, 408.3), bar = ramp(t, 408.1, 408.6);
  const shadow = '0 4px 18px rgba(0,0,0,.65)';
  return (
    <AbsoluteFill style={{fontFamily: font, fontWeight: 800, color: '#fffaf0', textAlign: 'center'}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, opacity: q1, transform: `translateY(${(1 - q1) * 12}px)`}}>
        <div style={{fontSize: 22, letterSpacing: 6, color: '#ffd23a', textShadow: shadow}}>TELL US</div>
        <div style={{fontSize: 44, marginTop: 4, textShadow: shadow}}>What's the first thing you'd lift?</div>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 52%, rgba(18,8,24,.82) 0%, rgba(18,8,24,.72) 55%, rgba(18,8,24,.6) 100%)', opacity: scrim}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: scrim}}>
        <div style={{fontSize: 22, letterSpacing: 8, opacity: q2, textShadow: shadow}}>WHAT IF YOUR</div>
        <div style={{fontSize: 96, lineHeight: 1.05, marginTop: 6, opacity: q2, transform: `scale(${0.94 + 0.06 * q2})`, textShadow: shadow}}>
          <span style={{display: 'inline-block', width: 230, height: 9, borderRadius: 4, background: '#ffd23a', marginRight: 26, verticalAlign: '0.04em', boxShadow: '0 0 18px rgba(255,210,58,.45)'}} />WERE 100×?
        </div>
        <div style={{fontSize: 30, marginTop: 14, opacity: q2, color: '#e9dcef', textShadow: shadow}}>Which body part should we supercharge next?</div>
        <div style={{marginTop: 46, opacity: sub, transform: `translateY(${(1 - sub) * 14}px)`}}>
          <div style={{fontSize: 30, letterSpacing: 5}}>LIKE + SUBSCRIBE</div>
          <div style={{height: 6, width: 300, margin: '10px auto 0', background: 'linear-gradient(90deg, #e2384d, #ff7a4a)', borderRadius: 3, transformOrigin: 'left', transform: `scaleX(${bar})`}} />
          <div style={{fontSize: 20, letterSpacing: 6, marginTop: 14, color: '#cdbfd6'}}>MORE WHAT IFS ON SAY SUPPOSE</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
