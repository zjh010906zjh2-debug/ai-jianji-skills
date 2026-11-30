import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';

export const useAbsT = (shot: Shot) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (frame - shot.lead) / fps + shot.startSec;
};

const clampOpt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 进度，带缓动 */
export const ramp = (t: number, at: number, dur: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(t, [at, at + dur], [0, 1], {...clampOpt, easing: ease});

/** back.out 过冲（media-pop-in / impact 的落位手感） */
export const backOut = (p: number, s = 1.7) => {
  const x = Math.min(1, Math.max(0, p)) - 1;
  return x * x * ((s + 1) * x + s) + 1;
};

/** 三段式：入场 → 静置 → 出场，返回 opacity */
export const life = (t: number, inAt: number, inDur: number, outAt: number, outDur: number) =>
  ramp(t, inAt, inDur) * (1 - ramp(t, outAt, outDur, Easing.in(Easing.quad)));

/** 人物全屏时左侧提亮，给文字一块干净底（人脸安全区实测 x ≥ 726，文字只放 x < 700） */
export const LeftWash: React.FC<{opacity: number}> = ({opacity}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      opacity,
      background:
        'linear-gradient(90deg, rgba(250,248,245,0.92) 0%, rgba(250,248,245,0.82) 26%, rgba(250,248,245,0.35) 38%, rgba(250,248,245,0) 46%)',
    }}
  />
);
