// Chapter 2 of the muscles film (owner, 2026-11-29: chapter by chapter): the morning after. Snooze through the phone,
// the grip numbers, breakfast (fork knot, bowl in pieces, "Dude, what is wrong with your hands?"), the bite on a molar
// in night space, then the street: the car lift, the cracked pavement, the stalled bus and why the feet slide.
// Film time 55.3-121.75 s of the narration mix; `t` below is always film time. Lab code: not the kit.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Figure, LEADS, LOOKS, SIT, type Look, type Pose, type V3} from './three/Figure';
import {Kitchen, KitchenLights} from './three/Kitchen';
import {LooseHand, RiceBall} from './three/PilotProps';
import {Bedroom, BedroomLights, BED_SEAT, STAND_TOP} from './three/Bedroom';
import {Street, StreetLights, Car, Bus, Cracks, PAVE_Y} from './three/Street';
import {Phone, Fork, Bowl, ToothSpace} from './three/Ch2Props';
import {
  Shots, DataCard, Pin, Grain, ramp, blinkAt, tremble, talking, projectAt, shotAt, smooth, W, H,
  type Shot, type Whip, type Xf,
} from './film/core';

export const CH2_FROM = 55.3, CH2_TO = 121.75;
export const CH2_SECONDS = CH2_TO - CH2_FROM;

type Set = 'bed' | 'phone' | 'kitchen' | 'fork' | 'bowl' | 'tooth' | 'street' | 'bus';

// the lead's kid cousin, who films everything (voices.yaml "student")
export const COUSIN: Look = {coat: '#7ad84a', coatTrim: '#5ab830', trousers: '#2f3a4a', shoes: '#ffffff', sole: '#ffffff', h: 1.22, hair: 'cap', hairColor: '#ff5a3a', hood: true, strings: '#fff4e2', backpack: '#ff8a1f'};

// staging
const K_LEAD: V3 = [-1.0, 0, -0.4], K_GRAN: V3 = [-0.25, 0, -0.98], K_COUSIN: V3 = [0.5, 0, -0.12];
const INS_FORK: V3 = [-0.52, 0.56, -0.26], INS_BOWL: V3 = [-0.56, 0.545, -0.1];
const S_LEAD: V3 = [0.25, PAVE_Y, -0.95], S_COUSIN: V3 = [1.45, PAVE_Y, -1.55];
const CAR_AT: V3 = [0.15, 0, -0.02];
const BUS_AT: V3 = [-4.1, 0, 0.6];

