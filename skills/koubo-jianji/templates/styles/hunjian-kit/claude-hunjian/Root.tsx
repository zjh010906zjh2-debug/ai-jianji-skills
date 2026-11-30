import React from 'react';
import {Composition} from 'remotion';
import {Ep, EP_END, Full, FULL_END} from './Ep';
import {Vert} from './Vert';

export const Root: React.FC = () => (
  <>
    <Composition id="Vert916" component={Vert} fps={30} width={1080} height={1920} durationInFrames={Math.round(FULL_END * 30)} />
    <Composition id="Full" component={Full} fps={30} width={1920} height={1080} durationInFrames={Math.round(FULL_END * 30)} />
    <Composition id="Ep" component={Ep} fps={30} width={1920} height={1080} durationInFrames={Math.round(EP_END * 30)} />
  </>
);
