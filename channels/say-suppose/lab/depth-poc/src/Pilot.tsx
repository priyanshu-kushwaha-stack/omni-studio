// The 60 s pilot (owner, 2026-11-29: "lets do pilot scene first"; then "I wanna see the final video now"): the muscles
// film's cold open in the new look. Platform ring and peeled door, the kitchen flashback with Gran and the jam jar, the
// "only the muscle" arm, then the question. Audio is the film's free local narration mix, cut at "stronger?".
// Shots run 1.4-5.6 s with a slow move each, in Awaken's rhythm. Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';
import {Figure, LEADS, LOOKS, walkCycle, type Look, type Pose, type V3} from './three/Figure';
import {PlatformSunset, PlatformLights} from './three/PlatformSunset';
import {Kitchen, KitchenLights} from './three/Kitchen';
import {ArmModel, ARM_ANCHORS, ARM_TILT, type ArmFocus} from './three/ArmModel';
import {PeeledDoor, DoorHole, Jar, RiceBall, LooseHand} from './three/PilotProps';

const W = 1280, H = 720;
const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], {...clamp, easing: ease});
const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

type Set = 'platform' | 'kitchen' | 'insertJar' | 'insertRice' | 'insertSqueeze' | 'arm';
type Shot = {from: number; to: number; set: Set; pos: [V3, V3]; look: [V3, V3]; fov: number; focus: V3; bokeh: number; arm?: ArmFocus};

// platform staging: the lead in the middle of the ring, the door on the floor toward the train
const LEAD_AT: V3 = [-0.6, 0, 0.45], LEAD_RY = 1.23;
const RING_C: V3 = [0.05, 0, 0.45];
// kitchen staging
const K_LEAD: V3 = [-0.72, 0, 0.32], K_GRAN: V3 = [0.08, 0, 0.3];
const INS: V3 = [0.0, 0.84, 0.95]; // where the close inserts are staged, in front of the table

// Crowd shots only (owner, 2026-11-29): a 0.5x ultrawide (about 13 mm full-frame, 74° vertical), and the camera
// moves onto the lead so the eye finds them in the crowd. Wide lenses hold deep focus, so these shots carry less blur.
// Every other shot keeps its own lens.
const WIDE = 74;