const SHOTS: Shot<Set>[] = [
  // "The alarm.": the bedroom at dawn, the lead sitting up in bed, the phone buzzing on the nightstand
  {from: 55.3, to: 57.8, set: 'bed', pos: [[1.0, 1.35, 1.35], [0.78, 1.25, 1.05]], look: [[-0.3, 0.72, -1.0], [-0.28, 0.72, -1.0]], fov: 50, focus: [-0.4, 0.8, -1.0], bokeh: 1.2},
  // "you tap snooze and your thumb goes straight through the phone": insert on the nightstand
  {from: 57.8, to: 60.25, set: 'phone', pos: [[0.48, 0.8, -0.72], [0.44, 0.78, -0.78]], look: [[0.14, 0.57, -1.16], [0.14, 0.57, -1.16]], fov: 38, focus: [0.14, 0.57, -1.16], bokeh: 4},
  // "An adult hand squeezes with about forty kilos. You? Four tons.": the lead stares at their hand
  {from: 60.25, to: 65.32, set: 'bed', pos: [[0.62, 1.05, 0.45], [0.5, 1.03, 0.3]], look: [[-0.6, 0.92, -0.95], [-0.6, 0.94, -0.95]], fov: 42, focus: [-0.55, 0.9, -0.85], bokeh: 2.2},
  // "Breakfast.": the kitchen, the three of them at the table
  {from: 65.32, to: 66.6, set: 'kitchen', pos: [[1.3, 1.35, 1.9], [1.18, 1.3, 1.72]], look: [[-0.4, 0.72, -0.45], [-0.4, 0.72, -0.45]], fov: 50, focus: [-0.4, 0.8, -0.45], bokeh: 1.2},
  // "Your fork ties itself into a knot.": insert
  {from: 66.6, to: 69.1, set: 'fork', pos: [[-0.27, 0.78, 0.02], [-0.3, 0.76, -0.02]], look: [[-0.52, 0.58, -0.27], [-0.52, 0.58, -0.27]], fov: 36, focus: [-0.52, 0.58, -0.27], bokeh: 4},
  // "The bowl is in pieces.": insert
  {from: 69.1, to: 71.03, set: 'bowl', pos: [[-0.28, 0.82, 0.25], [-0.3, 0.8, 0.21]], look: [[-0.56, 0.57, -0.1], [-0.56, 0.57, -0.1]], fov: 36, focus: [-0.56, 0.57, -0.1], bokeh: 4},
  // "Gran stares.": Gran across the table
  {from: 71.03, to: 72.5, set: 'kitchen', pos: [[-0.4, 1.0, 0.05], [-0.37, 1.0, -0.05]], look: [[-0.25, 0.92, -0.98], [-0.25, 0.92, -0.98]], fov: 40, focus: [-0.25, 0.95, -0.98], bokeh: 2.5},
  // "Your cousin stares.": the cousin at the end of the table
  {from: 72.5, to: 74.1, set: 'kitchen', pos: [[-0.62, 1.1, 0.6], [-0.55, 1.08, 0.5]], look: [[0.5, 0.92, -0.12], [0.5, 0.92, -0.12]], fov: 40, focus: [0.5, 0.95, -0.12], bokeh: 2.5},
  // "Dude, what is wrong with your hands?": over the lead's shoulder, the cousin pointing
  {from: 74.1, to: 77.27, set: 'kitchen', pos: [[-1.55, 1.18, 0.3], [-1.45, 1.15, 0.2]], look: [[0.3, 0.92, -0.2], [0.3, 0.92, -0.2]], fov: 44, focus: [0.45, 0.95, -0.15], bokeh: 1.8},
  // "A human jaw bites with up to 700 newtons.": the molar in night space, a slow orbit
  {from: 77.27, to: 80.48, set: 'tooth', pos: [[0.95, 0.62, 1.6], [0.45, 0.56, 1.42]], look: [[0, 0.15, 0], [0, 0.17, 0]], fov: 40, focus: [0, 0.2, 0], bokeh: 0.6, bloom: [1.1, 0.6], vignette: 0.6},
  // "That's a grown man standing on one tooth.": closer, the man lands on a cusp
  {from: 80.48, to: 83.1, set: 'tooth', pos: [[0.6, 0.72, 1.05], [0.5, 0.7, 0.95]], look: [[-0.05, 0.42, 0.05], [-0.05, 0.42, 0.05]], fov: 40, focus: [-0.05, 0.45, 0.05], bokeh: 1.2, bloom: [1.1, 0.6], vignette: 0.6},
  // "A hundred times that is a truck, and your teeth are still teeth.": pull back, the truck lands
  {from: 83.1, to: 87.3, set: 'tooth', pos: [[0.85, 0.8, 1.7], [1.0, 0.88, 2.05]], look: [[0, 0.38, 0], [0, 0.4, 0]], fov: 40, focus: [0, 0.4, 0], bokeh: 0.6, bloom: [1.1, 0.6], vignette: 0.6},
  // "You learn to chew like you're defusing something.": the lead, very carefully, a rice ball
  {from: 87.3, to: 90.03, set: 'kitchen', pos: [[-0.1, 1.0, 0.08], [-0.2, 1.0, 0.0]], look: [[-1.0, 1.0, -0.4], [-1.0, 1.02, -0.4]], fov: 40, focus: [-1.0, 0.95, -0.4], bokeh: 2.4},
  // "A beginner deadlifts about 70 kilos. So you lift seven tons, heavier than a bull elephant.": the street
  {from: 90.03, to: 97.34, set: 'street', pos: [[2.7, 1.2, 2.5], [2.35, 1.15, 2.15]], look: [[0.55, 0.75, -0.9], [0.5, 0.75, -0.9]], fov: 48, focus: [0.4, 0.85, -0.9], bokeh: 1.0},
  // "You lift a parked car with one hand. Easy.": low and wide, the car goes up
  {from: 97.34, to: 101.2, set: 'street', pos: [[1.75, 0.38, 1.9], [1.5, 0.42, 1.65]], look: [[0.25, 1.15, -0.85], [0.25, 1.3, -0.85]], fov: 54, focus: [0.25, 1.0, -0.9], bokeh: 0.8},
  // "Then the pavement cracks. All seven tons on two shoes.": on the shoes
  {from: 101.2, to: 105.94, set: 'street', pos: [[0.95, 0.28, 0.25], [0.85, 0.25, 0.12]], look: [[0.25, 0.22, -0.95], [0.25, 0.22, -0.95]], fov: 46, focus: [0.25, 0.15, -0.95], bokeh: 1.6, shake: 0.008},
  // "Plus, you're a crane. Minus, you're a crane in sneakers.": the face under the car
  {from: 105.94, to: 110.6, set: 'street', pos: [[1.05, 1.28, 0.55], [0.92, 1.25, 0.4]], look: [[0.25, 1.32, -0.95], [0.25, 1.34, -0.95]], fov: 40, focus: [0.25, 1.3, -0.95], bokeh: 2.2},
  // "The catch, a stalled bus. You push and your feet just slide.": side on to the bus
  {from: 110.6, to: 116.0, set: 'bus', pos: [[-1.55, 0.95, 3.0], [-1.45, 0.88, 2.7]], look: [[-2.3, 0.8, 0.6], [-2.2, 0.75, 0.6]], fov: 46, focus: [-1.5, 0.8, 0.6], bokeh: 1.0},
  // "You still weigh 70 kilos. The ground only grips you as hard as you press down.": closer, the forces drawn on
  {from: 116.0, to: 121.75, set: 'bus', pos: [[-0.55, 0.9, 2.75], [-0.52, 0.9, 2.65]], look: [[-1.55, 0.72, 0.6], [-1.55, 0.72, 0.6]], fov: 42, focus: [-1.2, 0.7, 0.6], bokeh: 1.2},
];

