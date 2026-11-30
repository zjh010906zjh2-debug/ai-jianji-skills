import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {BehindTitle} from './BehindTitle';
import {SubtitleLine} from '../Subtitles';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import type {ParamField} from '../params';
import {useAbsT} from './common';
import {ChapterStrip} from './ChapterStrip';
import {clamp01, lerp, p2io, p3o, tw} from './anim';

/**
 * 第五段 · 转场与运镜（150.7–178.0s）。口播一边讲，画面一边当场做一次：
 *   标题卡（重放本片自己的章节带）→ 扫屏（shape-wipe-transition）→ 翻页（3D 翻页）→ AI 选转场（chip-grid-single-select）
 *   运镜的「3D 效果 / 局部放大」直接作用在 B 机位全屏画面上（HostLayer 的 TILT / ZOOMS）；
 *   「质感提升」用 split-compare-slider：左原片、右本片成品同一帧（真图）。
 */
const NO_PARAMS = [] as const satisfies readonly ParamField[];

/** s21 「然后就是关于这个转场与运镜」：章节带 02 → 03 转场 → 04 镜头 */
export const P21 = NO_PARAMS;
export const S21Chapter: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  return <ChapterStrip t={t} tIn={150.65} tOut={153.3} stops={[[150.65, 1], [151.95, 2], [152.71, 3]]} />;
};

/** s22 「这个其实大家在用剪映的时候，很多人都已经体验过」（A 全屏，推近） */
export const P22 = NO_PARAMS;
export const S22Used: React.FC<{shot: Shot}> = () => null;

// 大屏（演示用的"屏幕"）：人物圆章在右下，大屏放左侧。用户定版：屏内不放文字卡、不出现动效库示范人物，转场直接在实拍上做
const SX = 520; // 圆章左下，大屏右移
const SY = 130; // 审片 P1：大屏底边与字幕胶囊至少留 32px
const SW = 1280;
const SH = 720;

const Clip: React.FC<{src: string; from: number; shotStart: number; style?: React.CSSProperties}> = ({src, from, shotStart, style}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round((from - shotStart) * fps)} layout="none">
      <OffthreadVideo src={staticFile(src)} muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...style}} />
    </Sequence>
  );
};

/** shape-wipe-transition 的运动（三层浅→中→深斜切带，0.45s、错峰 70ms、skew −12、过屏中段拉伸 1.22），直接扫在实拍上 */
const WIPE_COLORS = ['#FFD9C4', '#FF6A1F', '#1D1D1F'];
const Wipe: React.FC<{t: number; at: number}> = ({t, at}) => (
  <>
    {WIPE_COLORS.map((c, i) => {
      const k = tw(t, at + i * 0.07, 0.45, p2io);
      if (k <= 0 || k >= 1) return null;
      const x = lerp(-130, 130, k);
      const stretch = 1 + 0.22 * Math.sin(k * Math.PI);
      return <div key={i} style={{position: 'absolute', top: -40, bottom: -40, left: `${x}%`, width: '75%', background: c, transform: `skewX(-12deg) scaleX(${stretch})`, zIndex: 5 + i}} />;
    })}
  </>
);