const SHOTS: Shot[] = [
  // "A morning platform, a crowd has backed away into a perfect circle": high and wide, craning down
  {from: 0, to: 5.6, set: 'platform', pos: [[-0.4, 3.35, 4.6], [-0.55, 2.2, 2.05]], look: [[0.05, 0.2, 0.3], [-0.6, 0.85, 0.45]], fov: WIDE, focus: [-0.55, 0.9, 0.45], bokeh: 0.4},
  // "and you're standing alone in the middle of it": low, inside the ring (clear of every figure), pushing in on the lead
  {from: 5.6, to: 8.1, set: 'platform', pos: [[0.12, 0.55, 1.9], [-0.25, 0.72, 1.2]], look: [[-0.6, 1.0, 0.45], [-0.6, 1.08, 0.45]], fov: WIDE, focus: [-0.6, 1.1, 0.45], bokeh: 1.2},
  // "At your feet lies a train door": over the lead's shoulder, tilting down to the door
  {from: 8.1, to: 10.8, set: 'platform', pos: [[-1.4, 1.8, 1.2], [-1.3, 1.85, 1.1]], look: [[-0.5, 1.15, 0.45], [0.45, 0.1, 0.5]], fov: WIDE, focus: [0.3, 0.15, 0.5], bokeh: 0.8},
  // "Peeled open, like the lid of a tin": top-down on the door, slowly turning
  {from: 10.8, to: 13.8, set: 'platform', pos: [[0.2, 2.5, 1.35], [0.75, 2.3, 1.15]], look: [[0.45, 0.0, 0.45], [0.5, 0.0, 0.45]], fov: 48, focus: [0.5, 0.05, 0.5], bokeh: 0.6},
  // "your hands are shaking": close on the hands, the door soft below
  {from: 13.8, to: 15.4, set: 'platform', pos: [[0.55, 1.02, 1.3], [0.45, 1.04, 1.2]], look: [[-0.5, 1.02, 0.5], [-0.5, 1.04, 0.5]], fov: 38, focus: [-0.45, 1.0, 0.5], bokeh: 3},
  // "What did I do?": the lead's face, close
  {from: 15.4, to: 16.9, set: 'platform', pos: [[0.3, 1.28, 0.72], [0.22, 1.29, 0.68]], look: [[-0.6, 1.32, 0.45], [-0.6, 1.32, 0.45]], fov: 36, focus: [-0.55, 1.33, 0.48], bokeh: 4},
  // "Nobody answers.": the crowd's faces, a slow lateral dolly
  {from: 16.9, to: 18.6, set: 'platform', pos: [[0.0, 1.25, 1.25], [-0.25, 1.25, 1.3]], look: [[-1.2, 1.2, -0.9], [-1.5, 1.2, -0.6]], fov: WIDE, focus: [-1.2, 1.25, -0.85], bokeh: 1.3},
  // "Nobody moves.": wide from behind the crowd, the lead small in the middle
  {from: 18.6, to: 20.0, set: 'platform', pos: [[-0.76, 1.52, 3.15], [-0.72, 1.46, 2.92]], look: [[-0.6, 0.85, 0.42], [-0.6, 0.95, 0.45]], fov: WIDE, focus: [-0.6, 0.95, 0.45], bokeh: 0.8},
  // "This morning you couldn't open a jam jar.": slow push on the lead's face
  {from: 20.0, to: 22.9, set: 'platform', pos: [[0.6, 1.12, 1.45], [0.22, 1.2, 1.0]], look: [[-0.6, 1.25, 0.45], [-0.6, 1.28, 0.45]], fov: 44, focus: [-0.55, 1.3, 0.48], bokeh: 3},
  // FLASHBACK. "Yesterday, you skinny...": the kitchen, wide; the lead fights the jar, Gran at the stove
  {from: 22.9, to: 25.2, set: 'kitchen', pos: [[1.35, 1.15, 2.6], [1.2, 1.12, 2.4]], look: [[-0.35, 0.85, -0.1], [-0.38, 0.85, -0.1]], fov: 54, focus: [-0.7, 0.95, 0.3], bokeh: 1.2},
  // "red in the face, losing to the jam jar": medium on the lead
  {from: 25.2, to: 28.2, set: 'kitchen', pos: [[0.15, 1.02, 1.45], [0.05, 1.04, 1.32]], look: [[-0.7, 1.05, 0.3], [-0.7, 1.07, 0.3]], fov: 42, focus: [-0.68, 1.1, 0.32], bokeh: 2.6},
  // "Gran takes it from you.": two-shot, she comes in from the right and takes the jar
  {from: 28.2, to: 30.1, set: 'kitchen', pos: [[-0.2, 0.95, 2.0], [-0.25, 0.97, 1.85]], look: [[-0.3, 0.9, 0.3], [-0.3, 0.9, 0.3]], fov: 50, focus: [-0.3, 1.0, 0.3], bokeh: 1.6},
  // "One twist. Pop.": insert on the jar in Gran's hands
  {from: 30.1, to: 32.6, set: 'insertJar', pos: [[0.22, 0.97, 1.32], [0.18, 0.95, 1.26]], look: [[0.0, 0.86, 0.95], [0.0, 0.87, 0.95]], fov: 34, focus: [0.0, 0.88, 0.95], bokeh: 5},
  // "She tucks a rice ball into your hand.": insert on the hands
  {from: 32.6, to: 34.9, set: 'insertRice', pos: [[0.08, 1.0, 1.45], [0.05, 0.98, 1.4]], look: [[-0.04, 0.83, 0.95], [-0.04, 0.83, 0.95]], fov: 36, focus: [-0.02, 0.83, 0.95], bokeh: 5},
  // "Eat something, love?": Gran close, warm
  {from: 34.9, to: 36.5, set: 'kitchen', pos: [[-0.55, 1.1, 1.05], [-0.51, 1.115, 0.99]], look: [[0.08, 1.1, 0.3], [0.08, 1.115, 0.3]], fov: 38, focus: [0.08, 1.18, 0.3], bokeh: 3.5},
  // the silence after her line: the lead's hand closes on the rice ball, and the hand dissolves into the arm (match)
  {from: 36.5, to: 37.2, set: 'insertSqueeze', pos: [[0.02, 0.96, 1.3], [-0.01, 0.94, 1.2]], look: [[-0.05, 0.84, 0.95], [-0.05, 0.84, 0.95]], fov: 34, focus: [-0.05, 0.84, 0.95], bokeh: 5},
  // "Overnight, every muscle in your body starts pulling a hundred times harder.": the arm, a slow orbit
  {from: 37.2, to: 41.8, set: 'arm', arm: 'muscle', pos: [[0.7, 0.45, 2.3], [-0.35, 0.38, 2.0]], look: [[0, 0.02, 0], [0, 0.04, 0]], fov: 40, focus: [0, 0.1, 0], bokeh: 0.6},
  // "Only the muscle.": close on the muscle
  {from: 41.8, to: 43.5, set: 'arm', arm: 'muscle', pos: [[0.2, 0.32, 1.05], [0.08, 0.3, 0.95]], look: [[-0.05, 0.08, 0], [-0.05, 0.08, 0]], fov: 40, focus: [-0.05, 0.12, 0.1], bokeh: 1.5},
  // "Your bones, same bones.": the bone shows through
  {from: 43.5, to: 46.2, set: 'arm', arm: 'bone', pos: [[1.05, 0.3, 1.2], [0.95, 0.26, 1.1]], look: [[0.45, 0.0, 0], [0.48, 0.0, 0]], fov: 40, focus: [0.6, 0.03, 0], bokeh: 1.5},
  // "Your tendons, same.": the tendons
  {from: 46.2, to: 48.5, set: 'arm', arm: 'tendon', pos: [[1.0, 0.18, 0.85], [0.92, 0.16, 0.8]], look: [[0.58, 0.03, 0], [0.6, 0.03, 0]], fov: 38, focus: [0.6, 0.04, 0.03], bokeh: 1.5},
  // "Your skin, your nerves, exactly the same.": skin and nerve
  {from: 48.5, to: 51.6, set: 'arm', arm: 'skin', pos: [[-0.7, 0.55, 1.5], [-0.45, 0.48, 1.35]], look: [[-0.1, 0.1, 0], [-0.1, 0.12, 0]], fov: 42, focus: [-0.2, 0.2, 0.1], bokeh: 1.2},
  // "Remember that.": pull back, every label
  {from: 51.6, to: 52.7, set: 'arm', arm: 'all', pos: [[0.0, 0.35, 1.8], [0.0, 0.42, 2.45]], look: [[0, 0.04, 0], [0, 0.04, 0]], fov: 42, focus: [0, 0.1, 0], bokeh: 0.4},
  // "So what if your muscles were a hundred times stronger?": back on the platform, low push in, then the title
  {from: 52.7, to: 58.0, set: 'platform', pos: [[1.2, 1.0, 1.9], [0.6, 0.95, 1.25]], look: [[-0.55, 1.25, 0.45], [-0.6, 1.3, 0.45]], fov: WIDE, focus: [-0.6, 1.1, 0.45], bokeh: 1},
];