const WHIPS: Whip[] = [
  {at: 65.32, dir: 'right'},
  {at: 90.03, dir: 'right'},
  {at: 110.6, dir: 'left'},
];
const XFADES: Xf[] = [
  {at: 77.27, a: 76.95, b: 77.6, kind: 'push'},
  {at: 87.3, a: 87.05, b: 87.6, kind: 'soft'},
];

// ---- poses ----

const leadBedPose = (t: number): Pose => {
  const reach = t < 58 ? ramp(t, 56.7, 57.4) : 0;
  const stare = ramp(t, 60.3, 60.9);
  const tr = tremble(t, 0.02 * stare);
  return {
    ...SIT, seat: 0.46, kneeL: 0.1, kneeR: 0.1,
    eyes: t < 58.6 ? 'narrow' : t < 63.3 ? 'wide' : 'wide',
    blink: t < 57 ? 0.6 : blinkAt(t, 0.2, 2.6),
    tilt: t < 57 ? 0.18 + 0.03 * Math.sin(t * 1.5) : 0.04 + tr,
    look: t < 60.3 ? [0.6, -0.3] : [0.15, -0.55],
    lean: t < 57 ? 0.12 : 0.05,
    armR: 0.06 + 0.9 * reach, foreR: -0.3 - 0.4 * reach - 1.3 * stare + tr, swingR: -0.4 - 0.3 * reach - 0.4 * stare,
    handR: 'open',
    armL: 0.06, foreL: -0.8, swingL: -0.4,
    breathe: Math.sin(t * (t < 57 ? 1.2 : 3)),
  };
};

const leadKitchenPose = (t: number): Pose => {
  const chew = t >= 87.3;
  return {
    ...SIT, seat: 0.35,
    eyes: chew ? 'narrow' : t > 70 ? 'wide' : 'open',
    blink: blinkAt(t, 0.5, 2.9),
    tilt: chew ? 0.03 * Math.sin(t * 2.2) : 0.02,
    look: chew ? [0.35, -0.12] : t > 74 ? [0.6, 0.05] : [0.2, -0.5],
    lean: 0.06,
    armR: 0.05, swingR: chew ? -0.6 : -0.7, foreR: chew ? -1.95 + 0.05 * Math.sin(t * 3) : -0.9, holdR: chew ? 'rice' : undefined,
    armL: 0.05, swingL: -0.7, foreL: -0.9,
    breathe: Math.sin(t * 2),
  };
};

const granKitchenPose = (t: number): Pose => ({
  ...SIT, seat: 0.35,
  eyes: t > 70.1 && t < 87 ? 'wide' : 'open', blink: t > 70.1 && t < 74 ? 0 : blinkAt(t, 1.3),
  tilt: t > 70.1 ? -0.06 : 0.05, look: [-0.5, -0.2],
  armR: 0.05, swingR: -0.8, foreR: -1.4, holdR: 'cup',
  armL: 0.05, swingL: -0.6, foreL: -0.9,
  breathe: Math.sin(t * 1.6),
});

