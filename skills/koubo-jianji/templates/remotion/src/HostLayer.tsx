import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BehindTitle, BEHIND} from './scenes/BehindTitle';

/**
 * 人物层：A = 03 正面出镜，B = 04 侧面 1:1。
 * 人物窗口是一个圆角矩形（全屏 / 竖卡 / 分屏 / 圆章 都是它的特例），几何与内层缩放由同一组关键帧驱动——
 * host-shrink-to-chip 的命门（裁切窗 + 内层 scale 同一进度）推广到全部形态切换。
 */

// 人脸中心（face_bbox.py 实测）：A 换算到 1920×1080 画布；B 为 1080² 源像素
const FACE_A = {x: 1045.5, y: 419};
const FACE_B = {x: 524.25, y: 471.5};

type Win = {x: number; y: number; w: number; h: number; r: number; fx: number; fy: number; s: number; sb: number};
// fx/fy = 人脸中心落在画布哪里；s = A 机位缩放；sb = B 机位缩放
const FULL: Win = {x: 0, y: 0, w: 1920, h: 1080, r: 0, fx: FACE_A.x, fy: FACE_A.y, s: 1, sb: 0.62};
const CARD: Win = {x: 128, y: 96, w: 500, h: 888, r: 44, fx: 378, fy: 430, s: 0.86, sb: 0.62}; // host-card-glass-board 竖卡 ×2
const CHIP: Win = {x: 1464, y: 624, w: 360, h: 360, r: 180, fx: 1644, fy: 804, s: 0.55, sb: 0.62};
const CHIP_L: Win = {x: 96, y: 624, w: 360, h: 360, r: 180, fx: 276, fy: 804, s: 0.55, sb: 0.62}; // 左下圆章（形态轮换）
const CHIP_HIDE: Win = {x: 276, y: 804, w: 0, h: 0, r: 0, fx: 276, fy: 804, s: 0.55, sb: 0.62}; // 用户定版：圆章一律左下，离场也从左下收
// 第五段：B 机位全屏（1:1 素材放大 1.78 盖满 16:9，脸落画面中线）——运镜演示直接作用在人身上
const FULL_B: Win = {x: 0, y: 0, w: 1920, h: 1080, r: 0, fx: 960, fy: 560, s: 1, sb: 1.86}; // 审片 P1：1.78 左缘露 27px 底色，1.86 才盖满
// 「四项」时把人挤到左 42%：右侧白板放大号编号卡（参考 numbered-step-stack demo 的左人右卡）
const LEFT40: Win = {x: 0, y: 0, w: 800, h: 1080, r: 0, fx: 420, fy: FACE_A.y, s: 1, sb: 0.62};
const SPLIT: Win = {x: 0, y: 0, w: 1150, h: 1080, r: 0, fx: 600, fy: FACE_A.y, s: 1, sb: 0.62};

// 形态关键帧：[秒, 形态]；相邻两帧之间 power2.inOut 过渡（两帧形态相同即静止）
const KEYS: [number, Win][] = [
  [0, FULL],
  [4.3, FULL],
  [4.82, CARD],
  [9.28, CARD],
  [9.72, CHIP_L],
  [17.72, CHIP_L],
  [18.12, FULL],
  [21.3, FULL],
  [21.72, SPLIT],
  [24.44, SPLIT],
  [24.45, FULL], // 硬切回全屏全彩（"活人感"的反差）
  // —— 第二段 ——
  [32.6, FULL], // 章节卡完全盖住画面时换形态（观众看不到这次切换）
  [32.61, CHIP_L], // s05 长镜头：人常驻左下圆章
  [53.96, CHIP_L],
  [53.97, FULL], // 硬切：「重点来了」
  [57.2, FULL],
  [57.62, LEFT40], // 「这四项」：人被白板挤到左边
  [61.9, LEFT40],
  [62.3, CHIP_L],
  // —— 第三段 ——（用户定版：圆章整段固定右下，不换边）
  [64.55, CHIP_L], // 章节带全屏盖住时换到右下
  [64.56, CHIP_L],
  [96.75, CHIP_L],
  [97.15, CHIP_HIDE], // 「照片墙」：人短暂离场，素材独占
  // —— 第四段 ——
  [100.26, CHIP_HIDE],
  [100.27, FULL], // 章节带盖住时回全屏 A
  [106.3, FULL],
  [106.75, CHIP_L], // B 机位圆章：整段固定左下（用户反馈：圆章左右来回跳很烦）
  // —— 第五段 ——
  [150.72, CHIP_L],
  [150.73, FULL], // 章节带盖住时回全屏 A
  [157.2, FULL],
  [157.62, CHIP_L], // B 进右下圆章，左侧大屏演示转场
  [167.25, CHIP_L],
  [167.7, FULL_B], // 「还有运镜里边」：B 全屏
  [173.05, FULL_B],
  [173.45, CHIP_L], // 回右下圆章（本段始终在右下，不换边）
  // —— 第六段 ——（字幕段圆章继续留右下）
  [192.7, CHIP_L],
  [192.77, FULL], // 硬切 A：「最后」
  [199.6, FULL],
  [200.02, LEFT40], // 「迭代很多个版本」：白板把人挤到左边
  [205.95, LEFT40],
  [206.35, FULL],
];

