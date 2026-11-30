import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DepthB} from './DepthB';
import {DepthC} from './DepthC';
import {StyleE} from './StyleE';
import {StyleF} from './StyleF';
import {LeadLineup} from './LeadLineup';
import {PoseCheck} from './PoseCheck';
import {Pilot, PILOT_SECONDS} from './Pilot';
import {Ch2, CH2_SECONDS} from './Ch2';
import {Ch3, CH3_SECONDS} from './Ch3';
import {Ch4, CH4_SECONDS} from './Ch4';
import {Ch5, CH5_SECONDS} from './Ch5';
import {Ch7, CH7_SECONDS} from './Ch7';
import {Ch6, CH6_SECONDS} from './Ch6';

const Root: React.FC = () => (
  <>
    <Composition id="Ch7" component={Ch7} durationInFrames={Math.round(CH7_SECONDS * 30)} fps={30} width={1280} height={720} />
    <Composition id="Ch6" component={Ch6} durationInFrames={Math.round(CH6_SECONDS * 30)} fps={30} width={1280} height={720} />
    <Composition id="Ch5" component={Ch5} durationInFrames={Math.round(CH5_SECONDS * 30)} fps={30} width={1280} height={720} />
    <Composition id="Ch4" component={Ch4} durationInFrames={Math.round(CH4_SECONDS * 30)} fps={30} width={1280} height={720} />
    <Composition id="Ch3" component={Ch3} durationInFrames={Math.round(CH3_SECONDS * 30)} fps={30} width={1280} height={720} />
    <Composition id="Ch2" component={Ch2} durationInFrames={Math.round(CH2_SECONDS * 30)} fps={30} width={1280} height={720} />
    <Composition id="Pilot" component={Pilot} durationInFrames={PILOT_SECONDS * 30} fps={30} width={1280} height={720} />
    <Composition id="DepthB" component={DepthB} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
    <Composition id="PoseCheck" component={PoseCheck} durationInFrames={3} fps={30} width={1280} height={720} />
    <Composition id="LeadLineup" component={LeadLineup} durationInFrames={5} fps={30} width={1280} height={720} />
    <Composition id="StyleF" component={StyleF} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
    <Composition id="StyleE" component={StyleE} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
    <Composition id="DepthC" component={DepthC} durationInFrames={12 * 30} fps={30} width={1280} height={720} />
  </>
);
registerRoot(Root);
