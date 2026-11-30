import React from 'react';
import {Easing, interpolate} from 'remotion';
import {FONT} from '../theme';

/**
 * behind-text-title · 人后大字视差（蒙皮：浅灰挤出字 + 暖橙末字，配合白墙实拍）
 * 夹层由 HostLayer 完成：实拍底 → 本组件 → 抠出的人物（a_matte.webm）。
 * 命门：头部要吃进字的下缘（≥25% 重叠）；hold 期间字与人反向 ±4px 极缓漂移。
 */
export const BEHIND = {from: 0.6, to: 4.45, rise: 0.75, out: 4.0, text: 'AI剪口播', hot: 2, sub: 'THIS EPISODE · AI EDITING'};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 挤出侧面：灰阶递进的多层 text-shadow + 落地投影
const EXTRUDE = Array.from({length: 10}, (_, i) => `${i + 1}px ${i + 1}px 0 rgb(${150 - i * 6},${150 - i * 6},${156 - i * 6})`)
  .concat(['14px 22px 30px rgba(0,0,0,0.28)'])
  .join(', ');

export const BehindTitle: React.FC<{t: number}> = ({t}) => {
  const p = interpolate(t, [BEHIND.rise, BEHIND.rise + 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.poly(3))});
  const sub = interpolate(t, [BEHIND.rise + 0.35, BEHIND.rise + 0.75], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const out = interpolate(t, [BEHIND.out, BEHIND.out + 0.3], [1, 0], {...clamp, easing: Easing.in(Easing.quad)});
  const drift = 4 * Math.sin(((t - BEHIND.rise) / 8) * Math.PI * 2);
  const chars = [...BEHIND.text];
  return (
    <div
      style={{
        position: 'absolute',
        left: 400,
        top: 96,
        fontFamily: FONT.cn,
        opacity: p * out,
        transform: `translate(${drift}px, ${interpolate(p, [0, 1], [70, 0]) - (1 - out) * 30}px)`,
      }}
    >
      <div style={{fontSize: 256, fontWeight: 900, lineHeight: 1, letterSpacing: `${interpolate(p, [0, 1], [0.14, 0.02])}em`, whiteSpace: 'nowrap'}}>
        {chars.map((c, i) => (
          <span
            key={i}
            style={{
              // 头落在「剪」「口」之间的空隙里：两侧字只被吃掉边缘，题眼整体可读
              marginLeft: i === BEHIND.hot + 1 ? 300 : 0,
              color: i >= BEHIND.hot ? '#FF6A1F' : '#3a3a3e',
              textShadow: i >= BEHIND.hot ? EXTRUDE.replace(/rgb\((\d+),(\d+),(\d+)\)/g, (_, r) => `rgb(${Math.min(255, +r + 70)},${+r - 20},${+r - 80})`) : EXTRUDE,
            }}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  );
};
