import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';

export const Root: React.FC = () => (
  <>
  <Composition id="Main" component={Main} durationInFrames={5315} fps={25} width={1920} height={1080} defaultProps={{sfxSolo: false, plate: false}} />
  </>
);
