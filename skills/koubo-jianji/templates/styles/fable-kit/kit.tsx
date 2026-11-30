import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import timeline from './host_timeline.json';
import {C, FONT} from './theme';

/** 第 2–5 段共用件：素材、甩镜、框选、荧光笔、标题板、左右对比、章节卡 */
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const p3out = Easing.out(Easing.cubic);
export const p3in = Easing.in(Easing.cubic);
export const p4out = Easing.out(Easing.poly(4));
export const inOut = Easing.inOut(Easing.cubic);

type Piece = {name: string; start: number; end: number};
export const P = (name: string) => (timeline as Piece[]).find((p) => p.name === name)!.start;
export const PEND = (name: string) => (timeline as Piece[]).find((p) => p.name === name)!.end;

/** 素材视频（muted）：at = 从素材第几秒开始，rate = 播放速度 */
// 素材自带上下黑边（2.39:1 电影画幅）：放大到铺满全屏（cropdetect 实测内容高 804 / 802）
const LETTERBOX: Record<string, number> = {'vis/v1': 1080 / 804, 'vis/v3': 1080 / 802};
export const Vid: React.FC<{src: string; at?: number; rate?: number; style?: React.CSSProperties; fit?: 'cover' | 'contain'}> = ({src, at = 0, rate = 1, style, fit = 'cover'}) => {
  const {fps} = useVideoConfig();
  return (
    <OffthreadVideo
      src={staticFile(`media/${src}.mp4`)}
      startFrom={Math.round(at * fps)}
      playbackRate={rate}
      muted
      style={{width: '100%', height: '100%', objectFit: fit, ...(LETTERBOX[src] ? {transform: `scale(${LETTERBOX[src]})`} : {}), ...style}}
    />
  );
};

/** [from, to) 显示一段内容（Sequence 让视频从 at 开始播） */
export const Seq: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round((to - from) * fps))} layout="none">
      {children}
    </Sequence>
  );
};

// whip-pan-transition（卡片 CONFIG，按 1920 宽折算）：甩出 0.42s power3.in、刹车 0.35s power3.out、失焦 16px、微旋 1.4°
export const WHIP = {out: 0.42, cutLead: 0.06, overlap: 0.3, brake: 0.35, recover: 0.5, dist: 1120, blur: 16, rot: 1.4};