// 运镜演示 · 3D：整块人物画面立成展示物（tilt-3d-page 的立起参数：rotateY −19、rotateX 4.5、scale .94→这里 .8 露出幕底）
const TILT: [number, number, number][] = [
  // [秒, 进度 0→1 目标, 过渡秒]
  [170.55, 1, 0.6], // 「三D」170.65
  [171.75, 0, 0.45],
];
const tiltAt = (t: number) => {
  let v = 0;
  for (const [at, to, d] of TILT) {
    if (t < at) break;
    const from = v;
    v = lerp(from, to, (Math.min(1, (t - at) / d) < 0.5 ? 2 * Math.min(1, (t - at) / d) ** 2 : 1 - (-2 * Math.min(1, (t - at) / d) + 2) ** 2 / 2));
  }
  return v;
};

// 全屏时的推拉（拉镜头 / 跳切遮盖）：[秒, 倍率, 过渡秒(0=硬切)]
const ZOOMS: [number, number, number][] = [
  [0, 1.0, 0],
  [2.56, 1.2, 0.35], // 「超级专业」推近
  [18.12, 1.0, 0],
  [24.45, 1.0, 0],
  [27.89, 1.08, 0], // 剪口水词的跳切点：硬推一档盖住跳帧（放大镜随之对位）
  [32.6, 1.0, 0],
  [54.07, 1.1, 0.3], // 「重点来了」推近（脸右缘 1396 < 右侧字 1430）
  [100.27, 1.0, 0],
  [104.29, 1.08, 0.3], // 「有了动效」推近（右侧字从 1440 起）
  [150.73, 1.0, 0],
  [154.83, 1.08, 0.3], // 「剪映」
  [157.2, 1.0, 0.3],
  [172.17, 1.45, 0.35], // 「局部放大」：推到脸（B 已放大 1.78，再推多了发糊）
  [173.05, 1.0, 0.4],
  [192.77, 1.0, 0],
  [193.99, 1.06, 0.4], // 「全部由 AI」
  [206.35, 1.0, 0],
  [207.0, 1.08, 3.6], // 结尾极缓推
];

// magnifier-detail · 人像放大镜：「活人感」时把脸（表情）放大到右侧白墙
export const MAG = {from: 26.68, to: 28.85, zoom: 1.3, size: 520, cx: 1564, cy: 470, target: {x: 1045, y: 395}, box: {w: 400, h: 400}}; // 框整颗人头，停 ~2s

// 去色（「死板」）：[开始, 结束, 从, 到]
const GRAY: [number, number, number, number][] = [
  [23.96, 24.3, 0, 0.85],
  [24.44, 24.45, 0.85, 0],
];

// 视频片段（dst 绝对秒 ↔ 源秒，来自 src/edl.json：dst = dstStart + (src − srcStart)）
const CLIPS: {src: 'A' | 'B'; from: number; to: number; srcAt: number}[] = [
  {src: 'A', from: 0, to: 9.8, srcAt: 0.04},
  {src: 'B', from: 9.4333, to: 18.0, srcAt: 0.0},
  {src: 'A', from: 17.6, to: 32.7, srcAt: 9.14 - 0.3},
  {src: 'B', from: 32.0, to: 54.1, srcAt: 8.02 - 0.1333},
  {src: 'A', from: 53.9, to: 65.0, srcAt: 22.94 - 0.0667},
  {src: 'B', from: 64.4, to: 100.4, srcAt: 29.42 - 0.1333},
  {src: 'A', from: 100.1, to: 107.0, srcAt: 33.14 - 0.1667},
  {src: 'B', from: 106.4, to: 151.0, srcAt: 64.71 - 0.1333},
  {src: 'A', from: 150.6, to: 157.8, srcAt: 38.98 - 0.1333},
  {src: 'B', from: 157.3, to: 193.0, srcAt: 108.48 - 0.1667},
  {src: 'A', from: 192.6, to: 213.0, srcAt: 45.26 - 0.1667},
];

