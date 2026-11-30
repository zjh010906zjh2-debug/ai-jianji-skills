import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {ThemeFrame, frameBox} from '../theme-frame';
import {useParams, type ParamField} from '../params';
import {backOut, life, ramp, useAbsT} from './common';

/**
 * s02 反面例子（人物缩成右下圆章，B 机位口播）
 * 选卡行：列举 → still-layout-relay（三格并列逐个接力）；人物 → host-shrink-to-chip
 * 蒙皮行：视频容器统一 browser-retro（全片一式）；三格内是示意画面（"PPT / 贴纸 / 实时字幕"无真实对应物，自绘）
 */
export const PARAMS = [
  {type: 'text', key: 'l1', label: '例子一', default: '讲PPT式'},
  {type: 'text', key: 'l2', label: '例子二', default: '贴纸乱跳'},
  {type: 'text', key: 'l3', label: '例子三', default: '实时字幕'},
] as const satisfies readonly ParamField[];

const T_IN = [11.83, 13.75, 16.55]; // 「PPT」「贴纸」「实时字幕」
const T_OUT = 17.42;
const VW = 500;
const VH = 312;
const XS = [104, 710, 1316];
const Y = 270; // 圆章改左下：三格底边 606 < 圆章顶 624

const Slide: React.FC<{t: number; at: number}> = ({t, at}) => (
  // "讲 PPT"式口播：人像左、米色讲义板右，板上一个大标题 + 一行箭头小字，整段一动不动
  <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: '40%', background: '#F3EEDF', padding: '0 0 0 26px', display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: FONT.cn, color: '#1F4D3A', opacity: ramp(t, at + 0.3, 0.3, Easing.linear)}}>
    <div style={{fontSize: 14, fontWeight: 700, marginBottom: 10}}>— 从想法到作品</div>
    <div style={{fontSize: 36, fontWeight: 900, lineHeight: 1.2}}>AI视频<br />学习课程</div>
    <div style={{width: '80%', height: 2, background: '#9CB8A8', margin: '14px 0'}} />
    <div style={{fontSize: 15, fontWeight: 700}}>认识工具 → 实战创作</div>
  </div>
);

const STICKERS = ['🔥', '💯', '👍', '😂', '✨', '🎉'];

const Stickers: React.FC<{t: number}> = ({t}) => (
  <>
    {STICKERS.map((s, i) => {
      // 故意的"乱跳"：每个贴纸自己的弹跳周期与旋转，互相抢戏
      const ph = t * (3 + i * 0.7) + i * 1.3;
      const y = 40 + ((i * 47) % 200) - Math.abs(Math.sin(ph)) * 46;
      const x = 20 + ((i * 83) % 400);
      return (
        <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 54, transform: `rotate(${Math.sin(ph * 1.3) * 25}deg) scale(${1 + 0.2 * Math.sin(ph * 2)})`}}>
          {s}
        </div>
      );
    })}
    <div
      style={{
        position: 'absolute',
        right: 26,
        bottom: 30,
        fontFamily: FONT.cn,
        fontWeight: 900,
        fontSize: 44,
        color: '#FFE600',
        WebkitTextStroke: '3px #E91E63',
        transform: `rotate(${-10 + Math.sin(t * 9) * 6}deg) scale(${1 + 0.12 * Math.sin(t * 11)})`,
      }}
    >
      WOW!
    </div>
  </>
);

const LINES = ['家人们今天教大家', '用AI一键剪辑口播', '真的非常简单'];

const PlainCaps: React.FC<{t: number; at: number}> = ({t, at}) => {
  // "实时字幕"：底部一行白字黑边，跟着念、啥也不做
  const i = Math.floor(Math.max(0, t - at) / 0.9) % LINES.length;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 22, textAlign: 'center', fontFamily: FONT.cn, fontWeight: 800, fontSize: 30, color: '#fff', WebkitTextStroke: '1.5px #000', letterSpacing: 2}}>
      {LINES[i]}
    </div>
  );
};

export const S02BadExamples: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const {fps} = useVideoConfig();
  const p = useParams(shot.id, PARAMS);
  const labels = [p.l1, p.l2, p.l3];
  const box = frameBox('browser-retro', VW, VH);
  const fromShot = (abs: number) => Math.round((abs - shot.startSec) * fps);

  const head = life(t, 9.7, 0.4, T_OUT, 0.25);
  // 审片 P1：10.0–11.4 / 12.9–13.8 静止 → 整镜极缓推 1.00→1.04（相机让每个静息帧活着）
  const cam = 1 + 0.04 * Math.min(1, Math.max(0, (t - 9.6) / 8));
  return (
    <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '45% 40%'}}>
      {/* 开镜不空台：人物缩位后先给出这一段的题眼，三格随后逐个进 */}
      <div
        style={{
          position: 'absolute',
          left: 104,
          top: 70,
          fontFamily: FONT.cn,
          fontSize: 56,
          fontWeight: 800,
          color: C.ink,
          opacity: head,
          transform: `translateY(${(1 - ramp(t, 9.7, 0.4)) * 24}px)`,
        }}
      >
        你看到的 AI 剪辑<span style={{color: C.accent}}>大多是这样</span>
      </div>
      {T_IN.map((at, i) => {
        if (t < at - 0.05) return null;
        const k = ramp(t, at, 0.45, Easing.linear);
        const o = life(t, at, 0.2, T_OUT, 0.25);
        const dy = interpolate(backOut(k, 1.4), [0, 1], [60, 0]);
        return (
          <div key={i} style={{position: 'absolute', left: XS[i] - box.x, top: Y - box.y, opacity: o, transform: `translateY(${dy}px)`}}>
            <div
              style={{
                position: 'absolute',
                top: -58,
                left: box.x,
                fontFamily: FONT.cn,
                fontSize: 36,
                fontWeight: 700,
                color: C.ink,
                display: 'flex',
                alignItems: 'baseline',
                gap: 12,
              }}
            >
              <span style={{color: C.accent, fontFamily: FONT.mono, fontSize: 26}}>0{i + 1}</span>
              {labels[i]}
            </div>
            <ThemeFrame kind="browser-retro" width={VW} height={VH} at={fromShot(at)}>
              {(

                <Sequence from={fromShot(at - 0.05)} layout="none">
                  <OffthreadVideo
                    src={staticFile('dh/a.mp4')}
                    startFrom={Math.round((i === 0 ? 12 : i === 1 ? 26 : 41) * fps)}
                    muted
                    style={{width: i === 0 ? '60%' : '100%', height: '100%', objectFit: 'cover', objectPosition: i === 0 ? '62% 50%' : '50% 50%', filter: 'saturate(1.25)'}}
                  />
                </Sequence>
              )}
              {i === 1 && <Stickers t={t} />}
              {i === 0 && <Slide t={t} at={at} />}
              {i === 2 && <PlainCaps t={t} at={at} />}
            </ThemeFrame>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