const CamRig: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera, gl} = useThree();
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.near = 0.03;
  c.far = 200;
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};

// bright crowd, each a variation of the cast's colours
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
  const r = back ? 2.25 : 1.72;
  const x = RING_C[0] + r * Math.cos(ang), z = RING_C[2] + r * Math.sin(ang);
  return {look, p: [x, 0, z] as V3, ry: Math.atan2(RING_C[0] - x, RING_C[2] - z), i};
});

const blinkAt = (t: number, seed: number, every = 3.1) => {
  const ph = (t + seed) % every;
  return ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
};

const crowdPose = (i: number, t: number): Pose => {
  const base: Pose = {eyes: 'wide', blink: blinkAt(t, i * 0.7, 3.4 + (i % 3) * 0.5), breathe: Math.sin(t * 1.7 + i), lean: -0.05, look: [0, -0.15], tilt: Math.sin(t * 0.9 + i) * 0.04};
  if (i === 1 || i === 6) return {...base, armR: 0.12, swingR: -0.25, foreR: -1.65, holdR: 'phone', look: [0, 0]}; // filming
  if (i === 3) return {...base, armL: 0.05, foreL: -2.35, swingL: -0.3, handL: 'open'}; // hand to mouth
  if (i === 4 || i === 8) return {...base, armL: 0.45, armR: 0.45, foreL: -0.6, foreR: -0.6, lean: -0.1}; // arms out, backing off
  if (i === 7) return {...base, eyes: 'narrow', armR: 0.05, foreR: -1.6, holdR: 'cup'};
  return base;
};

// a small shake that grows while the lead's hands tremble
const tremble = (t: number, a: number) => a * (Math.sin(t * 61) * 0.6 + Math.sin(t * 37 + 1) * 0.4);

const leadPlatformPose = (t: number): Pose => {
  const handsUp = t >= 13.6 && t < 20 ? ramp(t, 13.6, 14.0) : t >= 53.4 ? ramp(t, 53.4, 54.4) : 0;
  const tr = tremble(t, 0.06 * handsUp);
  return {
    eyes: t > 15.3 && t < 17 ? 'wide' : t > 20 && t < 23 ? 'narrow' : 'wide',
    blink: t > 15.3 && t < 17 ? 0 : blinkAt(t, 0.4, 2.7),
    tilt: Math.sin(t * 1.1) * 0.04 + tremble(t, 0.01),
    look: t < 13.6 ? [0.3, -0.75] : t < 15.4 ? [0.1, -0.6] : t < 17 ? [0.25, 0.1] : t > 53.4 ? [0.1, -0.5] : [-0.3, 0],
    armL: 0.06 - 0.06 * handsUp + tr, armR: 0.06 - 0.06 * handsUp - tr,
    foreL: -0.15 - 1.55 * handsUp + tr * 2, foreR: -0.15 - 1.55 * handsUp - tr * 2,
    swingL: -0.6 * handsUp, swingR: -0.6 * handsUp,
    handL: 'open', handR: 'open',
    breathe: Math.sin(t * 3.2),
    lean: 0.02,
  };
};