const cousinKitchenPose = (t: number): Pose => {
  const point = ramp(t, 74.2, 74.5);
  return {
    eyes: t > 70.1 ? 'wide' : 'happy', blink: t > 72.5 && t < 77 ? 0 : blinkAt(t, 0.9, 2.4),
    tilt: 0.04, look: [-0.6, -0.2],
    armR: 0.05, swingR: -0.25, foreR: -1.6, holdR: 'phone',
    armL: 0.05 + 0.05 * point, swingL: -1.3 * point, foreL: -0.15 - 0.2 * (1 - point), handL: point > 0.5 ? 'point' : 'open',
    breathe: Math.sin(t * 2.4),
    ...talking(t, 74.17, 76.97),
  };
};

// the car lift on the street: the lead's right arm goes straight up, the car rides on the hand
const liftK = (t: number) => ramp(t, 97.9, 99.0);

const leadStreetPose = (t: number): Pose => {
  const up = liftK(t);
  const worried = t > 108.2;
  const tr = tremble(t, 0.015 * up);
  return {
    eyes: t < 97.9 ? 'happy' : t < 100.1 ? 'narrow' : worried ? 'wide' : 'happy',
    blink: blinkAt(t, 0.3, 2.8),
    tilt: (worried ? -0.06 : 0.06) + tr,
    look: up > 0.5 ? (worried ? [0.1, -0.6] : [0.5, 0.2]) : [0.4, 0],
    lean: -0.04 * up,
    armR: 0.06, swingR: -3.05 * up, foreR: -0.15 + 0.15 * up + tr, handR: 'open',
    armL: 0.06 + 0.25 * up, swingL: 0, foreL: -0.4,
    kneeL: 0.15 * up, kneeR: 0.15 * up, bob: -0.03 * up,
    breathe: Math.sin(t * 2.5),
  };
};

const cousinStreetPose = (t: number): Pose => ({
  eyes: t > 97.9 ? 'wide' : 'happy', blink: blinkAt(t, 1.1, 2.4), tilt: 0.05, look: [-0.5, t > 97.9 ? 0.4 : 0],
  armR: 0.05, swingR: -0.4, foreR: -1.7, holdR: 'phone', armL: 0.05 + (t > 95.3 && t < 97.3 ? 1.2 : 0), foreL: -0.4,
  breathe: Math.sin(t * 2.6),
});

// pushing the bus: the lead leans in, arms out; from 114.2 the feet slide back
const slide = (t: number) => ramp(t, 114.2, 115.6, 0, 0.5);
const leadBusPose = (t: number): Pose => {
  const push = ramp(t, 112.9, 113.3);
  const sl = slide(t) / 0.5;
  const run = Math.sin(t * 18) * sl;
  return {
    eyes: t > 114.3 ? 'wide' : 'angry', blink: 0, tilt: 0.05, look: [0, 0.1],
    lean: 0.3 * push,
    armL: 0.05, armR: 0.05, swingL: -1.45 * push, swingR: -1.45 * push, foreL: -0.15, foreR: -0.15, handL: 'open', handR: 'open',
    hipL: -0.5 * push + 0.3 * run, hipR: 0.35 * push - 0.3 * run, kneeL: 0.3 * push, kneeR: 0.15 * push,
    breathe: Math.sin(t * 5),
  };
};

// ---- the scene for each set ----

