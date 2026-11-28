// Walk and sit check on the sunset platform, for the owner to judge the poses up close. Frame 0: the lead and a
// commuter sitting on the bench. Frame 1: the walk cycle from the side at four points in a step. Frame 2: hands
// (point, thumbs up, phone, cup). Stills only.
// Lab code: not the kit.
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette} from '@react-three/postprocessing';
import {Figure, LEADS, LOOKS, SIT, walkCycle, type V3} from './three/Figure';
import {PlatformSunset, PlatformLights, BENCH_SEAT} from './three/PlatformSunset';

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

export const PoseCheck: React.FC = () => {
  const f = useCurrentFrame();
  const cam = f === 2 ? {pos: [-0.6, 1.05, 1.6] as V3, look: [-0.6, 0.95, -0.4] as V3, fov: 52} : f === 0 ? {pos: [-1.75, 0.75, -3.1] as V3, look: [-1.9, 0.6, -4.9] as V3, fov: 55} : {pos: [-2.55, 0.8, 0.0] as V3, look: [0.3, 0.65, 0.0] as V3, fov: 58};
  return (
    <AbsoluteFill style={{background: '#2a1d2c'}}>
      <ThreeCanvas width={1280} height={720} dpr={1} shadows gl={{antialias: true}}>
        <CamRig {...cam} />
        <PlatformLights />
        <PlatformSunset />
        {f === 2 ? (
          <>
            <Figure look={LOOKS.gran} pose={{eyes: 'open', armR: 0.75, foreR: -0.5, swingR: -0.5, handR: 'point', armL: 0.3, foreL: -0.5, holdL: 'ticket', look: [0.5, 0]}} p={[-1.8, 0, -0.4]} ry={0.25} />
            <Figure look={LEADS.hoodie} pose={{eyes: 'happy', armR: 0.9, foreR: -1.4, swingR: 0.1, handR: 'thumb'}} p={[-0.95, 0, -0.4]} ry={0.1} />
            <Figure look={LOOKS.commuterA} pose={{eyes: 'narrow', look: [0.2, -0.6], armR: 0.12, swingR: -0.35, foreR: -1.55, holdR: 'phone'}} p={[-0.1, 0, -0.4]} ry={-0.1} />
            <Figure look={LOOKS.commuterB} pose={{eyes: 'open', armR: 0.06, armL: 0.25, foreL: -1.3, swingL: -0.2, holdL: 'cup'}} p={[0.7, 0, -0.4]} ry={-0.25} />
          </>
        ) : f === 0 ? (
          <>
            <Figure look={LEADS.hoodie} pose={{...SIT, seat: BENCH_SEAT, eyes: 'happy', tilt: -0.08, look: [0.3, 0.1]}} p={[-2.25, 0, -4.93]} ry={0.15} />
            <Figure look={LOOKS.commuterA} pose={{...SIT, seat: BENCH_SEAT, eyes: 'narrow', tilt: 0.1, look: [0.2, -0.6], armR: 0.12, swingR: -0.35, foreR: -1.55}} p={[-1.6, 0, -4.93]} ry={0.2} />
          </>
        ) : (
          [0, 1, 2, 3].map((i) => (
            <Figure key={i} look={i % 2 ? LOOKS.commuterB : LEADS.hoodie} pose={{...walkCycle(i * 0.15), eyes: 'open', look: [0.3, 0]}} p={[0.2, 0, -1.65 + i * 1.1]} ry={0} />
          ))
        )}
        <EffectComposer multisampling={4}>
          <Bloom intensity={0.7} luminanceThreshold={0.8} luminanceSmoothing={0.25} mipmapBlur />
          <Vignette offset={0.3} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
