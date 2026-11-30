import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import faces from './faces.json';
import caps2 from './caps2.json';
import {Intro, MoneyFlow, PriceBars, SideBySide, Throne} from './Extras2';
import {Compare, Credit, NOTE_TIMES, STICKER_TIMES, Stickers, WallNotes} from './Extras';

// 16:9 母版（1920×1080）：开头 0–43s，全部用真实素材，动效直接做在素材上；之后再转 9:16
// 2026-11-17 用户：不要便条 / 通知卡 / 对比框这类自己画的卡片
const ACC = '#D97757';
const FONT = '"PingFang SC", "PingFang TC", "Noto Sans CJK SC", sans-serif';
const SERIF = '"Songti SC", "Songti TC", "Noto Serif SC", Georgia, serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out4 = Easing.out(Easing.poly(4));
const k = (t: number, a: number, d: number, e = out4) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const F = (s: number) => Math.round(s * 30);

const Sfx: React.FC<{at: number; file: string; vol?: number}> = ({at, file, vol = 0.3}) => (
  <Sequence from={Math.max(0, F(at))} durationInFrames={36} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
  </Sequence>
);

// 一段全屏素材：from–to 之间显示，从素材的 at 秒开播；push = 极缓推近量
type Shot = {from: number; to: number; src: string; at?: number; push?: number; rate?: number};
const SHOTS: Shot[] = [
  {from: 5.37, to: 7.05, src: 'cash.mp4', at: 2, push: 0.04},
  {from: 10.77, to: 13.07, src: 'student.mp4', at: 2, push: 0.05},
  {from: 13.07, to: 14.2, src: 'cashfan.mp4', at: 3},
  {from: 14.2, to: 16.69, src: 'editing.mp4', at: 1},
  {from: 16.69, to: 17.85, src: 'cad.mp4', at: 3, push: 0.03},
  {from: 17.85, to: 21.29, src: 'promo06.mp4', at: 1.0},
  {from: 21.29, to: 22.89, src: 'promo07.mp4', at: 2.5},
  {from: 22.89, to: 24.37, src: 'promo06.mp4', at: 26.0},
  {from: 24.37, to: 30.87, src: 'koubo_kinetic.mp4', at: 0},
  {from: 34.3, to: 36.54, src: 'frustrated.mp4', at: 2, push: 0.04},
  {from: 38.40, to: 39.57, src: 'earth.mp4', at: 1, push: 0.04}, // 「没有体验过这种」：轨道上的地球日出
  // ── 0:43 之后 ──
  {from: 63.10, to: 67.23, src: 'office.mp4', at: 0.5, push: 0.04}, // 牛马上班
  {from: 103.97, to: 104.53, src: 'style_lab.mp4', at: 5.5}, // 各种动效：本人用 Claude 做过的成片，快闪四张
  {from: 104.53, to: 105.09, src: 'style_walkin.mp4', at: 4.2},
  {from: 105.09, to: 105.65, src: 'style_hud.mp4', at: 7.3},
  {from: 105.65, to: 106.21, src: 'style_chat.mp4', at: 5.0},
  {from: 146.43, to: 152.23, src: 'counter.mp4', at: 2, push: 0.04}, // 市场价 5000
  {from: 179.02, to: 183.90, src: 'night.mp4', at: 3, push: 0.04}, // 疯狂找博主要 Skill
  {from: 214.63, to: 218.70, src: 'promo06.mp4', at: 0.2}, // 推荐 Claude Code
  {from: 218.70, to: 223.26, src: 'promo07.mp4', at: 6.0}, // 产品宣传 / 年会
  {from: 227.34, to: 231.70, src: 'editing.mp4', at: 7.0}, // AE 动效
  {from: 239.29, to: 242.70, src: 'x_cad.mp4', at: 0.5}, // 网友用 Fable 5.2：2D 平面图 → 3D 漫游（@Rainandust）
];
const PAGES = [
  {from: 39.57, to: 41.50}, // 王座
  {from: 165.14, to: 170.70}, // 价格条形图
  {from: 242.70, to: 249.27}, // 赚钱流程图
  {from: 30.87, to: 34.3},
  {from: 41.53, to: 47.26}, // 抖音后台数据
  {from: 47.26, to: 50.78}, // Codex 官网
  {from: 55.94, to: 58.38}, // Anthropic 新闻：Opus 5.5
  {from: 58.38, to: 63.10}, // Fable 5.2 发布页
  {from: 84.34, to: 90.22}, // 某鱼订单
  {from: 90.22, to: 97.30}, // 那条 200 块的视频
  {from: 102.36, to: 103.97}, // 这一条：自查静帧
  {from: 106.21, to: 107.81}, // 素材寻找：图库网站
  {from: 114.37, to: 119.16}, // 录好口播：原始竖版录影
  {from: 119.16, to: 121.40}, // 口播稿
  {from: 121.40, to: 126.03}, // 第一版
  {from: 126.03, to: 128.69}, // 改到现在
  {from: 136.07, to: 140.97}, // 定价页：每周额度
  {from: 188.54, to: 190.60}, // Codex
  {from: 190.60, to: 197.46}, // 原片 vs Claude 剪：滑杆对比
  {from: 249.27, to: 253.40}, // 包装 Skill 拿去卖：网上的 Skill 页面
];
const isFull = (t: number) => SHOTS.some((s) => t >= s.from && t < s.to) || PAGES.some((p) => t >= p.from && t < p.to);

