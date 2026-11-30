import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import type {Shot} from '../shots';
import {FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {ramp, useAbsT} from './common';

/**
 * s03 「跟讲PPT一样，毫无新意，特别死板」：画面本身变成一页"讲 PPT"——
 * 人物让到左侧（HostLayer SPLIT），右侧米色讲义板滑入，字用最平的淡入（故意死板），说到「死板」整屏去色。
 * 选卡行：对比 → split-60-40-story（左人右板）；转折 → 去色反差，下一镜硬切回全彩
 * 蒙皮行：讲义板沿用 s02 例子一的皮（米色 + 墨绿），让观众认出"这就是刚才那种 PPT"
 */
export const PARAMS = [
  {type: 'text', key: 'kicker', label: '板头小字', default: '— 讲解 PPT'},
  {type: 'text', key: 'l1', label: '第一行', default: '毫无新意'},
  {type: 'text', key: 'l2', label: '第二行', default: '特别死板'},
] as const satisfies readonly ParamField[];

const T_PANEL = 21.4; // 「讲PPT」
const T_L1 = 22.48; // 「毫无新意」
const T_L2 = 23.96; // 「死板」
const T_END = 24.44; // 硬切到 s04

export const S03Stiff: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);
  if (t < T_PANEL - 0.1 || t >= T_END) return null;
  const slide = ramp(t, T_PANEL, 0.42, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 1150,
          top: 0,
          width: 770,
          height: 1080,
          background: '#F3EEDF',
          transform: `translateX(${(1 - slide) * 770}px)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingLeft: 110,
          fontFamily: FONT.cn,
          color: '#1F4D3A',
          filter: `grayscale(${ramp(t, T_L2, 0.34, Easing.linear) * 0.85})`,
        }}
      >
        <div style={{fontSize: 34, fontWeight: 700, opacity: ramp(t, T_PANEL + 0.4, 0.3, Easing.linear)}}>{p.kicker}</div>
        <div style={{fontSize: 120, fontWeight: 900, lineHeight: 1.25, marginTop: 30, opacity: ramp(t, T_L1, 0.25, Easing.linear)}}>{p.l1}</div>
        <div style={{fontSize: 120, fontWeight: 900, lineHeight: 1.25, opacity: ramp(t, T_L2, 0.25, Easing.linear)}}>{p.l2}</div>
        <div style={{width: 520, height: 4, background: '#9CB8A8', marginTop: 40, opacity: ramp(t, T_PANEL + 0.4, 0.3, Easing.linear)}} />
        <div style={{position: 'absolute', right: 40, bottom: 34, fontSize: 26, color: '#9CB8A8', fontFamily: FONT.mono}}>P.03</div>
      </div>
    </AbsoluteFill>
  );
};
