// Depth POC, option A: code-only 2.5D depth on an existing painted plate (platform set, Scarf and Gran).
// Layers, far to near: plate (lens blur + haze + bloom), crowd band, the cast on one ground plane (scale from depth,
// contact shadows, rim from the key), foreground occluders (a near pillar, crowd heads) on the fastest parallax,
// then light (window shafts, dust) and a finish (grade, vignette, grain). Two shots: a 3/4 wide two-shot on a truck,
// and an over-the-shoulder close with a rack focus. Throwaway lab code: not the kit.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence} from 'remotion';
import {Person, Shadow, personH, Atmosphere} from '@suppose/kit';
import type {CastMember, PersonPose} from '@suppose/kit';
import castJson from './cast.json';

const cast = castJson as unknown as Record<string, CastMember>;
const W = 1280, H = 720;
const ease = Easing.bezier(0.45, 0, 0.25, 1);

// One camera value per shot drives every layer: a layer at parallax k moves k * cam px and scales 1 + k * zoom.
type Cam = {x: number; y: number; zoom: number};
const Layer: React.FC<{k: number; cam: Cam; children: React.ReactNode; style?: React.CSSProperties}> = ({k, cam, children, style}) => (
  <AbsoluteFill style={{transform: `translate(${-cam.x * k}px, ${-cam.y * k}px) scale(${1 + cam.zoom * k})`, transformOrigin: '50% 60%', ...style}}>
    {children}
  </AbsoluteFill>
);

// The plate fills the frame with a margin for the camera; `blur` is the lens (distance from focus).
const Plate: React.FC<{src: string; blur: number; bloom?: number; crop?: [number, number, number]}> = ({src, blur, bloom = 0.35, crop = [0.5, 0.5, 1.12]}) => {
  const [cx, cy, s] = crop;
  const w = W * s, h = (w * 1520) / 2688;
  const img = (extra: React.CSSProperties) => (
    <Img src={staticFile(src)} style={{position: 'absolute', width: w, height: h, left: W / 2 - w * cx, top: H / 2 - h * cy, ...extra}} />
  );
  return (
    <AbsoluteFill>
      {img({filter: `blur(${blur}px) saturate(1.05)`})}
      {/* bloom: a bright, very blurred copy screened over itself, so the lamps and windows glow */}
      {img({filter: `blur(${18 + blur}px) brightness(1.5) contrast(1.6)`, mixBlendMode: 'screen', opacity: bloom})}
    </AbsoluteFill>
  );
};

// Haze that grows with distance: strongest near the horizon, gone at the floor in front.
const Haze: React.FC<{horizon: number; color: string; amount: number}> = ({horizon, color, amount}) => (
  <AbsoluteFill style={{background: `linear-gradient(to bottom, transparent 0%, ${color} ${(horizon / H) * 100}%, transparent ${(horizon / H) * 100 + 30}%)`, opacity: amount}} />
);

// A cast member on the ground plane: feet at (x, y), height from depth so size and position never disagree.
// Horizon and the floor line give scale: h(y) = hAt * (y - horizon) / (at - horizon).
const groundH = (y: number, horizon: number, at: number, hAt: number) => (hAt * (y - horizon)) / (at - horizon);

