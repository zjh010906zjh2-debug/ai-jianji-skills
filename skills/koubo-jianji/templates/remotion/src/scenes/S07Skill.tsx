import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';

/**
 * s07 「这里我就跟大家分享一个我一直在用的 skill」：人缩到左下圆章，talkcraft 的真实 GitHub 页立成 3D 展示物
 * 选卡行：例证 → tilt-3d-page（真图：Chrome headless 全页 2× 截图 public/pages/talkcraft-gh.png，非 mock）
 * 形态轮换：上一镜全屏 → 本镜左下圆章（s02 是右下）
 */
export const PARAMS = [
  {type: 'text', key: 'kicker', label: '引导词', default: '我一直在用的'},
  {type: 'text', key: 'name', label: '名称', default: 'video-talkcraft'},
] as const satisfies readonly ParamField[];

const T_IN = 62.05; // 人开始缩位后
const T_TILT = 62.5; // 正视静置 ~0.45s 后立起

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const tw = (t: number, t0: number, d: number, e: (x: number) => number) => e(clamp01((t - t0) / d));
const p2o = (x: number) => 1 - Math.pow(1 - x, 3);
const p3o = (x: number) => 1 - Math.pow(1 - x, 4);
const sineIO = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const PAGE_W = 1180; // 页面 1440 CSS px → 1180 屏幕 px
const PAGE_H = 760;

export const S07Skill: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);
  if (t < T_IN - 0.05) return null;
  const enter = tw(t, T_IN, 0.45, p3o);
  const tilt = tw(t, T_TILT, 1.5, p2o);
  const drift = sineIO(clamp01((t - T_TILT - 1.5) / 6));
  const rotY = lerp(0, -19, tilt) + lerp(0, -3.5, drift);
  const rotX = lerp(0, 4.5, tilt) + lerp(0, -1.3, drift);
  const sc = 1.1 * lerp(1, 0.94, tilt); // 审片 P1：去掉页旁说明字后页面放大 1.1

  return (
    <AbsoluteFill style={{perspective: 1000 * 2, perspectiveOrigin: '60% 45%'}}>
      <div
        style={{
          position: 'absolute',
          left: 600, // 圆章左下，页面右移避让
          top: 130,
          width: PAGE_W,
          height: PAGE_H,
          transformStyle: 'preserve-3d',
          transform: `translateY(${lerp(50, 0, enter)}px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${sc})`,
          opacity: enter,
        }}
      >
        {/* 投影：同尺寸深色块沉在页后，倾斜时被透视压扁 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#000',
            filter: 'blur(36px)',
            transform: `translateZ(-60px) translate(${lerp(0, 30, tilt)}px, ${lerp(0, 24, tilt)}px)`,
            opacity: lerp(0.05, 0.22, tilt),
          }}
        />
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', backfaceVisibility: 'hidden', background: '#0d1117', border: '2px solid rgba(255,255,255,0.4)'}}>
          <Img src={staticFile('pages/talkcraft-gh.png')} style={{width: PAGE_W, display: 'block'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
