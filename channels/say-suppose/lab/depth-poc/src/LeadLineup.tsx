// Four lead-character options on the sunset platform, for the owner to pick by eye. Frame 0 is the lineup (0.5x lens,
// low); frames 1-4 are a close-up of each, next to Gran for scale on frame 5. Stills only. Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';
import {Figure, LEADS, type Pose, type V3} from './three/Figure';
import {PlatformSunset, PlatformLights} from './three/PlatformSunset';

const W = 1280, H = 720;
const KEYS = ['hoodie', 'scarfBright', 'beanie', 'curly'];
const AT: V3[] = [[-2.15, 0, 0.1], [-1.1, 0, -0.05], [-0.05, 0, 0.1], [1.0, 0, -0.05]];
const POSES: Pose[] = [
  {eyes: 'happy', tilt: 0.08, armR: 0.2, foreR: -1.5, swingR: -0.3},
  {eyes: 'open', look: [0.3, 0.1], armL: 0.15, foreL: -0.3},
  {eyes: 'wide', tilt: -0.1, armR: 0.3, foreR: -1.7, swingR: -0.2},
  {eyes: 'happy', tilt: -0.06, armL: 0.1, foreL: -1.7, swingL: -0.2},
];

const CamRig: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera, gl} = useThree();
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov;
  c.near = 0.05;
  c.far = 200;
  c.position.set(...pos);
  c.lookAt(new THREE.Vector3(...look));
  c.updateProjectionMatrix();
  return null;
};

export const LeadLineup: React.FC = () => {
  const f = useCurrentFrame();
  let cam: {pos: V3; look: V3; fov: number; focus: V3; bokeh: number} = {pos: [-0.55, 0.5, 2.15], look: [-0.55, 1.05, -2], fov: 72, focus: [-0.55, 1.0, 0], bokeh: 0.6};
  if (f >= 1 && f <= 4) {
    const a = AT[f - 1];
    cam = {pos: [a[0] + 0.2, 1.05, a[2] + 1.15], look: [a[0], 1.2, a[2]], fov: 55, focus: [a[0], 1.35, a[2]], bokeh: 3};
  }
  return (
    <AbsoluteFill style={{background: '#2a1d2c'}}>
      <ThreeCanvas width={W} height={H} dpr={1} shadows gl={{antialias: true}}>
        <CamRig pos={cam.pos} look={cam.look} fov={cam.fov} />
        <PlatformLights />
        <PlatformSunset />
        {KEYS.map((k, i) => (
          <Figure key={k} look={LEADS[k]} pose={{...POSES[i], breathe: 0}} p={AT[i]} ry={0.25 - i * 0.05} />
        ))}
        <EffectComposer multisampling={4}>
          <DepthOfField target={cam.focus} focalLength={0.02} bokehScale={cam.bokeh} />
          <Bloom intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.25} mipmapBlur />
          <Vignette offset={0.3} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