const leadKitchenPose = (t: number): Pose => {
  const fighting = t < 29.3;
  const tr = fighting ? tremble(t, 0.07) : 0;
  const drop = ramp(t, 29.3, 29.9);
  return {
    eyes: fighting ? 'angry' : t < 32 ? 'wide' : 'happy',
    blink: fighting ? 0 : blinkAt(t, 1.1),
    tilt: fighting ? -0.12 + tremble(t, 0.03) : 0.06,
    look: fighting ? [0.2, -0.3] : [0.6, 0.05],
    lean: fighting ? 0.06 + 0.03 * Math.sin(t * 2.3) : 0.02,
    armR: fighting ? 0.0 + tr : 0.06,
    foreR: fighting ? -1.55 + tr : -1.55 + 1.4 * drop,
    swingR: fighting ? -0.25 : -0.25 * (1 - drop),
    armL: fighting ? 0.18 - tr : 0.06,
    foreL: fighting ? -1.75 - tr : -1.75 + 1.6 * drop,
    swingL: fighting ? -0.3 : -0.3 * (1 - drop),
    handL: fighting ? 'fist' : 'open',
    holdR: fighting ? 'jar' : undefined,
    breathe: Math.sin(t * (fighting ? 5 : 2)),
  };
};

const granKitchen = (t: number): {pose: Pose; p: V3; ry: number} => {
  if (t < 28.2) {
    // at the stove, her back to us, stirring
    return {pose: {eyes: 'open', armR: 0.1, foreR: -1.2 + 0.15 * Math.sin(t * 3), swingR: -0.3, breathe: Math.sin(t * 1.6)}, p: [0.5, 0, -0.85], ry: Math.PI};
  }
  const w = ramp(t, 28.2, 29.1);
  const walking = t < 29.1;
  const p = lerp3([0.75, 0, 0.0], K_GRAN, w);
  const take = ramp(t, 29.0, 29.35);
  return {
    pose: {
      ...(walking ? walkCycle(t, 2.2, 0.8) : {}),
      eyes: t < 34.9 ? 'open' : 'happy', blink: blinkAt(t, 0.3), tilt: t > 34.9 ? 0.14 + Math.sin(t * 1.5) * 0.05 : 0.05,
      look: [-0.6, 0.0],
      armR: 0.05 + 0.05 * take, foreR: -0.2 - 1.35 * take, swingR: -0.25 * take,
      holdR: t >= 29.3 ? 'jar' : undefined,
      armL: 0.05, foreL: t > 34.9 ? -1.2 : -0.2, swingL: t > 34.9 ? -0.2 : 0,
      breathe: Math.sin(t * 1.6),
    },
    p,
    ry: -1.05,
  };
};

// a short burst of white sparks where the lid pops
const Sparks: React.FC<{at: V3; k: number}> = ({at, k}) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <group position={at}>
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2, r = 0.02 + 0.12 * k;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 0.02 + Math.sin(a) * r * 0.7, 0]} scale={1 - k}>
            <sphereGeometry args={[0.006, 6, 4]} />
            <meshBasicMaterial color="#fff6e0" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// Whip pans on the two biggest jumps inside the platform scene: the last frames of the outgoing shot swing on in its
// direction of travel and the incoming shot lands from the same swing, under a directional blur. `dir` is the swing in
// screen terms: 'down' continues the tilt to the door, 'left' the turn from the crowd to the wide.
const WHIPS: {at: number; dir: 'down' | 'left'}[] = [
  {at: 10.8, dir: 'down'},
  {at: 18.6, dir: 'left'},
];
const WHIP_LEN = 0.17;
// signed whip amount at t: rises to 1 into the cut, then falls from -1 back to 0 after it
export const whipAt = (t: number) => {
  for (const w of WHIPS) {
    if (t > w.at - WHIP_LEN && t < w.at) return {w, k: Math.pow((t - (w.at - WHIP_LEN)) / WHIP_LEN, 2)};
    if (t >= w.at && t < w.at + WHIP_LEN) return {w, k: -Math.pow(1 - (t - w.at) / WHIP_LEN, 2)};
  }
  return null;
};

