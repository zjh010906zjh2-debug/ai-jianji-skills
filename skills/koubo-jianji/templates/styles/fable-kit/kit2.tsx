import React from 'react';
import {AbsoluteFill, Easing, interpolate, Img, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {clamp, inOut, p3out, p4out} from './kit';

/** 第二轮版式（用户 2026-11-12：左右分屏 / 人左板右用太多了，换着来）——每种只在一处用 */

/** 彩色虚化底（用户 2026-11-12：小框四周的黑边不好看）：同一段画面放大、重度虚化、提饱和压暗，再叠一层暗角 */
export const BlurBg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
    <AbsoluteFill style={{filter: 'blur(46px) brightness(0.55) saturate(1.6)', transform: 'scale(1.25)'}}>{children}</AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.45) 100%)'}} />
  </AbsoluteFill>
);

const pill = (text: string, hot: boolean): React.CSSProperties => ({
  fontFamily: FONT.cn,
  fontSize: 40,
  fontWeight: 900,
  padding: '10px 26px',
  borderRadius: 999,
  color: hot ? '#fff' : '#111114',
  background: hot ? C.accent : 'rgba(255,255,255,0.92)',
  boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
  whiteSpace: 'nowrap',
});

/** 贴在白墙上的甩入大字（motion-blur-slam-in）：从一侧 220px 外带 20px 运动模糊甩进来，0.26s power4.out；放在人脸旁边的空墙上 */
export type Word = {at: number; text: string; x: number; y: number; size: number; color?: string; from?: -1 | 1; label?: string; out?: number};
export const SlamWords: React.FC<{t: number; words: Word[]}> = ({t, words}) => (
  <>
    {words.map((w, i) => {
      const k = interpolate(t, [w.at, w.at + 0.26], [0, 1], {...clamp, easing: p4out});
      const o = w.out ? 1 - interpolate(t, [w.out, w.out + 0.25], [0, 1], clamp) : 1;
      if (k <= 0 || o <= 0) return null;
      const dir = w.from ?? -1;
      return (
        <div key={i} style={{position: 'absolute', left: w.x, top: w.y, fontFamily: FONT.cn, opacity: Math.min(1, k * 1.5) * o, transform: `translateX(${dir * 220 * (1 - k)}px)`, filter: k < 0.98 ? `blur(${20 * (1 - k)}px)` : undefined}}>
          {w.label && <div style={{fontSize: w.size * 0.36, fontWeight: 800, color: '#6e6e73', marginBottom: 6}}>{w.label}</div>}
          <div style={{fontSize: w.size, fontWeight: 900, lineHeight: 1.05, color: w.color ?? '#2a2a2e', textShadow: '0 6px 20px rgba(255,255,255,0.6)', whiteSpace: 'nowrap'}}>{w.text}</div>
        </div>
      );
    })}
  </>
);

/** 全屏砸字卡（color-slam-beat-card）：整屏强调色，大字 1.15 → 1 微旋砸下，0.25s */
export const ColorSlam: React.FC<{t: number; from: number; to: number; label: string; text: string}> = ({t, from, to, label, text}) => {
  if (t < from || t >= to) return null;
  const k = interpolate(t, [from, from + 0.25], [0, 1], {...clamp, easing: p4out});
  const bg = interpolate(t, [from, from + 0.12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: C.accent, opacity: bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONT.cn}}>
      <div style={{transform: `scale(${1.15 - 0.15 * k}) rotate(${-2 * (1 - k)}deg)`, textAlign: 'center'}}>
        <div style={{fontSize: 84, fontWeight: 900, color: '#1b1b1f', marginBottom: 20}}>{label}</div>
        <div style={{fontSize: 230, fontWeight: 900, color: '#fff', lineHeight: 1, textShadow: '0 16px 40px rgba(0,0,0,0.25)'}}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

/** 全屏输入框逐字打出提示词（typewriter-reveal）→ 两个模型徽章从两侧飞来、中间砸出 VS → 结论一行 */
export const PromptVs: React.FC<{t: number; from: number; type: number; vs: number; verdict: number; prompt: string; verdictText: string}> = ({t, from, type, vs, verdict, prompt, verdictText}) => {
  const enter = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: p3out});
  const chars = Math.floor(interpolate(t, [type, type + 0.9], [0, prompt.length], clamp));
  const caret = Math.floor(t * 2.4) % 2 === 0;
  const a = interpolate(t, [vs, vs + 0.3], [0, 1], {...clamp, easing: p4out});
  const b = interpolate(t, [vs + 0.12, vs + 0.42], [0, 1], {...clamp, easing: p4out});
  const v = interpolate(t, [vs + 0.3, vs + 0.5], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const d = interpolate(t, [verdict, verdict + 0.22], [0, 1], {...clamp, easing: p4out});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #23232a 0%, #0e0e11 75%)', fontFamily: FONT.cn}}>
      <div style={{position: 'absolute', left: 360, top: 170, width: 1200, height: 150, borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.18)', opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`, display: 'flex', alignItems: 'center', padding: '0 50px', boxSizing: 'border-box'}}>
        <div style={{fontSize: 64, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap'}}>
          {prompt.slice(0, chars)}
          <span style={{opacity: caret ? 1 : 0, color: C.accent}}>|</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 70}}>
        <div style={{...pill('Fable 5.2', true), fontSize: 72, padding: '20px 54px', opacity: a, transform: `translateX(${-300 * (1 - a)}px)`}}>Fable 5.2</div>
        <div style={{fontSize: 110, fontWeight: 900, color: '#fff', opacity: v, transform: `scale(${0.6 + 0.4 * v})`}}>VS</div>
        <div style={{...pill('GPT-6 Astra', false), fontSize: 72, padding: '20px 54px', opacity: b, transform: `translateX(${300 * (1 - b)}px)`}}>GPT-6 Astra</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 660, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.accent, opacity: d, transform: `scale(${1.1 - 0.1 * d})`}}>{verdictText}</div>
    </AbsoluteFill>
  );
};

