// Chapter 6 of the muscles film (owner, 2026-11-30: "Start chapter 6"): the choice. Monday, the lead walks a step apart
// from Gran ("Why so far away, love?"). The doors close on the strap of her cane and the train drags her toward the end
// wall. Tearing the door open will rip the lead's own tendon off the bone; the other hand must close on a wrist as thin
// as a rice ball. 41 burst, none held. They choose her: the door peels like paper, the tendon goes, and for the first
// time nothing bursts. Film time 277.55-333.95 s. Lab code: not the kit.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {Figure, LEADS, LOOKS, walkCycle, type Look, type Pose, type V3} from './three/Figure';
import {LooseHand, RiceBall} from './three/PilotProps';
import {PlatformSunset, PlatformLights} from './three/PlatformSunset';
import {Kitchen} from './three/Kitchen';
import {ArmModel} from './three/ArmModel';
import {BurstRice, Egg, Cane, NightKitchenLights, NightWindow} from './three/Ch5Props';
import {TrainDoor, Strap, SIDE_X} from './three/Ch6Props';
import {Shots, DataCard, Grain, ramp, blinkAt, tremble, talking, smooth, WIDE, type Shot, type Whip, type Xf} from './film/core';

export const CH6_FROM = 277.55, CH6_TO = 333.95;
export const CH6_SECONDS = CH6_TO - CH6_FROM;

type Set = 'platform' | 'strap' | 'arm' | 'reach' | 'wrist' | 'mess' | 'door' | 'catch';

const NIGHT = {bloom: [1.1, 0.6] as [number, number], vignette: 0.6};

// ---- the train: stands with its door at z 3.9, rolls toward the end wall, slows to a crawl while the lead chooses,
// and stops with the door at z 0.4 (where chapter 7's cold-open ring is) as it tears off ----
const trainZ = (t: number) => {
  if (t < 289.5) return 3.5;
  if (t < 295.2) return 3.5 - 1.9 * ((t - 289.5) / 5.7) ** 2;
  if (t < 319.8) return 1.6 - 0.9 * ((t - 295.2) / 24.6);
  const k = Math.min(1, (t - 319.8) / 6.2);
  return 0.7 * (1 - (1 - (1 - k) ** 2));
};
const seam = (t: number) => 0.4 + trainZ(t);
const close = (t: number) => ramp(t, 285.3, 285.95);
const peel = (t: number) => ramp(t, 322.9, 324.7);

// ---- Gran and the lead ----
const walkK = (t: number) => ramp(t, 277.8, 284.3);
const granP = (t: number): V3 => {
  if (t < 284.3) return [0.95, 0, 6.2 - 2.0 * walkK(t)];
  if (t < 289.5) return [0.95 + 0.25 * ramp(t, 284.4, 285.1), 0, 4.2];
  return [1.2, 0, seam(t) + 0.3];
};
const granRy = (t: number) => (t < 284.4 ? Math.PI : t < 289.5 ? Math.PI - (Math.PI / 2) * ramp(t, 284.4, 285.1) : Math.PI / 2 + (Math.PI / 2) * ramp(t, 289.5, 290.1));
const leadP = (t: number): V3 => {
  if (t < 284.3) return [0.2, 0, 6.6 - 2.0 * walkK(t)];
  if (t < 289.8) return [0.2, 0, 4.6];
  if (t < 319.8) {
    const k = ramp(t, 289.8, 291.4);
    return [0.2 + 0.25 * k, 0, 4.6 + (seam(t) + 0.9 - 4.6) * k];
  }
  const k = ramp(t, 319.8, 320.6);
  return [0.45 + 0.45 * k, 0, seam(t) + 0.9 - 0.1 * k];
};
const leadRy = (t: number) => (t < 289.8 ? Math.PI : t < 319.8 ? Math.PI : Math.PI - (Math.PI - 1.85) * ramp(t, 319.8, 320.4));

// rough world position of Gran's right hand while she is caught (she faces the train, the arm pulled out toward the seam)
const granHand = (t: number): V3 => {
  const g = granP(t);
  return t < 289.8 ? [g[0] + 0.24, 0.92, g[2] - 0.22] : [g[0] + 0.28, 0.9, g[2] - 0.05];
};

