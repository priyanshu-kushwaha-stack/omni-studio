// Chapter 5 of the muscles film (owner, 2026-11-29: chapter by chapter): the heart. Gran walks the lead through the
// station crowd every morning, taps her cane twice at the gate and presses a rice ball into their palm ("Hold it like
// it's asleep"). Today it bursts; the lead hides their hands; the steel pillar has their handprint in it ("Did I do
// something wrong, love?"). Every night they practise: an egg, a rice ball, a hug that folds a lamppost. 41 burst,
// none held. Film time 240.3-277.55 s. Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Figure, LEADS, LOOKS, SIT, walkCycle, type Look, type Pose, type V3} from './three/Figure';
import {LooseHand, RiceBall} from './three/PilotProps';
import {PlatformSunset, PlatformLights} from './three/PlatformSunset';
import {Kitchen} from './three/Kitchen';
import {Street, PAVE_Y} from './three/Street';
import {Gates, Pillar, PRINT_AT, BurstRice, Egg, FoldingLamppost, Cane, NightDome, NightWindow, NightKitchenLights, NightStreetLights} from './three/Ch5Props';
import {Shots, DataCard, Grain, ramp, blinkAt, tremble, talking, smooth, WIDE, type Shot, type Whip, type Xf} from './film/core';

export const CH5_FROM = 240.3, CH5_TO = 277.55;
export const CH5_SECONDS = CH5_TO - CH5_FROM;

type Set = 'platform' | 'gate' | 'palm' | 'burst' | 'print' | 'night' | 'egg' | 'rice' | 'lamp' | 'mess';

const GATE_Z = 2.4;
const GRAN_AT: V3 = [-1.05, 0, 1.6], LEAD_AT: V3 = [-0.45, 0, 1.42];
const GRAN_RY = 2.03, LEAD_RY = -1.1;
const PILLAR: V3 = [0.12, 0, 1.38];
const INS: V3 = [-0.75, 0.98, 1.55];
const READER: V3 = [-1.44, 1.045, GATE_Z - 0.22];
const K_LEAD: V3 = [-1.0, 0, -0.4], TABLE_INS: V3 = [-0.52, 0.6, -0.26];
const LAMP: V3 = [0.55, PAVE_Y, -1.0], HUG_AT: V3 = [0.22, PAVE_Y, -1.0];

// the morning walk: from 242.2 to 245.0 they come up the platform to the gate, arm in arm
const walkK = (t: number) => ramp(t, 242.2, 245.0);
const granP = (t: number): V3 => (t < 245.0 ? [-1.2, 0, -1.3 + (GRAN_AT[2] + 1.3) * walkK(t)] : GRAN_AT);
const leadP = (t: number): V3 => (t < 245.0 ? [-0.82, 0, -1.3 + (GRAN_AT[2] + 1.3) * walkK(t)] : LEAD_AT);