const Actor: React.FC<{
  who: string; x: number; y: number; h: number; pose: PersonPose; blur?: number; dark?: number; rimSide?: 'left' | 'right' | 'top'; rim?: string; key?: string;
}> = ({who, x, y, h, pose, blur = 0, dark = 0, rimSide = 'right', rim = '#ffd59a'}) => {
  const m = cast[who];
  const s = h / personH(m);
  return (
    <AbsoluteFill style={{filter: `blur(${blur}px) brightness(${1 - dark})`}}>
      {/* contact shadow: a tight dark core at the feet and a long soft cast away from the key */}
      <Shadow x={x} y={y} w={m.torso.w * s * 1.5} />
      <div style={{position: 'absolute', left: x - h * 0.05, top: y - h * 0.02, width: h * 0.55, height: h * 0.06, borderRadius: '50%', background: 'rgba(40,18,40,.28)', filter: `blur(${h * 0.03}px)`, transform: `skewX(${rimSide === 'right' ? 55 : -55}deg)`, transformOrigin: '0 50%'}} />
      <Person parts={m} x={x} y={y} s={s} p={pose} rim={{side: rimSide, color: rim}} />
      {/* bounce light from the warm floor on the lower body, lit-from-the-room look */}
      <div style={{position: 'absolute', left: x - h * 0.2, top: y - h * 0.45, width: h * 0.4, height: h * 0.45, background: 'radial-gradient(ellipse at 50% 100%, rgba(255,190,120,.22), transparent 70%)', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

// Light shafts from the windows, screened, breathing slowly.
const Shafts: React.FC<{t: number; from: [number, number]; angle: number; color?: string; strength?: number}> = ({t, from, angle, color = '255,214,160', strength = 1}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', filter: 'blur(14px)'}}>
    {[0, 1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          position: 'absolute', left: from[0] + i * 70, top: from[1], width: 60 + 30 * (i % 2), height: 900,
          transform: `rotate(${angle}deg)`, transformOrigin: '50% 0',
          background: `linear-gradient(to bottom, rgba(${color},${(0.22 + 0.08 * Math.sin(t * 0.7 + i * 2)) * strength}), rgba(${color},0))`,
        }}
      />
    ))}
  </AbsoluteFill>
);

// Finish: grade, vignette, grain (grain last, at output size).
const Finish: React.FC<{frame: number}> = ({frame}) => {
  const seed = (frame * 7919) % 997;
  return (
    <>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(30,10,40,.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(255,170,110,.06), rgba(70,40,110,.10))', mixBlendMode: 'soft-light'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay'}}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#g${seed})`} />
      </svg>
    </>
  );
};

const talk = (t: number, on: boolean, seed: number): PersonPose => ({
  big: true,
  headTilt: Math.sin(t * 1.3 + seed) * 3 + (on ? Math.sin(t * 5.1) * 2 : 0),
  mouth: on ? Math.max(0, Math.sin(t * 11 + seed) * 0.5 + Math.sin(t * 7.3) * 0.3) : 0,
  smile: on ? 0.4 : 0.2,
  bob: Math.sin(t * 1.6 + seed) * 2,
  lid: (t + seed) % 3.7 < 0.12 ? 0.9 : 0,
});

