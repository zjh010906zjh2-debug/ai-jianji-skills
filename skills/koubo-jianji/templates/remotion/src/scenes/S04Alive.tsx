import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {life, ramp, useAbsT} from './common';

/**
 * s04 「更有活人感」→ 章节卡「我的 AI 剪辑流程」
 * 硬切回全屏全彩（与 s03 的去色 PPT 形成反差）；「活人感」时人像放大镜（magnifier-detail，HostLayer 内）把脸放大到右侧白墙，字在左侧玻璃小卡
 * 选卡行：设问 → title-demote-to-label；强调 → highlighter-sweep；章节 → chapter-title-card（shape-wipe 进场）
 * 章节主题行：第 1 章 暖橙 · motif = 胶片齿孔线（剪辑）
 */
export const PARAMS = [
  {type: 'text', key: 'kicker', label: '引导词', default: '怎样剪出更有'},
  {type: 'text', key: 'big', label: '大字', default: '活人感'},
  {type: 'text', key: 'chapter', label: '章节标题', default: '我的 AI 剪辑流程'},
  {type: 'text', key: 'no', label: '章节号', default: '01'},
  {type: 'color', key: 'accent', label: '强调色', default: C.accent},
] as const satisfies readonly ParamField[];

const T_KICK = 24.64; // 「到底如何」
const T_BIG = 26.68; // 「活人感」
const T_DEMOTE = 99; // 不再缩：放大镜在场期间字保持
const T_WIPE = 31.62; // 句尾气口
const T_CARD_OUT = 28.85; // 与放大镜同收，后半句只留人
const T_CARD = 31.9;
const T_EXIT = 33.02;

export const S04Alive: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);

  const kick = life(t, T_KICK, 0.35, T_WIPE, 0.2);
  const bigK = ramp(t, T_BIG, 0.22, Easing.out(Easing.poly(4)));
  const sweep = ramp(t, T_BIG + 0.2, 0.35, Easing.out(Easing.cubic));
  const dem = ramp(t, T_DEMOTE, 0.5, Easing.inOut(Easing.cubic));
  const wipe = ramp(t, T_WIPE, 0.34, Easing.inOut(Easing.cubic));
  const card = ramp(t, T_CARD, 0.45, Easing.out(Easing.cubic));
  const lineK = ramp(t, T_CARD + 0.2, 0.6, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill>
      {/* 字移到左侧：一张磨砂玻璃小卡托住（不是整侧提亮），右侧白墙让给人像放大镜 */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 330,
          padding: '28px 40px 34px',
          borderRadius: 28,
          background: 'rgba(255,255,255,0.62)',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 18px 40px rgba(0,0,0,0.14)',
          fontFamily: FONT.cn,
          color: C.ink,
          opacity: Math.max(kick, bigK) * (1 - ramp(t, T_CARD_OUT, 0.25)),
          transform: `translateY(${(1 - kick) * 16}px)`,
        }}
      >
        <div style={{fontSize: 44, fontWeight: 700, color: '#55555a'}}>{p.kicker}</div>
        {(
          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              marginTop: 8,
              transformOrigin: '0% 50%',
              transform: `scale(${interpolate(bigK, [0, 1], [1.1, 1]) * interpolate(dem, [0, 1], [1, 0.86])})`,
              opacity: bigK,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -8,
                right: -8,
                bottom: 14,
                height: 52,
                background: p.accent,
                opacity: 0.85,
                transformOrigin: '0% 50%',
                transform: `scaleX(${sweep}) skewX(-8deg)`,
                borderRadius: 6,
              }}
            />
            <span style={{position: 'relative', fontSize: 124, fontWeight: 900, letterSpacing: 6, textShadow: '0 4px 18px rgba(255,255,255,0.6)'}}>{p.big}</span>
          </div>
        )}
      </div>

      {/* shape-wipe：暖橙斜幅从左扫满全屏，章节卡在其上 */}
      {t >= T_WIPE && (
        <AbsoluteFill
          style={{
            background: '#FAF8F5',
            clipPath: `polygon(0 0, ${wipe * 140}% 0, ${wipe * 140 - 30}% 100%, 0 100%)`,
            // 章节卡退场：整张向左推出，露出下一镜（push 式转场）
            transform: `translateX(${-1920 * ramp(t, T_EXIT, 0.36, Easing.inOut(Easing.cubic))}px)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: p.accent,
              clipPath: `polygon(${wipe * 140 - 8}% 0, ${wipe * 140}% 0, ${wipe * 140 - 30}% 100%, ${wipe * 140 - 38}% 100%)`,
            }}
          />
          <div style={{position: 'absolute', left: 200, top: 360, fontFamily: FONT.cn, opacity: card, transformOrigin: '0% 50%', transform: `translateX(${(1 - card) * 60}px) scale(${1 + 0.04 * Math.min(1, Math.max(0, (t - T_CARD) / 1.5))})`}}>
            <div style={{fontFamily: FONT.mono, fontSize: 150, fontWeight: 800, color: 'transparent', WebkitTextStroke: `3px ${p.accent}`, lineHeight: 1}}>{p.no}</div>
            <div style={{fontSize: 96, fontWeight: 800, color: C.ink, marginTop: 18, letterSpacing: 4}}>{p.chapter}</div>
            <div style={{display: 'flex', gap: 14, marginTop: 34, width: 760, overflow: 'hidden', clipPath: `inset(0 ${(1 - lineK) * 100}% 0 0)`}}>
              {Array.from({length: 26}).map((_, i) => (
                <div key={i} style={{width: 16, height: 12, borderRadius: 3, background: i % 2 ? C.ink : p.accent, opacity: 0.8}} />
              ))}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