// 对比视频的统一摆放：避开左上圆章（到 x 228 / y 228）和底部字幕（y ≥ 930）
const VID = {x: 280, y: 52, w: 1560, h: 877};

/** 全屏翻牌对比：一次只看一个，说到谁就 3D 翻到谁（0.2s 翻走 + 0.2s 翻入），角上一个徽章标明是谁 */
export const FlipCompare: React.FC<{t: number; from: number; events: [number, 'F' | 'G'][]; fable: React.ReactNode; gpt: React.ReactNode}> = ({t, from, events, fable, gpt}) => {
  const enter = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: p3out});
  let cur: 'F' | 'G' = 'F';
  let at = from - 1;
  let prev: 'F' | 'G' = 'F';
  for (const [e, s] of events) {
    if (t < e) break;
    if (s !== cur) {
      prev = cur;
      cur = s;
      at = e;
    }
  }
  const p = t - at;
  const showing = p < 0.2 ? prev : cur;
  const rot = p < 0.2 ? interpolate(p, [0, 0.2], [0, 90], {easing: Easing.in(Easing.quad)}) : p < 0.4 ? interpolate(p, [0.2, 0.4], [-90, 0], {easing: Easing.out(Easing.quad)}) : 0;
  return (
    <AbsoluteFill style={{perspective: 2400}}>
      <BlurBg>{showing === 'F' ? fable : gpt}</BlurBg>
      <div style={{position: 'absolute', left: VID.x, top: VID.y, width: VID.w, height: VID.h, borderRadius: 16, overflow: 'hidden', opacity: enter, transform: `rotateY(${rot}deg) scale(${0.96 + 0.04 * enter})`, boxShadow: `0 0 0 4px ${showing === 'F' ? C.accent : 'rgba(255,255,255,0.8)'}, 0 40px 90px rgba(0,0,0,0.55)`}}>
        <div style={{position: 'absolute', inset: 0, opacity: showing === 'F' ? 1 : 0}}>{fable}</div>
        <div style={{position: 'absolute', inset: 0, opacity: showing === 'G' ? 1 : 0}}>{gpt}</div>
        <div style={{position: 'absolute', right: 24, top: 24, ...pill(showing === 'F' ? 'Fable 5.2' : 'GPT-6 Astra', showing === 'F')}}>{showing === 'F' ? 'Fable 5.2' : 'GPT-6 Astra'}</div>
      </div>
    </AbsoluteFill>
  );
};

