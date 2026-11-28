import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DepthB} from './DepthB';
import {DepthC} from './DepthC';
import {StyleE} from './StyleE';

const Root: React.FC = () => (
  <>
    <Composition id="DepthB" component={DepthB} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
    <Composition id="StyleE" component={StyleE} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
    <Composition id="DepthC" component={DepthC} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
  </>
);
registerRoot(Root);