const SHOTS: Shot<Set>[] = [
  // "And then there's Gran.": Gran on the platform, smiling
  {from: 240.3, to: 241.99, set: 'platform', pos: [[-1.5, 1.18, 0.35], [-1.48, 1.17, 0.2]], look: [[-1.2, 1.05, -1.3], [-1.2, 1.05, -1.3]], fov: 40, focus: [-1.2, 1.05, -1.3], bokeh: 2.4},
  // "Every morning she takes your arm through the station crowd.": wide over the gates, the camera finds them
  {from: 241.99, to: 245.2, set: 'platform', pos: [[0.45, 1.75, 3.7], [0.05, 1.55, 3.1]], look: [[-0.9, 0.95, -0.6], [-1.0, 1.0, 0.6]], fov: WIDE, focus: [-1.0, 1.0, 0.4], bokeh: 0.6},
  // "She taps her cane twice at the gate": the reader, the cane tip
  {from: 245.2, to: 247.53, set: 'gate', pos: [[-0.62, 1.2, 1.78], [-0.66, 1.18, 1.82]], look: [[-1.36, 1.0, 1.95], [-1.36, 1.0, 1.95]], fov: 40, focus: [-1.38, 1.02, 2.0], bokeh: 2.2},
  // "and she presses a rice ball into your palm.": the hands
  {from: 247.53, to: 250.42, set: 'palm', pos: [[-0.6, 1.12, 2.08], [-0.62, 1.1, 2.02]], look: [[-0.76, 0.96, 1.55], [-0.76, 0.96, 1.55]], fov: 36, focus: [-0.76, 0.97, 1.55], bokeh: 4},
  // "Hold it like it's asleep.": Gran
  {from: 250.42, to: 253.6, set: 'platform', pos: [[-0.28, 1.18, 0.82], [-0.34, 1.17, 0.9]], look: [[-1.05, 1.08, 1.6], [-1.05, 1.08, 1.6]], fov: 30, focus: [-1.05, 1.08, 1.6], bokeh: 2.4},
  // "Today it bursts between your fingers.": the hand closes too hard
  {from: 253.6, to: 256.33, set: 'burst', pos: [[-0.6, 1.12, 2.06], [-0.63, 1.1, 2.0]], look: [[-0.76, 0.96, 1.55], [-0.76, 0.96, 1.55]], fov: 36, focus: [-0.76, 0.97, 1.55], bokeh: 4},
  // "She holds out her hand.": side on to the two of them
  {from: 256.33, to: 258.1, set: 'platform', pos: [[-0.75, 1.15, -0.25], [-0.75, 1.13, -0.1]], look: [[-0.75, 0.95, 1.5], [-0.75, 0.95, 1.5]], fov: 44, focus: [-0.75, 1.0, 1.5], bokeh: 1.6},
  // "You hide yours behind your back.": the lead, from Gran's side
  {from: 258.1, to: 260.19, set: 'platform', pos: [[0.55, 1.05, 0.8], [0.47, 1.02, 0.88]], look: [[-0.45, 0.9, 1.42], [-0.5, 0.9, 1.45]], fov: 38, focus: [-0.45, 0.85, 1.42], bokeh: 2.2},
  // "The steel pillar you leaned on has your handprint in it.": push in on the pillar
  {from: 260.19, to: 263.8, set: 'print', pos: [[-0.55, 1.2, 1.85], [-0.4, 1.17, 1.6]], look: [[0.0, 1.15, 1.38], [0.0, 1.15, 1.38]], fov: 36, focus: [0.0, 1.15, 1.38], bokeh: 2.0},
  // "Did I do something wrong, love?": Gran, close
  {from: 263.8, to: 266.34, set: 'platform', pos: [[-0.42, 1.16, 0.98], [-0.47, 1.16, 1.03]], look: [[-1.05, 1.1, 1.6], [-1.05, 1.1, 1.6]], fov: 28, focus: [-1.05, 1.12, 1.6], bokeh: 3},
  // "So every night you practise.": the kitchen at night, the lead alone at the table
  {from: 266.34, to: 268.91, set: 'night', pos: [[1.3, 1.35, 1.9], [1.15, 1.3, 1.7]], look: [[-0.5, 0.72, -0.45], [-0.5, 0.72, -0.45]], fov: 50, focus: [-0.6, 0.8, -0.4], bokeh: 1.2},
  // "An egg in two fingers,": insert
  {from: 268.91, to: 270.68, set: 'egg', pos: [[-0.27, 0.8, 0.02], [-0.3, 0.78, -0.02]], look: [[-0.52, 0.62, -0.26], [-0.52, 0.62, -0.26]], fov: 36, focus: [-0.52, 0.62, -0.26], bokeh: 4},
  // "a rice ball.": insert
  {from: 270.68, to: 271.97, set: 'rice', pos: [[-0.27, 0.8, 0.02], [-0.3, 0.78, -0.02]], look: [[-0.52, 0.62, -0.26], [-0.52, 0.62, -0.26]], fov: 36, focus: [-0.52, 0.62, -0.26], bokeh: 4},
  // "A hug around a lamppost that folds in half.": the street at night
  {from: 271.97, to: 275.18, set: 'lamp', pos: [[2.1, 1.35, 1.9], [1.85, 1.3, 1.65]], look: [[0.4, 1.2, -1.0], [0.4, 1.15, -1.0]], fov: 44, focus: [0.4, 1.1, -1.0], bokeh: 1.0},
  // "41 burst, none held.": top down on the table, covered in burst rice and eggshell
  {from: 275.18, to: 277.55, set: 'mess', pos: [[-0.2, 2.05, -0.15], [-0.2, 1.9, -0.25]], look: [[-0.2, 0.55, -0.36], [-0.2, 0.55, -0.36]], fov: 40, focus: [-0.2, 0.56, -0.36], bokeh: 0.8},
];

