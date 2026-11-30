import React from 'react';
import type {Shot} from '../shots';
import {FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';

/**
 * s01 钩子：A 全屏 → 人后大字「AI剪口播」（HostLayer 内夹层）→ 人缩进左侧竖卡、右侧玻璃台摆出三张教程卡
 * 选卡行：钩子 → behind-text-title；例证/列举 → host-card-glass-board（板上道具 = 三张教程缩略图）
 * 蒙皮行：host-card-glass-board → 深底玻璃台原皮，tile 换成彩色教程缩略图、连接线去掉（教程是并列不是步骤），结果胶囊改为转折引子
 */
export const PARAMS = [
  {type: 'text', key: 'tag', label: '板头小字', default: 'AI 剪辑 · 教程'},
  {type: 'text', key: 'title', label: '板标题', default: '网上的AI剪辑教程'},
  {type: 'text', key: 'en', label: '英文行', default: 'TUTORIALS · EVERYWHERE'},
  {type: 'text', key: 'result', label: '结果胶囊', default: '教程很多 · 效果却都差不多'},
] as const satisfies readonly ParamField[];

// 时间（绝对秒，取自 timing.json）
const BOARD_AT = 4.62; // 人进竖卡后板显影
const SHEEN_AT = 5.0;
const TITLE_AT = 5.3;
const TILE_AT = [7.76, 8.04, 8.3]; // 「很多 / 很多 / 的教程」
const RESULT_AT = 8.45;
const EXIT_AT = 9.0;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const tw = (t: number, t0: number, d: number, ease: (x: number) => number) => ease(clamp01((t - t0) / d));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const power1Out = (x: number) => 1 - Math.pow(1 - x, 2);
const power1InOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const power2Out = (x: number) => 1 - Math.pow(1 - x, 3);
const power3Out = (x: number) => 1 - Math.pow(1 - x, 4);
const power2In = (x: number) => x * x * x;
const backOut = (s = 1.70158) => (x: number) => {
  const u = x - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};

const THUMBS = [
  {top: '保姆级', main: 'AI剪辑教程', bg: 'linear-gradient(135deg,#3A3A3E,#1D1D1F)'},
  {top: '3分钟学会', main: 'AI一键成片', bg: 'linear-gradient(135deg,#F59E0B,#EF4444)'},
  {top: '新手必看', main: 'AI自动剪口播', bg: 'linear-gradient(135deg,#10B981,#0EA5E9)'},
];

// 画布 1920×1080 = 卡 demo 960×540 ×2
const BOARD = {left: 700, top: 116, w: 1140, h: 816};
const TILE_W = 330;
const TILE_H = 210;
const GAP = 36;

export const S01Hook: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);
  if (t < BOARD_AT - 0.05) return null;

  const boardP = tw(t, BOARD_AT, 0.7, power3Out);
  const exitK = 1 - tw(t, EXIT_AT, 0.3, power2In);
  const sheenX = lerp(0, 1800, tw(t, SHEEN_AT, 0.9, power1InOut));
  const yrP = tw(t, TITLE_AT, 0.4, power1Out);
  const beP = tw(t, TITLE_AT + 0.55, 0.4, power1Out);
  const resultP = tw(t, RESULT_AT, 0.45, power3Out);
  const tilesW = 3 * TILE_W + 2 * GAP;

  return (
    <div style={{position: 'absolute', inset: 0, perspective: 2800, perspectiveOrigin: '30% 50%', fontFamily: FONT.cn}}>
      <div
        style={{
          position: 'absolute',
          left: BOARD.left,
          top: BOARD.top,
          width: BOARD.w,
          height: BOARD.h,
          borderRadius: 36,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, rgba(255,255,255,.11), rgba(255,255,255,.03) 45%, rgba(255,255,255,.07))',
          border: '3px solid rgba(255,255,255,.3)',
          boxShadow: '0 60px 160px rgba(0,0,0,.55), inset 0 2px 0 rgba(255,255,255,.25)',
          opacity: boardP * exitK,
          transform: `rotateY(${lerp(-18, -10, boardP)}deg) translateX(${(1 - exitK) * 80}px)`,
          transformOrigin: '0% 50%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-40%',
            bottom: '-40%',
            left: -440,
            width: 320,
            background: 'linear-gradient(100deg, transparent, rgba(255,255,255,.14), transparent)',
            transform: `translateX(${sheenX}px) skewX(-18deg)`,
          }}
        />
        <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: '"Courier New", monospace', fontSize: 26, letterSpacing: 8, color: 'rgba(255,255,255,.55)', opacity: yrP}}>
          {p.tag}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', fontSize: 84, fontWeight: 800, color: '#fff', letterSpacing: 8, textShadow: '0 4px 36px rgba(255,255,255,.18)'}}>
          {[...p.title].map((ch, i) => {
            const k = tw(t, TITLE_AT + 0.1 + i * 0.06, 0.45, power2Out);
            return (
              <span key={i} style={{display: 'inline-block', opacity: k, filter: `blur(${lerp(8, 0, k)}px)`, transform: `translateY(${lerp(8, 0, k)}px)`}}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 206, textAlign: 'center', fontFamily: '"Courier New", monospace', fontSize: 24, letterSpacing: 10, color: 'rgba(255,255,255,.62)', opacity: beP}}>
          {p.en}
        </div>
        <div style={{position: 'absolute', top: 320, left: (BOARD.w - tilesW) / 2, width: tilesW, height: TILE_H}}>
          {THUMBS.map((th, i) => {
            const k = tw(t, TILE_AT[i], 0.5, backOut(1.6));
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: i * (TILE_W + GAP),
                  width: TILE_W,
                  height: TILE_H,
                  borderRadius: 24,
                  padding: 10,
                  background: 'rgba(255,255,255,.08)',
                  border: '2px solid rgba(255,255,255,.3)',
                  boxShadow: 'inset 0 2px 0 rgba(255,255,255,.2), 0 20px 60px rgba(0,0,0,.35)',
                  opacity: clamp01(k),
                  transform: `scale(${lerp(0.8, 1, k)})`,
                }}
              >
                <div style={{width: '100%', height: '100%', borderRadius: 16, background: th.bg, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 26, color: '#fff'}}>
                  <div style={{fontSize: 24, fontWeight: 600, opacity: 0.9}}>{th.top}</div>
                  <div style={{fontSize: 40, fontWeight: 900}}>{th.main}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 620,
            padding: '16px 44px',
            borderRadius: 999,
            background: 'rgba(255,106,31,.16)',
            border: '2px solid rgba(255,106,31,.7)',
            color: '#FFD9C4',
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: 2,
            whiteSpace: 'nowrap',
            opacity: resultP,
            transform: `translateX(-50%) translateY(${lerp(16, 0, resultP)}px)`,
          }}
        >
          {p.result}
        </div>
      </div>
    </div>
  );
};