const ease = Easing.inOut(Easing.quad);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const winAt = (t: number): Win => {
  for (let i = 0; i + 1 < KEYS.length; i++) {
    const [a, wa] = KEYS[i];
    const [b, wb] = KEYS[i + 1];
    if (t < b) {
      const p = ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
      const out = {} as Win;
      (Object.keys(wa) as (keyof Win)[]).forEach((k) => (out[k] = lerp(wa[k], wb[k], p)));
      return out;
    }
  }
  return KEYS[KEYS.length - 1][1];
};

const zoomAt = (t: number) => {
  let z = 1;
  for (let i = 0; i < ZOOMS.length; i++) {
    const [at, to, dur] = ZOOMS[i];
    if (t < at) break;
    const from = z;
    z = dur > 0 ? lerp(from, to, Easing.out(Easing.cubic)(Math.min(1, (t - at) / dur))) : to;
  }
  return z;
};

const grayAt = (t: number) => {
  let g = 0;
  for (const [a, b, from, to] of GRAY) if (t >= a) g = interpolate(t, [a, b], [from, to], {extrapolateRight: 'clamp'});
  return g;
};

// A / B 交叉淡化（只在圆章里换机位）
const B_SPANS: [number, number, number, number][] = [
  [9.5, 9.68, 17.7, 17.85],
  [32.55, 32.6, 53.96, 53.97],
  [64.5, 64.55, 100.2, 100.27],
  [106.68, 106.75, 150.7, 150.73], // 审片 P1：缩位过半再换机位，避免两张脸叠化
  [157.42, 157.58, 192.7, 192.77],
];
const bOpacity = (t: number) => {
  for (const sp of B_SPANS) if (t >= sp[0] && t < sp[3]) return interpolate(t, sp, [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return 0;
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const power3Out = (x: number) => 1 - Math.pow(1 - x, 4);
/** 放大镜在场程度（入场 0.3s，退场 0.2s） */
const magK = (t: number) => power3Out(clamp01((t - MAG.from) / 0.3)) * (1 - clamp01((t - MAG.to) / 0.2));

const Magnifier: React.FC<{t: number; z: number; fps: number}> = ({t, z, fps}) => {
  const k = magK(t);
  if (k <= 0) return null;
  // 目标点随全屏推拉移动：q → F + z·(q − F)
  const px = FACE_A.x + z * (MAG.target.x - FACE_A.x);
  const py = FACE_A.y + z * (MAG.target.y - FACE_A.y);
  const S = z * MAG.zoom;
  const pan = 7 * MAG.zoom * Math.sin(((t - MAG.from) / 1.4) * Math.PI);
  // 镜心从目标点起跳到右侧空白区
  const cx = px + (MAG.cx - px) * k;
  const cy = py + (MAG.cy - py) * k;
  const R = (MAG.size / 2) * (0.3 + 0.7 * k);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* 用户定版：不要红框与连接线，镜子从头部原位弹出即指明出处 */}
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden', border: '5px solid #1d1d1f', boxSizing: 'border-box', opacity: clamp01(k * 2), background: '#fff'}}>
        <Sequence from={Math.round(MAG.from * fps)} durationInFrames={Math.round((MAG.to - MAG.from + 0.3) * fps)} layout="none">
          <div
            style={{
              position: 'absolute',
              left: -(cx - R),
              top: -(cy - R),
              width: 1920,
              height: 1080,
              transformOrigin: `${FACE_A.x}px ${FACE_A.y}px`,
              transform: `translate(${cx - FACE_A.x - S * (MAG.target.x - FACE_A.x) + pan}px, ${cy - FACE_A.y - S * (MAG.target.y - FACE_A.y)}px) scale(${S})`,
            }}
          >
            <OffthreadVideo src={staticFile('dh/a.mp4')} startFrom={Math.round((MAG.from - 17.6 + 9.14 - 0.3) * fps)} muted style={{width: 1920, height: 1080}} />
          </div>
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export const HostLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const w = winAt(t);
  // 推拉只在全屏/分屏时生效（竖卡、圆章里人物"死锁"不动）
  const full = Math.min(1, Math.max(0, (w.w - 1100) / 50)) * (w.h > 1000 ? 1 : 0);
  const z = lerp(1, zoomAt(t), full);
  const s = w.s * z;
  const clip = `inset(${w.y}px ${1920 - w.x - w.w}px ${1080 - w.y - w.h}px ${w.x}px round ${w.r}px)`;
  const isRound = w.r > 60;
  const aStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    transformOrigin: `${FACE_A.x}px ${FACE_A.y}px`,
    transform: `translate(${w.fx - FACE_A.x}px, ${w.fy - FACE_A.y}px) scale(${s})`,
    filter: `grayscale(${grayAt(t)}) brightness(${1 - 0.18 * magK(t)})`,
  };
  const behind = t >= BEHIND.from && t < BEHIND.to;

  const tl = tiltAt(t);
  return (
    <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: '50% 50%'}}>
     <AbsoluteFill
      style={{
        transformStyle: 'preserve-3d',
        transform: tl > 0 ? `rotateY(${-19 * tl}deg) rotateX(${4.5 * tl}deg) scale(${1 - 0.2 * tl})` : undefined,
        borderRadius: 24 * tl,
        overflow: tl > 0 ? 'hidden' : undefined,
        boxShadow: tl > 0 ? `0 40px 90px rgba(0,0,0,${0.35 * tl})` : undefined,
      }}
     >
      {w.w < 1900 && (
        <div style={{position: 'absolute', left: w.x, top: w.y, width: w.w, height: w.h, borderRadius: w.r, boxShadow: '0 20px 60px rgba(0,0,0,0.35)'}} />
      )}
      <AbsoluteFill style={{clipPath: clip}}>
        {CLIPS.map((c, i) => (
          <Sequence key={i} from={Math.round(c.from * fps)} durationInFrames={Math.round((c.to - c.from) * fps)} layout="none">
            {c.src === 'A' ? (
              <div style={aStyle}>
                <OffthreadVideo src={staticFile('dh/a.mp4')} startFrom={Math.round(c.srcAt * fps)} muted style={{width: 1920, height: 1080}} />
              </div>
            ) : (
              <div
                style={{
                  position: 'absolute',
                  left: w.fx - FACE_B.x,
                  top: w.fy - FACE_B.y,
                  width: 1080,
                  height: 1080,
                  transformOrigin: `${FACE_B.x}px ${FACE_B.y}px`,
                  transform: `scale(${w.sb * z})`,
                  opacity: bOpacity(t),
                }}
              >
                <OffthreadVideo src={staticFile('dh/b.mp4')} startFrom={Math.max(0, Math.round(c.srcAt * fps))} muted style={{width: 1080, height: 1080}} />
              </div>
            )}
          </Sequence>
        ))}
        {/* behind-text-title：大字夹在实拍底与抠出来的人物之间 */}
        {behind && (
          <>
            <div style={aStyle}>
              <BehindTitle t={t} />
            </div>
            <Sequence from={Math.round(BEHIND.from * fps)} durationInFrames={Math.round((BEHIND.to - BEHIND.from) * fps)} layout="none">
              <div style={aStyle}>
                <OffthreadVideo
                  src={staticFile('dh/a_matte.webm')}
                  startFrom={Math.round((BEHIND.from + 0.04) * fps)}
                  transparent
                  muted
                  style={{width: 1920, height: 1080}}
                />
              </div>
            </Sequence>
          </>
        )}
      </AbsoluteFill>
      {w.w < 1900 && (
        <div
          style={{
            position: 'absolute',
            left: w.x,
            top: w.y,
            width: w.w,
            height: w.h,
            borderRadius: w.r,
            border: isRound ? '5px solid #fff' : '3px solid rgba(255,255,255,0.45)',
            boxSizing: 'border-box',
            pointerEvents: 'none',
          }}
        />
      )}
      <Magnifier t={t} z={z} fps={fps} />
     </AbsoluteFill>
    </AbsoluteFill>
  );
};