/** s23 「转场里：刚才用到的标题卡、扫屏转场、翻页……喜欢哪一种直接让 AI 给你匹配」 */
export const P23 = NO_PARAMS;
const T_TITLE = 160.05; // 「标题卡」
const T_WIPE = 161.93 - 0.25; // 「扫屏」：中层扫过屏中 = 词锚
const T_FLIP = 163.29; // 「翻页」
const T_GRID = 164.45; // 「喜欢哪一种」
const T_PICK = 166.37; // 「匹配」
export const S23Transitions: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const S = shot.startSec;
  const inK = tw(t, 157.7, 0.4, p3o);
  const screenOut = tw(t, T_GRID - 0.1, 0.3, p2io);
  // 标题卡：本片的章节带（已换成无示范人物的站卡）从右推入、再推出
  const titleIn = tw(t, T_TITLE - 0.35, 0.35, p2io);
  const titleOut = tw(t, T_WIPE - 0.5, 0.35, p2io);
  const flip = tw(t, T_FLIP - 0.1, 0.6, p2io);
  return (
    <AbsoluteFill>
      {t < T_GRID + 0.3 && (
        <div style={{position: 'absolute', left: SX, top: SY, width: SW, height: SH, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.2)', background: '#000', opacity: inK * (1 - screenOut), transform: `translateY(${lerp(40, 0, inK)}px) scale(${lerp(1, 0.9, screenOut)})`, perspective: 2400}}>
          {/* 画面 1 → 标题卡 → 画面 2 */}
          {t < T_WIPE + 0.3 && <Clip src="broll/mk-49845.mp4" from={157.6} shotStart={S} />}
          {/* 标题卡推出后露出画面 2 */}
          {t >= T_TITLE && t < T_WIPE + 0.6 && <Clip src="broll/mk-4000.mp4" from={T_TITLE} shotStart={S} />}
          {t >= T_TITLE - 0.4 && titleOut < 1 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${SW / 1920}) translateX(${(1 - titleIn) * 1920 - titleOut * 1920}px)`}}>
              <ChapterStrip t={t} tIn={-1} tOut={999} stops={[[T_TITLE - 0.4, 1], [T_TITLE + 0.5, 2]]} />
            </div>
          )}
          {/* 扫屏：从画面 2 扫到画面 3 */}
          {t >= T_WIPE + 0.15 && t < T_FLIP + 0.6 && <Clip src="broll/mk-4881.mp4" from={T_WIPE} shotStart={S} />}
          <Wipe t={t} at={T_WIPE} />
          {/* 翻页：画面 3 以左缘为轴翻走，露出画面 4 */}
          {t >= T_FLIP - 0.1 && (
            <>
              <Clip src="broll/mk-41576.mp4" from={T_FLIP - 0.1} shotStart={S} />
              {flip < 1 && (
                <div style={{position: 'absolute', inset: 0, transformOrigin: '0% 50%', transform: `rotateY(${-flip * 100}deg)`, backfaceVisibility: 'hidden', boxShadow: `${30 * flip}px 0 60px rgba(0,0,0,${0.4 * flip})`, overflow: 'hidden'}}>
                  <Clip src="broll/mk-4881.mp4" from={T_WIPE} shotStart={S} />
                </div>
              )}
            </>
          )}
        </div>
      )}
      {t >= T_GRID - 0.1 && <PickGrid t={t} S={S} />}
    </AbsoluteFill>
  );
};

/** 「喜欢哪一种，直接让 AI 给你匹配」：六格转场小样各自循环播放，选择光圈在格间跳动、越跳越慢，停在「扫屏」那格（对「匹配」） */
const KINDS = ['wipe', 'flip', 'zoom', 'whip', 'flash', 'slide'] as const;
const PAIRS: [string, string][] = [
  ['broll/mk-11.mp4', 'broll/mk-49845.mp4'],
  ['broll/mk-4881.mp4', 'broll/mk-26108.mp4'],
  ['broll/mk-4000.mp4', 'broll/mk-918.mp4'],
  ['broll/mk-41576.mp4', 'broll/mk-4809.mp4'],
  ['broll/mk-99786.mp4', 'broll/mk-51214.mp4'],
  ['broll/cam-1512.mp4', 'broll/cam-2378.mp4'],
];
const PICK = 0; // 停在「扫屏」
const hops = (() => {
  // 跳动序列：间隔从 0.09s 逐渐放慢到 0.4s，最后一跳落在 T_PICK
  const seq = [2, 4, 1, 5, 3, 0, 2, 4, 1, 3, 5, 0];
  const iv = seq.map((_, i) => 0.09 + Math.pow(i / (seq.length - 1), 2.2) * 0.31);
  const total = iv.reduce((a, b) => a + b, 0);
  let at = T_PICK - total;
  return seq.map((idx, i) => {
    const h = {idx, at};
    at += iv[i];
    return h;
  });
})();
const PickGrid: React.FC<{t: number; S: number}> = ({t, S}) => {
  const W = 400;
  const H = 225;
  const G = 30;
  const X0 = SX;
  const Y0 = 230;
  const inK = tw(t, T_GRID, 0.4, p3o);
  const out = 1 - tw(t, 167.2, 0.25);
  const cur = [...hops].reverse().find((h) => t >= h.at);
  const picked = t >= T_PICK;
  const pulse = tw(t, T_PICK, 0.35, p3o);
  const pos = (i: number) => ({x: X0 + (i % 3) * (W + G), y: Y0 + Math.floor(i / 3) * (H + G)});
  return (
    <AbsoluteFill style={{opacity: inK * out}}>
      {KINDS.map((kind, i) => {
        const {x, y} = pos(i);
        const loop = ((t - T_GRID + i * 0.17) % 1.3) / 1.3; // 每格 1.3s 一个循环
        const k = clamp01((loop - 0.35) / 0.4);
        const e = p2io(k);
        const [a, b] = PAIRS[i];
        const dim = picked && i !== PICK ? 0.35 : 1;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: W, height: H, borderRadius: 16, overflow: 'hidden', background: '#000', opacity: dim, transform: `scale(${lerp(0.9, 1, inK) * (picked && i === PICK ? lerp(1, 1.06, pulse) : 1)})`, perspective: 1200, boxShadow: '0 14px 30px rgba(0,0,0,0.18)'}}>
            <Clip src={a} from={T_GRID} shotStart={S} />
            {kind === 'wipe' && (
              <>
                <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${(1 - e) * 100}%)`}}><Clip src={b} from={T_GRID} shotStart={S} /></div>
                {k > 0 && k < 1 && <div style={{position: 'absolute', top: -20, bottom: -20, left: `${(1 - e) * 100 - 12}%`, width: '12%', background: '#FF6A1F', transform: 'skewX(-12deg)'}} />}
              </>
            )}
            {kind === 'flip' && (
              <div style={{position: 'absolute', inset: 0, transformOrigin: '0% 50%', transform: `rotateY(${-e * 100}deg)`, backfaceVisibility: 'hidden'}}>
                <Clip src={b} from={T_GRID} shotStart={S} />
              </div>
            )}
            {kind === 'zoom' && (
              <div style={{position: 'absolute', inset: 0, opacity: e, transform: `scale(${lerp(1.6, 1, e)})`}}><Clip src={b} from={T_GRID} shotStart={S} /></div>
            )}
            {kind === 'whip' && (
              <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - e) * 100}%)`, filter: `blur(${Math.sin(e * Math.PI) * 10}px)`}}><Clip src={b} from={T_GRID} shotStart={S} /></div>
            )}
            {kind === 'flash' && (
              <>
                {k >= 0.5 && <Clip src={b} from={T_GRID} shotStart={S} />}
                <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: Math.max(0, 1 - Math.abs(k - 0.5) * 4)}} />
              </>
            )}
            {kind === 'slide' && (
              <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - e) * 100}%)`}}><Clip src={b} from={T_GRID} shotStart={S} /></div>
            )}
          </div>
        );
      })}
      {/* 选择光圈：跳到当前格 */}
      {cur && (
        <div
          style={{
            position: 'absolute',
            left: pos(cur.idx).x - 10,
            top: pos(cur.idx).y - 10,
            width: W + 20,
            height: H + 20,
            borderRadius: 22,
            border: `6px solid ${C.accent}`,
            boxShadow: `0 0 ${picked ? 40 * (1 - pulse) + 16 : 16}px rgba(255,106,31,0.7)`,
            transform: `scale(${picked ? lerp(1, 1.06, pulse) : 1})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** s24 「运镜：我最喜欢的这种 3D 效果、局部放大」——效果直接作用在人物画面上（HostLayer），不加字 */
export const P24 = NO_PARAMS;
export const S24Camera: React.FC<{shot: Shot}> = () => null;

/** s25 「把这些效果加入视频，质感一下子就提升上来了」——同一帧（选了手不动的一帧，无拖影）上效果逐层叠加：
 *  原片 → 人后大字（夹在实拍与抠像之间，遮挡正确、无重影）→ 字幕 → 调色暗角；说到「提升」时闪回原片 0.25s 再回成品，前后差一眼可见 */
export const P25 = NO_PARAMS;
export const S25Compare: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const inK = tw(t, 173.35, 0.35, p3o);
  const title = tw(t, 174.01, 0.5, p3o); // 「效果」
  const sub = tw(t, 174.49, 0.25, p3o); // 「直接」
  const grade = tw(t, 174.89, 0.5, p2io); // 「加入」
  const push = tw(t, 175.65, 2.0, p2io); // 「视频的这些质感」缓推
  // 「提升」前闪回原片：176.95–177.2 原片，177.33 回成品
  const back = t >= 176.95 && t < 177.25 ? 1 : 0;
  const out = 1 - tw(t, 177.85, 0.2);
  const W = 1280;
  const H = 720;
  const sc = W / 1920;
  const fx = 1 - back;
  return (
    <AbsoluteFill style={{opacity: inK * out}}>
      <div style={{position: 'absolute', left: SX, top: SY, width: W, height: H, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.22)', transform: `translateY(${lerp(40, 0, inK)}px)`}}>
        <div style={{width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${sc})`, position: 'relative'}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: '1045px 419px', transform: `scale(${1 + 0.06 * push * fx})`}}>
            <Img src={staticFile('compare/raw.jpg')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, filter: `saturate(${1 + 0.2 * grade * fx}) contrast(${1 + 0.08 * grade * fx})`}} />
            <div style={{position: 'absolute', inset: 0, opacity: title * fx, transform: `translateY(${lerp(60, 0, title)}px)`}}>
              <BehindTitle t={4.0 - 0.01} />
            </div>
            <Img src={staticFile('compare/person.png')} style={{position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: fx, filter: `saturate(${1 + 0.2 * grade}) contrast(${1 + 0.08 * grade})`}} />
          </div>
          {/* 调色：暖色柔光 + 暗角 */}
          <div style={{position: 'absolute', inset: 0, opacity: grade * fx, background: 'radial-gradient(ellipse at 55% 40%, rgba(255,170,90,0.10), transparent 60%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35) 100%)'}} />
          <div style={{position: 'absolute', inset: 0, opacity: sub * fx}}>
            <SubtitleLine text="这种超级专业的口播视频" />
          </div>
          {/* 闪回原片的切点白闪 */}
          <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: Math.max(0, 1 - Math.abs(t - 177.27) / 0.08) * 0.6}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
