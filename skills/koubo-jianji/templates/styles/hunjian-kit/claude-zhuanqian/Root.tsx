import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {FULL169_END, Open169, OPEN169_END} from './Open169';
import {Vert} from './Vert';

// 豎版 9:16（發 TikTok / 抖音）：人像是 16:9 原畫面 1080×608，原尺寸放在中間，不放大
export const FPS = 30;
export const OPEN_END = 43.1; // 開頭段：到「之前呢我們做過 Codex 教程」之前

export const Root: React.FC = () => (
  <>
    <Composition id="Full169" component={Open169} fps={FPS} width={1920} height={1080} durationInFrames={Math.round(FULL169_END * FPS)} />
    <Composition id="Vert916" component={Vert} fps={FPS} width={1080} height={1920} durationInFrames={Math.round(FULL169_END * FPS)} />
    <Composition id="Open169" component={Open169} fps={FPS} width={1920} height={1080} durationInFrames={Math.round(OPEN169_END * FPS)} />
    <Composition id="Opening" component={Main} fps={FPS} width={1080} height={1920} durationInFrames={Math.round(OPEN_END * FPS)} />
  </>
);