const camFor = (shot: Shot, t: number, p: number) => {
  const sh = shot.set === 'platform' && t < 37 ? 0.006 : 0;
  const pos = lerp3(shot.pos[0], shot.pos[1], p);
  const jit: V3 = [pos[0] + Math.sin(t * 1.3) * sh, pos[1] + Math.sin(t * 1.7 + 1) * sh, pos[2]];
  const look = new THREE.Vector3(...lerp3(shot.look[0], shot.look[1], p));
  const wh = whipAt(t);
  if (wh) {
    // swing the aim along the camera's own down or left axis, about 25 degrees at the cut
    const fwd = look.clone().sub(new THREE.Vector3(...jit));
    const dist = fwd.length();
    fwd.normalize();
    const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    const up = right.clone().cross(fwd).normalize();
    const axis = wh.w.dir === 'down' ? up.multiplyScalar(-1) : right.multiplyScalar(-1);
    look.add(axis.multiplyScalar(Math.tan(0.44) * dist * wh.k));
  }
  return {pos: jit, look: look.toArray() as V3};
};

const Scene: React.FC<{shot: Shot; t: number; p: number; zoom?: number}> = ({shot, t, p, zoom = 1}) => {
  const cam = camFor(shot, t, p);
  const popK = ramp(t, 31.72, 31.95);
  return (
    <>
      <CamRig pos={cam.pos} look={cam.look} fov={shot.fov / zoom} />
      {shot.set === 'platform' && (
        <>
          <PlatformLights />
          <PlatformSunset />
          <DoorHole p={[1.52, 1.3, 0.4]} />
          <PeeledDoor p={[0.45, 0, 0.5]} ry={0.18} s={0.8} />
          <Figure look={LEADS.hoodie} pose={leadPlatformPose(t)} p={LEAD_AT} ry={LEAD_RY} />
          {CROWD.map((c) => (
            <Figure key={c.i} look={c.look} pose={crowdPose(c.i, t)} p={c.p} ry={c.ry} />
          ))}
        </>
      )}
      {shot.set === 'kitchen' && (
        <>
          <KitchenLights />
          <Kitchen />
          <Figure look={{...LEADS.hoodie, blush: true}} pose={leadKitchenPose(t)} p={K_LEAD} ry={1.0} />
          {(() => {
            const g = granKitchen(t);
            return <Figure look={LOOKS.gran} pose={g.pose} p={g.p} ry={g.ry} />;
          })()}
        </>
      )}
      {(shot.set === 'insertJar' || shot.set === 'insertRice' || shot.set === 'insertSqueeze') && (
        <>
          <KitchenLights />
          <Kitchen />
        </>
      )}
      {shot.set === 'insertJar' && (
        <>
          {/* Gran's left hand round the jar, her right on the lid, turning with it */}
          <Jar p={INS} s={1.6} twist={ramp(t, 30.4, 31.1, 0, 1.4)} pop={popK} />
          <LooseHand p={[INS[0] - 0.1, INS[1] - 0.01, INS[2] + 0.01]} r={[0, Math.PI / 2, 0.3]} coat={LOOKS.gran.coat} side={-1} close={0.8} s={1.3} />
          <group position={[INS[0], INS[1] + 0.12 + 0.06 * popK, INS[2]]} rotation={[0, ramp(t, 30.4, 31.1, 0, 1.0), 0]}>
            <LooseHand p={[0.02, 0.02, -0.01]} r={[0.2, -Math.PI / 2 - 0.5, -0.15]} coat={LOOKS.gran.coat} close={0.4} s={1.3} />
          </group>
          <Sparks at={[INS[0], INS[1] + 0.12, INS[2] + 0.02]} k={ramp(t, 31.74, 32.1)} />
        </>
      )}
      {shot.set === 'insertRice' && (
        (() => {
          const down = ramp(t, 32.9, 33.6), away = ramp(t, 33.9, 34.6);
          const gh: V3 = [INS[0] + 0.1 + 0.25 * away, INS[1] + 0.13 - 0.07 * down + 0.05 * away, INS[2] - 0.01];
          const resting = t >= 33.6;
          return (
            <>
              <LooseHand p={[INS[0] - 0.06, INS[1] - 0.04, INS[2]]} r={[0, Math.PI / 2, 0.15]} coat={LEADS.hoodie.coat} close={ramp(t, 33.95, 34.4, 0, 0.45)} s={1.3} />
              <LooseHand p={gh} r={[0, -Math.PI / 2, -0.1]} coat={LOOKS.gran.coat} side={-1} close={resting ? 0.2 : 0.6} s={1.3} />
              <RiceBall p={resting ? [INS[0] - 0.04, INS[1] + 0.03, INS[2] + 0.01] : [gh[0] - 0.05, gh[1] - 0.03, gh[2] + 0.01]} s={1.3} r={[0, 0.25, 0]} />
            </>
          );
        })()
      )}
      {shot.set === 'insertSqueeze' && (
        <>
          <LooseHand p={[INS[0] - 0.06, INS[1] - 0.04, INS[2]]} r={[0, Math.PI / 2, 0.15]} coat={LEADS.hoodie.coat} close={ramp(t, 36.55, 37.0, 0.45, 0.95)} s={1.3} />
          <RiceBall p={[INS[0] - 0.04, INS[1] + 0.03, INS[2] + 0.01]} s={1.3 * ramp(t, 36.55, 37.0, 1, 0.94)} r={[0, 0.25, 0]} />
        </>
      )}
      {shot.set === 'arm' && <ArmModel focus={shot.arm ?? 'all'} pull={armPull(t)} t={t} />}
      <EffectComposer multisampling={4}>
        <DepthOfField target={shot.focus} focalLength={0.02} bokehScale={shot.bokeh} />
        <Bloom intensity={shot.set === 'arm' ? 1.1 : 0.75} luminanceThreshold={shot.set === 'arm' ? 0.6 : 0.78} luminanceSmoothing={0.25} mipmapBlur />
        <Vignette offset={0.3} darkness={shot.set === 'arm' ? 0.6 : 0.45} />
      </EffectComposer>
    </>
  );
};