const WHIPS: Whip[] = [{at: 271.97, dir: 'right'}, {at: 275.18, dir: 'left'}];
const XFADES: Xf[] = [{at: 266.34, a: 265.95, b: 266.75, kind: 'push'}];

// ---- the crowd, walking up and down the covered platform in four lanes clear of Gran and the lead ----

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
  const span = 6.6, z = (((w.z0 + 4.8 + w.dir * w.sp * (t - 240)) % span) + span) % span - 4.8;
  return [w.x, 0, z];
};

// ---- poses ----

const granPose = (t: number): Pose => {
  const walking = t > 242.2 && t < 245.0;
  const hand = t > 256.4 && t < 260.2 ? ramp(t, 256.4, 256.8) : 0;
  const worried = t > 253.8;
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    eyes: worried ? 'open' : 'happy', blink: blinkAt(t, 0.5, 3.1),
    tilt: worried ? -0.1 + 0.03 * Math.sin(t * 1.3) : 0.12 + Math.sin(t * 1.5) * 0.05, look: t < 245 ? [0.3, 0.1] : [0.5, worried ? 0.05 : -0.05],
    armR: 0.05, swingR: 0, foreR: -0.25, holdR: 'cane',
    armL: 0.05, swingL: -1.0 * hand, foreL: -0.3 - 0.3 * hand, handL: 'open',
    breathe: Math.sin(t * 1.6),
    ...talking(t, 250.42, 253.3), ...talking(t, 263.8, 266.04),
  };
};

const leadPose = (t: number): Pose => {
  const walking = t > 242.2 && t < 245.0;
  const behind = t > 257.9 && t < 266.4;
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    eyes: t > 254.5 ? 'wide' : 'happy', blink: blinkAt(t, 0.9, 2.7),
    tilt: t > 258 ? 0.12 : 0.04, look: t > 258 ? [-0.2, -0.45] : [-0.4, 0],
    armL: behind ? -0.3 : 0.25, swingL: behind ? 0.95 : -0.3, foreL: behind ? -1.0 : -0.8,
    armR: behind ? -0.3 : 0.06, swingR: behind ? 0.95 : 0, foreR: behind ? -1.0 : -0.25,
    breathe: Math.sin(t * 2.2),
  };
};

const leadNightPose = (t: number): Pose => ({
  ...SIT, seat: 0.35,
  eyes: 'narrow', blink: blinkAt(t, 0.4, 2.9), tilt: 0.1, look: [0.2, -0.5], lean: 0.1,
  armR: 0.05, swingR: -0.8, foreR: -1.3, armL: 0.05, swingL: -0.8, foreL: -1.3,
  breathe: Math.sin(t * 1.6),
});

