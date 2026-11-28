import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DepthA} from './DepthA';

const Root: React.FC = () => (
  <>
    <Composition id="DepthA" component={DepthA} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
  </>
);
registerRoot(Root);