const granPose = (t: number): Pose => {
  const walking = t > 277.8 && t < 284.3;
  const caught = t > 285.6;
  const dragged = t > 289.5 && t < 326;
  const slow = t > 295.2 && t < 319.8;
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    ...(dragged ? walkCycle(t * (slow ? 0.35 : 1), 3.0, 1.1) : {}),
    eyes: caught ? 'wide' : 'happy', blink: blinkAt(t, 0.5, 3.1),
    tilt: caught ? -0.12 : 0.1 + 0.04 * Math.sin(t * 1.5), look: t < 284.4 ? [-0.5, 0.05] : caught ? [0.4, 0.1] : [0.3, 0],
    lean: dragged ? 0.12 : 0,
    armR: dragged ? 0.3 : caught ? 0.5 : 0.05, swingR: dragged ? 0.2 : caught ? -0.9 : 0, foreR: caught ? -0.1 : -0.25, holdR: dragged ? undefined : 'cane',
    armL: dragged ? 1.1 : caught ? 0.3 : 0.05, swingL: dragged ? -0.3 : caught ? -0.3 : 0, foreL: dragged ? -0.1 : -0.4, holdL: dragged ? 'cane' : undefined,
    breathe: Math.sin(t * (caught ? 4 : 1.6)),
    ...talking(t, 282.83, 284.99),
  };
};

const leadPose = (t: number): Pose => {
  const walking = t > 277.8 && t < 284.3;
  const running = t > 289.8 && t < 319.8;
  const slow = t > 295.2;
  const act = t > 319.8;
  const grip = ramp(t, 320.0, 320.6);
  return {
    ...(walking ? walkCycle(t, 1.6, 0.6) : {}),
    ...(running ? walkCycle(t * (slow ? 0.35 : 1), 2.6, 1.2) : {}),
    eyes: t > 318.3 ? 'narrow' : t > 285.5 ? 'wide' : 'open', blink: t > 285.5 ? 0 : blinkAt(t, 0.9, 2.7),
    tilt: t < 284.4 ? 0.12 : 0, look: t < 284.4 ? [0.4, -0.2] : [0.5, 0],
    lean: running ? 0.15 : act ? 0.1 : 0,
    armL: act ? 0.2 : 0.06, swingL: act ? -1.35 * grip : 0, foreL: act ? -0.3 : -0.3,
    armR: act ? 0.2 : 0.06, swingR: act ? -1.0 * grip : 0, foreR: act ? -0.5 : -0.3,
    breathe: Math.sin(t * (running ? 5 : 2.2)),
  };
};

// ---- the crowd: walking until the doors close, then frozen where they stood, turned to watch ----
const CROWD: {look: Look; x: number; z0: number; dir: 1 | -1}[] = [
  {look: LOOKS.commuterA, x: -2.4, z0: 7.0, dir: -1},
  {look: LOOKS.commuterB, x: -2.0, z0: 1.0, dir: 1},
  {look: LEADS.beanie, x: -1.6, z0: 5.5, dir: -1},
  {look: LEADS.curly, x: -1.2, z0: 2.0, dir: 1},
  {look: {...LOOKS.commuterA, coat: '#3ac46a', coatTrim: '#2aa458', hair: 'short', hairColor: '#2a2a3a'}, x: -2.4, z0: 3.0, dir: -1},
  {look: {...LOOKS.commuterB, coat: '#ffd23a', coatTrim: '#e6b820', hair: 'bun', hairColor: '#6a4128'}, x: -1.6, z0: -1.0, dir: 1},
  {look: {...LEADS.beanie, coat: '#4a7cf0', coatTrim: '#3a64d0', hat: '#ff5a6e'}, x: -2.0, z0: 6.0, dir: -1},
  {look: {...LOOKS.commuterB, coat: '#ff6a9a', coatTrim: '#e05080', hair: 'curly', hairColor: '#1a1418'}, x: -1.2, z0: 4.5, dir: -1},
];
const FREEZE = 286.0;
const crowdP = (c: (typeof CROWD)[number], t: number): V3 => {
  const tt = Math.min(t, FREEZE);
  return [c.x, 0, c.z0 + c.dir * 0.7 * (tt - 277.55)];
};