// Shot 1: 3/4 wide two-shot on the platform. The camera trucks right and settles; the near pillar crosses fast.
const WideTwo: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const p = interpolate(t, [0, 5.5], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const cam: Cam = {x: interpolate(p, [0, 1], [-60, 60]), y: 0, zoom: interpolate(p, [0, 1], [0, 0.05])};
  const horizon = 300, at = 660, hAt = 330; // a person whose feet are at y=660 stands 330 px tall
  const gy = 560, sy = 655;
  return (
    <AbsoluteFill style={{background: '#2a1a2e', overflow: 'hidden'}}>
      <Layer k={0.25} cam={cam}>
        <Plate src="sets/platform/high.png" blur={2.2} crop={[0.42, 0.5, 1.18]} />
        <Haze horizon={horizon + 40} color="rgba(255,196,150,.9)" amount={0.25} />
      </Layer>
      {/* back crowd band: small, softer, hazier */}
      <Layer k={0.45} cam={cam} style={{filter: 'blur(1.6px) saturate(.8) brightness(1.05)', opacity: 0.92}}>
        {[['office', 820, 470], ['student', 905, 478], ['gent', 1010, 462], ['office', 330, 470]].map(([w, x, y], i) => (
          <Actor key={i} who={w as string} x={x as number} y={y as number} h={groundH(y as number, horizon, at, hAt)} pose={talk(t, false, i * 2)} rimSide="top" />
        ))}
        <Haze horizon={horizon + 160} color="rgba(255,200,160,.9)" amount={0.18} />
      </Layer>
      {/* the cast: in focus, facing each other, at two depths */}
      <Layer k={0.7} cam={cam}>
        <Actor who="gran" x={720} y={gy} h={groundH(gy, horizon, at, hAt) * 0.92} pose={{...talk(t, t > 0.6 && t < 3.6, 1), turn: -0.65}} rimSide="right" />
        <Actor who="scarf" x={520} y={sy} h={groundH(sy, horizon, at, hAt)} pose={{...talk(t, t > 3.8, 3), turn: 0.65, pupil: [0.6, -0.1]}} rimSide="right" />
      </Layer>
      <Layer k={0.7} cam={cam}>
        <Shafts t={t} from={[880, -80]} angle={22} strength={0.9} />
        <Atmosphere kind="dust" t={t} seed={4} strength={0.8} />
      </Layer>
      {/* foreground: a near pillar (cut from the plate, scaled up, dark and out of focus) and heads at the bottom */}
      <Layer k={2.2} cam={cam}>
        <div style={{position: 'absolute', left: 1080, top: -40, width: 230, height: 820, background: 'linear-gradient(to right, #3a2a3c, #5a4048 40%, #2a1c2a)', filter: 'blur(9px)', borderRadius: 6}} />
        <div style={{position: 'absolute', left: 1080, top: -40, width: 30, height: 820, background: 'rgba(255,200,140,.35)', filter: 'blur(10px)'}} />
      </Layer>
      <Layer k={1.6} cam={cam} style={{filter: 'blur(12px) brightness(.16) saturate(.4)'}}>
        <Actor who="office" x={170} y={1180} h={760} pose={{...talk(t, false, 7), eyes: 0}} rimSide="right" />
        <Actor who="gent" x={-60} y={1240} h={820} pose={{...talk(t, false, 9), eyes: 0}} rimSide="right" />
      </Layer>
      <Finish frame={f} />
    </AbsoluteFill>
  );
};

// Shot 2: over Scarf's shoulder onto Gran. Scarf is a big dark soft shape on the left third; Gran is sharp; the
// train behind is far out of focus.
const OverShoulder: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const cam: Cam = {x: interpolate(t, [0, 6], [-15, 15]), y: 0, zoom: interpolate(t, [0, 6], [0, 0.06], {easing: ease})};
  return (
    <AbsoluteFill style={{background: '#2a1a2e', overflow: 'hidden'}}>
      <Layer k={0.3} cam={cam}>
        <Plate src="sets/platform/close.png" blur={9} bloom={0.55} crop={[0.6, 0.5, 1.35]} />
        {/* bokeh: the lamps out of focus become discs */}
        {[[860, 120, 46], [1010, 150, 38], [1150, 110, 52], [700, 140, 30], [1220, 330, 34]].map(([x, y, r], i) => (
          <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,150,.30) 0%, rgba(255,214,150,.26) 60%, rgba(255,226,180,.34) 70%, transparent 74%)', filter: 'blur(1.5px)', mixBlendMode: 'screen'}} />
        ))}
      </Layer>
      <Layer k={0.8} cam={cam}>
        <Actor who="gran" x={800} y={850} h={720} pose={{...talk(t, true, 1), turn: -0.55, pupil: [-0.6, -0.2]}} rimSide="right" />
      </Layer>
      <Layer k={0.8} cam={cam}>
        <Shafts t={t} from={[950, -120]} angle={18} strength={0.7} />
      </Layer>
      <Layer k={1.5} cam={cam}>
        {/* the back of Scarf's head: blank face, dark, soft; the rim from the train light outlines him */}
        <Actor who="scarf" x={200} y={1330} h={1180} pose={{...talk(t, false, 3), eyes: 0, turn: 0.9}} blur={8} dark={0.72} rimSide="right" rim="#ffcf8a" />
      </Layer>
      <Finish frame={f} />
    </AbsoluteFill>
  );
};

export const DepthA: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={Math.round(6.5 * fps)}>
        <WideTwo />
      </Sequence>
      <Sequence from={Math.round(6.5 * fps)}>
        <OverShoulder />
      </Sequence>
    </AbsoluteFill>
  );
};