// how hard the muscle pulls: building through "overnight... a hundred times harder", then a steady pulse
const armPull = (t: number) => {
  if (t < 41.8) {
    const a = ramp(t, 37.5, 41.2, 0.1, 1);
    return a * (0.65 + 0.35 * Math.sin(t * (6 + 6 * a)));
  }
  const flare = ramp(t, 52.2, 52.68, 0, 1.3);
  return 0.55 + 0.25 * Math.sin(t * 5) * (1 - flare) + flare;
};

// screen position of an arm-model anchor for a given camera, for the labels
const project = (anchor: [number, number, number], pos: V3, look: V3, fov: number) => {
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.03, 200);
  cam.position.set(...pos);
  cam.lookAt(new THREE.Vector3(...look));
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...anchor).applyEuler(ARM_TILT).project(cam);
  return {x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H};
};

const LABELS: {key: keyof typeof ARM_ANCHORS; name: string; mult: string; from: number; hot: boolean; dx: number; dy: number}[] = [
  {key: 'muscle', name: 'MUSCLE', mult: '×100', from: 40.35, hot: true, dx: -40, dy: -90},
  {key: 'bone', name: 'BONE', mult: '×1', from: 44.75, hot: false, dx: 30, dy: -80},
  {key: 'tendon', name: 'TENDON', mult: '×1', from: 47.35, hot: false, dx: 40, dy: 70},
  {key: 'skin', name: 'SKIN', mult: '×1', from: 49.0, hot: false, dx: -110, dy: -70},
  {key: 'nerve', name: 'NERVES', mult: '×1', from: 49.85, hot: false, dx: 60, dy: -95},
];