/** 滑杆对比（split-compare-slider）：两版叠在同一个位置，中间一条分隔线，说到谁线就滑过去让谁占大半 */
export const SliderCompare: React.FC<{t: number; from: number; events: [number, 'F' | 'G'][]; fable: React.ReactNode; gpt: React.ReactNode}> = ({t, from, events, fable, gpt}) => {
  const enter = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: p3out});
  const keys: [number, number][] = [[from, 0.5], ...events.map(([e, s]) => [e, s === 'F' ? 0.8 : 0.2] as [number, number])];
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const prev = i > 0 ? keys[i - 1][1] : keys[0][1];
  const d = interpolate(t, [keys[i][0], keys[i][0] + 0.45], [prev, keys[i][1]], {...clamp, easing: inOut});
  const x = VID.w * d;
  return (
    <AbsoluteFill>
      <BlurBg>{d >= 0.5 ? fable : gpt}</BlurBg>
      <div style={{position: 'absolute', left: VID.x, top: VID.y, width: VID.w, height: VID.h, borderRadius: 16, overflow: 'hidden', opacity: enter, transform: `scale(${0.96 + 0.04 * enter})`, boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}}>
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${x}px)`}}>{gpt}</div>
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${VID.w - x}px 0 0)`}}>{fable}</div>
        <div style={{position: 'absolute', left: x - 3, top: 0, width: 6, height: VID.h, background: '#fff', boxShadow: '0 0 20px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', left: x - 34, top: VID.h / 2 - 34, width: 68, height: 68, borderRadius: 34, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900, color: '#111'}}>⇆</div>
        <div style={{position: 'absolute', left: 24, top: 24, ...pill('Fable 5.2', true), opacity: d > 0.3 ? 1 : 0.4}}>Fable 5.2</div>
        <div style={{position: 'absolute', right: 24, top: 24, ...pill('GPT-6 Astra', false), opacity: d < 0.7 ? 1 : 0.4}}>GPT-6 Astra</div>
      </div>
    </AbsoluteFill>
  );
};

/** 3D 叠放的两个窗口（stack-fan-out）：后面一个微转、压暗，前面一个正对；带名字徽章 */
export const FanStack: React.FC<{t: number; from: number; back: React.ReactNode; front: React.ReactNode; backLabel: string; frontLabel: string}> = ({t, from, back, front, backLabel, frontLabel}) => {
  const a = interpolate(t, [from, from + 0.45], [0, 1], {...clamp, easing: p3out});
  const b = interpolate(t, [from + 0.2, from + 0.65], [0, 1], {...clamp, easing: p3out});
  const win = (node: React.ReactNode, k: number, x: number, y: number, ry: number, dx: number, label: string, hot: boolean, dim: number) => (
    <div style={{position: 'absolute', left: x, top: y, width: 1000, height: 562, opacity: k, transform: `translateX(${dx * (1 - k)}px) rotateY(${ry}deg)`, transformStyle: 'preserve-3d'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, overflow: 'hidden', filter: `brightness(${dim})`, boxShadow: '0 40px 90px rgba(0,0,0,0.6)'}}>{node}</div>
      <div style={{position: 'absolute', left: 24, top: -30, ...pill(label, hot)}}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{perspective: 2200}}>
      <BlurBg>{front}</BlurBg>
      {win(back, a, 300, 90, 16, -400, backLabel, false, 0.6)}
      {win(front, b, 700, 340, -10, 400, frontLabel, true, 1)}
    </AbsoluteFill>
  );
};

/** 斜切分屏：两块从对角冲进来，中间一道橙色斜线 */
export const DiagSplit: React.FC<{t: number; from: number; left: React.ReactNode; right: React.ReactNode}> = ({t, from, left, right}) => {
  const k = interpolate(t, [from, from + 0.42], [0, 1], {...clamp, easing: p3out});
  const line = interpolate(t, [from + 0.2, from + 0.5], [0, 1], {...clamp, easing: p3out});
  return (
    <AbsoluteFill style={{background: '#0b0b0d'}}>
      <AbsoluteFill style={{clipPath: 'polygon(0 0, 1110px 0, 810px 1080px, 0 1080px)', transform: `translate(${-500 * (1 - k)}px, ${-200 * (1 - k)}px)`}}>{left}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'polygon(1124px 0, 1920px 0, 1920px 1080px, 824px 1080px)', transform: `translate(${500 * (1 - k)}px, ${200 * (1 - k)}px)`}}>{right}</AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <line x1={1117} y1={0} x2={1117 - 300 * line} y2={1080 * line} stroke={C.accent} strokeWidth={10} />
      </svg>
    </AbsoluteFill>
  );
};