const scene = (shot: Shot<Set>, t: number) => {
  switch (shot.set) {
    case 'bed':
    case 'phone': {
      const tap = ramp(t, 58.05, 58.62), split = ramp(t, 58.62, 58.85);
      return (
        <>
          <BedroomLights lamp={0.9} />
          <Bedroom />
          <Figure look={LEADS.hoodie} pose={leadBedPose(t)} p={BED_SEAT} ry={0.05} />
          <Phone p={[STAND_TOP[0] - 0.08, STAND_TOP[1], STAND_TOP[2] + 0.04]} ry={0.25} ring={t < 58.62 ? 1 : 0} split={split} t={t} />
          {shot.set === 'phone' && (
            <group position={[STAND_TOP[0] - 0.1, STAND_TOP[1] + 0.03 + 0.2 * (1 - tap) - 0.01 * split, STAND_TOP[2] + 0.07]} rotation={[0.4 * (1 - tap), 0.9, 0]}>
              <LooseHand p={[0, 0, 0]} r={[-0.5, 0, 0]} coat={LEADS.hoodie.coat} close={0.3} s={1.1} />
            </group>
          )}
          {shot.set === 'phone' && <Cracks p={[STAND_TOP[0] - 0.08, STAND_TOP[1] + 0.003, STAND_TOP[2] + 0.04]} k={ramp(t, 58.64, 58.9)} size={0.32} seed={9} />}
        </>
      );
    }
    case 'kitchen':
    case 'fork':
    case 'bowl':
      return (
        <>
          <KitchenLights />
          <Kitchen />
          {shot.set === 'kitchen' && <Figure look={{...LEADS.hoodie, blush: t > 87.3}} pose={leadKitchenPose(t)} p={K_LEAD} ry={1.45} />}
          <Figure look={LOOKS.gran} pose={granKitchenPose(t)} p={K_GRAN} ry={0.08} />
          <Figure look={COUSIN} pose={cousinKitchenPose(t)} p={K_COUSIN} ry={-1.35} />
          <Bowl p={INS_BOWL} burst={ramp(t, 69.9, 70.25)} s={1.25} />
          {shot.set !== 'fork' && <Fork p={[INS_FORK[0] + 0.02, 0.552, INS_FORK[2] + 0.08]} r={[Math.PI / 2, 0, 0.4]} knot={ramp(t, 67.1, 68.4)} />}
          {shot.set === 'fork' && (
            <>
              <Fork p={INS_FORK} r={[0.2, 0.3, 0.25]} knot={ramp(t, 67.1, 68.4)} s={1.3} />
              <LooseHand p={[INS_FORK[0] - 0.13, INS_FORK[1] - 0.02, INS_FORK[2] + 0.04]} r={[0, Math.PI / 2 + 0.3, 0.2]} coat={LEADS.hoodie.coat} close={0.75} s={1.15} />
            </>
          )}
          {shot.set === 'bowl' && (
            <LooseHand p={[INS_BOWL[0] - 0.1 - 0.03 * ramp(t, 69.9, 70.25), INS_BOWL[1] + 0.05, INS_BOWL[2] + 0.04]} r={[0, Math.PI / 2 + 0.4, 0.5]} coat={LEADS.hoodie.coat} close={ramp(t, 69.3, 69.95, 0.3, 0.9)} s={1.15} />
          )}
        </>
      );
    case 'tooth':
      return <ToothSpace t={t} man={ramp(t, 80.75, 81.35)} truck={ramp(t, 84.35, 84.8)} glow={Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 85.6) / 1.4)) * Math.PI))} />;
    case 'street': {
      const up = liftK(t);
      // car rides from the kerb up onto the raised right hand
      const carP: V3 = [CAR_AT[0] + (S_LEAD[0] + 0.12 - CAR_AT[0]) * up, CAR_AT[1] + (PAVE_Y + 1.3) * up, CAR_AT[2] + (S_LEAD[2] - CAR_AT[2]) * up];
      return (
        <>
          <StreetLights />
          <Street />
          <Car p={carP} r={[0.08 * up, 0.15 * up, -0.06 * up]} />
          <Figure look={LEADS.hoodie} pose={leadStreetPose(t)} p={S_LEAD} ry={0.35} />
          <Figure look={COUSIN} pose={cousinStreetPose(t)} p={S_COUSIN} ry={-0.9} />
          <Cracks p={[S_LEAD[0], PAVE_Y + 0.002, S_LEAD[2]]} k={ramp(t, 101.22, 101.9)} size={2.4} />
        </>
      );
    }
    case 'bus': {
      const leadP: V3 = [BUS_AT[0] + 2.75 + slide(t), 0, BUS_AT[2]];
      return (
        <>
          <StreetLights />
          <Street />
          <Bus p={BUS_AT} t={t} hazard />
          <Figure look={LEADS.hoodie} pose={leadBusPose(t)} p={leadP} ry={-Math.PI / 2} />
          {/* skid marks behind the shoes */}
          {slide(t) > 0.02 && (
            <mesh position={[leadP[0] - slide(t) / 2 + 0.05, 0.004, leadP[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[slide(t), 0.22]} />
              <meshBasicMaterial color="#2a2228" transparent opacity={0.35} />
            </mesh>
          )}
        </>
      );
    }
  }
};

// ---- overlays ----

