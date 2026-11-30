import React from 'react';
import {Sequence, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

/**
 * 把动效库的卡（template/cards/*.tsx，原样复制、960×540 设计尺寸）嵌进成片：
 * 一个圆角面板 + 卡在面板里等比放大；卡内时间从 cardStart（绝对秒）起算，卡的关键动作因此能对上口播词锚。
 * 卡本身是中性 UI，面板只给外壳（圆角 / 投影 / 标题），不改卡的运动。
 */
export const CardPanel: React.FC<{
  t: number;
  shotStart: number;
  cardStart: number;
  Card: React.FC<Record<string, unknown>>;
  x: number;
  y: number;
  w: number;
  /** 面板进出（绝对秒），进 0.35s 上浮淡入、出 0.25s 淡出 */
  inAt: number;
  outAt: number;
  title?: string;
  cardProps?: Record<string, unknown>;
}> = ({t, shotStart, cardStart, Card, x, y, w, inAt, outAt, title, cardProps}) => {
  const {fps} = useVideoConfig();
  if (t < inAt - 0.05 || t > outAt + 0.3) return null;
  const s = w / 960;
  const k = Math.min(1, Math.max(0, (t - inAt) / 0.35));
  const e = 1 - Math.pow(1 - k, 4);
  const o = 1 - Math.min(1, Math.max(0, (t - outAt) / 0.25));
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: e * o, transform: `translateY(${(1 - e) * 40}px)`}}>
      {title && (
        <div style={{position: 'absolute', left: 4, top: -76, fontFamily: FONT.cn, fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap'}}>{title}</div>
      )}
      <div style={{width: w, height: 540 * s, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.18)', background: '#fff', position: 'relative'}}>
        <Sequence from={Math.round((cardStart - shotStart) * fps)} layout="none">
          <div style={{width: 960, height: 540, transformOrigin: '0 0', transform: `scale(${s})`, position: 'absolute', left: 0, top: 0}}>
            <Card {...(cardProps ?? {})} />
          </div>
        </Sequence>
      </div>
    </div>
  );
};