// ---- shots. Camera points that follow the moving door are written relative to the seam at the shot's ends ----
const at = (t: number, x: number, y: number, dz: number): V3 => [x, y, seam(t) + dz];

const SHOTS: Shot<Set>[] = [
  // "Monday, the morning platform.": wide down the platform toward the end wall, finding the two of them
  {from: 277.55, to: 280.35, set: 'platform', pos: [[-1.7, 2.6, 9.4], [-1.2, 1.85, 8.2]], look: [[0.2, 0.9, 2.5], [0.6, 1.0, 5.2]], fov: WIDE, focus: [0.6, 1.0, 5.2], bokeh: 0.5},
  // "You walk one step apart from her now.": side on, tracking with them
  {from: 280.35, to: 282.7, set: 'platform', pos: [[0.55, 1.25, 3.2], [0.55, 1.25, 2.5]], look: [[0.55, 1.0, 5.6], [0.55, 1.0, 4.9]], fov: 44, focus: [0.6, 1.0, 5.2], bokeh: 1.6},
  // "Why so far away, love?": Gran, looking back over her shoulder
  {from: 282.7, to: 285.2, set: 'platform', pos: [[0.75, 1.12, 3.35], [0.75, 1.12, 3.45]], look: [[0.95, 1.08, 4.5], [0.98, 1.08, 4.25]], fov: 38, focus: [0.95, 1.1, 4.4], bokeh: 2.6},
  // "The doors close.": the leaves slide shut, Gran at the threshold
  {from: 285.2, to: 286.6, set: 'platform', pos: [[0.75, 1.2, 2.85], [0.78, 1.2, 2.9]], look: [[1.45, 1.0, 4.0], [1.45, 1.0, 4.0]], fov: 42, focus: [1.45, 1.05, 3.95], bokeh: 1.8},
  // "On the strap of Gran's cane,": insert, the strap pinched in the seam
  {from: 286.6, to: 289.2, set: 'strap', pos: [[1.05, 1.08, 3.45], [1.08, 1.06, 3.5]], look: [[1.45, 0.93, 3.98], [1.45, 0.93, 3.98]], fov: 36, focus: [1.45, 0.93, 3.95], bokeh: 3.5},
  // "the train starts to roll and it pulls her down the platform": the crowd watching, Gran pulled away
  {from: 289.2, to: 292.3, set: 'platform', pos: [[-0.4, 1.4, 6.2], [-0.3, 1.35, 5.4]], look: [[1.1, 0.95, 4.2], [1.1, 0.95, 3.3]], fov: WIDE, focus: [1.15, 0.95, 3.6], bokeh: 0.6, shake: 0.004},
  // "toward the end wall.": low behind her, the end wall ahead
  {from: 292.3, to: 295.2, set: 'platform', pos: [[1.08, 0.7, 5.2], [1.08, 0.75, 4.2]], look: [[0.6, 1.1, -5.2], [0.6, 1.1, -5.2]], fov: 50, focus: [1.2, 0.8, 3.0], bokeh: 1.0, shake: 0.004},
  // "Her feet can't keep up.": low on her feet
  {from: 295.2, to: 297.1, set: 'platform', pos: [at(295.2, 0.55, 0.28, -0.65), at(297.1, 0.55, 0.28, -0.6)], look: [at(295.2, 1.18, 0.18, 0.3), at(297.1, 1.18, 0.18, 0.3)], fov: 40, focus: at(296, 1.18, 0.2, 0.3), bokeh: 2.2, shake: 0.004},
  // "You can tear that door open,": the lead, running, eyes on the door
  {from: 297.1, to: 298.9, set: 'platform', pos: [at(297.1, 0.3, 1.35, -0.35), at(298.9, 0.32, 1.35, -0.28)], look: [at(297.1, 0.45, 1.28, 0.9), at(298.9, 0.45, 1.28, 0.9)], fov: 38, focus: at(298, 0.6, 1.3, 0.9), bokeh: 3, shake: 0.004},
  // "but a full-power pull will rip your own arm apart, tendon from bone. For good,": the arm; the tendon lets go
  {from: 298.9, to: 304.65, set: 'arm', pos: [[0.95, 0.4, 1.6], [0.85, 0.32, 1.35]], look: [[0.35, 0.03, 0], [0.45, 0.03, 0]], fov: 40, focus: [0.62, 0.04, 0.03], bokeh: 1.3, ...NIGHT},
  // "and the other hand, the one that catches her,": the lead's open hand reaching for her wrist
  {from: 304.65, to: 307.2, set: 'reach', pos: [at(304.65, 0.82, 1.12, -0.35), at(307.2, 0.84, 1.1, -0.3)], look: [at(304.65, 1.22, 0.95, 0.15), at(307.2, 1.22, 0.95, 0.15)], fov: 36, focus: at(306, 1.22, 0.95, 0.15), bokeh: 3.5},
  // "must close on a wrist as thin as a rice ball.": her wrist beside a rice ball
  {from: 307.2, to: 311.0, set: 'wrist', pos: [at(307.2, 0.8, 1.1, -0.35), at(311.0, 0.92, 1.06, -0.2)], look: [at(307.2, 1.24, 1.0, 0.1), at(311.0, 1.24, 1.0, 0.1)], fov: 36, focus: at(309, 1.24, 1.0, 0.18), bokeh: 4},
  // "41 burst, none held.": the practice table at night
  {from: 311.0, to: 313.7, set: 'mess', pos: [[-0.2, 1.95, -0.2], [-0.2, 1.85, -0.27]], look: [[-0.2, 0.55, -0.36], [-0.2, 0.55, -0.36]], fov: 40, focus: [-0.2, 0.56, -0.36], bokeh: 0.8},
  // "How fast can you be gentle?": the lead, close, slow push
  {from: 313.7, to: 316.0, set: 'platform', pos: [at(313.7, 0.32, 1.34, -0.25), at(316.0, 0.36, 1.33, -0.05)], look: [at(313.7, 0.45, 1.3, 0.9), at(316.0, 0.45, 1.3, 0.9)], fov: 36, focus: at(315, 0.6, 1.32, 0.9), bokeh: 4, shake: 0.002},
  // "Your arm": the door, the lead's left hand over it
  {from: 316.0, to: 317.05, set: 'door', pos: [at(316.0, 1.08, 1.22, -0.65), at(317.05, 1.1, 1.22, -0.6)], look: [at(316.0, 1.45, 1.12, 0.3), at(317.05, 1.45, 1.12, 0.3)], fov: 38, focus: at(316.5, 1.42, 1.12, 0.3), bokeh: 2.5, shake: 0.004},
  // "or your gran.": Gran, afraid, being pulled
  {from: 317.05, to: 318.25, set: 'platform', pos: [at(317.05, 0.95, 1.12, -0.45), at(318.25, 0.97, 1.12, -0.4)], look: [at(317.05, 1.2, 1.08, 0.3), at(318.25, 1.2, 1.08, 0.3)], fov: 36, focus: at(317.6, 1.2, 1.1, 0.3), bokeh: 3, shake: 0.004},
  // "You choose her.": the lead's eyes narrow; low and close
  {from: 318.25, to: 319.9, set: 'platform', pos: [at(318.25, 0.3, 1.18, -0.1), at(319.9, 0.32, 1.2, 0.0)], look: [at(318.25, 0.45, 1.32, 0.9), at(319.9, 0.47, 1.32, 0.88)], fov: 34, focus: at(319, 0.6, 1.32, 0.9), bokeh: 4},
  // "Left hand on the door.": the hand grips the edge of the leaf
  {from: 319.9, to: 321.7, set: 'door', pos: [at(319.9, 1.1, 1.2, -0.55), at(321.7, 1.12, 1.18, -0.5)], look: [at(319.9, 1.46, 1.08, 0.12), at(321.7, 1.46, 1.08, 0.12)], fov: 36, focus: at(320.8, 1.46, 1.08, 0.1), bokeh: 3, shake: 0.004},
  // "Full power, steel peels like paper": the door tears open, the lead in the foreground
  {from: 321.7, to: 325.2, set: 'platform', pos: [[-0.35, 1.4, 2.6], [-0.2, 1.35, 2.2]], look: [[1.4, 1.15, 0.95], [1.4, 1.1, 0.6]], fov: 46, focus: [1.3, 1.1, 0.8], bokeh: 1.4, shake: 0.006},
  // "and the tendon in your arm lets go with it.": the arm, the tendon snaps
  {from: 325.2, to: 327.75, set: 'arm', pos: [[0.95, 0.12, 0.85], [0.88, 0.1, 0.78]], look: [[0.58, 0.03, 0], [0.6, 0.03, 0]], fov: 38, focus: [0.6, 0.05, 0.03], bokeh: 1.4, shake: 0.003, ...NIGHT},
  // "Right hand around her wrist, held like it's asleep": the hand closes, gently
  {from: 327.75, to: 331.0, set: 'catch', pos: [[0.82, 1.36, 0.98], [0.86, 1.33, 0.94]], look: [[1.24, 0.95, 0.78], [1.24, 0.95, 0.78]], fov: 36, focus: [1.24, 0.95, 0.8], bokeh: 4},
  // "and for the first time, nothing bursts.": the two of them by the torn door, slow pull back
  {from: 331.0, to: 333.95, set: 'platform', pos: [[0.25, 1.22, -0.75], [0.05, 1.3, -1.05]], look: [[1.05, 1.0, 0.9], [1.05, 1.0, 0.9]], fov: 44, focus: [1.05, 1.0, 0.9], bokeh: 1.6},
];