const Footage: React.FC<{t: number}> = ({t}) => (
  <>
    {SHOTS.map((s, i) => {
      if (t < s.from - 0.05 || t >= s.to + 0.05) return null;
      const z = 1 + (s.push ?? 0) * k(t, s.from, s.to - s.from, Easing.linear);
      return (
        <Sequence key={i} from={F(s.from)} durationInFrames={F(s.to - s.from) + 2} layout="none">
          <AbsoluteFill style={{transform: `scale(${z})`}}>
            <OffthreadVideo src={staticFile(`media/${s.src}`)} startFrom={F(s.at ?? 0)} playbackRate={s.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </AbsoluteFill>
        </Sequence>
      );
    })}
  </>
);

// 真实网页截图上的镜头：从整页慢慢推到某一区块，再用萤光笔划过原句
type Rect = [number, number, number, number]; // x0 y0 x1 y1（截图原始像素，2880 宽）
const PageCam: React.FC<{t: number; from: number; to: number; img: string; start: Rect; focus: Rect; at: number; marks: Rect[]; markAt: number; color: string; dark?: boolean; imgW?: number; dur?: number}> = ({t, from, to, img, start, focus, at, marks, markAt, color, dark, imgW = 2880, dur = 1.1}) => {
  if (t < from || t >= to) return null;
  const e = k(t, at, dur, Easing.inOut(Easing.cubic));
  const r: Rect = start.map((v, i) => v + (focus[i] - v) * e) as Rect;
  const s = 1920 / (r[2] - r[0]);
  const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
      <AbsoluteFill style={{filter: 'blur(40px) brightness(0.45)', transform: 'scale(1.2)'}}>
        <Img src={staticFile(`media/${img}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 960 - cx * s, top: 540 - cy * s, width: imgW * s, transformOrigin: '0 0', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
        <Img src={staticFile(`media/${img}`)} style={{width: '100%'}} />
        {marks.map((m, i) => {
          const d = k(t, markAt + i * 0.35, 0.4, Easing.inOut(Easing.quad));
          return <div key={i} style={{position: 'absolute', left: m[0] * s - 6, top: m[1] * s, width: (m[2] - m[0]) * s * d + 12, height: (m[3] - m[1]) * s, background: color, mixBlendMode: dark ? 'screen' : 'multiply', opacity: dark ? 0.55 : 0.85, borderRadius: 4}} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// 人后大字：抠像压在字前（抠像是 1080×608 原尺寸，放大到 1920 与 host.mp4 对齐）
const BehindWord: React.FC<{t: number; at: number; out: number; text: string}> = ({t, at, out, text}) => {
  if (t < at - 0.05 || t > out + 0.3) return null;
  const e = k(t, at, 0.22, Easing.out(Easing.cubic));
  const o = k(t, out, 0.3);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 520, letterSpacing: -12, color: ACC, opacity: Math.min(1, e * 2) * (1 - o), transform: `scale(${1.3 - 0.3 * e})`, lineHeight: 1}}>{text}</div>
      <OffthreadVideo src={staticFile('media/band_full_cut.webm')} transparent muted style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} />
    </AbsoluteFill>
  );
};

// 素材全屏时：人缩进左上圆窗。逐 0.1s 人脸追踪（±0.6s 平滑），脸放在圆窗正中偏上、露出肩膀
const FACES = faces as [number, number, number, number][]; // t, cx, cy, 脸高（host 画面像素）
const faceAt = (t: number) => {
  const i = Math.min(FACES.length - 1, Math.max(0, Math.round(t / 0.1)));
  const [, x, y, h] = FACES[i];
  return {x, y, h};
};
const Chip: React.FC<{t: number}> = ({t}) => {
  if (!isFull(t) || (t >= 190.60 && t < 197.46)) return null; // 剪辑对比那段左窗已经是人，不再叠小窗
  const D = 300;
  const f = faceAt(t);
  const sc = (D * 0.36) / f.h; // 脸高占圆窗 36%
  return (
    <div style={{position: 'absolute', left: 48, top: t >= 239.29 && t < 242.70 ? 1080 - 44 - D : 44, width: D, height: D, borderRadius: D / 2, overflow: 'hidden', border: '6px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,0.45)', background: '#ddd'}}>
      <div style={{position: 'absolute', left: D / 2 - f.x * sc, top: D * 0.42 - f.y * sc, width: 1920 * sc, height: 1080 * sc}}>
        <OffthreadVideo src={staticFile('media/host.mp4')} muted style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

// 「拉开差距」：你全屏口播，在右侧白墙上画两条从同一点出发、越拉越开的线
const Diverge: React.FC<{t: number; from: number; to: number; at: number}> = ({t, from, to, at}) => {
  if (t < from || t > to + 0.3) return null;
  const draw = k(t, from + 0.2, to - from - 1.0, Easing.inOut(Easing.cubic));
  const lab = k(t, at, 0.35, Easing.out(Easing.back(1.6)));
  const o = k(t, to - 0.1, 0.35);
  const x0 = 1450, x1 = 1870, y0 = 430;
  // 逐点描线（y = y0 − 330·u²），画到 p 为止，不会往回勾
  const P = (p: number) => 'M' + Array.from({length: 41}, (_, i) => { const u = (i / 40) * p; return `${x0 + (x1 - x0) * u} ${y0 - 330 * u * u}`; }).join(' L ');
  return (
    <AbsoluteFill style={{opacity: 1 - o}}>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <path d={`M${x0} ${y0} L ${x0 + (x1 - x0) * draw} ${y0 - 18 * draw}`} stroke="#9a9aa0" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={P(draw)} stroke={ACC} strokeWidth={13} fill="none" strokeLinecap="round" />
        <circle cx={x0} cy={y0} r={12} fill="#1d1d1f" opacity={k(t, from + 0.1, 0.2)} />
        {draw > 0.9 && (
          <>
            <text x={x1} y={y0 - 34} fill="#6e6e73" fontSize={40} fontWeight={800} fontFamily={FONT} textAnchor="end">普通人</text>
            <text x={x1 - 6} y={y0 - 350} fill={ACC} fontSize={46} fontWeight={900} fontFamily={FONT} textAnchor="end">你</text>
          </>
        )}
        {lab > 0 && <line x1={x1 - 70} y1={y0 - 310} x2={x1 - 70} y2={y0 - 40} stroke="#1d1d1f" strokeWidth={4} strokeDasharray="12 10" opacity={lab} />}
      </svg>
    </AbsoluteFill>
  );
};

// 「¥1000」：在宣传片画面上计数跳出（数字是这一段唯一的大字）
const Price: React.FC<{t: number; at: number; out: number; to: number; prefix: string; suffix?: string}> = ({t, at, out, to, prefix, suffix = ''}) => {
  if (t < at || t > out) return null;
  const e = k(t, at, 0.5, Easing.out(Easing.cubic));
  const o = k(t, out - 0.25, 0.25);
  return (
    <div style={{position: 'absolute', left: 90, bottom: 150, fontFamily: '"DIN Condensed", "Oswald", "Helvetica Neue", sans-serif', fontSize: 230, fontWeight: 700, color: '#fff', textShadow: '0 10px 40px rgba(0,0,0,0.6)', opacity: 1 - o, transform: `translateY(${(1 - e) * 40}px)`}}>
      <span style={{color: ACC}}>{prefix}</span>
      {Math.round(to * e).toLocaleString()}
      {suffix}
    </div>
  );
};

// 字幕（≤15 字、按词断、繁体、阿拉伯数字；关键词换主题色）
const CAPS: [number, string, string[]][] = [
  [0.09, '2026 年最后两个月', []],
  [1.41, '你一定要想尽各种办法', []],
  [2.97, '用上 Claude 模型', ['Claude']],
  [4.07, '因为用上这个模型之后', []],
  [5.37, '是真的可能赚到钱', ['赚到钱']],
  [7.05, '这将是你与普通人之间', []],
  [8.93, '拉开差距的最快办法', ['拉开差距']],
  [10.77, '我认识的一个大学生', []],
  [11.87, '已经靠 Claude 月入几千块了', ['月入几千']],
  [14.2, '他主要帮别人做这种剪辑', ['剪辑']],
  [16.69, '还有建模', ['建模']],
  [17.85, '比如说帮别人做一个', []],
  [19.69, '企业的产品宣传片', ['产品宣传片']],
  [21.29, '年会宣传片等等', []],
  [22.89, '一条收费 1000 块钱', ['1000']],
  [24.37, '再比如说帮这些自媒体从业者', []],
  [26.97, '做这种信息流口播剪辑', ['口播剪辑']],
  [29.33, '一条收几百块钱', ['几百']],
  [30.87, '而他每个月的成本', []],
  [32.66, '只有 20 美金的会员订阅费', ['20 美金']],
  [34.3, '所以说不是学 AI 赚不了钱', []],
  [36.54, '只是你不会用 AI 赚钱', ['不会用']],
  [38.40, '你也没有体验过这种', []],
  [39.57, '世界顶尖大模型的能力', ['世界顶尖']],
];
const ALLCAPS = [...CAPS, ...(caps2 as [number, string, string[]][])];
export const Captions: React.FC<{t: number; vert?: boolean}> = ({t, vert}) => {
  const CAPS = ALLCAPS;
  const i = CAPS.findIndex((c, n) => t >= c[0] && t < (CAPS[n + 1]?.[0] ?? 99));
  if (i < 0) return null;
  const [, text, kws] = CAPS[i];
  const parts: React.ReactNode[] = [];
  let rest = text;
  while (rest) {
    const hit = kws.map((w) => ({w, p: rest.indexOf(w)})).filter((h) => h.p >= 0).sort((a, b) => a.p - b.p)[0];
    if (!hit) {
      parts.push(rest);
      break;
    }
    if (hit.p) parts.push(rest.slice(0, hit.p));
    parts.push(<span key={parts.length} style={{color: ACC}}>{hit.w}</span>);
    rest = rest.slice(hit.p + hit.w.length);
  }
  return (
    <div style={{position: 'absolute', left: 0, right: 0, ...(vert ? {top: 1330} : {bottom: 70}), display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontSize: vert ? 66 : 58, fontWeight: 900, color: '#fff', padding: '8px 28px', borderRadius: 14, background: vert ? 'transparent' : 'rgba(12,10,9,0.55)', textShadow: '0 2px 0 rgba(0,0,0,0.5)', whiteSpace: vert ? 'normal' : 'nowrap', maxWidth: vert ? 980 : undefined, textAlign: 'center'}}>{parts}</div>
    </div>
  );
};

// 「录好口播」：你原始的竖版录影（上下黑边那条），放在中间当手机画面
const PhoneRec: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.45, Easing.out(Easing.back(1.4)));
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#14110f'}}>
        <AbsoluteFill style={{filter: 'blur(50px) brightness(0.4)', transform: 'scale(1.3)'}}>
          <OffthreadVideo src={staticFile('media/rawrec.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 960 - 270, top: 70, width: 540, height: 960, borderRadius: 54, overflow: 'hidden', border: '10px solid #1d1d1f', boxShadow: '0 40px 90px rgba(0,0,0,0.6)', transform: `translateY(${(1 - e) * 300}px) rotate(${(1 - e) * -6}deg)`}}>
          <OffthreadVideo src={staticFile('media/rawrec.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};
// 「包装 Skill 拿去卖」：四格成片墙（都是 Claude 用 Skill 做出来的真实成片），逐格落下
const Wall4: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const srcs: [string, number][] = [['style_lab.mp4', 6], ['style_walkin.mp4', 4.5], ['style_hud.mp4', 7], ['style_chat.mp4', 5]];
  return (
    <AbsoluteFill style={{background: '#0f0d0c'}}>
      {srcs.map(([src, at], i) => {
        const e = k(t, from + i * 0.18, 0.4, Easing.out(Easing.cubic));
        const x = (i % 2) * 960, y = Math.floor(i / 2) * 540;
        return (
          <div key={src} style={{position: 'absolute', left: x + 8, top: y + 8, width: 944, height: 524, overflow: 'hidden', borderRadius: 10, transform: `translateY(${(1 - e) * -120}px)`, opacity: e}}>
            <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
              <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </Sequence>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
// 人物画面上的极缓推近（盖跳切），不和其他推拉挨著
const PUSHES: [number, number, number][] = [[36.54, 38.30, 0.05], [67.23, 76.80, 0.06], [128.69, 136.00, 0.05], [157.70, 166.00, 0.05], [170.70, 179.00, 0.05], [197.46, 205.00, 0.04], [205.00, 214.60, 0.05], [253.40, 268.20, 0.07]];
const hostZoom = (t: number) => {
  const p = PUSHES.find(([a, b]) => t >= a && t < b);
  return p ? 1 + p[2] * k(t, p[0], p[1] - p[0], Easing.linear) : 1;
};
// 「镜头反转」：当场把人物画面翻一圈
const flipAt = 107.81;

export const OPEN169_END = 41.50;
export const FULL169_END = 268.20;
const T = {claude: 3.29, k1000: 23.69, usd: 32.9, top: 39.57};

export const Open169: React.FC<{clean?: boolean; noCaps?: boolean}> = ({clean, noCaps}) => {
  const t = useT();
  const flash = [10.77, 17.85, 84.34, 114.37, 249.27].reduce((n, a) => n + interpolate(t, [a - 0.02, a + 0.05, a + 0.22], [0, 0.55, 0], clamp), 0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* 「赚到钱」消音（6.13–6.82s），盖两声滴滴，防审核 */}
      <Audio src={staticFile('narration.wav')} volume={(f) => interpolate(f / 30, [6.10, 6.13, 6.82, 6.85], [1, 0, 0, 1], clamp)} />
      <Sfx at={6.14} file="bleep.wav" vol={0.3} />
      {/* 用户自己的 BGM，从 9.92s 起放：开头 16 个剪辑点有 10 个落在拍子上（±0.1s）；开头快剪段大声一点 */}
      <Audio src={staticFile('bgm_user.wav')} loop startFrom={298} volume={(f) => interpolate(f / 30, [0, 0.6, 41.0, 42.5, FULL169_END - 2.5, FULL169_END], [0, 0.075, 0.075, 0.05, 0.05, 0], clamp)} />
      {/* 人物全屏（16:9 原画面放大）；说到「不会用」之后极缓推近 */}
      <AbsoluteFill style={{transform: `perspective(2200px) rotateY(${360 * k(t, flipAt, 0.9, Easing.inOut(Easing.cubic))}deg) scale(${hostZoom(t) * (1 - 0.18 * Math.sin(Math.PI * k(t, flipAt, 0.9, Easing.inOut(Easing.cubic))))})`, transformOrigin: '51% 40%'}}>
        <OffthreadVideo src={staticFile('media/host.mp4')} muted style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
      <BehindWord t={t} at={T.claude} out={4.0} text="Claude" />
      <Diverge t={t} from={7.05} to={10.77} at={8.93} />
      <WallNotes t={t} />
      <BehindWord t={t} at={76.89} out={78.00} text="赚钱" />
      <BehindWord t={t} at={187.62} out={188.50} text="审美" />
      <Footage t={t} />
      <PageCam t={t} from={30.87} to={34.3} img="pricing.png" start={[180, 300, 2700, 1720]} focus={[720, 1130, 1480, 1558]} at={31.0} marks={[[1218, 1458, 1290, 1500], [860, 1497, 1032, 1538]]} markAt={T.usd} color="#ffd84d" dark />
      <PageCam t={t} from={41.53} to={47.26} img="codexstats2.png" imgW={1175} start={[-602, 0, 1777, 1338]} focus={[-85, 665, 555, 1025]} at={41.80} dur={2.2} marks={[[92, 848, 272, 897]]} markAt={44.40} color="#ffd84d" />
      <PageCam t={t} from={47.26} to={50.78} img="codexpage.png" start={[0, 200, 2880, 1820]} focus={[380, 1600, 2500, 2793]} at={47.60} dur={1.6} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={55.94} to={58.38} img="opus55.png" start={[1100, 1000, 2880, 2001]} focus={[1700, 1300, 2880, 1964]} at={56.00} marks={[[2100, 1495, 2705, 1555]]} markAt={57.70} color={ACC} />
      <PageCam t={t} from={58.38} to={63.10} img="fablepage.png" start={[0, 560, 2880, 2180]} focus={[500, 900, 2380, 1958]} at={58.40} dur={4.5} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={84.34} to={90.22} img="order.png" imgW={1086} start={[-744, 0, 1830, 1448]} focus={[40, 600, 1086, 1189]} at={84.70} dur={1.4} marks={[[372, 675, 828, 728], [870, 1030, 985, 1090]]} markAt={88.75} color="#ffd84d" />
      <PageCam t={t} from={90.22} to={97.30} img="paidcover.png" imgW={1086} start={[-744, 0, 1830, 1448]} focus={[0, 40, 1086, 651]} at={90.70} dur={4.0} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={102.36} to={103.97} img="selfcheck.jpg" start={[0, -405, 2880, 1215]} focus={[0, 0, 1440, 810]} at={102.50} dur={1.3} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={106.21} to={107.81} img="mixkit.png" start={[0, 0, 2880, 1620]} focus={[0, 150, 2160, 1365]} at={106.30} dur={1.3} marks={[]} markAt={99} color={ACC} />
      <PhoneRec t={t} from={114.37} to={119.16} />
      <PageCam t={t} from={119.16} to={121.40} img="scriptdoc.png" imgW={3400} start={[0, 0, 3400, 1912]} focus={[200, 250, 2600, 1600]} at={119.30} dur={1.8} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={121.40} to={126.03} img="draft1.jpg" imgW={1944} start={[0, 29, 1944, 1123]} focus={[0, 0, 972, 547]} at={121.70} dur={3.5} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={126.03} to={128.69} img="draft3.jpg" imgW={2304} start={[0, -324, 2304, 972]} focus={[0, 0, 1152, 648]} at={126.20} dur={2.2} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={136.07} to={140.97} img="pricing.png" start={[400, 1300, 2100, 2256]} focus={[700, 1650, 1600, 2156]} at={136.30} dur={1.6} marks={[[860, 1880, 1340, 1925]]} markAt={138.50} color="#ffd84d" dark />
      <PageCam t={t} from={188.54} to={190.60} img="codexpage.png" start={[380, 1600, 2500, 2793]} focus={[700, 1800, 2200, 2644]} at={188.70} dur={3.0} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={249.27} to={251.00} img="claudeskills.png" start={[0, 200, 2880, 1820]} focus={[500, 380, 2380, 1438]} at={249.35} dur={1.5} marks={[]} markAt={99} color={ACC} />
      <PageCam t={t} from={251.00} to={253.40} img="ghskills.png" start={[0, 0, 2880, 1620]} focus={[1300, 480, 2900, 1380]} at={251.05} dur={1.2} marks={[[2150, 900, 2345, 950]]} markAt={252.3} color="#ffd84d" dark />
      <Credit t={t} from={239.29} to={242.70} text="@Rainandust · 用 Fable 5.2 把 2D 平面图变成 3D 漫游" />
      <SideBySide t={t} from={190.60} to={197.46} right={192.58} win={194.14} />
      <Throne t={t} from={39.57} to={41.50} />
      <PriceBars t={t} from={165.14} to={170.70} punch={168.14} />
      <MoneyFlow t={t} from={242.70} to={249.27} />
      <Stickers t={t} />
      <Intro t={t} from={0.15} to={3.15} />
      {!clean && <Chip t={t} />}
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
      {!clean && !noCaps && <Captions t={t} />}
      <Sfx at={8.93} file="pk-transition-wind-swoosh-short.mp3" vol={0.24} />
      <Sfx at={T.claude} file="pk-impact-hit-fast-exciting.mp3" vol={0.32} />
      <Sfx at={5.37} file="pk-transition-wind-swoosh-short.mp3" vol={0.24} />
      <Sfx at={10.77} file="pk-transition-air-whoosh-powerful.mp3" vol={0.28} />
      <Sfx at={13.07} file="pk-ui-pop.mp3" vol={0.26} />
      <Sfx at={17.85} file="pk-transition-sweep-scifi-fast.mp3" vol={0.26} />
      <Sfx at={T.k1000} file="pk-data-data-load-os.mp3" vol={0.24} />
      <Sfx at={T.usd} file="pk-text-marker-pen-line.mp3" vol={0.34} />
      <Sfx at={34.3} file="pk-transition-wind-swoosh-short.mp3" vol={0.24} />
      <Sfx at={T.top} file="pk-text-marker-pen-line.mp3" vol={0.32} />
      {[39.57, 165.14, 242.70, 242.85, 243.6, 245.0, 247.46, 41.53, 47.26, 55.94, 63.10, 90.22, 102.36, 106.21, 119.16, 121.40, 136.07, 146.43, 179.02, 188.54, 192.30, 214.63, 218.70, 227.34, 239.29].map((a) => (
        <Sfx key={a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      ))}
      {STICKER_TIMES.map((a) => (
        <Sfx key={'st' + a} at={a} file="pk-paper-paper-slice-quick.mp3" vol={0.3} />
      ))}
      {NOTE_TIMES.map((a) => (
        <Sfx key={'pen' + a} at={a} file="pk-text-pencil-write-short.mp3" vol={0.3} />
      ))}
      {[84.34, 114.37, 249.27].map((a) => (
        <Sfx key={'w' + a} at={a} file="pk-transition-air-whoosh-powerful.mp3" vol={0.26} />
      ))}
      <Sfx at={58.38} file="pk-impact-impact-deep-whoosh.mp3" vol={0.3} />
      <Sfx at={76.89} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      <Sfx at={187.62} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      <Sfx at={88.75} file="pk-text-marker-pen-line.mp3" vol={0.32} />
      <Sfx at={138.50} file="pk-text-marker-pen-line.mp3" vol={0.32} />
      <Sfx at={166.60} file="pk-text-marker-pen-line.mp3" vol={0.3} />
      <Sfx at={flipAt} file="pk-transition-sweep-scifi-fast.mp3" vol={0.3} />
      {[103.97, 104.53, 105.09, 105.65].map((a) => (
        <Sfx key={'c' + a} at={a} file="pk-camera-camera-lens-shutter.mp3" vol={0.22} />
      ))}
    </AbsoluteFill>
  );
};