const Labels: React.FC<{shot: Shot; t: number; p: number}> = ({shot, t, p}) => {
  if (shot.set !== 'arm') return null;
  const pos = lerp3(shot.pos[0], shot.pos[1], p), look = lerp3(shot.look[0], shot.look[1], p);
  const show = LABELS.filter((l) => {
    if (shot.arm === 'all') return true;
    if (t < l.from) return false;
    return (l.key === 'muscle' && shot.arm === 'muscle') || (l.key === 'bone' && shot.arm === 'bone') || (l.key === 'tendon' && shot.arm === 'tendon') || ((l.key === 'skin' || l.key === 'nerve') && shot.arm === 'skin');
  });
  return (
    <>
      {show.map((l) => {
        const a = project(ARM_ANCHORS[l.key], pos, look, shot.fov);
        const k = shot.arm === 'all' ? ramp(t, 51.6, 51.9) : ramp(t, l.from, l.from + 0.25);
        const s = 0.85 + 0.15 * k;
        const dx = shot.arm === 'all' ? l.dx * 0.6 : l.dx, dy = shot.arm === 'all' ? l.dy * 0.6 : l.dy;
        return (
          <React.Fragment key={l.key}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: k}}>
              <line x1={a.x} y1={a.y} x2={a.x + dx} y2={a.y + dy} stroke="#fff6e8" strokeWidth={2.5} strokeLinecap="round" />
              <circle cx={a.x} cy={a.y} r={6} fill={l.hot ? '#ff4a5a' : '#fff6e8'} stroke="#fff6e8" strokeWidth={2} />
            </svg>
            <div
              style={{
                position: 'absolute', left: a.x + dx, top: a.y + dy, transform: `translate(-50%, -50%) scale(${s})`, opacity: k,
                display: 'flex', gap: 10, alignItems: 'baseline', padding: '8px 16px', borderRadius: 999,
                background: 'rgba(255,248,236,.94)', boxShadow: '0 6px 20px rgba(0,0,0,.35)',
                fontFamily: '"Avenir Next", "Helvetica Neue", sans-serif', fontWeight: 800, whiteSpace: 'nowrap',
              }}
            >
              <span style={{fontSize: 24, color: '#231a2c', letterSpacing: 1.5}}>{l.name}</span>
              <span style={{fontSize: 30, color: l.hot ? '#e8263c' : '#5a8a7a'}}>{l.mult}</span>
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};

// The title (owner, 2026-12-01: "title card can be made a little better"): word-synced to the narrator's question
// and centred over a dark scrim. "WHAT IF YOUR MUSCLES WERE" tracks in, "100×" punches in on "hundred", "STRONGER?"
// lands on its word with a red bar wiping under it, and it all clears just before the cut to chapter 2 at 55.3 s.
const Title: React.FC<{t: number}> = ({t}) => {
  if (t < 52.9) return null;
  const k1 = ramp(t, 53.05, 53.6), k2 = ramp(t, 54.1, 54.28), k3 = ramp(t, 54.66, 54.86), bar = ramp(t, 54.8, 55.05);
  const out = ramp(t, 55.12, 55.28, 1, 0);
  const punch = k2 < 1 ? 1.35 - 0.35 * k2 : 1 + 0.03 * Math.exp(-(t - 54.28) * 9) * Math.sin((t - 54.28) * 40);
  const scrim = ramp(t, 52.9, 53.5) * out;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: '"Avenir Next", "Helvetica Neue", sans-serif', fontWeight: 800, color: '#fffaf0', textAlign: 'center'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 48% at 50% 50%, rgba(20,6,24,.72), rgba(20,6,24,.18) 70%, rgba(20,6,24,0))', opacity: scrim}} />
      <div style={{position: 'relative', opacity: out}}>
        <div style={{fontSize: 34, letterSpacing: 4 + 10 * (1 - k1), opacity: k1, transform: `translateY(${(1 - k1) * 10}px)`, textShadow: '0 2px 12px rgba(0,0,0,.6)'}}>WHAT IF YOUR MUSCLES WERE</div>
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 22, marginTop: 6}}>
          <span style={{fontSize: 168, lineHeight: 1, color: '#ffd23a', opacity: k2, transform: `scale(${punch})`, display: 'inline-block', textShadow: '0 0 36px rgba(255,90,60,.55), 0 6px 22px rgba(0,0,0,.55)'}}>100×</span>
          <span style={{fontSize: 92, lineHeight: 1, letterSpacing: 3, opacity: k3, transform: `translateX(${(1 - k3) * 30}px)`, display: 'inline-block', textShadow: '0 4px 20px rgba(0,0,0,.6)'}}>STRONGER?</span>
        </div>
        <div style={{height: 8, marginTop: 14, background: 'linear-gradient(90deg, #e2384d, #ff7a4a)', borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${bar})`, boxShadow: '0 0 18px rgba(226,56,77,.6)'}} />
      </div>
    </AbsoluteFill>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => {
  const seed = (frame * 7919) % 997;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.06, mixBlendMode: 'overlay'}}>
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#g${seed})`} />
    </svg>
  );
};

export const PILOT_SECONDS = 58;

const isMemory = (set: Set) => set === 'kitchen' || set === 'insertJar' || set === 'insertRice' || set === 'insertSqueeze';
const shotAt = (t: number) => SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
const progress = (shot: Shot, t: number) => interpolate(t, [shot.from, shot.to], [0, 1], {...clamp, easing: ease});

// The three scene changes (owner, 2026-11-29: "improve on the transitions"; the owner-references rules: crossfade at
// the big cuts, sound crosses first, a musical hit as glue):
// - into the memory: the push on the lead's face carries on into a warm blur and light leak, the kitchen surfaces;
// - out of the memory: the lead's closed hand dissolves into the arm as the frame cools to night;
// - back to the platform: the muscle flares at its hardest pull and the cut lands on the flare's peak.
type Xf = {at: number; a: number; b: number; kind: 'memory' | 'match'};
const XFADES: Xf[] = [
  {at: 22.9, a: 22.4, b: 23.4, kind: 'memory'},
  {at: 37.2, a: 36.95, b: 37.6, kind: 'match'},
];
const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