/** 3D 卡片前后换位：先 A 在前；到 swap 时 A 退到左后方压暗，B 从右后方冲到前面 */
export const DepthSwap: React.FC<{t: number; from: number; swap: number; a: React.ReactNode; b: React.ReactNode}> = ({t, from, swap, a, b}) => {
  const enter = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: p3out});
  const s = interpolate(t, [swap, swap + 0.5], [0, 1], {...clamp, easing: inOut});
  const card = (node: React.ReactNode, front: number, side: -1 | 1, z: number) => (
    <div
      style={{
        position: 'absolute',
        left: 290 + side * 360 * (1 - front),
        top: 70 + 60 * (1 - front),
        width: 1340,
        height: 754,
        borderRadius: 18,
        overflow: 'hidden',
        zIndex: z,
        transform: `scale(${0.78 + 0.22 * front}) rotateY(${side * 18 * (1 - front)}deg)`,
        filter: `brightness(${0.45 + 0.55 * front})`,
        boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
      }}
    >
      {node}
    </div>
  );
  return (
    <AbsoluteFill style={{perspective: 2200, opacity: enter}}>
      <BlurBg>{s > 0.5 ? b : a}</BlurBg>
      {card(a, 1 - s, -1, s > 0.5 ? 1 : 2)}
      {card(b, s, 1, s > 0.5 ? 2 : 1)}
    </AbsoluteFill>
  );
};