/** 全屏镜头：enter = 进场方式（whip 甩入 / crash 冲入 / pop 弹入 / fade / cut），exitWhip = 下一镜甩入时本镜甩出 */
export const Shot: React.FC<{t: number; from: number; to: number; enter?: 'whip' | 'crash' | 'pop' | 'fade' | 'cut'; exitWhip?: boolean; children: React.ReactNode; filter?: string}> = ({
  t,
  from,
  to,
  enter = 'cut',
  exitWhip,
  children,
  filter,
}) => {
  let x = 0;
  let blur = 0;
  let rot = 0;
  let scale = 1;
  let op = 1;
  if (enter === 'whip') {
    const k = interpolate(t, [from, from + WHIP.brake], [0, 1], {...clamp, easing: p3out});
    x = WHIP.dist * (1 - k);
    blur = WHIP.blur * (1 - k);
    rot = interpolate(t, [from, from + WHIP.brake, from + WHIP.brake + WHIP.recover], [WHIP.rot, 0.42, 0], clamp);
    scale = 1.06 - 0.06 * k;
    op = interpolate(t, [from, from + 0.12], [0, 1], clamp);
  } else if (enter === 'crash') {
    const k = interpolate(t, [from, from + 0.35], [0, 1], {...clamp, easing: p4out});
    scale = 1.3 - 0.3 * k;
    blur = 14 * (1 - k);
  } else if (enter === 'pop') {
    const k = interpolate(t, [from, from + 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
    scale = 0.9 + 0.1 * k;
    op = interpolate(t, [from, from + 0.15], [0, 1], clamp);
  } else if (enter === 'fade') {
    op = interpolate(t, [from, from + 0.35], [0, 1], clamp);
  }
  if (exitWhip && t > to - WHIP.out + WHIP.cutLead) {
    const k = interpolate(t, [to - WHIP.out + WHIP.cutLead, to + WHIP.cutLead], [0, 1], {...clamp, easing: p3in});
    x = -WHIP.dist * k;
    blur = WHIP.blur * k;
    rot = -WHIP.rot * k;
    op *= interpolate(t, [to, to + WHIP.overlap], [1, 0], clamp);
  }
  const f = [filter, blur > 0.1 ? `blur(${blur}px)` : ''].filter(Boolean).join(' ');
  return (
    <Seq from={from} to={to + (exitWhip ? WHIP.overlap : 0)}>
      <AbsoluteFill style={{opacity: op, transform: `translateX(${x}px) rotate(${rot}deg) scale(${scale})`, filter: f || undefined, background: '#111114'}}>{children}</AbsoluteFill>
    </Seq>
  );
};

/** 框选（corner-bracket / Frame）：0.2s 从 1.06 收到 1，橙色描边 + 外发光；到 to 前 0.15s 淡出 */
export const Box: React.FC<{t: number; from: number; to: number; x: number; y: number; w: number; h: number; r?: number}> = ({t, from, to, x, y, w, h, r = 12}) => {
  const k = interpolate(t, [from, from + 0.22], [0, 1], {...clamp, easing: p3out}) * (1 - interpolate(t, [to - 0.15, to], [0, 1], clamp));
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: r,
        border: `5px solid ${C.accent}`,
        boxShadow: `0 0 0 7px rgba(255,106,31,0.18), 0 0 30px rgba(255,106,31,0.45)`,
        opacity: k,
        transform: `scale(${1.06 - 0.06 * k})`,
      }}
    />
  );
};

/** 聚光：框外压暗（focus-dim-spotlight），框内保持原亮度 */
export const Spotlight: React.FC<{t: number; from: number; to: number; x: number; y: number; w: number; h: number}> = ({t, from, to, x, y, w, h}) => {
  const k = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: inOut}) * (1 - interpolate(t, [to - 0.3, to], [0, 1], clamp));
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, boxShadow: `0 0 0 4000px rgba(10,10,12,${0.62 * k})`}} />
  );
};

