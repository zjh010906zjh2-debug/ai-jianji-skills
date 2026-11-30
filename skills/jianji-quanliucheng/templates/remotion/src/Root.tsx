import React from 'react';
import {Composition} from 'remotion';
import {Ep, EP_END, EpVert} from './Ep';

export const Root: React.FC = () => (
  <>
    <Composition id="EpVert" component={EpVert} fps={30} width={1080} height={1920} durationInFrames={Math.round(EP_END * 30)} />
    <Composition id="Ep" component={Ep} fps={30} width={1920} height={1080} durationInFrames={Math.round(EP_END * 30)} />
  </>
);
