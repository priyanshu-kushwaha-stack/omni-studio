// Chapter 4 of the muscles film (owner, 2026-11-29: chapter by chapter): the cost. The arm aches, the doctor's X-ray
// shows hairline cracks, "these are the same bones you had last week", the heel tendon and the hundred-times muscle,
// a chip of bone pulled off a hip, the tendon sensors that brake the muscle (now a hundred times too weak), tremble
// that grows with force, and a shirt that can't be buttoned. Film time 190.45-240.3 s. Lab code: not the kit.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Figure, LEADS, SIT, type Look, type Pose, type V3} from './three/Figure';
import {LooseHand} from './three/PilotProps';
import {Bedroom, BedroomLights, BED_SEAT} from './three/Bedroom';
import {Clinic, ClinicLights, FILM, COUCH_SEAT} from './three/Clinic';
import {ArmModel, ARM_TILT} from './three/ArmModel';
import {LegModel, LEG_ANCHORS, HipModel, HIP_CHIP, Sensors, ARM_SENSORS, ShirtFront} from './three/Ch4Props';
import * as THREE from 'three';
import {Shots, DataCard, Pin, Grain, ramp, blinkAt, tremble, talking, projectAt, shotAt, smooth, W, H, type Shot, type Whip, type Xf} from './film/core';

export const CH4_FROM = 190.45, CH4_TO = 240.3;
export const CH4_SECONDS = CH4_TO - CH4_FROM;

type Set = 'bed' | 'clinic' | 'leg' | 'hip' | 'sensors' | 'tremble' | 'mirror' | 'button';

// the doctor (voices.yaml "doctor"): a brisk, kind woman of about fifty in a white coat
export const DOCTOR: Look = {coat: '#f6f6f2', coatTrim: '#dcdcd6', trousers: '#3a4a6a', shoes: '#2a2630', h: 1.5, hair: 'bun', hairColor: '#4a2a1a', glasses: '#3a3a48', lashes: true, collar: true, buttons: '#9aa0b0', pockets: true};
const SHIRT: Look = {...LEADS.hoodie, coat: '#f4f2ec', coatTrim: '#e0ddd4', hood: false, strings: undefined, pockets: false, buttons: '#8a90a8', collar: true};

const DOC_AT: V3 = [0.2, 0, -1.1];
const MIRROR_LEAD: V3 = [-0.2, 0, 0.3];
const SHIRT_AT: V3 = [-0.2, 1.05, 0.44];
const NIGHT = {bloom: [1.1, 0.6] as [number, number], vignette: 0.6};