/** 荧光笔扫过（highlighter-sweep）：一行或多行依次从左往右刷，半透明暖黄压在字下 */
export const Highlight: React.FC<{t: number; from: number; rows: {x: number; y: number; w: number; h: number}[]; per?: number}> = ({t, from, rows, per = 0.32}) => (
  <>
    {rows.map((r, i) => {
      const k = interpolate(t, [from + i * per, from + (i + 1) * per], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
      return k > 0 ? (
        <div key={i} style={{position: 'absolute', left: r.x - 6, top: r.y - 4, width: (r.w + 12) * k, height: r.h + 8, background: 'rgba(255,186,40,0.42)', mixBlendMode: 'multiply', borderRadius: 6}} />
      ) : null;
    })}
  </>
);

/** 截图弹入（media-pop-in）：居中按宽度摆放，0.35s back.out 弹入 + 投影 */
export const Pic: React.FC<{t: number; from: number; src: string; x: number; y: number; w: number; children?: React.ReactNode; radius?: number}> = ({t, from, src, x, y, w, children, radius = 18}) => {
  const k = interpolate(t, [from, from + 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 40}px) scale(${0.94 + 0.06 * k})`, transformOrigin: '50% 60%'}}>
      <Img src={staticFile(src)} style={{width: w, display: 'block', borderRadius: radius, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}} />
      {children}
    </div>
  );
};

/** 右侧标题板（人被挤到左 42% 时）：深色径向底 + 点阵 + 四角框；行按字锚依次砸出（impact-open-title 的皮） */
export type Line = {at: number; text: string; size: number; y: number; hot?: boolean; color?: string};
export const RightPanel: React.FC<{t: number; from: number; to: number; lines: Line[]; children?: React.ReactNode; corners?: boolean}> = ({t, from, to, lines, children, corners = true}) => {
  const slide = interpolate(t, [from, from + 0.5], [0, 1], {...clamp, easing: inOut}) * (1 - interpolate(t, [to - 0.4, to], [0, 1], {...clamp, easing: inOut}));
  if (slide <= 0 || t >= to) return null;
  const first = lines.length ? lines[0].at : from + 0.5;
  const corner = interpolate(t, [first, first + 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const dots = interpolate(t, [first + 0.4, first + 0.8], [0, 0.5], clamp);
  const cr = (k: number, x: number, y: number, fx: 1 | -1, fy: 1 | -1) => (
    <div
      style={{
        position: 'absolute',
        left: x - 30 - fx * 12 * (1 - k),
        top: y - 30 - fy * 12 * (1 - k),
        width: 60,
        height: 60,
        opacity: k,
        borderLeft: fx > 0 ? `5px solid ${C.accent}` : undefined,
        borderRight: fx < 0 ? `5px solid ${C.accent}` : undefined,
        borderTop: fy > 0 ? `5px solid ${C.accent}` : undefined,
        borderBottom: fy < 0 ? `5px solid ${C.accent}` : undefined,
      }}
    />
  );
  return (
    <div style={{position: 'absolute', left: 806, top: 0, width: 1114, height: 1080, overflow: 'hidden', transform: `translateX(${(1 - slide) * 1114}px)`, background: 'radial-gradient(ellipse at 50% 45%, #23232a 0%, #121215 70%)', fontFamily: FONT.cn}}>
      <div style={{position: 'absolute', inset: 0, opacity: dots, backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1.6px, transparent 1.6px)', backgroundSize: '34px 34px'}} />
      {corners && (
        <>
          {cr(corner, 120, 150, 1, 1)}
          {cr(corner, 994, 150, -1, 1)}
          {cr(corner, 120, 860, 1, -1)}
          {cr(corner, 994, 860, -1, -1)}
        </>
      )}
      {children}
      {lines.map((l, i) => {
        const k = interpolate(t, [l.at, l.at + 0.2], [0, 1], {...clamp, easing: p4out});
        const punch = l.hot ? interpolate(t, [l.at + 0.1, l.at + 0.27], [1.15, 1], {...clamp, easing: p3out}) : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: l.y,
              textAlign: 'center',
              fontSize: l.size,
              fontWeight: 900,
              color: l.color ?? (l.hot && t > l.at + 0.1 ? C.accent : '#fff'),
              opacity: k,
              transform: `scale(${(1.08 - 0.08 * k) * punch})`,
              whiteSpace: 'nowrap',
            }}
          >
            {l.text}
          </div>
        );
      })}
    </div>
  );
};

/** 左右对比两格（Fable 左、GPT 右）：说到谁谁亮起放大，另一格压暗（focus 切换 0.35s）；标签在格子上方 */
export type Side = 'F' | 'G';
export const focusAt = (t: number, events: [number, Side][]): Side | null => {
  let cur: Side | null = null;
  for (const [at, s] of events) if (t >= at) cur = s;
  return cur;
};
export const Compare: React.FC<{t: number; from: number; fable: React.ReactNode; gpt: React.ReactNode; events: [number, Side][]; top?: number}> = ({t, from, fable, gpt, events, top = 250}) => {
  const enter = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: p3out});
  // 各格的「亮」进度：最近一次切到自己 0.35s 内升到 1，切走 0.35s 内降到 0
  const lit = (s: Side) => {
    // 关键帧：进场时两格都半亮，之后每次点名切到 1 / 0；从上一个目标值 0.35s 过渡到新目标值
    const keys: [number, number][] = [[from, 0.5], ...events.map(([at, who]) => [at, who === s ? 1 : 0] as [number, number])];
    let i = 0;
    while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const prev = i > 0 ? keys[i - 1][1] : keys[0][1];
    return interpolate(t, [keys[i][0], keys[i][0] + 0.35], [prev, keys[i][1]], {...clamp, easing: inOut});
  };
  const cell = (s: Side, node: React.ReactNode, i: number) => {
    const k = lit(s);
    const x = i === 0 ? 24 : 968;
    return (
      <div
        style={{
          position: 'absolute',
          left: x,
          top,
          width: 928,
          height: 522,
          borderRadius: 14,
          overflow: 'hidden',
          transform: `translateY(${(1 - enter) * (i === 0 ? -60 : 60)}px) scale(${0.97 + 0.05 * k})`,
          opacity: enter,
          filter: `brightness(${0.42 + 0.58 * k}) saturate(${0.5 + 0.5 * k})`,
          boxShadow: k > 0.5 ? `0 0 0 4px ${s === 'F' ? C.accent : 'rgba(255,255,255,0.75)'}, 0 30px 70px rgba(0,0,0,0.5)` : '0 20px 50px rgba(0,0,0,0.4)',
          zIndex: k > 0.5 ? 2 : 1,
        }}
      >
        {node}
      </div>
    );
  };
  const label = (s: Side, text: string, i: number) => {
    const k = lit(s);
    return (
      <div
        style={{
          position: 'absolute',
          left: i === 0 ? 24 : 968,
          width: 928,
          top: top - 92,
          textAlign: 'center',
          fontFamily: FONT.cn,
          fontSize: 50,
          fontWeight: 900,
          color: s === 'F' ? C.accent : '#e8e8ec',
          opacity: enter * (0.45 + 0.55 * k),
        }}
      >
        {text}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #202027 0%, #0e0e11 75%)'}}>
      {label('F', 'Fable 5.2', 0)}
      {label('G', 'GPT-6 Astra', 1)}
      {cell('F', fable, 0)}
      {cell('G', gpt, 1)}
    </AbsoluteFill>
  );
};

/** 章节卡（全屏标题卡，盖住换机位的跳切）：压暗虚化素材底 + 大号橙色编号 + 标题；0.25s 压入、0.3s 扫出 */
export const Chapter: React.FC<{t: number; at: number; num: string; title: string; bg: React.ReactNode; dur?: number}> = ({t, at, num, title, bg, dur = 1.35}) => {
  if (t < at || t > at + dur) return null;
  const inK = interpolate(t, [at, at + 0.25], [0, 1], {...clamp, easing: p4out});
  const outK = interpolate(t, [at + dur - 0.3, at + dur], [0, 1], {...clamp, easing: p3in});
  const line = interpolate(t, [at + 0.15, at + 0.55], [0, 1], {...clamp, easing: p3out});
  return (
    <AbsoluteFill style={{clipPath: `inset(0 0 0 ${outK * 100}%)`}}>
      <AbsoluteFill style={{filter: 'blur(26px) brightness(0.35)', transform: 'scale(1.12)'}}>{bg}</AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(12,12,14,0.85) 0%, rgba(12,12,14,0.35) 70%)'}} />
      <div style={{position: 'absolute', left: 230, top: 330, fontFamily: FONT.cn, opacity: inK, transform: `translateX(${(1 - inK) * -80}px) scale(${1.06 - 0.06 * inK})`, transformOrigin: '0 50%'}}>
        <div style={{fontSize: 220, fontWeight: 900, color: C.accent, lineHeight: 1}}>{num}</div>
        <div style={{width: 520 * line, height: 6, background: C.accent, margin: '26px 0 30px'}} />
        <div style={{fontSize: 110, fontWeight: 900, color: '#fff', lineHeight: 1}}>{title}</div>
      </div>
    </AbsoluteFill>
  );
};
