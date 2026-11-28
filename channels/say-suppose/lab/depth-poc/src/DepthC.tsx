// Depth POC, option C: one AI hero image per shot, turned into a "3D photo". split_layers.py (Depth Anything V2) and
// split_front_back.py give a back plate (front painted out) and a front cut-out (characters, near props), each with
// a depth map. Each is drawn as a dense mesh whose vertices are pushed back along their camera ray to the depth the
// model gave, so from the start position the frame is exactly the image, and a moving camera sees real parallax:
// the floor slides continuously, characters and the near bench move against the set. Light shafts, dust and grain
// go on top. Throwaway lab code: not the kit.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, Sequence, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import {Atmosphere} from '@suppose/kit';

const W = 1280, H = 720, ASPECT = W / H;
const FOV = 40; // the fov the image is "taken" with; the render camera is a little narrower for overscan
const ease = Easing.bezier(0.45, 0, 0.25, 1);
type V3 = [number, number, number];

const vert = /* glsl */ `
  uniform sampler2D depthMap;
  uniform float tanHalf, aspect, zNear, zFar;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float d = texture2D(depthMap, uv).r;
    float z = 1.0 / mix(1.0 / zFar, 1.0 / zNear, d);
    vec3 p = vec3((uv.x * 2.0 - 1.0) * tanHalf * aspect * z, (uv.y * 2.0 - 1.0) * tanHalf * z, -z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const frag = /* glsl */ `
  uniform sampler2D colorMap;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(colorMap, vUv);
    if (c.a < 0.02) discard;
    gl_FragColor = c;
    #include <colorspace_fragment>
  }`;

const useTextures = (srcs: string[]) => {
  const [handle] = useState(() => delayRender('textures'));
  const [tex, setTex] = useState<THREE.Texture[] | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(srcs.map((s) => loader.loadAsync(staticFile(s)))).then((ts) => {
      ts.forEach((t, i) => {
        t.colorSpace = i % 2 === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.minFilter = THREE.LinearFilter;
        t.generateMipmaps = false;
      });
      setTex(ts);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // release the frame only after the canvas has mounted with the meshes in it
  useEffect(() => {
    if (tex) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle)));
  }, [tex, handle]);
  return tex;
};

const DepthMesh: React.FC<{color: THREE.Texture; depth: THREE.Texture; zNear: number; zFar: number; order: number}> = ({color, depth, zNear, zFar, order}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        uniforms: {colorMap: {value: color}, depthMap: {value: depth}, tanHalf: {value: Math.tan(((FOV / 2) * Math.PI) / 180)}, aspect: {value: ASPECT}, zNear: {value: zNear}, zFar: {value: zFar}},
      }),
    [color, depth, zNear, zFar],
  );
  return (
    <mesh material={mat} renderOrder={order} frustumCulled={false}>
      <planeGeometry args={[1, 1, 640, 360]} />
    </mesh>
  );
};

const CamRig: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.near = 0.05;
  c.far = 200;
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};

const Grain: React.FC<{frame: number}> = ({frame}) => {
  const seed = (frame * 7919) % 997;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
      <filter id={`g${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#g${seed})`} />
    </svg>
  );
};

const Shafts: React.FC<{t: number; from: [number, number]; angle: number; strength?: number}> = ({t, from, angle, strength = 1}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', filter: 'blur(16px)'}}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{position: 'absolute', left: from[0] + i * 90, top: from[1], width: 70 + 30 * (i % 2), height: 1000, transform: `rotate(${angle}deg)`, transformOrigin: '50% 0', background: `linear-gradient(to bottom, rgba(255,210,150,${(0.16 + 0.06 * Math.sin(t * 0.7 + i * 2)) * strength}), rgba(255,210,150,0))`}} />
    ))}
  </AbsoluteFill>
);

type Plan = {dir: string; zNear: number; zFar: number; pos: (p: number) => V3; look: (p: number) => V3; fov: number; dur: number; shafts?: {from: [number, number]; angle: number}};

const HeroShot: React.FC<{plan: Plan}> = ({plan}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const p = interpolate(t, [0, plan.dur], [0, 1], {extrapolateRight: 'clamp', easing: ease});
  const tex = useTextures([`${plan.dir}/back.png`, `${plan.dir}/back_depth.png`, `${plan.dir}/front.png`, `${plan.dir}/front_depth.png`]);
  return (
    <AbsoluteFill style={{background: '#2a1a2e'}}>
      {tex && (
      <ThreeCanvas width={W} height={H} dpr={1} gl={{antialias: true}}>
        <CamRig pos={plan.pos(p)} look={plan.look(p)} fov={plan.fov} />
        <DepthMesh color={tex[0]} depth={tex[1]} zNear={plan.zNear} zFar={plan.zFar} order={0} />
        <DepthMesh color={tex[2]} depth={tex[3]} zNear={plan.zNear} zFar={plan.zFar} order={1} />
        <EffectComposer>
          <Bloom intensity={0.35} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
          <Vignette offset={0.35} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
      )}
      {plan.shafts && <Shafts t={t} from={plan.shafts.from} angle={plan.shafts.angle} />}
      <Atmosphere kind="dust" t={t} seed={5} strength={0.6} />
      <Grain frame={f} />
    </AbsoluteFill>
  );
};

const lerp3 = (a: V3, b: V3, p: number): V3 => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];

// Wide: truck right and push in; the near bench and pillar slide fastest, the far platform barely moves.
const WIDE: Plan = {
  dir: 'hero/c1', zNear: 3, zFar: 40, fov: 37, dur: 6.5,
  pos: (p) => lerp3([-0.06, 0.03, 0.1], [0.16, -0.02, -0.6], p),
  look: (p) => lerp3([0.02, 0, -12], [0.12, 0, -12], p),
  shafts: {from: [120, -100], angle: -28},
};
// Close: slow arc around Gran; Scarf's shoulder crosses against the train behind.
const CLOSE: Plan = {
  dir: 'hero/c2', zNear: 2.2, zFar: 30, fov: 37, dur: 5.5,
  pos: (p) => lerp3([0.22, 0.03, 0.1], [-0.18, -0.02, -0.25], p),
  look: () => [0, 0, -5],
};

export const DepthC: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={Math.round(6.5 * fps)}>
        <HeroShot plan={WIDE} />
      </Sequence>
      <Sequence from={Math.round(6.5 * fps)}>
        <HeroShot plan={CLOSE} />
      </Sequence>
    </AbsoluteFill>
  );
};