// one rendered shot, with the memory grade when it is a kitchen shot
// `zoom` pushes in by narrowing the lens (a CSS transform on the WebGL canvas came out blank in renders)
const Layer: React.FC<{shot: Shot; t: number; style?: React.CSSProperties; filter?: string; zoom?: number}> = ({shot, t, style, filter, zoom}) => {
  const memory = isMemory(shot.set);
  const grade = [memory ? 'sepia(0.16) saturate(1.08) brightness(1.03)' : '', filter ?? ''].join(' ').trim();
  return (
    <AbsoluteFill style={{...style, filter: grade || undefined}}>
      <ThreeCanvas width={W} height={H} dpr={1} shadows gl={{antialias: true, preserveDrawingBuffer: true}}>
        <Scene shot={shot} t={t} p={progress(shot, t)} zoom={zoom} />
      </ThreeCanvas>
      {memory && <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(255,240,220,0) 55%, rgba(255,236,210,.28) 100%)'}} />}
    </AbsoluteFill>
  );
};

const Shots: React.FC<{t: number}> = ({t}) => {
  const xf = XFADES.find((x) => t >= x.a && t < x.b);
  if (!xf) {
    const wh = whipAt(t);
    const blur = wh ? 26 * Math.abs(wh.k) : 0;
    return (
      <>
        {wh && (
          <svg width={0} height={0} style={{position: 'absolute'}}>
            <filter id="whip" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation={wh.w.dir === 'down' ? `0 ${blur}` : `${blur} 0`} />
            </filter>
          </svg>
        )}
        <Layer shot={shotAt(t)} t={t} filter={wh ? 'url(#whip)' : undefined} />
      </>
    );
  }
  const out = shotAt(xf.at - 0.001), inn = shotAt(xf.at);
  const k = smooth((t - xf.a) / (xf.b - xf.a));
  if (xf.kind === 'memory') {
    // the outgoing face keeps pushing in and warms and softens; the kitchen surfaces through the haze
    return (
      <>
        <Layer shot={out} t={t} zoom={1 + 0.3 * k} filter={`blur(${10 * k}px) brightness(${1 + 0.45 * k}) saturate(${1 + 0.3 * k})`} />
        <Layer shot={inn} t={t} style={{opacity: k}} zoom={1.06 - 0.06 * k} filter={`blur(${9 * (1 - k)}px) brightness(${1.35 - 0.35 * k})`} />
      </>
    );
  }
  // match: the closed hand sits where the muscle will be; the hand pushes in and cools while the arm resolves over it
  return (
    <>
      <Layer shot={inn} t={t} filter={`blur(${6 * (1 - k)}px)`} />
      <Layer shot={out} t={t} style={{opacity: 1 - k}} zoom={1 + 0.25 * k} filter={`saturate(${1 - 0.6 * k}) brightness(${1 - 0.45 * k}) hue-rotate(${-25 * k}deg)`} />
    </>
  );
};

// warm light leak over the dive into the memory, and the muscle's flare over the cut back to the platform
const Glows: React.FC<{t: number}> = ({t}) => {
  const leak = Math.max(0, 1 - Math.abs(t - 22.9) / 0.5);
  const flare = t < 52.7 ? Math.pow(ramp(t, 52.3, 52.7), 2) : ramp(t, 52.7, 53.05, 1, 0);
  return (
    <>
      {leak > 0 && (
        <AbsoluteFill
          style={{
            mixBlendMode: 'screen',
            opacity: smooth(leak),
            background: `radial-gradient(ellipse 70% 90% at ${30 + 30 * ramp(t, 22.4, 23.4)}% 40%, rgba(255,190,120,.9) 0%, rgba(255,140,110,.45) 40%, rgba(255,120,140,0) 75%)`,
          }}
        />
      )}
      {flare > 0 && (
        <AbsoluteFill
          style={{
            opacity: flare,
            background: 'radial-gradient(circle at 50% 50%, rgba(255,252,240,1) 0%, rgba(255,226,214,.95) 28%, rgba(255,90,100,.55) 60%, rgba(120,20,60,0) 100%)',
          }}
        />
      )}
    </>
  );
};

export const Pilot: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shot = shotAt(t);
  const p = progress(shot, t);
  const dip = ramp(t, 57.4, 58.0) + ramp(t, 0, 0.5, 1, 0);
  return (
    <AbsoluteFill style={{background: '#120e18'}}>
      <Audio src={staticFile('pilot_mix.wav')} />
      <Shots t={t} />
      <Labels shot={shot} t={t} p={p} />
      <Glows t={t} />
      <Title t={t} />
      <Grain frame={f} />
      <AbsoluteFill style={{background: '#000', opacity: Math.min(1, dip)}} />
    </AbsoluteFill>
  );
};