const WHIPS: Whip[] = [{at: 289.2, dir: 'left'}, {at: 316.0, dir: 'right'}, {at: 317.05, dir: 'left'}];
const XFADES: Xf[] = [
  {at: 298.9, a: 298.6, b: 299.2, kind: 'push'},
  {at: 304.65, a: 304.35, b: 304.95, kind: 'push'},
  {at: 311.0, a: 310.75, b: 311.25, kind: 'soft'},
  {at: 313.7, a: 313.45, b: 313.95, kind: 'soft'},
  {at: 325.2, a: 325.0, b: 325.4, kind: 'push'},
  {at: 327.75, a: 327.55, b: 327.95, kind: 'push'},
];

const MESS = Array.from({length: 18}, (_, i) => ({a: i * 2.39996, r: 0.08 + (i % 6) * 0.05, egg: i % 4 === 0}));

// the two hands at the seam: Gran's wrist (pink sleeve, from her body behind), the lead's right hand reaching or closed
const Hands: React.FC<{t: number; reach: number; grip: number}> = ({t, reach, grip}) => {
  const z = seam(t);
  const wrist: V3 = [1.24, 0.95, z + 0.18];
  return (
    <>
      <LooseHand p={wrist} r={[0, Math.PI, 0.1]} coat={LOOKS.gran.coat} side={-1} close={0.5} s={0.85} />
      <LooseHand p={[wrist[0] - 0.22 * (1 - reach), wrist[1] + 0.03, wrist[2] + 0.17 + 0.15 * (1 - reach)]} r={[0, 2.36, 0]} coat={LEADS.hoodie.coat} close={grip} s={1.0} />
    </>
  );
};

