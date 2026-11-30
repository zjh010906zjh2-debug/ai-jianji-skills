import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Backdrop} from './backdrop';

/** 幕底：人物不全屏时露出。教程段（竖卡 + 玻璃台）换深底，其余浅底 pastel-mesh-flow——底色交替分幕 */
export const Environment: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dark = interpolate(t, [4.3, 4.7, 9.3, 9.7], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Backdrop kind="pastel-mesh-flow" speed={2.5} /> {/* 机器闸静止段：幕底流动加快（1.5→2.5），大面积留白处也一直在活 */}
      {dark > 0 && (
        <AbsoluteFill
          style={{
            opacity: dark,
            background:
              'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.05), transparent 55%), radial-gradient(ellipse at 80% 90%, rgba(255,140,80,.07), transparent 50%), repeating-linear-gradient(0deg, rgba(255,255,255,.025) 0 2px, transparent 2px 56px), repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 2px, transparent 2px 56px), #14141a',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** 幕级覆盖：样片暂无 */
export const Overlays: React.FC = () => null;