const leadHugPose = (t: number): Pose => {
  const hug = ramp(t, 272.4, 272.9);
  return {
    eyes: t > 273.9 ? 'wide' : 'narrow', blink: blinkAt(t, 0.3, 2.6), tilt: 0.15 * hug, look: [0.3, 0], lean: 0.12 * hug,
    armL: 0.06 - 0.3 * hug, swingL: -1.35 * hug, foreL: -0.3 - 0.9 * hug,
    armR: 0.06 - 0.3 * hug, swingR: -1.35 * hug, foreR: -0.3 - 0.9 * hug,
    breathe: Math.sin(t * 2),
  };
};

// ---- scenes ----

const MESS = Array.from({length: 18}, (_, i) => ({a: i * 2.39996, r: 0.08 + (i % 6) * 0.05, egg: i % 4 === 0}));

const scene = (shot: Shot<Set>, t: number) => {
  switch (shot.set) {
    case 'platform':
    case 'gate':
    case 'palm':
    case 'burst':
    case 'print': {
      const figures = shot.set === 'platform';
      const taps = [245.86, 246.3];
      const bump = taps.reduce((a, at) => a + Math.max(0, 1 - Math.abs(t - at) / 0.12), 0);
      const flash = taps.reduce((a, at) => a + (t > at && t < at + 0.35 ? 1 - (t - at) / 0.35 : 0), 0);
      return (
        <>
          <PlatformLights />
          <PlatformSunset />
          <Gates z={GATE_Z} flash={flash} />
          <Pillar p={PILLAR} print={t > 259.5} />
          {figures && (
            <>
              <Figure look={LOOKS.gran} pose={granPose(t)} p={granP(t)} ry={t < 245 ? 0 : GRAN_RY} />
              <Figure look={LEADS.hoodie} pose={leadPose(t)} p={leadP(t)} ry={t < 245 ? 0 : LEAD_RY} />
              {WALKERS.map((w, i) => (
                <Figure key={i} look={w.look} pose={{...walkCycle(t + i * 0.37, 1.7, 1), eyes: 'open', blink: blinkAt(t, i * 0.6, 3.3), breathe: 0}} p={walkerP(w, t)} ry={w.dir > 0 ? 0 : Math.PI} />
              ))}
            </>
          )}
          {shot.set === 'gate' && (() => {
            const lift = 0.05 * (1 - Math.min(1, bump));
            const tip = new THREE.Vector3(READER[0], READER[1] + 0.01 + lift, READER[2]);
            const hand = new THREE.Vector3(-1.25, 0.95, 1.68);
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), hand.clone().sub(tip).normalize());
            const e = new THREE.Euler().setFromQuaternion(q);
            return (
              <>
                <Cane p={tip.toArray() as V3} r={[e.x, e.y, e.z]} />
                <LooseHand p={[hand.x, hand.y + 0.01, hand.z]} r={[0.2, 0.25, 0]} coat={LOOKS.gran.coat} close={0.85} s={1.0} />
              </>
            );
          })()}
          {shot.set === 'palm' && (() => {
            const down = ramp(t, 247.9, 248.6), away = ramp(t, 249.0, 249.8);
            const gh: V3 = [INS[0] + 0.1 + 0.25 * away, INS[1] + 0.13 - 0.07 * down + 0.05 * away, INS[2] - 0.01];
            const resting = t >= 248.6;
            return (
              <>
                <LooseHand p={[INS[0] - 0.06, INS[1] - 0.04, INS[2]]} r={[0, Math.PI / 2, 0.15]} coat={LEADS.hoodie.coat} close={ramp(t, 249.1, 249.6, 0, 0.35)} s={1.3} />
                <LooseHand p={gh} r={[0, -Math.PI / 2, -0.1]} coat={LOOKS.gran.coat} side={-1} close={resting ? 0.2 : 0.6} s={1.3} />
                <RiceBall p={resting ? [INS[0] - 0.04, INS[1] + 0.03, INS[2] + 0.01] : [gh[0] - 0.05, gh[1] - 0.03, gh[2] + 0.01]} s={1.3} r={[0, 0.25, 0]} />
              </>
            );
          })()}
          {shot.set === 'burst' && (
            <>
              <LooseHand p={[INS[0] - 0.06, INS[1] - 0.04, INS[2]]} r={[0, Math.PI / 2, 0.15]} coat={LEADS.hoodie.coat} close={ramp(t, 254.2, 254.6, 0.35, 1)} s={1.3} />
              <BurstRice p={[INS[0] - 0.04, INS[1] + 0.03, INS[2] + 0.01]} k={ramp(t, 254.3, 255.3)} s={1.3} />
            </>
          )}
        </>
      );
    }
    case 'night':
    case 'egg':
    case 'rice':
    case 'mess':
      return (
        <>
          <NightKitchenLights />
          <Kitchen />
          <NightWindow />
          {shot.set === 'night' && <Figure look={LEADS.hoodie} pose={leadNightPose(t)} p={K_LEAD} ry={1.45} />}
          {shot.set === 'egg' && (
            <>
              <Egg p={TABLE_INS} crack={ramp(t, 269.85, 270.15)} s={1.2} />
              <LooseHand p={[TABLE_INS[0] - 0.09, TABLE_INS[1] + 0.0, TABLE_INS[2] - 0.03]} r={[0, Math.PI / 2 + 0.6, 0.3]} coat={LEADS.hoodie.coat} close={ramp(t, 269.2, 269.9, 0.4, 0.95)} s={0.75} />
            </>
          )}
          {shot.set === 'rice' && (
            <>
              <BurstRice p={TABLE_INS} k={ramp(t, 271.05, 271.7)} s={1.2} />
              <LooseHand p={[TABLE_INS[0] - 0.09, TABLE_INS[1] + 0.0, TABLE_INS[2] - 0.03]} r={[0, Math.PI / 2 + 0.6, 0.3]} coat={LEADS.hoodie.coat} close={ramp(t, 270.8, 271.1, 0.4, 1)} s={0.75} />
            </>
          )}
          {shot.set === 'mess' && MESS.map((b, i) => {
            const p: V3 = [-0.2 + Math.cos(b.a) * b.r, 0.56, -0.35 + Math.sin(b.a) * b.r];
            return b.egg ? <Egg key={i} p={[p[0], 0.58, p[2]]} crack={1} /> : <BurstRice key={i} p={p} k={1} s={0.9} />;
          })}
        </>
      );
    case 'lamp':
      return (
        <>
          <NightStreetLights />
          <Street />
          <NightDome />
          <FoldingLamppost p={LAMP} fold={ramp(t, 273.8, 274.4)} t={t} />
          <Figure look={LEADS.hoodie} pose={leadHugPose(t)} p={HUG_AT} ry={Math.PI / 2} />
        </>
      );
  }
};

// ---- overlays ----

const Tally: React.FC<{t: number}> = ({t}) => {
  if (t < 275.2) return null;
  const n = Math.round(41 * ramp(t, 275.25, 275.95));
  return (
    <>
      <DataCard t={t} at={275.2} x={360} y={200} title="BURST" value={String(n)} hot />
      <DataCard t={t} at={276.6} x={920} y={200} title="HELD" value="0" />
    </>
  );
};

export const Ch5: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = CH5_FROM + f / fps;
  // the full film splices chapters together: renders with {noDip: true} leave out the fade to and from black
  const dip = getInputProps().noDip ? 0 : ramp(t, CH5_FROM, CH5_FROM + 0.4, 1, 0) + ramp(t, CH5_TO - 0.35, CH5_TO);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('ch5_mix.wav')} />
      <Shots t={t} shots={SHOTS} whips={WHIPS} xfades={XFADES} scene={scene} />
      <Tally t={t} />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: smooth(Math.min(1, dip))}} />
    </AbsoluteFill>
  );
};
// PRINT_AT and tremble kept for the next pass (pins on the handprint, shaking hands)
void PRINT_AT;
void tremble;