const SHOTS: Shot<Set>[] = [
  // "And there's a cost. Your arm aches.": the lead on the bed, holding their forearm
  {from: 190.45, to: 193.37, set: 'bed', pos: [[0.62, 1.05, 0.45], [0.52, 1.03, 0.32]], look: [[-0.6, 0.92, -0.95], [-0.6, 0.94, -0.95]], fov: 42, focus: [-0.55, 0.9, -0.85], bokeh: 2.2},
  // "So you see a doctor.": the clinic, wide
  {from: 193.37, to: 195.22, set: 'clinic', pos: [[1.65, 1.5, 2.2], [1.5, 1.45, 2.0]], look: [[-0.2, 1.0, -0.9], [-0.2, 1.0, -0.9]], fov: 48, focus: [-0.3, 1.0, -0.8], bokeh: 1.2},
  // "She clips your X-ray to the lightbox.": the film slides in
  {from: 195.22, to: 197.79, set: 'clinic', pos: [[-0.05, 1.45, 0.35], [0.0, 1.45, 0.22]], look: [[0.45, 1.35, -1.5], [0.48, 1.38, -1.5]], fov: 42, focus: [0.5, 1.4, -1.5], bokeh: 1.6},
  // "Hairline cracks, all the way down your forearm.": the film, the cracks drawing on
  {from: 197.79, to: 200.68, set: 'clinic', pos: [[0.55, 1.45, -0.92], [0.55, 1.45, -1.02]], look: [[0.55, 1.45, -1.6], [0.55, 1.45, -1.6]], fov: 40, focus: [0.55, 1.45, -1.59], bokeh: 1.5},
  // "From one arm wrestle.": the lead, looking at it
  {from: 200.68, to: 202.37, set: 'clinic', pos: [[0.02, 1.5, -0.22], [-0.04, 1.49, -0.26]], look: [[-0.85, 1.4, -0.55], [-0.85, 1.4, -0.55]], fov: 40, focus: [-0.85, 1.42, -0.55], bokeh: 2.4},
  // "These are the same bones you had last week. A muscle only pulls.": the doctor at the film
  {from: 202.37, to: 206.81, set: 'clinic', pos: [[-0.5, 1.4, -0.15], [-0.42, 1.39, -0.25]], look: [[0.38, 1.35, -1.25], [0.38, 1.35, -1.25]], fov: 42, focus: [0.25, 1.32, -1.1], bokeh: 1.8},
  // "Tendon and bone take the load. Yours are still built for the old you.": the two of them
  {from: 206.81, to: 211.17, set: 'clinic', pos: [[-0.1, 1.3, 1.65], [-0.15, 1.28, 1.48]], look: [[-0.3, 1.05, -0.8], [-0.3, 1.05, -0.8]], fov: 46, focus: [-0.3, 1.1, -0.8], bokeh: 1.4},
  // "Running, your heel tendon takes up to 12 times your body weight. Now the muscle pulling on it is 100 times stronger.": the leg
  {from: 211.17, to: 219.03, set: 'leg', pos: [[0.4, 0.15, 1.95], [0.22, 0.08, 1.65]], look: [[0, -0.02, 0], [0, -0.05, 0]], fov: 40, focus: [0, 0, 0], bokeh: 0.6, ...NIGHT},
  // "Young sprinters have pulled chips of bone clean off their hips.": the hip
  {from: 219.03, to: 223.12, set: 'hip', pos: [[0.55, 0.12, 1.5], [0.42, 0.06, 1.3]], look: [[0.05, -0.05, 0], [0.05, -0.05, 0]], fov: 40, focus: [0.05, 0, 0], bokeh: 0.6, ...NIGHT},
  // "Your body has a brake for this. Sensors in your tendons that tell the muscle to ease off.": the arm, the sensors glowing
  {from: 223.12, to: 228.66, set: 'sensors', pos: [[1.05, 0.26, 1.12], [0.92, 0.22, 1.0]], look: [[0.42, 0.03, 0], [0.45, 0.03, 0]], fov: 40, focus: [0.55, 0.04, 0.03], bokeh: 1.2, ...NIGHT},
  // "Now the brake is 100 times too weak.": pulled back, the muscle pulling hard, the sensors failing
  {from: 228.66, to: 231.63, set: 'sensors', pos: [[0.65, 0.42, 1.95], [0.52, 0.38, 1.75]], look: [[0, 0.03, 0], [0, 0.04, 0]], fov: 42, focus: [0, 0.08, 0], bokeh: 0.5, ...NIGHT},
  // "Worse, the harder a muscle pulls, the more it trembles.": close on the shaking muscle
  {from: 231.63, to: 235.56, set: 'tremble', pos: [[0.22, 0.33, 1.08], [0.12, 0.31, 0.98]], look: [[-0.05, 0.08, 0], [-0.05, 0.08, 0]], fov: 40, focus: [-0.05, 0.12, 0.1], bokeh: 1.4, shake: 0.004, ...NIGHT},
  // "Your tiniest slip is now 100 slips.": the lead at the mirror, fumbling with a shirt
  {from: 235.56, to: 238.45, set: 'mirror', pos: [[-0.2, 1.22, 1.95], [-0.2, 1.2, 1.72]], look: [[-0.2, 1.15, 0.3], [-0.2, 1.15, 0.3]], fov: 40, focus: [-0.2, 1.08, 0.3], bokeh: 2.0},
  // "You can't button a shirt.": the button pings off
  {from: 238.45, to: 240.3, set: 'button', pos: [[0.02, 1.15, 1.2], [-0.03, 1.14, 1.14]], look: [[-0.2, 1.07, 0.44], [-0.2, 1.07, 0.44]], fov: 38, focus: [-0.2, 1.07, 0.45], bokeh: 3.5},
];