/** 大小对比：Fable 全屏，GPT 缩成右上角小卡并压暗 */
export const BigSmall: React.FC<{t: number; from: number; punch: number; big: React.ReactNode; small: React.ReactNode}> = ({t, from, punch, big, small}) => {
  const k = interpolate(t, [from, from + 0.55], [0, 1], {...clamp, easing: inOut});
  const p = interpolate(t, [punch, punch + 0.3], [1.04, 1], {...clamp, easing: p3out});
  return (
    <AbsoluteFill style={{background: '#0e0e11'}}>
      <AbsoluteFill style={{transform: `scale(${t >= punch ? p : 1})`}}>{big}</AbsoluteFill>
      <div style={{position: 'absolute', left: (1920 - 40 - 560) * k, top: 40 * k, width: 1920 - (1920 - 560) * k, height: 1080 - (1080 - 315) * k, borderRadius: 14 * k, overflow: 'hidden', filter: `brightness(${1 - 0.45 * k}) saturate(${1 - 0.5 * k})`, boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
        {small}
        <div style={{position: 'absolute', right: 14, top: 14, ...pill('GPT-6 Astra', false), fontSize: 30, padding: '6px 18px', opacity: k}}>GPT-6 Astra</div>
      </div>
      <div style={{position: 'absolute', left: 250, top: 40, ...pill('Fable 5.2', true), opacity: k}}>Fable 5.2</div>
    </AbsoluteFill>
  );
};

/** 同一段提示词 → 分叉：上方一个提示词框逐字打出，两条线画下去，分别连到两个模型做出来的首页（各自在播） */
export const PromptFork: React.FC<{t: number; from: number; type: number; fork: number; verdict: number; prompt: string; verdictText: string; fable: React.ReactNode; gpt: React.ReactNode}> = ({t, from, type, fork, verdict, prompt, verdictText, fable, gpt}) => {
  const enter = interpolate(t, [from, from + 0.4], [0, 1], {...clamp, easing: p3out});
  const chars = Math.floor(interpolate(t, [type, type + 0.7], [0, prompt.length], clamp));
  const caret = Math.floor(t * 2.4) % 2 === 0;
  const line = interpolate(t, [fork, fork + 0.4], [0, 1], {...clamp, easing: p3out});
  const a = interpolate(t, [fork + 0.25, fork + 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  const b = interpolate(t, [fork + 0.38, fork + 0.73], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.3))});
  const d = interpolate(t, [verdict, verdict + 0.22], [0, 1], {...clamp, easing: p4out});
  const card = (node: React.ReactNode, k: number, x: number, label: string, hot: boolean) => (
    <div style={{position: 'absolute', left: x, top: 380, width: 800, height: 450, opacity: k, transform: `translateY(${(1 - k) * 60}px) scale(${0.9 + 0.1 * k})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, overflow: 'hidden', boxShadow: `0 0 0 4px ${hot ? C.accent : 'rgba(255,255,255,0.85)'}, 0 30px 80px rgba(0,0,0,0.55)`}}>{node}</div>
      <div style={{position: 'absolute', left: 24, top: -32, ...pill(label, hot)}}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn}}>
      <BlurBg>{fable}</BlurBg>
      <div style={{position: 'absolute', left: 610, top: 110, width: 700, height: 120, borderRadius: 26, background: 'rgba(20,20,24,0.78)', border: `3px solid ${C.accent}`, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
        <div style={{fontSize: 60, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap'}}>
          {prompt.slice(0, chars)}
          <span style={{opacity: caret ? 1 : 0, color: C.accent}}>|</span>
        </div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <path d={`M960 230 C 960 300, 560 290, 560 ${230 + 150 * line}`} fill="none" stroke={C.accent} strokeWidth={6} strokeDasharray={600} strokeDashoffset={600 * (1 - line)} />
        <path d={`M960 230 C 960 300, 1360 290, 1360 ${230 + 150 * line}`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={6} strokeDasharray={600} strokeDashoffset={600 * (1 - line)} />
      </svg>
      {card(fable, a, 160, 'Fable 5.2', true)}
      {card(gpt, b, 960, 'GPT-6 Astra', false)}
      {/* 结论字和底部字幕说的是同一句、位置又挤在一起（2026-11-12 审片），去掉，只留字幕 */}
    </AbsoluteFill>
  );
};

/** 两版并排同时播（实体零售：用户要求直接并排，观感更明显）：各带名字徽章，彩色虚化底 */
export const Parallel: React.FC<{t: number; from: number; fable: React.ReactNode; gpt: React.ReactNode; bg: React.ReactNode}> = ({t, from, fable, gpt, bg}) => {
  const k = interpolate(t, [from, from + 0.45], [0, 1], {...clamp, easing: p3out});
  const cell = (node: React.ReactNode, x: number, label: string, hot: boolean, dir: -1 | 1) => (
    <div style={{position: 'absolute', left: x, top: 270, width: 900, height: 506, opacity: k, transform: `translateY(${dir * 80 * (1 - k)}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, overflow: 'hidden', boxShadow: `0 0 0 4px ${hot ? C.accent : 'rgba(255,255,255,0.85)'}, 0 30px 80px rgba(0,0,0,0.55)`}}>{node}</div>
      <div style={{position: 'absolute', left: 24, top: -32, ...pill(label, hot)}}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <BlurBg>{bg}</BlurBg>
      {cell(fable, 40, 'Fable 5.2', true, -1)}
      {cell(gpt, 980, 'GPT-6 Astra', false, 1)}
    </AbsoluteFill>
  );
};

/** 放大镜（magnifier-detail）：圆镜跟着目标走，镜里是同一段画面放大 zoom 倍、目标点永远在镜心 */
export const Lens: React.FC<{t: number; from: number; to: number; cx: number; cy: number; mapX: (x: number) => number; mapY: (y: number) => number; scale: number; zoom: number; r?: number; children: React.ReactNode}> = ({t, from, to, cx, cy, mapX, mapY, scale, zoom, r = 190, children}) => {
  const k = interpolate(t, [from, from + 0.3], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.5))}) * (1 - interpolate(t, [to - 0.2, to], [0, 1], clamp));
  if (k <= 0) return null;
  const sx = mapX(cx);
  const sy = mapY(cy);
  // 镜子固定在右上方（不压字幕、不挡目标），虚线连到目标
  const lx = 1560;
  const ly = 300;
  const R = r * (0.4 + 0.6 * k);
  const Z = scale * zoom;
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: k}}>
        <line x1={sx} y1={sy} x2={lx} y2={ly} stroke="#fff" strokeWidth={3} strokeDasharray="8 8" />
      </svg>
      <div style={{position: 'absolute', left: lx - R, top: ly - R, width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${C.accent}`, boxSizing: 'border-box', boxShadow: '0 24px 60px rgba(0,0,0,0.55)', background: '#ddd', opacity: Math.min(1, k * 2)}}>
        <div style={{position: 'absolute', left: R - cx * Z, top: R - cy * Z, width: 1920 * Z, height: 1080 * Z}}>{children}</div>
      </div>
    </>
  );
};

/** 跑分动态长条（官方表格的同一行：Agentic coding · FrontierCode 2.0），两根柱子依次长出、数字跟着跳 */
export const BenchBars: React.FC<{t: number; from: number; grow: number; to: number}> = ({t, from, grow, to}) => {
  if (t < from || t >= to) return null;
  const enter = interpolate(t, [from, from + 0.35], [0, 1], {...clamp, easing: p3out});
  const rows = [
    {label: 'Fable 5.1', v: 32.4, at: from + 0.15, hot: false},
    {label: 'Fable 5.2', v: 49.1, at: grow, hot: true},
  ];
  return (
    <AbsoluteFill style={{background: '#f6f4ef', fontFamily: FONT.cn, opacity: enter}}>
      <div style={{position: 'absolute', left: 300, top: 210, fontSize: 52, fontWeight: 900, color: '#1d1d1f'}}>Agentic coding</div>
      <div style={{position: 'absolute', left: 300, top: 280, fontSize: 34, fontWeight: 600, color: '#6e6e73'}}>FrontierCode 2.0 · 官方跑分</div>
      {rows.map((r, i) => {
        const k = interpolate(t, [r.at, r.at + 0.7], [0, 1], {...clamp, easing: p3out});
        const w = r.v * 22 * k;
        return (
          <div key={r.label} style={{position: 'absolute', left: 300, top: 420 + i * 190}}>
            <div style={{fontSize: 44, fontWeight: 800, color: r.hot ? C.accent : '#6e6e73', marginBottom: 14}}>{r.label}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
              <div style={{width: w, height: 84, borderRadius: 12, background: r.hot ? C.accent : '#b9b9bf', boxShadow: r.hot ? '0 14px 36px rgba(255,106,31,0.35)' : undefined}} />
              <div style={{fontSize: 76, fontWeight: 900, color: r.hot ? C.accent : '#3a3a3e', opacity: k > 0 ? 1 : 0}}>{(r.v * k).toFixed(1)}%</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 目录章节卡（焦点接力）：四个编号格一排，当前这一章亮起放大、其余压暗；第一次出现时四格依次落下 */
export const AGENDA = ['游戏实测', '网页审美', '建模设计', '代码视频'];
export const AgendaChapter: React.FC<{t: number; at: number; idx: number; bg: React.ReactNode; dur: number}> = ({t, at, idx, bg, dur}) => {
  if (t < at || t > at + dur) return null;
  const first = idx === 0;
  const outK = interpolate(t, [at + dur - 0.3, at + dur], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  // 焦点：第一次在四格落齐后点亮 01；之后从上一章滑到这一章
  const focusT = first ? at + 0.55 : at + 0.15;
  const fk = interpolate(t, [focusT, focusT + 0.35], [0, 1], {...clamp, easing: inOut});
  const focus = first ? idx : idx - 1 + fk;
  return (
    <AbsoluteFill style={{clipPath: `inset(0 0 0 ${outK * 100}%)`, fontFamily: FONT.cn}}>
      <BlurBg>{bg}</BlurBg>
      <AbsoluteFill style={{background: 'rgba(10,10,12,0.45)'}} />
      {AGENDA.map((name, i) => {
        const drop = first ? interpolate(t, [at + i * 0.08, at + i * 0.08 + 0.3], [0, 1], {...clamp, easing: p4out}) : 1;
        const lit = first ? (i === idx ? fk : 0) : Math.max(0, 1 - Math.abs(focus - i));
        return (
          <div
            key={name}
            style={{
              position: 'absolute',
              left: 110 + i * 440,
              top: 360,
              width: 400,
              height: 300,
              borderRadius: 22,
              background: 'rgba(20,20,24,0.72)',
              border: `3px solid ${lit > 0.5 ? C.accent : 'rgba(255,255,255,0.14)'}`,
              boxShadow: lit > 0.5 ? `0 0 0 6px rgba(255,106,31,0.2), 0 30px 80px rgba(0,0,0,0.5)` : '0 20px 50px rgba(0,0,0,0.35)',
              opacity: drop * (0.4 + 0.6 * lit),
              transform: `translateY(${(1 - drop) * -90}px) scale(${1 + 0.12 * lit})`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              paddingLeft: 44,
            }}
          >
            <div style={{fontSize: 120, fontWeight: 900, lineHeight: 1, color: lit > 0.5 ? C.accent : '#8e8e93'}}>{`0${i + 1}`}</div>
            <div style={{fontSize: 60, fontWeight: 900, color: '#fff', marginTop: 18}}>{name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** 开场钩子：最炸的几个游戏画面 0.5s 一刀快切，每刀冲入 + 白闪 */
export const ColdOpen: React.FC<{t: number; shots: {node: React.ReactNode; at: number}[]; len: number}> = ({t, shots, len}) => {
  if (t >= len) return null;
  const per = len / shots.length;
  const i = Math.min(shots.length - 1, Math.floor(t / per));
  const lt = t - i * per;
  const punch = interpolate(lt, [0, 0.22], [1.18, 1], {...clamp, easing: p4out});
  const flash = interpolate(lt, [0, 0.08], [0.85, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>{shots[i].node}</AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
    </AbsoluteFill>
  );
};