const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; color: string; w: number; k: number}> = ({x1, y1, x2, y2, color, w, k}) => {
  const xe = x1 + (x2 - x1) * k, ye = y1 + (y2 - y1) * k;
  const a = Math.atan2(ye - y1, xe - x1), h = w * 2.6;
  return (
    <g>
      <line x1={x1} y1={y1} x2={xe - Math.cos(a) * h * 0.6} y2={ye - Math.sin(a) * h * 0.6} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${xe},${ye} ${xe - Math.cos(a - 0.45) * h},${ye - Math.sin(a - 0.45) * h} ${xe - Math.cos(a + 0.45) * h},${ye - Math.sin(a + 0.45) * h}`} fill={color} />
    </g>
  );
};

const Forces: React.FC<{t: number}> = ({t}) => {
  if (t < 116) return null;
  const shot = shotAt(SHOTS, t);
  const leadX = BUS_AT[0] + 2.75 + slide(t);
  const body = projectAt(shot, t, [leadX + 0.05, 0.75, BUS_AT[2]]);
  const feet = projectAt(shot, t, [leadX + 0.15, 0.02, BUS_AT[2]]);
  const hands = projectAt(shot, t, [leadX - 0.42, 1.0, BUS_AT[2]]);
  const k1 = ramp(t, 116.2, 116.7), k2 = ramp(t, 117.0, 117.5), k3 = ramp(t, 118.6, 119.1);
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g opacity={k1}><Arrow x1={body.x} y1={body.y} x2={body.x} y2={body.y + 210} color="#fff6e8" w={9} k={k1} /></g>
        <g opacity={k2}><Arrow x1={hands.x + 40} y1={hands.y} x2={hands.x - 230} y2={hands.y} color="#ff4a5a" w={13} k={k2} /></g>
        <g opacity={k3}><Arrow x1={feet.x - 30} y1={feet.y + 6} x2={feet.x + 70} y2={feet.y + 6} color="#ffd23a" w={6} k={k3} /></g>
      </svg>
      <Pin t={t} at={116.3} x={body.x} y={body.y + 120} dx={150} dy={-30} name="YOU STILL WEIGH" mult="70 kg" />
      <Pin t={t} at={117.1} x={hands.x - 120} y={hands.y} dx={-40} dy={-90} name="PUSH" mult="×100" hot />
      <Pin t={t} at={118.7} x={feet.x + 30} y={feet.y + 6} dx={160} dy={-70} name="GRIP" mult="×1" />
    </>
  );
};

const Cards: React.FC<{t: number}> = ({t}) => (
  <>
    <DataCard t={t} at={60.45} until={65.05} x={300} y={150} title="AN ADULT'S GRIP" value="≈ 40 kg" />
    <DataCard t={t} at={64.16} until={65.05} x={980} y={150} title="YOURS" value="4,000 kg" hot />
    <DataCard t={t} at={77.47} until={83.0} x={320} y={140} title="A HUMAN BITE" value="≈ 700 N" note="about one grown man" />
    <DataCard t={t} at={84.7} until={87.0} x={960} y={140} title="YOUR BITE" value="70,000 N" note="about a truck" hot />
    <DataCard t={t} at={90.23} until={97.1} x={300} y={140} title="A BEGINNER'S DEADLIFT" value="≈ 70 kg" />
    <DataCard t={t} at={93.98} until={97.1} x={980} y={140} title="YOURS" value="7,000 kg" hot />
    <DataCard t={t} at={96.44} until={97.1} x={980} y={290} title="A BULL ELEPHANT" value="≈ 6,000 kg" />
    <DataCard t={t} at={103.58} until={105.7} x={960} y={160} title="ALL ON TWO SHOES" value="7,000 kg" hot />
  </>
);

const ToothPins: React.FC<{t: number}> = ({t}) => {
  if (t < 85.7 || t > 87.3) return null;
  const shot = shotAt(SHOTS, t);
  const a = projectAt(shot, t, [0.15, 0.1, 0.18]);
  return <Pin t={t} at={85.7} x={a.x} y={a.y} dx={130} dy={60} name="TOOTH" mult="×1" />;
};

export const Ch2: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = CH2_FROM + f / fps;
  // the full film splices chapters together: renders with {noDip: true} leave out the fade to and from black
  const dip = getInputProps().noDip ? 0 : ramp(t, CH2_FROM, CH2_FROM + 0.4, 1, 0) + ramp(t, CH2_TO - 0.35, CH2_TO);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('ch2_mix.wav')} />
      <Shots t={t} shots={SHOTS} whips={WHIPS} xfades={XFADES} scene={scene} />
      <Cards t={t} />
      <ToothPins t={t} />
      <Forces t={t} />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: smooth(Math.min(1, dip))}} />
    </AbsoluteFill>
  );
};