const WHIPS: Whip[] = [{at: 193.37, dir: 'right'}];
const XFADES: Xf[] = [
  {at: 211.17, a: 210.9, b: 211.5, kind: 'push'},
  {at: 219.03, a: 218.8, b: 219.3, kind: 'soft'},
  {at: 223.12, a: 222.9, b: 223.4, kind: 'soft'},
  {at: 235.56, a: 235.3, b: 235.85, kind: 'push'},
];

// ---- poses ----

const leadAchePose = (t: number): Pose => ({
  ...SIT, seat: 0.46, kneeL: 0.1, kneeR: 0.1,
  eyes: 'narrow', blink: blinkAt(t, 0.3, 2.8), tilt: 0.1 + 0.03 * Math.sin(t * 1.4), look: [0.2, -0.5], lean: 0.12,
  armR: 0.06, swingR: -0.7, foreR: -1.2,
  armL: -0.45, swingL: -0.9, foreL: -1.5 + 0.08 * Math.sin(t * 3),
  breathe: Math.sin(t * 2),
});

const leadCouchPose = (t: number): Pose => ({
  ...SIT, seat: 0.68,
  eyes: t > 197.8 && t < 206 ? 'wide' : 'open', blink: t > 197.8 && t < 202.4 ? 0 : blinkAt(t, 0.6, 2.7),
  tilt: t > 200.6 && t < 202.4 ? -0.08 : 0.03, look: t > 202.37 ? [0.5, 0.15] : [0.4, 0.1],
  armR: 0.06, swingR: -0.55, foreR: -1.0, armL: 0.06, swingL: -0.55, foreL: -1.0,
  breathe: Math.sin(t * 2.2),
});

const docPose = (t: number): Pose => {
  const clip = t > 195.4 && t < 197.0 ? ramp(t, 195.4, 195.9) * (1 - ramp(t, 196.6, 197.0)) : 0;
  const point = t > 203.0 && t < 206.6 ? ramp(t, 203.0, 203.4) : 0;
  const tap = t > 207.0 && t < 210.9 ? ramp(t, 207.0, 207.4) : 0;
  return {
    eyes: 'open', blink: blinkAt(t, 1.1, 3.3), tilt: 0.04, look: t > 202.37 && t < 206.8 ? [-0.5, 0] : [0.3, 0.1],
    armR: 0.06 + 1.25 * point, swingR: -2.4 * clip - 0.2 * point, foreR: -0.3 + 0.1 * point - 0.1 * clip, handR: point > 0.5 ? 'point' : 'open',
    armL: 0.06 + 0.1 * tap, swingL: -0.9 * tap, foreL: -0.3 - 1.3 * tap, handL: tap > 0.5 ? 'point' : 'open',
    breathe: Math.sin(t * 1.8),
    ...talking(t, 202.37, 210.87),
  };
};

const docRy = (t: number) => (t < 197.2 ? 2.6 : t < 202.37 ? -1.15 : t < 206.81 ? -0.6 : -1.15);

const leadMirrorPose = (t: number): Pose => {
  const tr = tremble(t, 0.07 + 0.05 * ramp(t, 236.5, 237.6));
  return {
    eyes: t > 237.2 ? 'angry' : 'narrow', blink: blinkAt(t, 0.4, 2.6), tilt: 0.12, look: [0, -0.6], lean: 0.05,
    armR: -0.2 + tr, swingR: -0.6, foreR: -1.9 + tr * 2, armL: -0.2 - tr, swingL: -0.6, foreL: -1.9 - tr * 2,
    breathe: Math.sin(t * 3),
  };
};

// ---- scenes ----