const scene = (shot: Shot<Set>, t: number) => {
  switch (shot.set) {
    case 'arm': {
      const hypo = t < 305;
      const pull = hypo ? ramp(t, 299.5, 301.6) * (1 - ramp(t, 304.0, 304.6)) : ramp(t, 324.8, 325.4);
      const tear = hypo ? ramp(t, 302.6, 302.85) * (1 - ramp(t, 304.2, 304.6)) : ramp(t, 325.75, 326.0);
      return <ArmModel focus="tendon" pull={pull} t={t} tear={tear} />;
    }
    case 'mess':
      return (
        <>
          <NightKitchenLights />
          <Kitchen />
          <NightWindow />
          {MESS.map((b, i) => {
            const p: V3 = [-0.2 + Math.cos(b.a) * b.r, 0.56, -0.35 + Math.sin(b.a) * b.r];
            return b.egg ? <Egg key={i} p={[p[0], 0.58, p[2]]} crack={1} /> : <BurstRice key={i} p={p} k={1} s={0.9} />;
          })}
        </>
      );
    default: {
      const figures = shot.set === 'platform';
      const z = seam(t);
      const caught = t > 285.6;
      return (
        <>
          <PlatformLights />
          <PlatformSunset trainZ={trainZ(t)} hideDoor />
          <TrainDoor z={z} close={close(t)} peel={peel(t)} />
          <pointLight position={[0.3, 2.3, z + 0.4]} intensity={2.4} distance={5.5} decay={1.4} color="#ffe2c8" />
          {figures && (
            <>
              <Figure look={LOOKS.gran} pose={granPose(t)} p={granP(t)} ry={granRy(t)} />
              <Figure look={LEADS.hoodie} pose={{...leadPose(t), ...(t > 313.7 && t < 316 ? {tilt: tremble(t, 0.02)} : {})}} p={leadP(t)} ry={leadRy(t)} />
              {caught && <Strap a={granHand(t)} b={[SIDE_X - 0.02, 0.95, z]} />}
              {CROWD.map((c, i) => {
                const frozen = t > FREEZE;
                return (
                  <Figure
                    key={i}
                    look={c.look}
                    pose={{...(frozen ? {} : walkCycle(t + i * 0.37, 1.7, 1)), eyes: frozen ? 'wide' : 'open', blink: blinkAt(t, i * 0.6, 3.3), look: frozen ? [0.4, 0] : [0, 0], breathe: 0}}
                    p={crowdP(c, t)}
                    ry={frozen ? Math.PI / 2 - 0.2 * Math.sin(i) : c.dir > 0 ? 0 : Math.PI}
                  />
                );
              })}
            </>
          )}
          {shot.set === 'strap' && (
            <>
              <Strap a={[1.32, 0.86, 4.12]} b={[SIDE_X - 0.02, 0.95, 3.9]} />
              <Cane p={[1.28, 0.12, 4.18]} r={[0.05, 0, -0.08]} />
              <LooseHand p={[1.3, 0.93, 4.2]} r={[0, Math.PI - 0.5, 0.2]} coat={LOOKS.gran.coat} side={-1} close={0.9} s={0.95} />
            </>
          )}
          {shot.set === 'door' && (
            <LooseHand p={[1.43, 1.08, z + 0.08 + 0.2 * (1 - ramp(t, 320.1, 320.7))]} r={[0, Math.PI / 2, 0]} coat={LEADS.hoodie.coat} side={-1} close={ramp(t, 320.4, 320.9, 0.2, 0.95)} s={1.0} />
          )}
          {shot.set === 'reach' && <Hands t={t} reach={ramp(t, 305.0, 306.8, 0, 0.6)} grip={0.05} />}
          {shot.set === 'wrist' && (
            <>
              <Hands t={t} reach={0} grip={0} />
              <RiceBall p={[1.24, 1.05, z + 0.02]} s={1.2} />
            </>
          )}
          {shot.set === 'catch' && <Hands t={t} reach={1} grip={ramp(t, 328.4, 329.6, 0.05, 0.6)} />}
        </>
      );
    }
  }
};

export const Ch6: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = CH6_FROM + f / fps;
  // the full film splices chapters together: renders with {noDip: true} leave out the fade to and from black
  const dip = getInputProps().noDip ? 0 : ramp(t, CH6_FROM, CH6_FROM + 0.4, 1, 0) + ramp(t, CH6_TO - 0.35, CH6_TO);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('ch6_mix.wav')} />
      <Shots t={t} shots={SHOTS} whips={WHIPS} xfades={XFADES} scene={scene} />
      <DataCard t={t} at={307.9} until={310.8} x={820} y={170} title="HER WRIST" value="≈ 1 rice ball" />
      <DataCard t={t} at={311.1} until={313.6} x={360} y={200} title="BURST" value="41" hot />
      <DataCard t={t} at={312.54} until={313.6} x={920} y={200} title="HELD" value="0" />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: smooth(Math.min(1, dip))}} />
    </AbsoluteFill>
  );
};