const armPull = (t: number) => {
  if (t < 228.66) return 0.35 + 0.1 * Math.sin(t * 4);
  if (t < 231.63) return 0.4 + 0.6 * ramp(t, 228.9, 230.0) + 0.05 * Math.sin(t * 9);
  return 0.75 + tremble(t, 0.25);
};
const sensorGlow = (t: number) => {
  if (t < 228.66) return 0.6 + 0.4 * Math.max(0, Math.sin(t * 4));
  // failing: a weak flicker that can't keep up
  return 0.15 + 0.15 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7));
};

const scene = (shot: Shot<Set>, t: number) => {
  switch (shot.set) {
    case 'bed':
    case 'mirror':
    case 'button':
      return (
        <>
          <BedroomLights lamp={shot.set === 'bed' ? 1.3 : 0.6} />
          <Bedroom />
          {shot.set === 'bed' && <Figure look={LEADS.hoodie} pose={leadAchePose(t)} p={BED_SEAT} ry={0.05} />}
          {shot.set === 'mirror' && <Figure look={SHIRT} pose={leadMirrorPose(t)} p={MIRROR_LEAD} ry={0} />}
          {shot.set === 'button' && (() => {
            const tr = tremble(t, 0.012), pop = ramp(t, 239.15, 239.65);
            return (
              <>
                <ShirtFront p={SHIRT_AT} pop={pop} s={1.2} />
                {/* two fumbling hands at the top button, forearms running down and out toward the camera */}
                <group position={[SHIRT_AT[0] - 0.05 + tr, SHIRT_AT[1] + 0.15, SHIRT_AT[2] + 0.05]} rotation={[0, 2.5, 0]}>
                  <LooseHand p={[0, 0, 0]} r={[-0.9, 0, 0]} coat={SHIRT.coat} close={0.7} s={0.7} />
                </group>
                <group position={[SHIRT_AT[0] + 0.06 - tr, SHIRT_AT[1] + 0.16, SHIRT_AT[2] + 0.05]} rotation={[0, -2.5, 0]}>
                  <LooseHand p={[0, 0, 0]} r={[-0.9, 0, 0]} coat={SHIRT.coat} side={-1} close={0.7} s={0.7} />
                </group>
              </>
            );
          })()}
        </>
      );
    case 'clinic':
      return (
        <>
          <ClinicLights />
          <Clinic film={ramp(t, 195.9, 196.5)} />
          <Figure look={LEADS.hoodie} pose={leadCouchPose(t)} p={COUCH_SEAT} ry={2.1} />
          <Figure look={DOCTOR} pose={docPose(t)} p={t < 195.2 ? [0.9 - 0.7 * ramp(t, 193.4, 194.9), 0, -0.6 - 0.5 * ramp(t, 193.4, 194.9)] : DOC_AT} ry={docRy(t)} />
        </>
      );
    case 'leg':
      return <LegModel pull={ramp(t, 215.6, 217.6)} strain={ramp(t, 213.1, 214.3, 0, 0.3) + ramp(t, 216.2, 218.0, 0, 0.7)} t={t} />;
    case 'hip':
      return <HipModel chip={ramp(t, 221.3, 221.95)} t={t} />;
    case 'sensors':
    case 'tremble':
      return (
        <group position={shot.set === 'tremble' ? [tremble(t, 0.006), tremble(t + 1, 0.006), 0] : [0, 0, 0]}>
          <ArmModel focus={shot.set === 'tremble' ? 'muscle' : 'tendon'} pull={armPull(t)} t={t} />
          <Sensors glow={sensorGlow(t)} tilt={ARM_TILT} />
        </group>
      );
  }
};

// ---- overlays ----

// cracks drawing down the X-ray film, along both bones
const CRACKS: [number, number][][] = [
  [[0.42, 0.98], [0.4, 0.86], [0.43, 0.76], [0.4, 0.64], [0.42, 0.52], [0.41, 0.44]],
  [[0.59, 0.96], [0.61, 0.84], [0.58, 0.72], [0.61, 0.6], [0.59, 0.5]],
  [[0.4, 0.72], [0.35, 0.69]],
  [[0.61, 0.66], [0.66, 0.63]],
];
const XrayCracks: React.FC<{t: number}> = ({t}) => {
  if (t < 197.9 || t > 200.68) return null;
  const shot = shotAt(SHOTS, t);
  const tl = projectAt(shot, t, [FILM.c[0] - FILM.w / 2, FILM.c[1] + FILM.h / 2, FILM.c[2] + 0.002]);
  const br = projectAt(shot, t, [FILM.c[0] + FILM.w / 2, FILM.c[1] - FILM.h / 2, FILM.c[2] + 0.002]);
  const P = ([u, v]: [number, number]) => `${tl.x + (br.x - tl.x) * u},${tl.y + (br.y - tl.y) * (1 - v)}`;
  const k = ramp(t, 198.0, 199.9);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {CRACKS.map((c, i) => {
        const n = Math.max(2, Math.ceil(c.length * Math.min(1, k * (i < 2 ? 1 : 1.4))));
        return <polyline key={i} points={c.slice(0, n).map(P).join(' ')} fill="none" stroke="#ff5a6a" strokeWidth={3} strokeLinejoin="round" opacity={0.95} style={{filter: 'drop-shadow(0 0 4px #ff3a4a)'}} />;
      })}
    </svg>
  );
};

const armWorld = (p: V3) => new THREE.Vector3(...p).applyEuler(ARM_TILT).toArray() as V3;

const Pins: React.FC<{t: number}> = ({t}) => {
  const shot = shotAt(SHOTS, t);
  if (shot.set === 'leg') {
    const a = projectAt(shot, t, LEG_ANCHORS.tendon), b = projectAt(shot, t, LEG_ANCHORS.calf);
    return (
      <>
        <Pin t={t} at={213.12} x={a.x} y={a.y} dx={-200} dy={40} name="HEEL TENDON, RUNNING" mult="×12 body weight" />
        <Pin t={t} at={217.22} x={b.x} y={b.y} dx={-170} dy={-90} name="THE MUSCLE ON IT" mult="×100" hot />
      </>
    );
  }
  if (shot.set === 'hip') {
    const a = projectAt(shot, t, new THREE.Vector3(...HIP_CHIP).applyEuler(new THREE.Euler(0.1, -0.5, 0)).toArray() as V3);
    return <Pin t={t} at={221.5} x={a.x} y={a.y} dx={190} dy={-80} name="BONE PULLED OFF" mult="by its own muscle" hot />;
  }
  if (shot.set === 'sensors') {
    const s = projectAt(shot, t, armWorld(ARM_SENSORS[2]));
    return (
      <>
        <Pin t={t} at={225.42} until={228.6} x={s.x} y={s.y} dx={-60} dy={-120} name="TENDON SENSORS" mult="ease off" />
        <Pin t={t} at={229.78} x={s.x} y={s.y} dx={-60} dy={-120} name="THE BRAKE" mult="×100 too weak" hot />
      </>
    );
  }
  return null;
};

const Cards: React.FC<{t: number}> = ({t}) => (
  <>
    <DataCard t={t} at={232.94} until={235.3} x={320} y={150} title="THE HARDER IT PULLS" value="the more it shakes" />
    <DataCard t={t} at={237.16} until={238.4} x={980} y={150} title="ONE TINY SLIP" value="×100" hot />
  </>
);

export const Ch4: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = CH4_FROM + f / fps;
  // the full film splices chapters together: renders with {noDip: true} leave out the fade to and from black
  const dip = getInputProps().noDip ? 0 : ramp(t, CH4_FROM, CH4_FROM + 0.4, 1, 0) + ramp(t, CH4_TO - 0.35, CH4_TO);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('ch4_mix.wav')} />
      <Shots t={t} shots={SHOTS} whips={WHIPS} xfades={XFADES} scene={scene} />
      <XrayCracks t={t} />
      <Pins t={t} />
      <Cards t={t} />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: smooth(Math.min(1, dip))}} />
    </AbsoluteFill>
  );
};
