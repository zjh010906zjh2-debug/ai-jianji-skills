import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import faces from './faces.json';
import beat from './beat.json';

// 「Claude 做混剪」那期：16:9 母版，画面全用隔壁做好的 4 支宣传片 + 真人口播；分段做，第一段 0–22.6s
const ACC = '#D97757';
const FONT = '"PingFang SC", "PingFang TC", "Noto Sans CJK SC", sans-serif';
const SERIF = '"Songti SC", "Songti TC", "Noto Serif SC", Georgia, serif';
const HAND = '"Hannotate SC", "Hannotate TC", "Kaiti SC", cursive';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out4 = Easing.out(Easing.poly(4));
const k = (t: number, a: number, d: number, e = out4) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
const F = (s: number) => Math.round(s * 30);
export const EP_END = 217.7;
// 片头（2026-11-19 用户定的顺序）：R 星片头 → 正常播几段 → 快切 → 切屏快闪 → 「欢迎回到罪恶都市」
// 画面全取自 GTA 成片，声音换成一条连续的 GTA 配乐（从 0 开始，和成片里 R 标那段原本就是同步的）；每段终点都落在配乐拍子上
// 闪白帧全部避开；有单帧偏亮的段整体压暗 15%
const INTRO_PIECES: {at: number; dur: number; rate?: number; dim?: boolean; tags?: boolean; src?: string}[] = [
  {at: 0, dur: 2.786, tags: true}, // R 星片头（用成片原声），落在 2.786 的拍子上
  {at: 6.8, dur: 2.718, dim: true}, // 正常播：夕阳公路、快艇、海滩、跑车
  {at: 11.68, dur: 0.905, dim: true}, // 快切几刀
  // 快闪（用户：六宫格换掉）：官方预告原片 8 刀，每刀 1/4 拍左右，硬切不带闪白
  ...([['gta_raw2.mp4', 4.5], ['gta_raw3.mp4', 46.5], ['gta_raw2.mp4', 13.5], ['gta_raw3.mp4', 49.5], ['gta_raw2.mp4', 37.5], ['gta_raw3.mp4', 25.5], ['gta_raw2.mp4', 52.5], ['gta_raw3.mp4', 34.5]] as [string, number][]).map(([src, at]) => ({src, at, dur: 1.37 / 8, tags: true})),
  {at: 14.2, dur: 2.259, rate: 0.664}, // VICE「欢迎回到罪恶都市」放慢停住
];
export const INTRO = INTRO_PIECES.reduce((a, p) => a + p.dur, 0);
// GTA 成片左上「预告 1 · 217.7」、右上「画面：Rockstar Games」两张角标：以底边为轴放大 1.14 裁出画（用户要求去掉）
// 官方预告原片是 2.35:1 带上下黑边：放大 1.3 铺满
// 星巴克成片底部自带字幕（y≈880–990）会和我们的字幕叠两行：以左上为锚放大 1.18，字幕出画、左侧年份标签保留
const noTags = (src: string): React.CSSProperties =>
  src === 'gta.mp4' ? {transform: 'scale(1.14)', transformOrigin: '50% 100%'} : src === 'gta_raw.mp4' ? {transform: 'scale(1.3)', transformOrigin: '50% 50%'} : src === 'sbux.mp4' ? {transform: 'scale(1.18)', transformOrigin: '0% 0%'} : {};

const Sfx: React.FC<{at: number; file: string; vol?: number}> = ({at, file, vol = 0.3}) => (
  <Sequence from={Math.max(0, F(at))} durationInFrames={36} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
  </Sequence>
);

// ───── 全屏素材：from–to 显示，从素材 at 秒开播；每刀进来时从 1.08 收回 1（硬切也有冲劲）─────
type Shot = {from: number; to: number; src: string; at: number; noChip?: boolean; whip?: boolean; zoom?: {at: number; r: [number, number, number, number]; mark?: [number, number, number, number]; markKind?: MarkKind; dur?: number}; ring?: {at: number; r: [number, number, number, number]}[]; filterAt?: number; rate?: number; bw?: boolean; box?: {at: number; r: [number, number, number, number]; out: number}};
const SHOTS: Shot[] = [
  // 「这是我用 Claude 做出来的 GTA 6 宣传片」：片头刚放完 GTA，这句真人出镜直接说（用户 2026-11-19）
  {from: 2.85, to: 4.3, src: 'sbux.mp4', at: 0.0}, // 星巴克：1971 老招牌
  {from: 4.3, to: 5.89, src: 'sbux.mp4', at: 34.0}, // 2026 红杯
  {from: 5.89, to: 6.89, src: 'apec.mp4', at: 19.2}, // APEC CHINA 2026 主视觉
  {from: 6.89, to: 8.15, src: 'apec.mp4', at: 22.0}, // 草球
  {from: 8.15, to: 10.22, src: 'sjpai.mp4', at: 5.0}, // 商家拍：把拍摄这件事交给商家拍
  // ── 第三段：找素材 ──
  {from: 55.18, to: 57.52, src: 'gta.mp4', at: 10.4, zoom: {at: 55.38, r: [1300, 0, 1920, 349], mark: [1492, 70, 1850, 113]}}, // 「只找能用的」：推到成片角落的「画面：Rockstar Games 官方预告」
  {from: 57.52, to: 59.72, src: 'gta_raw.mp4', at: 139.0}, // 官方预告原片：飞机上的摩托
  {from: 62.42, to: 64.12, src: 'sb_yz6o31J-eUk.mp4', at: 11.0}, // 星巴克历史：1971 创始人老照片（4:3 带黑边）
  {from: 64.12, to: 65.82, src: 'sb_ap.mp4', at: 55.0}, // 美联社 1999 北京老新闻（带 AP 台标）
  {from: 69.65, to: 73.18, src: 'ap_usat.mp4', at: 196.0}, // APEC：专机落地，背后「APEC CHINA 2026」
  {from: 73.18, to: 77.08, src: 'ap_usat.mp4', at: 226.0}, // 今天的现场：美国总统专机停稳、舷梯靠上（USA Today 当天新闻原片）
  // ── 第四段：剪辑手法 ──
  {from: 88.92, to: 92.22, src: 'gta.mp4', at: 11.8, whip: true}, // 成片里真正的闪屏：三四帧一刀、闪白、爆炸，最后砸出 VICE（闪白正好落在「闪屏」）
  {from: 97.97, to: 100.81, src: 'gta.mp4', at: 26.9}, // 切屏：六宫格一格格弹出
  {from: 100.81, to: 104.64, src: 'sbux.mp4', at: 2.2}, // 星巴克历史段（成片，已做旧）
  // 4:3 老片现场演示：先框出 4:3 → 说到「裁剪」放大铺满（左边黑边里的署名一起出画）→ 说到「全屏」套上 Claude 用的那条滤镜
  {from: 112.56, to: 118.01, src: 'sb_yz6o31J-eUk.mp4', at: 10.0, box: {at: 113.61, r: [280, 68, 1632, 1000], out: 115.41}, zoom: {at: 115.41, r: [280, 154, 1632, 914], dur: 0.8}, filterAt: 117.01},
  // 水印：圈出 AP 台标 → 说到「规避掉」裁到台标出画
  // ── 第五段：审美细节 / 匹配剪辑 ──
  {from: 128.84, to: 136.14, src: 'sbux.mp4', at: 3.77}, // 成片原样：1983 米兰那一刀（成片 10.07s）正好落在「变成了彩色」
  {from: 136.14, to: 139.79, src: 'sbux.mp4', at: 9.25, rate: 0.5}, // 同一刀慢放一遍
  {from: 139.79, to: 143.61, src: 'sb_h06.mp4', at: 0, bw: true, zoom: {at: 139.84, r: [160, 90, 1760, 990], dur: 3.6}}, // 1971 黑白老招牌，极缓推近
  {from: 143.61, to: 146.81, src: 'sbux.mp4', at: 19.3}, // 成片：招牌 → 下一秒今天门口排队（成片 20.13s）
  {from: 146.81, to: 152.29, src: 'sbux.mp4', at: 20.7, rate: 0.12, zoom: {at: 147.81, r: [0, 600, 840, 1073], mark: [110, 905, 484, 962], markKind: 'underline', dur: 1.2}}, // 推到那行小字「同一家店：1971 → 今天」
  {from: 161.1, to: 163.3, src: 'editing.mp4', at: 1.0}, // 「剪辑师去翻素材」：真实的剪辑软件里翻素材（Mixkit 免费授权）
  // ── 第六段：商家拍（没素材，丢一个网址）──
  {from: 177.07, to: 179.9, src: 'sjpai.mp4', at: 0.4}, // 宣传片开场「让生意，被看见」
  {from: 185.75, to: 188.15, src: 'sjpai.mp4', at: 16.0}, // 网页变成一个个镜头（避开片里自带的底部字）
  {from: 192.95, to: 196.43, src: 'sjpai.mp4', at: 21.0}, // 「每一种生意」收尾
  {from: 118.01, to: 122.57, src: 'sb_ap.mp4', at: 54.0, ring: [{at: 120.07, r: [1490, 0, 1660, 165]}], zoom: {at: 121.17, r: [240, 200, 1480, 898], dur: 0.8}},
];
const Footage: React.FC<{t: number}> = ({t}) => (
  <>
    {SHOTS.map((s, i) => {
      if (t < s.from - 0.05 || t >= s.to + 0.05) return null;
      const z = 1.08 - 0.08 * k(t, s.from, 0.35);
      const wp = s.whip ? 1 - k(t, s.from, 0.3, Easing.out(Easing.cubic)) : 0; // 甩镜头进来
      // 推到某个角落：从全画面插值到 zoom.r
      const zz = s.zoom ? k(t, s.zoom.at, s.zoom.dur ?? 0.9, Easing.inOut(Easing.cubic)) : 0;
      const filt = s.filterAt ? k(t, s.filterAt, 0.5) : 0;
      const r = s.zoom ? s.zoom.r : [0, 0, 1920, 1080];
      const rx = r[0] * zz;
      const ry = r[1] * zz;
      const rw = 1920 + (r[2] - r[0] - 1920) * zz;
      const sc = 1920 / rw;
      const mk = s.zoom?.mark ? k(t, s.zoom.at + 0.95, 0.35) : 0;
      return (
        <Sequence key={i} from={F(s.from)} durationInFrames={F(s.to - s.from) + 2} layout="none">
          <AbsoluteFill style={{transform: `translateX(${wp * 700}px) scale(${z})`, filter: wp > 0.02 ? `blur(${wp * 24}px)` : undefined, background: '#000', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: -rx * sc, top: -ry * sc, width: 1920 * sc, height: 1080 * sc}}>
              <OffthreadVideo src={staticFile(`media/${s.src}`)} startFrom={F(s.at)} playbackRate={s.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...(s.zoom ? {} : noTags(s.src)), filter: s.bw ? 'grayscale(1) contrast(1.1)' : filt > 0 ? `grayscale(${0.85 * filt}) sepia(${0.35 * filt}) contrast(${1 + 0.08 * filt}) brightness(${1 - 0.05 * filt})` : undefined}} />
              {s.ring?.map((g, gi) => {
                const d = k(t, g.at, 0.5, Easing.out(Easing.quad));
                if (d <= 0) return null;
                const W = (g.r[2] - g.r[0]) * sc;
                const H = (g.r[3] - g.r[1]) * sc;
                return (
                  <svg key={gi} style={{position: 'absolute', left: g.r[0] * sc - 16, top: g.r[1] * sc - 16, overflow: 'visible'}} width={W + 32} height={H + 32}>
                    <ellipse cx={(W + 32) / 2} cy={(H + 32) / 2} rx={(W + 32) / 2} ry={(H + 32) / 2} stroke="#e0261d" strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
                  </svg>
                );
              })}
              {s.box && t >= s.box.at && (
                <Mark kind="bracket" x={s.box.r[0] * sc} y={s.box.r[1] * sc} w={(s.box.r[2] - s.box.r[0]) * sc} h={(s.box.r[3] - s.box.r[1]) * sc} d={k(t, s.box.at, 0.35)} o={k(t, s.box.out, 0.3)} />
              )}
              {mk > 0 && s.zoom?.mark && (
                <Mark kind={s.zoom.markKind ?? 'reticle'} x={s.zoom.mark[0] * sc} y={s.zoom.mark[1] * sc} w={(s.zoom.mark[2] - s.zoom.mark[0]) * sc} h={(s.zoom.mark[3] - s.zoom.mark[1]) * sc} d={mk} />
              )}
            </div>
          </AbsoluteFill>
        </Sequence>
      );
    })}
  </>
);

// ───── 「你就能复刻出同款爆款视频」：四支片子 2×2 同时播，说到「爆款」整墙一顿 ─────
const GRID = [
  {src: 'gta.mp4', at: 11.0},
  {src: 'sbux.mp4', at: 34.0},
  {src: 'apec.mp4', at: 19.2},
  {src: 'sjpai.mp4', at: 37.0},
];
const Grid: React.FC<{t: number; from: number; to: number; hit: number}> = ({t, from, to, hit}) => {
  if (t < from || t >= to) return null;
  const p = k(t, hit, 0.12, Easing.out(Easing.quad)) - k(t, hit + 0.12, 0.3);
  const G = 10;
  const W = (1920 - G * 3) / 2;
  const H = (1080 - G * 3) / 2;
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#0c0b0a', transform: `scale(${1 + 0.035 * p})`}}>
        {GRID.map((g, i) => {
          const e = k(t, from + i * 0.12, 0.35, Easing.out(Easing.back(1.4)));
          return (
            <div key={i} style={{position: 'absolute', left: G + (i % 2) * (W + G), top: G + Math.floor(i / 2) * (H + G), width: W, height: H, borderRadius: 14, overflow: 'hidden', opacity: Math.min(1, e * 2), transform: `scale(${0.85 + 0.15 * e})`, boxShadow: p > 0 ? `0 0 0 ${4 * p}px #fff` : 'none'}}>
              <OffthreadVideo src={staticFile(`media/${g.src}`)} startFrom={F(g.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...noTags(g.src)}} />
            </div>
          );
        })}
      </AbsoluteFill>
    </Sequence>
  );
};

// 开头快剪和四宫格只留声音，不放人像圆章（2026-11-19 用户）
const FULL_SPANS: [number, number][] = [[199.03, 207.43], [215.78, EP_END], [47.73, 57.52], [59.72, 62.42], [65.82, 69.65], [80.22, 85.72], [88.92, 109.84], [112.56, 122.57], [128.84, 152.29], [155.09, 165.09], [177.07, 196.43]]; // 素材墙、文档、对比、联系表
const isFull = (t: number) => (t >= 18.85 && SHOTS.some((s) => t >= s.from && t < s.to && !s.noChip)) || FULL_SPANS.some(([a, b]) => t >= a && t < b);

// ───── 左上圆章：素材全屏时人缩进来，跟着脸走 ─────
const FACES = faces as [number, number, number, number][];
const faceAt = (t: number) => {
  const [, x, y, h] = FACES[Math.min(FACES.length - 1, Math.max(0, Math.round(t / 0.1)))];
  return {x, y, h};
};
// 纯展示的画面不放圆窗，只留声音（用户：别每次都放，也别一次都不放）——真实素材镜头上保留
const NO_CHIP: [number, number][] = [[47.73, 55.18], [65.82, 69.65], [80.22, 85.72], [92.22, 97.97], [155.09, 165.09], [181.81, 185.75], [188.15, 192.95], [199.03, 207.43], [215.78, EP_END]];
const Chip: React.FC<{t: number}> = ({t}) => {
  if (!isFull(t) || NO_CHIP.some(([a, b]) => t >= a && t < b)) return null;
  const D = 300;
  const f = faceAt(t);
  const sc = (D * 0.36) / f.h;
  return (
    <div style={{position: 'absolute', left: 48, top: 44, width: D, height: D, borderRadius: D / 2, overflow: 'hidden', border: '6px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,0.45)', background: '#ddd'}}>
      <div style={{position: 'absolute', left: D / 2 - f.x * sc, top: D * 0.42 - f.y * sc, width: 1920 * sc, height: 1080 * sc}}>
        <OffthreadVideo src={staticFile('media/host.mp4')} muted style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

// ───── 人后大字：字在墙上，人（抠像）挡在字前面 ─────
const BehindWord: React.FC<{t: number; at: number; out: number; text: string; cut?: string; cutFrom?: number}> = ({t, at, out, text, cut = 'cut1.webm', cutFrom = 0}) => {
  if (t < at - 0.05 || t > out + 0.3) return null;
  const e = k(t, at, 0.22, Easing.out(Easing.cubic));
  const o = k(t, out, 0.3);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 500, letterSpacing: -12, color: ACC, opacity: Math.min(1, e * 2) * (1 - o), transform: `scale(${1.3 - 0.3 * e})`, lineHeight: 1}}>{text}</div>
      <Sequence from={F(cutFrom)} layout="none">
        <OffthreadVideo src={staticFile(`media/${cut}`)} transparent muted style={{position: 'absolute', inset: 0, width: 1920, height: 1080}} />
      </Sequence>
    </AbsoluteFill>
  );
};

// ───── 墙上手写：人右侧白墙，边说边写；strike 划掉，cross 打大叉 ─────
type Note = {at: number; text: string; x: number; y: number; size: number; color?: string; strike?: number};
const NOTES: {from: number; to: number; notes: Note[]; cross?: number}[] = []; // 2026-11-19 用户：墙上手写用太多，全部换成别的手法（见 HostFX / Stamp / NumberStack）
const WallNotes: React.FC<{t: number}> = ({t}) => (
  <>
    {NOTES.map((g, gi) => {
      if (t < g.from || t > g.to) return null;
      const o = k(t, g.to - 0.2, 0.2);
      const cx = g.cross ? k(t, g.cross, 0.3, Easing.inOut(Easing.quad)) : 0;
      return (
        <AbsoluteFill key={gi} style={{opacity: 1 - o}}>
          {g.notes.map((n, i) => {
            if (t < n.at) return null;
            const w = k(t, n.at, Math.max(0.45, n.text.length * 0.08), Easing.linear);
            return (
              <div key={i} style={{position: 'absolute', left: n.x, top: n.y, fontFamily: HAND, fontWeight: 700, fontSize: n.size, color: n.color ?? '#1d1d1f', whiteSpace: 'nowrap', transform: `rotate(${(i % 2 ? 1 : -1) * 2}deg)`}}>
                <span style={{display: 'inline-block', clipPath: `inset(0 ${(1 - w) * 100}% -20% 0)`}}>{n.text}</span>
              </div>
            );
          })}
          {cx > 0 && (
            <svg style={{position: 'absolute', left: 1330, top: 90, overflow: 'visible'}} width={460} height={290}>
              <path d="M 10 10 L 450 280" stroke="#d0261d" strokeWidth={14} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, cx * 2)} />
              <path d="M 450 10 L 10 280" stroke="#d0261d" strokeWidth={14} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, cx * 2 - 1)} />
            </svg>
          )}
        </AbsoluteFill>
      );
    })}
  </>
);



// ───── 标注手法（2026-11-19 用户：别老用黄色荧光笔，轮流用不同的）─────
type MarkKind = 'bracket' | 'reticle' | 'underline' | 'ellipse' | 'spot';
const Mark: React.FC<{kind: MarkKind; x: number; y: number; w: number; h: number; d: number; o?: number; color?: string}> = ({kind, x, y, w, h, d, o = 0, color = kind === 'bracket' ? '#fff' : ACC}) => {
  if (d <= 0 || o >= 1) return null;
  const op = 1 - o;
  if (kind === 'bracket' || kind === 'reticle') {
    // 四个角：bracket 从外往里收，reticle 从很远飞进来再咬住 + 中心十字
    const far = kind === 'reticle' ? 160 : 40;
    const g = (1 - d) * far;
    const L = Math.min(70, Math.min(w, h) * 0.35);
    const st = {position: 'absolute' as const, width: L, height: L, borderColor: kind === 'reticle' ? '#ff3b30' : color, borderStyle: 'solid', borderWidth: 0};
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: op * Math.min(1, d * 2)}}>
        <div style={{...st, left: -g - 8, top: -g - 8, borderLeftWidth: 7, borderTopWidth: 7}} />
        <div style={{...st, right: -g - 8, top: -g - 8, borderRightWidth: 7, borderTopWidth: 7}} />
        <div style={{...st, left: -g - 8, bottom: -g - 8, borderLeftWidth: 7, borderBottomWidth: 7}} />
        <div style={{...st, right: -g - 8, bottom: -g - 8, borderRightWidth: 7, borderBottomWidth: 7}} />
        {kind === 'reticle' && d > 0.9 && <div style={{position: 'absolute', left: w / 2 - 14, top: -34, width: 28, height: 4, background: '#ff3b30'}} />}
      </div>
    );
  }
  if (kind === 'underline') {
    // 毛笔下划线：略带弧度，从左往右刷过去
    return (
      <svg style={{position: 'absolute', left: x - 10, top: y + h - 4, overflow: 'visible', opacity: op}} width={w + 20} height={30}>
        <path d={`M 4 14 Q ${(w + 20) * 0.35} 4 ${(w + 20) * 0.6} 12 T ${w + 16} 10`} stroke={color} strokeWidth={10} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      </svg>
    );
  }
  if (kind === 'ellipse') {
    return (
      <svg style={{position: 'absolute', left: x - 24, top: y - 20, overflow: 'visible', opacity: op}} width={w + 48} height={h + 40}>
        <ellipse cx={(w + 48) / 2} cy={(h + 40) / 2} rx={(w + 48) / 2} ry={(h + 40) / 2} stroke="#e0261d" strokeWidth={7} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} transform={`rotate(-3 ${(w + 48) / 2} ${(h + 40) / 2})`} />
      </svg>
    );
  }
  // spot：周围压暗，只留这一块
  return <div style={{position: 'absolute', left: x - 8, top: y - 8, width: w + 16, height: h + 16, borderRadius: 10, boxShadow: `0 0 0 4000px rgba(0,0,0,${0.6 * d * op})`, border: `3px solid rgba(255,255,255,${0.8 * d * op})`}} />;
};

// ───── 剧本页：隔壁会话里 Claude 真写的 GTA6 剧本（原文排版成页），镜头在页面上移动 + 荧光笔 ─────
type R = [number, number, number, number];
const DOC_W = 2880;
const DOC_KEYS: [number, R][] = [
  [27.93, [0, 0, 2880, 1620]], // 整条回复
  [28.93, [240, 858, 2640, 2208]], // 推到分镜表（表底留在字幕上方）
  [32.73, [500, 520, 2100, 1420]], // 「混剪宣传片，按 BGM 快切」= 整体风格
  [34.83, [480, 1230, 2280, 2243]], // 「每次切换对准节拍」「景深视差 + 3D 斜立」= 剪辑手法
];
const DOC_MARKS: {at: number; r: R; out?: number; kind: MarkKind}[] = [
  {at: 30.58, r: [601, 1046, 1569, 2021], out: 31.83, kind: 'bracket'}, // 「画面」这一栏：四角框
  {at: 32.03, r: [1569, 1046, 2479, 2021], out: 32.73, kind: 'bracket'}, // 「叠什么（字幕）」这一栏：框移过去
  {at: 34.03, r: [840, 800, 1743, 856], kind: 'underline'}, // 风格：毛笔下划线
  {at: 36.03, r: [739, 1380, 1075, 1434], kind: 'ellipse'}, // 手法：手绘圈
  {at: 36.48, r: [1602, 1499, 1976, 1553], kind: 'ellipse'},
];
const docRect = (t: number): R => {
  let r = DOC_KEYS[0][1];
  for (let i = 1; i < DOC_KEYS.length; i++) {
    const [kt, kr] = DOC_KEYS[i];
    const e = k(t, kt, 0.9, Easing.inOut(Easing.cubic));
    r = r.map((v, j) => v + (kr[j] - v) * e) as R;
  }
  return r;
};
const DocCam: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const r = docRect(t);
  const s = 1920 / (r[2] - r[0]);
  const cx = (r[0] + r[2]) / 2;
  const cy = (r[1] + r[3]) / 2;
  const enter = k(t, from, 0.45);
  const leave = k(t, to - 0.25, 0.25);
  return (
    <AbsoluteFill style={{background: '#faf9f5', opacity: 1 - leave, transform: `translateY(${(1 - enter) * 1080}px)`}}>
      <div style={{position: 'absolute', left: 960 - cx * s, top: 540 - cy * s, width: DOC_W * s, transformOrigin: '0 0'}}>
        <Img src={staticFile('media/script.png')} style={{width: '100%', display: 'block'}} />
        {DOC_MARKS.map((m, i) => {
          const d = k(t, m.at, m.kind === 'underline' || m.kind === 'ellipse' ? 0.5 : 0.3, Easing.out(Easing.quad));
          const o = m.out ? k(t, m.out, 0.25) : 0;
          return <Mark key={i} kind={m.kind} x={m.r[0] * s} y={m.r[1] * s} w={(m.r[2] - m.r[0]) * s} h={(m.r[3] - m.r[1]) * s} d={d} o={o} color={m.kind === 'bracket' ? ACC : undefined} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───── 通用「页面镜头」：一张大图，镜头按关键帧在图上移动，荧光笔逐条划 ─────
type CamKey = [number, R];
type CamMark = {at: number; r: R; out?: number; kind?: MarkKind};
const PageCam: React.FC<{t: number; from: number; to: number; img: string; w: number; keys: CamKey[]; marks: CamMark[]; bg?: string; circle?: boolean; dark?: boolean}> = ({t, from, to, img, w, keys, marks, bg = '#faf9f5', circle, dark}) => {
  if (t < from || t >= to) return null;
  let r = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const e = k(t, keys[i][0], 0.9, Easing.inOut(Easing.cubic));
    r = r.map((v, j) => v + (keys[i][1][j] - v) * e) as R;
  }
  const s = 1920 / (r[2] - r[0]);
  const enter = k(t, from, 0.4);
  return (
    <AbsoluteFill style={{background: bg, transform: `scale(${1.06 - 0.06 * enter})`, opacity: Math.min(1, enter * 2)}}>
      <div style={{position: 'absolute', left: 960 - ((r[0] + r[2]) / 2) * s, top: 540 - ((r[1] + r[3]) / 2) * s, width: w * s}}>
        <Img src={staticFile(`media/${img}`)} style={{width: '100%', display: 'block'}} />
        {marks.map((m, i) => {
          const d = k(t, m.at, circle ? 0.5 : 0.3, Easing.out(Easing.quad));
          const o = m.out ? k(t, m.out, 0.25) : 0;
          if (d <= 0 || o >= 1) return null;
          const W = (m.r[2] - m.r[0]) * s;
          const H = (m.r[3] - m.r[1]) * s;
          if (m.kind) return <Mark key={i} kind={m.kind} x={m.r[0] * s} y={m.r[1] * s} w={W} h={H} d={d} o={o} />;
          if (circle)
            return (
              <svg key={i} style={{position: 'absolute', left: m.r[0] * s - 14, top: m.r[1] * s - 14, overflow: 'visible'}} width={W + 28} height={H + 28}>
                <ellipse cx={(W + 28) / 2} cy={(H + 28) / 2} rx={(W + 28) / 2} ry={(H + 28) / 2} stroke="#e0261d" strokeWidth={7} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} transform={`rotate(-4 ${(W + 28) / 2} ${(H + 28) / 2})`} />
              </svg>
            );
          return <div key={i} style={{position: 'absolute', left: m.r[0] * s, top: m.r[1] * s, width: W * d, height: H, background: dark ? 'rgba(255,216,77,0.22)' : '#ffd84d', borderLeft: dark ? '6px solid #ffd84d' : undefined, mixBlendMode: dark ? 'normal' : 'multiply', opacity: (dark ? 1 : 0.75) * (1 - o)}} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───── 素材墙：真实下载下来的原始素材，一格格弹出来同时播 ─────
const RawWall: React.FC<{t: number; from: number; to: number; tiles: {src: string; at: number; img?: boolean}[]; cols: number; step: number; collapse?: {at: number; src: string; srcAt: number}}> = ({t, from, to, tiles, cols, step, collapse}) => {
  if (t < from || t >= to) return null;
  const rows = Math.ceil(tiles.length / cols);
  const G = 8;
  const W = (1920 - G * (cols + 1)) / cols;
  const H = (1080 - G * (rows + 1)) / rows;
  const c = collapse ? k(t, collapse.at, 0.6, Easing.inOut(Easing.cubic)) : 0;
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#0c0b0a'}}>
        <AbsoluteFill style={{transform: `scale(${1 + 2 * c})`, opacity: 1 - c}}>
          {tiles.map((g, i) => {
            const e = k(t, from + 0.1 + i * step, 0.3, Easing.out(Easing.back(1.5)));
            if (e <= 0) return null;
            return (
              <div key={i} style={{position: 'absolute', left: G + (i % cols) * (W + G), top: G + Math.floor(i / cols) * (H + G), width: W, height: H, borderRadius: 10, overflow: 'hidden', opacity: Math.min(1, e * 2), transform: `scale(${0.8 + 0.2 * e})`, background: '#000'}}>
                {g.img ? (
                  <Img src={staticFile(`media/${g.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 - 0.08 * k(t, from + i * step, 3, Easing.linear)})`}} />
                ) : (
                  <OffthreadVideo src={staticFile(`media/${g.src}`)} startFrom={F(g.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                )}
              </div>
            );
          })}
        </AbsoluteFill>
        {collapse && c > 0 && (
          <AbsoluteFill style={{opacity: c, transform: `scale(${1.25 - 0.25 * c})`}}>
            <Sequence from={F(collapse.at) - F(from)} layout="none">
              <OffthreadVideo src={staticFile(`media/${collapse.src}`)} startFrom={F(collapse.srcAt)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </Sequence>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 左右对比：官方原片 vs Claude 成片 ─────
type PairItem = {src: string; at: number; label: string; img?: boolean};
const Pair: React.FC<{t: number; from: number; to: number; a: PairItem; b: PairItem}> = ({t, from, to, a, b}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.45);
  const W = 900;
  const H = 506;
  const box = (x: PairItem, left: number, hot: boolean, d: number) => (
    <div style={{position: 'absolute', left, top: 250, width: W, opacity: d, transform: `translateY(${(1 - d) * 40}px)`}}>
      <div style={{width: W, height: H, borderRadius: 18, overflow: 'hidden', border: `5px solid ${hot ? ACC : '#fff'}`, boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
        {x.img ? <Img src={staticFile(`media/${x.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top'}} /> : <OffthreadVideo src={staticFile(`media/${x.src}`)} startFrom={F(x.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
      </div>
      <div style={{marginTop: 22, textAlign: 'center'}}>
        <span style={{fontFamily: FONT, fontSize: 46, fontWeight: 900, color: hot ? '#fff' : '#1d1d1f', background: hot ? ACC : '#e5e5ea', padding: '6px 28px', borderRadius: 12}}>{x.label}</span>
      </div>
    </div>
  );
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#121110'}}>
        {box(a, 40, false, e)}
        {box(b, 980, true, k(t, from + 0.5, 0.45))}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 滤镜擦除对比：同一条原素材，分界线右边套上 Claude 用的那条滤镜 ─────
const Wipe: React.FC<{t: number; from: number; to: number; src: string; at: number; go: number}> = ({t, from, to, src, at, go}) => {
  if (t < from || t >= to) return null;
  const x = 1920 - 1920 * k(t, go, 1.4, Easing.inOut(Easing.cubic)) * 0.5 - 960 * k(t, go + 2.2, 1.0, Easing.inOut(Easing.cubic));
  const lab = k(t, from + 0.3, 0.4);
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#000'}}>
        <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <AbsoluteFill style={{clipPath: `inset(0 0 0 ${x}px)`}}>
          <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(at)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(.85) sepia(.35) contrast(1.08) brightness(.95)'}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: x - 3, top: 0, bottom: 0, width: 6, background: '#fff', boxShadow: '0 0 20px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', opacity: lab}}>
          <span style={{fontFamily: 'Menlo, monospace', fontSize: 34, color: '#ffd84d', background: 'rgba(20,18,16,0.82)', padding: '10px 24px', borderRadius: 10}}>filter: grayscale(.85) sepia(.35) contrast(1.08)</span>
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 「一支视频一两块钱」：四支片子同屏，每格拍上一张价签 ─────
const PriceGrid: React.FC<{t: number; from: number; to: number; tag: number}> = ({t, from, to, tag}) => {
  if (t < from || t >= to) return null;
  const G = 10;
  const W = (1920 - G * 3) / 2;
  const H = (1080 - G * 3) / 2;
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#0c0b0a'}}>
        {GRID.map((g, i) => {
          const e = k(t, from + i * 0.1, 0.35, Easing.out(Easing.back(1.4)));
          const s2 = k(t, tag + i * 0.14, 0.25, Easing.in(Easing.quad));
          return (
            <div key={i} style={{position: 'absolute', left: G + (i % 2) * (W + G), top: G + Math.floor(i / 2) * (H + G), width: W, height: H, borderRadius: 14, overflow: 'hidden', opacity: Math.min(1, e * 2), transform: `scale(${0.85 + 0.15 * e})`}}>
              <OffthreadVideo src={staticFile(`media/${g.src}`)} startFrom={F(g.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...noTags(g.src)}} />
              {s2 > 0 && (
                <div style={{position: 'absolute', right: 34, top: 30, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: '#fff', background: '#d0261d', padding: '6px 26px', borderRadius: 12, border: '5px solid #fff', boxShadow: '8px 10px 0 rgba(0,0,0,0.3)', transform: `rotate(${[-6, 5, -4, 6][i]}deg) scale(${1.6 - 0.6 * s2})`, opacity: Math.min(1, s2 * 2)}}>≈ ¥1–2</div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 人物画面的特效（每处一种，不重复）─────
const hostFx = (t: number): {filter: string; dx: number; dy: number} => {
  let gray = 0;
  let blur = 0;
  let dx = 0;
  let dy = 0;
  let chroma = 0;
  // 「非常让人头疼」：画面发灰、压暗，说到「头疼」抖一下
  gray = Math.max(gray, 0.75 * k(t, 46.43, 0.4) * (1 - k(t, 47.63, 0.1)));
  const sh = t >= 47.03 && t < 47.48 ? Math.pow(1 - (t - 47.03) / 0.45, 2) : 0;
  dx += Math.sin(t * 90) * 18 * sh;
  dy += Math.cos(t * 77) * 10 * sh;
  // 「强在哪里」：色散 + 抖
  chroma = Math.max(chroma, t >= 23.34 && t < 23.8 ? 1 - (t - 23.34) / 0.46 : 0);
  // 甩镜头出画（接第四段）
  const wp = k(t, 88.43, 0.25, Easing.in(Easing.cubic));
  if (t < 89.07) {
    dx -= wp * 700;
    blur = Math.max(blur, wp * 24);
  }
  // 「我是不知道的」：推到脸 + 去色
  gray = Math.max(gray, t >= 153.59 && t < 155.09 ? 1 : 0);
  // 「不是这种火爆全球的」：老电影黑白，说到「自己的产品」变回彩色
  gray = Math.max(gray, t >= 172.04 && t < 173.39 ? 1 : 0);
  // 「进入实际操作流程」：整个画面像书页翻过去（41.08–41.68）
  const f = [gray > 0 ? `grayscale(${gray}) contrast(${1 + 0.15 * gray})` : '', blur > 0.5 ? `blur(${blur}px)` : '', chroma > 0 ? `drop-shadow(${10 * chroma}px 0 0 rgba(255,0,60,0.55)) drop-shadow(${-10 * chroma}px 0 0 rgba(0,220,255,0.55))` : ''].join(' ');
  return {filter: f, dx, dy};
};
const pageFlip = (t: number) => {
  if (t < 41.08 || t >= 41.68) return {rot: 0, shade: 0, sc: 1};
  const p = Easing.inOut(Easing.cubic)((t - 41.08) / 0.6);
  const rot = p < 0.5 ? 180 * p : -180 * (1 - p); // 绕中轴翻到侧面，再从另一面翻回来
  return {rot, shade: Math.sin(p * Math.PI) * 0.6, sc: 1 - 0.18 * Math.sin(p * Math.PI)};
};
const Vignette: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.4) * (1 - k(t, to - 0.15, 0.15));
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 70% at 52% 45%, transparent 40%, rgba(0,0,0,0.75) 100%)', opacity: e}} />;
};
// 老电影颗粒（黑白那一下）
const FilmGrain: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const f = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{opacity: 0.35, mixBlendMode: 'multiply', background: `repeating-linear-gradient(${(f * 37) % 180}deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 3px)`}}>
      <div style={{position: 'absolute', left: `${(f * 53) % 100}%`, top: 0, bottom: 0, width: 2, background: 'rgba(0,0,0,0.35)'}} />
    </AbsoluteFill>
  );
};
// 「全部改完」：一道暖色漏光扫过
const LightLeak: React.FC<{t: number; at: number}> = ({t, at}) => {
  if (t < at || t > at + 1.1) return null;
  const p = k(t, at, 1.1, Easing.inOut(Easing.quad));
  return <AbsoluteFill style={{background: `linear-gradient(105deg, transparent ${p * 140 - 60}%, rgba(255,190,120,0.75) ${p * 140 - 30}%, rgba(255,240,210,0.9) ${p * 140 - 20}%, transparent ${p * 140}%)`, mixBlendMode: 'screen'}} />;
};
// 「无需任何复杂的技巧与提示词」：红色印章砸下来
const Stamp: React.FC<{t: number; at: number; out: number; lines: string[]}> = ({t, at, out, lines}) => {
  if (t < at || t > out) return null;
  const e = k(t, at, 0.18, Easing.in(Easing.quad));
  const o = k(t, out - 0.2, 0.2);
  return (
    <div style={{position: 'absolute', left: 1240, top: 120, transform: `rotate(-12deg) scale(${2.2 - 1.2 * e})`, opacity: Math.min(1, e * 2) * (1 - o), border: '10px solid #d0261d', borderRadius: 18, padding: '18px 34px', color: '#d0261d', fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.15, textAlign: 'center', mixBlendMode: 'multiply', letterSpacing: 6}}>
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
  );
};
// 算账：大号数字一条条翻上来，自带计数
const NUMS: {at: number; to: number; num: number; pre?: string; suf: string; label: string; dec?: number}[] = [
  {at: 207.78, to: 211.03, num: 100, pre: '¥', suf: '+', label: '一个月会员'},
];
const NumberStack: React.FC<{t: number}> = ({t}) => (
  <>
    {NUMS.map((n, i) => {
      if (t < n.at || t >= n.to) return null;
      const e = k(t, n.at, 0.35, Easing.out(Easing.back(1.6)));
      const c = k(t, n.at, 0.6, Easing.out(Easing.cubic));
      const o = k(t, n.to - 0.15, 0.15);
      return (
        <div key={i} style={{position: 'absolute', left: 1300, top: 110, width: 560, textAlign: 'center', opacity: Math.min(1, e * 2) * (1 - o), transform: `translateY(${(1 - e) * 80 - o * 60}px)`}}>
          <div style={{fontFamily: FONT, fontSize: 44, fontWeight: 800, color: '#6e6e73', letterSpacing: 4}}>{n.label}</div>
          <div style={{fontFamily: '"DIN Condensed", "Avenir Next Condensed", Impact, sans-serif', fontSize: 230, fontWeight: 900, color: ACC, lineHeight: 1, marginTop: 6}}>
            {n.pre ?? ''}
            {Math.round(n.num * c)}
            <span style={{fontSize: 110}}>{n.suf}</span>
          </div>
        </div>
      );
    })}
  </>
);
const EndFade: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from) return null;
  return <AbsoluteFill style={{background: '#000', opacity: k(t, from, to - from, Easing.in(Easing.quad))}} />;
};

// ───── 素材墙（滚动版）：三行，一行往左一行往右，格子里都在播 ─────
const Marquee: React.FC<{t: number; from: number; to: number; rows: {src: string; at: number}[][]}> = ({t, from, to, rows}) => {
  if (t < from || t >= to) return null;
  const H = 330;
  const W = H * (16 / 9);
  const G = 14;
  const e = k(t, from, 0.5);
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#0c0b0a', opacity: e}}>
        <AbsoluteFill style={{transform: 'rotate(-4deg) scale(1.12)'}}>
          {rows.map((row, r) => {
            const dir = r % 2 ? 1 : -1;
            const off = (t - from) * 260 * dir + (dir > 0 ? -900 : 0);
            return (
              <div key={r} style={{position: 'absolute', top: 20 + r * (H + G), left: off - 200, display: 'flex', gap: G}}>
                {row.map((c, i) => (
                  <div key={i} style={{width: W, height: H, borderRadius: 14, overflow: 'hidden', flex: 'none', background: '#000'}}>
                    <OffthreadVideo src={staticFile(`media/${c.src}`)} startFrom={F(c.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  </div>
                ))}
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 星巴克历史线：年份逐个亮起，镜头沿时间线横移，最后收进成片 ─────
const Timeline: React.FC<{t: number; from: number; to: number; nodes: {year: string; src: string; at: number}[]; collapse: number}> = ({t, from, to, nodes, collapse}) => {
  if (t < from || t >= to) return null;
  const STEP = 720;
  const pan = k(t, from, collapse - from, Easing.inOut(Easing.quad));
  const x0 = 560 - pan * STEP * (nodes.length - 2.2);
  const c = k(t, collapse, 0.6, Easing.inOut(Easing.cubic));
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2a2018, #0c0a08)'}}>
        <AbsoluteFill style={{transform: `scale(${1 + 1.5 * c})`, opacity: 1 - c}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 742, height: 4, display: 'none', background: 'rgba(246,239,230,0.35)'}} />
          {nodes.map((n, i) => {
            const at = from + 0.15 + i * ((collapse - from - 0.3) / nodes.length);
            const d = k(t, at, 0.4, Easing.out(Easing.back(1.5)));
            const x = x0 + i * STEP;
            return (
              <div key={i} style={{position: 'absolute', left: x - 320, top: 120, width: 640, opacity: Math.min(1, d * 2), transform: `translateY(${(1 - d) * 40}px)`}}>
                <div style={{width: 640, height: 400, borderRadius: 12, overflow: 'hidden', border: '4px solid #f6efe6', boxShadow: '0 20px 40px rgba(0,0,0,0.6)', background: '#000'}}>
                  <OffthreadVideo src={staticFile(`media/${n.src}`)} startFrom={F(n.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: i < nodes.length - 1 ? 'sepia(0.35) contrast(1.05)' : undefined}} />
                </div>
                <div style={{position: 'absolute', left: 320 - 13, top: 609, width: 26, height: 26, borderRadius: 13, background: i === nodes.length - 1 ? ACC : '#f6efe6', boxShadow: `0 0 ${20 * d}px ${ACC}`}} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 650, textAlign: 'center', fontFamily: SERIF, fontSize: 80, fontWeight: 700, color: i === nodes.length - 1 ? ACC : '#f6efe6'}}>{n.year}</div>
              </div>
            );
          })}
        </AbsoluteFill>
        {c > 0 && (
          <AbsoluteFill style={{opacity: c, transform: `scale(${1.25 - 0.25 * c})`}}>
            <Sequence from={F(collapse) - F(from)} layout="none">
              <OffthreadVideo src={staticFile('media/sbux.mp4')} startFrom={F(10.0)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </Sequence>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 挑素材：联系表整体压暗，只留一个亮框，亮框跳到被选中的那几帧 ─────
const Spotlight: React.FC<{t: number; from: number; to: number; img: string; iw: number; ih: number; picks: {at: number; r: R}[]}> = ({t, from, to, img, iw, ih, picks}) => {
  if (t < from || t >= to) return null;
  const s = 1920 / iw;
  const top = (1080 - ih * s) / 2;
  let r: R = [0, 0, iw, ih];
  let on = 0;
  for (const p of picks) {
    const e = k(t, p.at, 0.35, Easing.inOut(Easing.cubic));
    if (e > 0) on = 1;
    r = r.map((v, j) => v + (p.r[j] - v) * e) as R;
  }
  const dim = 0.72 * k(t, picks[0].at - 0.2, 0.3);
  // 镜头跟着亮框推近（亮框中心移到画面中心，放大 2.2 倍）
  const zin = k(t, picks[0].at - 0.3, 0.6, Easing.inOut(Easing.cubic));
  const cx = ((r[0] + r[2]) / 2) * s;
  const cy = top + ((r[1] + r[3]) / 2) * s;
  const Z = 1 + 1.2 * zin;
  return (
    <AbsoluteFill style={{background: '#000', opacity: k(t, from, 0.3), overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${(960 - cx) * zin}px, ${(540 - cy) * zin}px) scale(${Z})`, transformOrigin: `${cx}px ${cy}px`}}>
        <Img src={staticFile(`media/${img}`)} style={{position: 'absolute', left: 0, top, width: 1920}} />
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <defs>
            <mask id="spot">
              <rect width={1920} height={1080} fill="#fff" />
              {on > 0 && <rect x={r[0] * s - 6} y={top + r[1] * s - 6} width={(r[2] - r[0]) * s + 12} height={(r[3] - r[1]) * s + 12} rx={8} fill="#000" />}
            </mask>
          </defs>
          <rect width={1920} height={1080} fill={`rgba(0,0,0,${dim})`} mask="url(#spot)" />
          {on > 0 && <rect x={r[0] * s - 6} y={top + r[1] * s - 6} width={(r[2] - r[0]) * s + 12} height={(r[3] - r[1]) * s + 12} rx={8} fill="none" stroke="#ffd84d" strokeWidth={5} />}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───── 翻素材：原素材一条条全屏翻过去（像翻卡片），越翻越快 ─────
const FlipThrough: React.FC<{t: number; from: number; to: number; clips: {src: string; at: number; img?: boolean}[]; shutter?: boolean}> = ({t, from, to, clips, shutter}) => {
  if (t < from || t >= to) return null;
  const n = clips.length;
  const span = to - from;
  // 节奏前慢后快：第 i 张从 from + span * (i/n)^0.8 开始
  const starts = clips.map((_, i) => from + span * Math.pow(i / n, 0.8));
  const i = Math.max(0, starts.findIndex((st, j) => t >= st && t < (starts[j + 1] ?? to)));
  const c = clips[i];
  const st = starts[i];
  const e = k(t, st, 0.18, Easing.out(Easing.cubic));
  const flash = shutter ? 1 - k(t, st, 0.12) : 0;
  return (
    <Sequence from={F(st)} durationInFrames={F((starts[i + 1] ?? to) - st) + 1} layout="none">
      <AbsoluteFill style={{background: '#0c0b0a', perspective: 1600}}>
        <AbsoluteFill style={{transform: shutter ? `scale(${1.06 - 0.06 * e})` : `rotateY(${(1 - e) * -70}deg)`, transformOrigin: shutter ? '50% 50%' : '0% 50%'}}>
          {c.img ? (
            <Img src={staticFile(`media/${c.src}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          ) : (
            <OffthreadVideo src={staticFile(`media/${c.src}`)} startFrom={F(c.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          )}
        </AbsoluteFill>
        {shutter && (
          <>
            {/* 取景框四角 */}
            {[[60, 60, 1, 1], [1860, 60, -1, 1], [60, 1020, 1, -1], [1860, 1020, -1, -1]].map(([x, y, sx, sy], j) => (
              <div key={j} style={{position: 'absolute', left: sx > 0 ? x : x - 90, top: sy > 0 ? y : y - 90, width: 90, height: 90, borderLeft: sx > 0 ? '6px solid #fff' : undefined, borderRight: sx < 0 ? '6px solid #fff' : undefined, borderTop: sy > 0 ? '6px solid #fff' : undefined, borderBottom: sy < 0 ? '6px solid #fff' : undefined}} />
            ))}
            <AbsoluteFill style={{background: '#fff', opacity: flash * 0.85}} />
          </>
        )}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 「根据整体节奏…快进…切屏」：节拍时间线（真实数据：成片的剪辑点 + 配乐波形 + 节拍）─────
const BeatTimeline: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const B = beat as {segs: [number, number][]; env: number[]; beats: number[]};
  const T0 = 6.7;
  const T1 = 14.1;
  const span = to - from - 0.4;
  const pt = T0 + (T1 - T0) * Math.min(1, Math.max(0, (t - from - 0.2) / span)); // 播放头在成片里的时间
  const X0 = 80;
  const X1 = 1840;
  const xOf = (tt: number) => X0 + ((tt - T0) / (T1 - T0)) * (X1 - X0);
  const e = k(t, from, 0.4);
  const cur = B.segs.findIndex(([a, b]) => pt >= a && pt < b);
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#0d0b10', opacity: e}}>
        {/* 上：成片本身，按时间线速度快进播放 */}
        <div style={{position: 'absolute', left: 960 - 400, top: 40, width: 800, height: 450, borderRadius: 14, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
          <OffthreadVideo src={staticFile('media/gta.mp4')} startFrom={F(T0)} playbackRate={(T1 - T0) / span} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...noTags('gta.mp4')}} />
        </div>
        {/* 中：每一刀一格缩略图，宽度 = 这一刀的时长，越往后越密 */}
        {B.segs.map(([a, b], i) => {
          const d = k(t, from + 0.15 + i * 0.03, 0.3);
          const on = i === cur;
          return (
            <div key={i} style={{position: 'absolute', left: xOf(a) + 1, top: 560, width: xOf(b) - xOf(a) - 2, height: 130, overflow: 'hidden', borderRadius: 4, opacity: d * (on ? 1 : 0.55), outline: on ? '4px solid #ff5fa2' : 'none', transform: `translateY(${(1 - d) * 30}px) scaleY(${on ? 1.12 : 1})`}}>
              <Img src={staticFile(`media/bt_${String(i).padStart(2, '0')}.jpg`)} style={{width: 230, height: 130, objectFit: 'cover', marginLeft: -(230 - (xOf(b) - xOf(a))) / 2}} />
            </div>
          );
        })}
        {/* 下：配乐波形 + 节拍点 */}
        {B.env.map((v, i) => {
          const tt = T0 + i / 30;
          const past = tt <= pt;
          return <div key={i} style={{position: 'absolute', left: xOf(tt), top: 800 - v * 70, width: 5, height: v * 140 + 4, borderRadius: 3, background: past ? '#ffb35c' : 'rgba(255,255,255,0.22)'}} />;
        })}
        {B.beats.map((bt, i) => {
          const hit = pt >= bt ? Math.max(0, 1 - (pt - bt) / 0.35) : 0;
          return <div key={i} style={{position: 'absolute', left: xOf(bt) - 7, top: 892, width: 14, height: 14, borderRadius: 7, background: pt >= bt ? '#ff5fa2' : 'rgba(255,255,255,0.3)', transform: `scale(${1 + hit * 1.2})`}} />;
        })}
        {/* 播放头 */}
        <div style={{position: 'absolute', left: xOf(pt) - 2, top: 540, width: 4, height: 380, background: '#fff', boxShadow: '0 0 16px #fff'}} />
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 匹配剪辑：1971 老招牌 → 推到跟今天那块招牌严丝合缝 → 拉开露出今天排队的人 ─────
const MatchCut: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const CUT = from + 1.0;
  const A: R = [100, 350, 1900, 530]; // 1971 帧里招牌的位置
  const Bz: R = [610, 470, 1290, 578]; // 今天这帧里招牌的位置
  const S0 = (A[2] - A[0]) / (Bz[2] - Bz[0]); // 今天这帧放大到招牌和 1971 一样大
  const z = k(t, CUT + 0.25, 1.5, Easing.inOut(Easing.cubic));
  const S = S0 + (1 - S0) * z;
  const bcx = (Bz[0] + Bz[2]) / 2;
  const bcy = (Bz[1] + Bz[3]) / 2;
  const acx = (A[0] + A[2]) / 2;
  const acy = (A[1] + A[3]) / 2;
  const tx = (acx - bcx * S0) * (1 - z) + 0 * z;
  const ty = (acy - bcy * S0) * (1 - z) + 0 * z;
  const draw = k(t, from + 0.2, 0.6, Easing.inOut(Easing.quad));
  const after = t >= CUT;
  // 框跟着招牌走
  const fr: R = after ? [Bz[0] * S + tx, Bz[1] * S + ty, Bz[2] * S + tx, Bz[3] * S + ty] : A;
  const year = after ? Math.round(1971 + (2026 - 1971) * k(t, CUT, 1.4, Easing.out(Easing.cubic))) : 1971;
  const flash = after ? 1 - k(t, CUT, 0.2) : 0;
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
        {!after ? (
          <OffthreadVideo src={staticFile('media/sb_h06.mp4')} startFrom={F(0.3)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.1)'}} />
        ) : (
          <Sequence from={F(CUT - from)} layout="none">
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${S})`, transformOrigin: '0 0'}}>
              <OffthreadVideo src={staticFile('media/sb_n1.mp4')} startFrom={F(0.5)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
          </Sequence>
        )}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <rect x={fr[0] - 10} y={fr[1] - 10} width={fr[2] - fr[0] + 20} height={fr[3] - fr[1] + 20} rx={6} fill="none" stroke="#fff" strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={1 - k(t, CUT + 1.6, 0.4)} />
        </svg>
        <AbsoluteFill style={{background: '#fff', opacity: flash * 0.8}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 130, color: '#fff', textShadow: '0 4px 30px rgba(0,0,0,0.6)', letterSpacing: 4}}>{year}</div>
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 「主色调、字体跟网站一致」：取色器在官网上吸色 → 色块飞出来 → 官网同款字体 ─────
const Eyedropper: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  // 官网截图 2880 宽，左侧 60% 区域显示；采样点（截图像素）+ 代码里写的色值
  const SH = 2880;
  const sc = 1150 / SH;
  const picks = [
    {at: from + 0.3, p: [1500, 330], hex: '#1C3D38', name: '墨绿'},
    {at: from + 0.75, p: [348, 1004], hex: '#B8F2D9', name: '薄荷'},
    {at: from + 1.2, p: [2000, 1700], hex: '#113C35', name: '深字'},
  ];
  const fontIn = k(t, from + 1.7, 0.5);
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#f4f8f5'}}>
        <style>{`@font-face{font-family:StudioDisplay;src:url(${staticFile('studio-display.woff2')}) format('woff2');}`}</style>
        <div style={{position: 'absolute', left: 60, top: 150, width: 1150, height: 720, overflow: 'hidden', borderRadius: 16, boxShadow: '0 30px 70px rgba(17,60,53,0.3)'}}>
          <Img src={staticFile('media/sjpai_home.png')} style={{width: 1150}} />
          {picks.map((q, i) => {
            const d = k(t, q.at, 0.3, Easing.out(Easing.back(1.8)));
            if (d <= 0) return null;
            return (
              <div key={i} style={{position: 'absolute', left: q.p[0] * sc - 34, top: q.p[1] * sc - 34, width: 68, height: 68, borderRadius: 34, border: '5px solid #fff', background: q.hex, boxShadow: '0 6px 20px rgba(0,0,0,0.4)', transform: `scale(${d})`}} />
            );
          })}
        </div>
        {picks.map((q, i) => {
          const fly = k(t, q.at + 0.25, 0.45, Easing.inOut(Easing.cubic));
          if (fly <= 0) return null;
          const x0 = 60 + q.p[0] * sc;
          const y0 = 150 + q.p[1] * sc;
          const x1 = 1290;
          const y1 = 170 + i * 150;
          return (
            <div key={i} style={{position: 'absolute', left: x0 + (x1 - x0) * fly, top: y0 + (y1 - y0) * fly, display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 110, height: 110, borderRadius: 22, background: q.hex, border: '4px solid #fff', boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}} />
              <div style={{opacity: fly, fontFamily: 'Menlo, monospace', fontSize: 40, fontWeight: 700, color: '#113c35'}}>
                {q.hex}
                <div style={{fontFamily: FONT, fontSize: 28, color: '#5a7a72'}}>{q.name}</div>
              </div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 1290, top: 650, opacity: fontIn, transform: `translateY(${(1 - fontIn) * 30}px)`}}>
          <div style={{fontFamily: 'StudioDisplay, "Songti SC", serif', fontSize: 78, color: '#113c35', letterSpacing: 4, whiteSpace: 'nowrap'}}>让生意，被看见</div>
          <div style={{fontFamily: 'Menlo, monospace', fontSize: 28, color: '#5a7a72', marginTop: 8}}>StudioDisplay · 官网同款字体</div>
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 配乐：GTA 配乐 + 用户自己的背景音樂.mp3 按段落来回切（2026-11-19 用户）─────
// 每块从小节重拍切进去，交界处 0.7s 交叉淡化；GTA 块的起点跟画面里的 GTA 成片同步
const BGM: {from: number; to: number; src: string; at: number; gain: number}[] = [
  {from: 0, to: 11, src: 'bgm_gta.wav', at: INTRO, gain: 1}, // 接着片头那条配乐往下放，不重开
  {from: 11, to: 24.33, src: 'bgm_gta.wav', at: 3.69, gain: 1}, // 原曲快到尾了，人开口后从 B 段（快切段）重新接上
  {from: 24.33, to: 88.92, src: 'bgm_user.wav', at: 16.788, gain: 0.8}, // 剧本 + 找素材：从用户那首主段的小节重拍切进
  {from: 88.92, to: 100.81, src: 'bgm_gta.wav', at: 11.8, gain: 1}, // 闪屏 + 节拍时间线：和画面里那段 GTA 成片原曲同步
  {from: 100.81, to: 196.43, src: 'bgm_user.wav', at: 30.79, gain: 0.8}, // 星巴克 + 商家拍
  {from: 196.43, to: EP_END, src: 'bgm_gta.wav', at: 0.5, gain: 1}, // 算账到结尾：VICE 那一下重拍落在 211.03「一两块钱」四宫格
];
// 整体音量：人说话时压到 0.075，纯画面段抬起来
// 2026-11-19：人声已标准化到 -17 LUFS（原来只有 -32），音乐跟着重配——说话时压在人声下面约 15 dB
const LV: [number, number][] = [
  [0, 0.8], [0.35, 0.14], [2.85, 0.14], [3.1, 0.2], [10, 0.2], [10.8, 0.135], [15.1, 0.135], [15.4, 0.25], [18.7, 0.25], [19.1, 0.135],
  [47.53, 0.135], [47.93, 0.2], [51.43, 0.2], [51.83, 0.135], [65.67, 0.135], [66.07, 0.2], [69.17, 0.2], [69.87, 0.135],
  [88.53, 0.135], [89.07, 0.38], [92.07, 0.38], [92.47, 0.27], [97.77, 0.27], [98.17, 0.22], [99.67, 0.22], [101.24, 0.135],
  [158.69, 0.135], [159.29, 0.2], [164.89, 0.2], [165.29, 0.135],
  [210.68, 0.135], [211.03, 0.36], [213.68, 0.36], [214.28, 0.135], [216.18, 0.135], [216.68, 0.36], [217.18, 0.36], [EP_END, 0],
];
const level = (t: number) => interpolate(t, LV.map((x) => x[0]), LV.map((x) => x[1]), clamp);
const XF = 0.35;
const Music: React.FC = () => (
  <>
    {BGM.map((b, i) => {
      const s0 = Math.max(0, b.from - XF);
      const s1 = Math.min(EP_END, b.to + XF);
      return (
        <Sequence key={i} from={F(s0)} durationInFrames={F(s1 - s0)} layout="none">
          <Audio
            src={staticFile(b.src)}
            startFrom={F(b.at - (b.from - s0))}
            volume={(f) => {
              const t = s0 + f / 30;
              const fin = i === 0 ? 1 : interpolate(t, [b.from - XF, b.from + XF], [0, 1], clamp);
              const fout = i === BGM.length - 1 ? 1 : interpolate(t, [b.to - XF, b.to + XF], [1, 0], clamp);
              return b.gain * level(t) * fin * fout;
            }}
          />
        </Sequence>
      );
    })}
  </>
);

// ───── 「一周 20 支、一个月 100 支」：小视频墙真的铺满 20 格，再挤成 100 格 ─────
const CountWall: React.FC<{t: number; from: number; mid: number; to: number}> = ({t, from, mid, to}) => {
  if (t < from || t >= to) return null;
  const phase2 = t >= mid;
  const n = phase2 ? 100 : 20;
  const cols = phase2 ? 10 : 5;
  const rows = n / cols;
  const G = phase2 ? 6 : 12;
  const W = (1920 - 80 - G * (cols - 1)) / cols;
  const H = Math.min(W * 9 / 16, (1080 - 220 - G * (rows - 1)) / rows);
  const top = 200;
  const start = phase2 ? mid : from;
  const span = phase2 ? 1.1 : 1.3;
  const shown = phase2 ? 20 + Math.floor(80 * k(t, start, span, Easing.in(Easing.quad))) : Math.floor(20 * k(t, start, span, Easing.linear));
  const pulse = 1 - k(t, start, 0.3);
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      {Array.from({length: n}).map((_, i) => {
        if (i >= Math.max(shown, phase2 ? 20 : 0)) return null;
        const c = i % cols;
        const r = Math.floor(i / cols);
        const pop = phase2 && i >= 20 ? k(t, start + (i - 20) / 80 * span, 0.15) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: 40 + c * (W + G), top: top + r * (H + G), width: W, height: H, borderRadius: phase2 ? 4 : 10, overflow: 'hidden', transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop}}>
            <Img src={staticFile(`media/wt_${String(i % 24).padStart(2, '0')}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontFamily: '"DIN Condensed", "Avenir Next Condensed", Impact, sans-serif', fontSize: 130, fontWeight: 900, color: '#fff', lineHeight: 1, transform: `scale(${1 + 0.12 * pulse})`}}>
        <span style={{color: ACC}}>{Math.max(shown, phase2 ? 20 : 0)}</span>
        <span style={{fontFamily: FONT, fontSize: 56, fontWeight: 800, marginLeft: 16}}>{phase2 ? '支 / 月' : '支 / 周'}</span>
      </div>
    </AbsoluteFill>
  );
};

// ───── 结尾：四支片子高光快闪 → 「全程用 Claude 剪辑」───────
const OUTRO_CLIPS: [string, number][] = [['gta.mp4', 6.9], ['sbux.mp4', 34.3], ['apec.mp4', 19.4], ['sjpai.mp4', 5.2], ['gta_raw3.mp4', 49.5], ['sbux.mp4', 10.3], ['apec.mp4', 44.2], ['sjpai.mp4', 21.2]];
const Outro: React.FC<{t: number; from: number; card: number}> = ({t, from, card}) => {
  if (t < from) return null;
  const step = (card - from) / OUTRO_CLIPS.length;
  if (t < card) {
    const i = Math.min(OUTRO_CLIPS.length - 1, Math.floor((t - from) / step));
    const [src, at] = OUTRO_CLIPS[i];
    const st = from + i * step;
    return (
      <Sequence from={F(st)} durationInFrames={Math.max(1, F(st + step) - F(st))} layout="none">
        <AbsoluteFill style={{background: '#000', transform: `scale(${1.08 - 0.08 * k(t, st, step)})`}}>
          <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(at)} muted style={{width: '100%', height: '100%', objectFit: 'cover', ...noTags(src), ...(src === 'gta_raw3.mp4' ? {transform: 'scale(1.14)'} : {})}} />
        </AbsoluteFill>
      </Sequence>
    );
  }
  const e = k(t, card, 0.35, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill style={{background: '#0c0b0a', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${0.8 + 0.2 * e})`, opacity: e}}>
        <div style={{transform: `rotate(${(t - card) * 90}deg)`, display: 'flex'}}>
          <svg width={120} height={120} viewBox="-50 -50 100 100">
            {Array.from({length: 8}).map((_, j) => (
              <line key={j} x1={0} y1={0} x2={0} y2={-44} stroke={ACC} strokeWidth={11} strokeLinecap="round" transform={`rotate(${j * 45 + (j % 2) * 8})`} />
            ))}
          </svg>
        </div>
        <div style={{fontFamily: FONT, fontSize: 110, fontWeight: 900, color: '#fff', letterSpacing: 6}}>
          全程用 <span style={{color: ACC}}>Claude</span> 剪辑
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───── 「做对比 → 做拼接」：1971 和今天左右并排，两块招牌同时框住，然后合成一刀 ─────
const CompareJoin: React.FC<{t: number; from: number; join: number; to: number}> = ({t, from, join, to}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.35);
  const j = k(t, join, 0.7, Easing.inOut(Easing.cubic));
  const W = 900;
  const H = 506;
  const sc = W / 1920;
  const A: R = [100, 350, 1900, 530];
  const B: R = [610, 470, 1290, 578];
  const br = k(t, from + 0.35, 0.35);
  const box = (src: string, at: number, left: number, sign: R, bw: boolean, op: number, grow: number) => {
    const w = W + (1920 - W) * grow;
    const h = H + (1080 - H) * grow;
    const x = left + (0 - left) * grow;
    const y = 287 + (0 - 287) * grow;
    const s2 = w / 1920;
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 16 * (1 - grow), overflow: 'hidden', opacity: op, boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
        <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(at)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: bw ? 'grayscale(1) contrast(1.1)' : undefined}} />
        {grow < 0.5 && <Mark kind="bracket" x={sign[0] * s2} y={sign[1] * s2} w={(sign[2] - sign[0]) * s2} h={(sign[3] - sign[1]) * s2} d={br} o={k(t, join - 0.1, 0.2)} />}
      </div>
    );
  };
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#121110', opacity: e}}>
        {box('sb_h06.mp4', 0.3, 50 + 430 * j, A, true, 1 - j, 0)}
        {box('sb_n1.mp4', 0.5, 970 - 430 * j, B, false, 1, j)}
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: SERIF, fontSize: 64, fontWeight: 700, color: '#f6efe6', opacity: 1 - j}}>
          1971 <span style={{color: ACC}}>⇄</span> 今天
        </div>
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 「把网站每一页都截取下来，做成一个个镜头」：剪辑时间线式的胶片传送带（用户 2026-11-20）─────
// 下：带齿孔的胶片带往左走，每格是官网一张图，上面标时间码；中间红色扫描线，每格经过时闪一下 = 截下来
// 上：监视器显示刚截下的那一格
const CONV_IMGS = ['hero-baker', 'scene-food', 'shoot-script', 'hero-barista', 'florist', 'scene-retail', 'shoot-select', 'beauty', 'tool-presenter', 'product-shoot', 'education', 'shoot-finish', 'service'];
const PhotoText: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const FW = 300;
  const FH = 170;
  const GAP = 22;
  const PITCH = FW + GAP;
  const SPEED = 820; // px/s
  const SCAN = 960;
  const y0 = 690;
  const u = t - from;
  const off = 1300 - u * SPEED; // 第 0 格左边缘的位置
  // 当前在扫描线下的格子
  const cur = Math.floor((SCAN - off) / PITCH);
  const curIdx = Math.max(0, Math.min(CONV_IMGS.length - 1, cur));
  const inFrame = (SCAN - off) - cur * PITCH; // 扫描线在这一格里的位置
  const e = k(t, from, 0.35);
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#121110', opacity: e}}>
        {/* 监视器 */}
        <div style={{position: 'absolute', left: 960 - 420, top: 50, width: 840, height: 472, borderRadius: 12, overflow: 'hidden', border: '3px solid #2c2a28', background: '#000', boxShadow: '0 20px 60px rgba(0,0,0,0.6)'}}>
          {cur >= 0 && <Img src={staticFile(`media/site_${CONV_IMGS[curIdx]}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
          <div style={{position: 'absolute', left: 16, top: 12, fontFamily: 'Menlo, monospace', fontSize: 22, color: '#ff5f57'}}>● REC</div>
          <div style={{position: 'absolute', right: 16, top: 12, fontFamily: 'Menlo, monospace', fontSize: 22, color: '#ddd'}}>{`00:00:${String(Math.max(0, cur) * 2).padStart(2, '0')}:00`}</div>
        </div>
        {/* 时间刻度 */}
        {Array.from({length: 40}).map((_, i) => {
          const x = ((off % 80) + 80) % 80 + i * 80 - 80;
          return <div key={i} style={{position: 'absolute', left: x, top: y0 - 46, width: 2, height: i % 4 === 0 ? 18 : 9, background: 'rgba(255,255,255,0.35)'}} />;
        })}
        {/* 胶片带底 + 齿孔 */}
        <div style={{position: 'absolute', left: 0, right: 0, top: y0 - 26, height: FH + 52, background: '#050505', borderTop: '2px solid #2c2a28', borderBottom: '2px solid #2c2a28'}} />
        {Array.from({length: 70}).map((_, i) => {
          const x = ((off % 30) + 30) % 30 + i * 30 - 30;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: x, top: y0 - 18, width: 14, height: 10, borderRadius: 2, background: '#2a2826'}} />
              <div style={{position: 'absolute', left: x, top: y0 + FH + 8, width: 14, height: 10, borderRadius: 2, background: '#2a2826'}} />
            </React.Fragment>
          );
        })}
        {/* 一格格镜头 */}
        {CONV_IMGS.map((img, i) => {
          const x = off + i * PITCH;
          if (x > 1920 || x + FW < 0) return null;
          const passed = SCAN > x + FW * 0.5;
          const flash = i === cur ? Math.max(0, 1 - Math.abs(inFrame - FW / 2) / 60) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y0, width: FW, height: FH, borderRadius: 6, overflow: 'hidden', outline: passed ? `3px solid ${ACC}` : '2px solid #3a3836'}}>
              <Img src={staticFile(`media/site_${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: passed ? undefined : 'grayscale(0.6) brightness(0.65)'}} />
              <AbsoluteFill style={{background: '#fff', opacity: flash * 0.7}} />
              <div style={{position: 'absolute', left: 8, bottom: 6, fontFamily: 'Menlo, monospace', fontSize: 16, color: '#fff', textShadow: '0 1px 3px #000'}}>{`镜头 ${String(i + 1).padStart(2, '0')}`}</div>
            </div>
          );
        })}
        {/* 扫描线 */}
        <div style={{position: 'absolute', left: SCAN - 2, top: y0 - 60, width: 4, height: FH + 100, background: '#ff3b30', boxShadow: '0 0 18px #ff3b30'}} />
        <div style={{position: 'absolute', left: SCAN - 12, top: y0 - 70, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: '16px solid #ff3b30'}} />
      </AbsoluteFill>
    </Sequence>
  );
};

// 人物推拉：说到「强在哪里」顶一下
const hostZoom = (t: number) => {
  if (t < 24.33) return 1 + 0.05 * k(t, 18.85, 4.4, Easing.inOut(Easing.quad)) + 0.1 * k(t, 23.3, 0.3, Easing.out(Easing.cubic));
  if (t < 27.93) return 1 + 0.05 * k(t, 24.33, 3.6, Easing.inOut(Easing.quad));
  if (t < 41.68) return 1 + 0.06 * k(t, 37.33, 4.3, Easing.inOut(Easing.quad)); // 「进入实际操作流程」
  if (t < 47.73) return 1 + 0.06 * k(t, 41.68, 6, Easing.inOut(Easing.quad)) + 0.06 * k(t, 47.03, 0.3); // 「非常让人头疼」顶一下
  if (t < 77.08) return 1;
  if (t < 85.72) return 1.12 - 0.12 * k(t, 77.08, 2.8, Easing.inOut(Easing.cubic)); // 「完全不用担心」：从近景慢慢松开
  if (t < 88.92) return 1 + 0.05 * k(t, 85.72, 2.8, Easing.inOut(Easing.quad));
  if (t < 122.57) return 1 + 0.12 * k(t, 110.91, 0.08) + 0.12 * k(t, 111.91, 0.08); // 「不仅仅…这么简单」：两级跳推
  if (t < 128.84) return 1 + 0.04 * k(t, 122.57, 6, Easing.inOut(Easing.quad));
  if (t < 158.89) return 1 + 0.3 * k(t, 153.59, 0.12, Easing.out(Easing.cubic)); // 「我是不知道的」：猛推到脸
  if (t < 165.09) return 1 + 0.04 * k(t, 158.89, 2.2, Easing.inOut(Easing.quad));
  if (t < 170.14) return 1 + 0.06 * k(t, 165.09, 4.8, Easing.inOut(Easing.quad));
  if (t < 196.43) return 1 + 0.03 * k(t, 170.14, 3, Easing.inOut(Easing.quad)) + 0.09 * k(t, 173.39, 0.15); // 「是你自己的产品」：变回彩色同时顶一下
  if (t < 213.78) return 1 + 0.05 * k(t, 196.43, 13, Easing.inOut(Easing.quad));
  return 1 + 0.08 * k(t, 213.78, 3.5, Easing.inOut(Easing.quad)) + 0.05 * k(t, 216.48, 0.3);
};

// ───── 字幕（按实际口播手校，简体）─────
const CAPS: [number, string, string[]][] = [
  [0.0, '这是我用 Claude 做出来的 GTA 6 宣传片', ['GTA 6']],
  [2.85, '同样的方法 我又做出了星巴克的宣传片', ['星巴克']],
  [5.89, '包括最近的 APEC 会议', ['APEC']],
  [8.15, '还有我们自己项目的宣传片', ['自己项目']],
  [10.22, '无需任何复杂的技巧与提示词', ['无需']],
  [12.85, '只要与 Claude 聊天 说出你的想法', ['Claude']],
  [15.25, '你就能复刻出这种同款的爆款视频', ['爆款视频']],
  [18.85, '今天我们就来看一下', []],
  [20.1, '用 Claude 做这种混剪宣传片', ['混剪']],
  [22.75, '它到底强在哪里', ['强在哪里']],
  [24.33, '首先 Claude 接到我们的指令之后', ['Claude']],
  [26.58, '会先帮我们去写一个剧本', ['剧本']],
  [28.38, '比如说哪段应该出什么样的画面', ['画面']],
  [31.23, '要配什么样的字幕', ['字幕']],
  [32.73, '再比如说视频的整体风格', ['整体风格']],
  [34.88, '还有视频的这些剪辑手法等等', ['剪辑手法']],
  [37.43, '有了这些剧本与方法之后', []],
  [39.13, '接下来就开始进入我们的实际操作流程', ['实际操作']],
  [41.68, '做剪辑的朋友呢都知道', []],
  [43.43, '做视频剪辑的时候 最重要的就是找素材', ['找素材']],
  [46.43, '这个非常让人头疼', ['头疼']],
  [47.73, '但是呢 我这个视频里的所有素材', ['所有素材']],
  [49.93, '都是 Claude 自己去帮我找的', ['Claude']],
  [51.58, '而且他还会主动避开那些有版权问题的素材', ['版权']],
  [55.18, '帮你找那些可以免费使用的', ['免费使用']],
  [57.52, '比如说 GTA 6 里边的所有视频', ['GTA 6']],
  [59.72, '都是 Claude 从官方视频里扒取出来的', ['官方视频']],
  [62.42, '再比如说星巴克这里的历史视频', ['历史视频']],
  [65.82, '这些都是 Claude 在网上逐一去寻找', ['逐一']],
  [68.32, '最后拼接起来的', ['拼接']],
  [69.65, '最让我惊讶的是 有关于 APEC 今天会议的', ['APEC']],
  [73.18, '他竟然抓取到了今天实时会议的一些照片与素材', ['实时']],
  [77.08, '所以在素材抓取方面 你是完全不用担心的', ['不用担心']],
  [80.22, 'Claude 给我一种感觉', []],
  [81.47, '就像是一个人 一个剪辑师', ['剪辑师']],
  [83.52, '他真的是在帮我去挑素材', ['挑素材']],
  [85.72, '然后我们看一下在剪辑手法方面的作用', ['剪辑手法']],
  [88.92, '在 GTA 6 视频中 有一段炫酷的闪屏效果', ['闪屏效果']],
  [92.22, '这个是 Claude 根据视频的整体节奏', ['整体节奏']],
  [94.72, '在原有的素材基础上', []],
  [96.62, '进行快进 然后切屏等做出来的效果', ['快进', '切屏']],
  [100.81, '再比如说 在星巴克的历史介绍部分', ['星巴克']],
  [103.99, 'Claude 会把七十年代的视频自动做滤镜处理', ['滤镜处理']],
  [108.2, '就是做成这种怀旧的', ['怀旧']],
  [109.84, '而且不仅仅是加一个滤镜这么简单', []],
  [112.56, '老视频原本是四比三的画面', ['四比三']],
  [114.66, 'Claude 会自动把它进行裁剪 做成全屏', ['全屏']],
  [118.01, '画面上原本带着字幕跟水印', ['水印']],
  [120.67, 'Claude 都会想办法帮你规避掉', ['规避掉']],
  [122.57, '还有一些剪辑的小细节', []],
  [124.39, '你看完之后就会发现', []],
  [125.64, 'Claude 的审美真的是跟人一样有思想', ['审美']],
  [128.84, '比如说历史讲到 1983 年', ['1983 年']],
  [131.24, '舒尔茨走进米兰咖啡馆这一幕', ['米兰咖啡馆']],
  [133.54, '视频一下子从黑白变成了彩色', ['彩色']],
  [136.14, '这是因为星巴克在 1983 年才真正意义上诞生', ['诞生']],
  [139.79, '再看一下视频中 1971 年的那块黑白老招牌', ['1971 年']],
  [143.61, '然后下一秒就切换成了同一家店门口', ['同一家店']],
  [146.81, '人山人海的排队', []],
  [148.21, '然后还有一行小字', ['一行小字']],
  [149.91, '标志着同一家店 1971 年到今天', ['1971 年到今天']],
  [152.29, '其实关于上面这两个梗 我是不知道的', ['不知道']],
  [155.09, '而且这种剪辑手法 它其实叫做匹配剪辑', ['匹配剪辑']],
  [158.89, '之前做这种匹配剪辑', []],
  [160.99, '就需要剪辑师去翻素材 然后做对比 做拼接', ['翻素材']],
  [165.09, '但是在今天 Claude 能直接在你不知道的情况下', ['Claude']],
  [168.89, '帮你全部改完', ['全部改完']],
  [170.14, '那如果说你想做的视频呢', []],
  [172.04, '不是这种火爆全球的 是你自己的产品', ['自己的产品']],
  [174.47, '这个时候呢 我们也可以举个例子给大家看一下', []],
  [177.07, '就是我们自己的项目 商家拍', ['商家拍']],
  [179.9, '我就直接丢给他一个网站', ['网站']],
  [181.81, '然后 Claude 就会把你网站的每一页都截取下来', ['每一页']],
  [185.75, '然后做成一个个镜头 拼接到一起', ['一个个镜头']],
  [188.15, '整个视频的主色调 包括字体', ['主色调', '字体']],
  [191.25, '都会跟你网站保持一致', ['保持一致']],
  [192.95, '看起来就跟我们自己做的一样', []],
  [194.95, '而且效果非常棒', ['非常棒']],
  [196.43, '最后呢 我们算一下做视频的费用', ['费用']],
  [199.03, '做这样的一个视频 花掉了我周额度的 5%', ['5%']],
  [202.43, '那么一周大概可以做 20 个视频', ['20 个']],
  [205, '一个月大概可以做 100 个视频', ['100 个']],
  [207.43, '而这所有的费用加起来 一个月大概是一百多人民币', ['一百多']],
  [211.03, '整体算下来 一个视频大概就是一两块钱', ['一两块钱']],
  [213.78, '所以说这么强的剪辑技术', []],
  [216.03, '大家可以赶紧去学习一下吧', ['赶紧去学习']],
  [217.7, '', []],
];
export const Captions: React.FC<{t: number; vert?: boolean}> = ({t, vert}) => {
  const i = CAPS.findIndex((c, n) => t >= c[0] && t < (CAPS[n + 1]?.[0] ?? 999));
  if (i < 0 || !CAPS[i][1]) return null;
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
      <div style={{fontFamily: FONT, fontSize: vert ? 64 : 58, fontWeight: 900, color: '#fff', padding: '8px 28px', borderRadius: 14, background: vert ? 'transparent' : 'rgba(12,10,9,0.55)', textShadow: '0 2px 0 rgba(0,0,0,0.5)', whiteSpace: vert ? 'normal' : 'nowrap', maxWidth: vert ? 980 : undefined, textAlign: 'center'}}>{parts}</div>
    </div>
  );
};

export const Ep: React.FC<{noCaps?: boolean}> = ({noCaps}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const fx = hostFx(t);
  const pf = pageFlip(t);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('narration.wav')} />
      <Music />
      <AbsoluteFill style={{perspective: 2200, background: '#0c0b0a'}}>
        <AbsoluteFill style={{transform: `scale(${pf.sc}) rotateY(${pf.rot}deg)`, transformOrigin: '50% 50%'}}>
          <AbsoluteFill style={{transform: `translate(${fx.dx}px, ${fx.dy}px) scale(${hostZoom(t)})`, transformOrigin: '53% 38%', filter: fx.filter || undefined}}>
            <OffthreadVideo src={staticFile('media/host.mp4')} muted style={{width: '100%', height: '100%'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: '#000', opacity: pf.shade}} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Vignette t={t} from={46.43} to={47.73} />
      <FilmGrain t={t} from={172.04} to={173.39} />
      <Stamp t={t} at={12.15} out={12.85} lines={['无需技巧', '无需提示词']} />
      <NumberStack t={t} />
      <BehindWord t={t} at={13.3} out={15} text="Claude" />
      <Footage t={t} />
      <Grid t={t} from={15.25} to={18.85} hit={17.32} />
      <DocCam t={t} from={27.93} to={37.38} />
      <Marquee t={t} from={47.73} to={51.58} rows={[
        [{src: 'gta_raw.mp4', at: 36}, {src: 'sb_yz6o31J-eUk.mp4', at: 11}, {src: 'ap_usat.mp4', at: 200}, {src: 'gta_raw2.mp4', at: 30}, {src: 'sb_ap.mp4', at: 55}, {src: 'ap_1kM-RmRmRZE.mp4', at: 40}, {src: 'gta_raw3.mp4', at: 60}],
        [{src: 'sb_BbT3H-L3gEA.mp4', at: 8}, {src: 'gta_raw3.mp4', at: 40}, {src: 'ap_b0OFZYdAXEo.mp4', at: 30}, {src: 'sb_exUOXOilsaY.mp4', at: 12}, {src: 'gta_raw.mp4', at: 140}, {src: 'ap_AYAbWE9MyoU.mp4', at: 20}, {src: 'sb_zCdLwl20MSU.mp4', at: 12}],
        [{src: 'ap_ya_3-4EYy-s.mp4', at: 10}, {src: 'gta_raw.mp4', at: 116}, {src: 'sb_pBatO5_-h08.mp4', at: 12}, {src: 'ap_usat.mp4', at: 226}, {src: 'gta_raw2.mp4', at: 60}, {src: 'sb_h02.mp4', at: 0}, {src: 'ap_1kM-RmRmRZE.mp4', at: 90}],
      ]} />
      <PageCam t={t} from={51.58} to={55.18} img="notes.png" w={2880} keys={[[51.58, [0, 0, 2880, 1620]], [51.93, [-100, -50, 2300, 1300]]]} marks={[{at: 52.43, r: [456, 493, 1415, 553], kind: 'spot', out: 53.18}, {at: 53.23, r: [1459, 493, 2127, 553], kind: 'spot', out: 53.98}, {at: 54.03, r: [456, 647, 1232, 707], kind: 'spot'}]} />
      <Pair t={t} from={59.72} to={62.42} a={{src: 'gta_raw.mp4', at: 116, label: '官方预告原片'}} b={{src: 'gta.mp4', at: 11, label: 'Claude 成片'}} />
      <Timeline t={t} from={65.82} to={69.65} collapse={68.32} nodes={[
        {year: '1971', src: 'sb_yz6o31J-eUk.mp4', at: 11},
        {year: '1983', src: 'sbux.mp4', at: 10.4},
        {year: '1992', src: 'sb_yz6o31J-eUk.mp4', at: 120},
        {year: '1999', src: 'sb_ap.mp4', at: 55},
        {year: '2026', src: 'sb_BbT3H-L3gEA.mp4', at: 20},
      ]} />
      <BeatTimeline t={t} from={92.22} to={97.97} />
      <Wipe t={t} from={104.64} to={109.84} src="sb_h02.mp4" at={0} go={105.14} />
      <PageCam t={t} from={179.9} to={181.81} img="sjpai_home.png" w={2880} bg="#1c3d38" keys={[[179.9, [0, 0, 2880, 1620]], [180.05, [0, 0, 2880, 1620]]]} marks={[]} />
      <PhotoText t={t} from={181.81} to={185.75} />
      <Eyedropper t={t} from={188.15} to={191.25} />
      <Pair t={t} from={191.25} to={192.95} a={{src: 'sjpai_home.png', at: 0, label: '商家拍官网', img: true}} b={{src: 'sjpai.mp4', at: 4.0, label: 'Claude 做的宣传片'}} />
      <PriceGrid t={t} from={211.03} to={213.78} tag={212.98} />
      <BehindWord t={t} at={126.24} out={128.44} text="审美" cut="cut5.webm" cutFrom={122.27} />
      <MatchCut t={t} from={155.09} to={158.89} />
      <CompareJoin t={t} from={163.3} join={164.25} to={165.09} />
      <Spotlight t={t} from={80.22} to={85.72} img="sheet_sb.jpg" iw={2400} ih={812} picks={[{at: 82.07, r: [1200, 0, 1440, 135]}, {at: 83.97, r: [2160, 135, 2400, 270]}, {at: 84.77, r: [1440, 540, 1680, 675]}]} />
      <LightLeak t={t} at={168.84} />
      <PageCam t={t} from={199.03} to={202.43} img="usage.png" w={1554} bg="#1f1f1f" keys={[[199.03, [0, -86, 1554, 789]], [199.38, [280, 60, 1570, 786]]]} marks={[{at: 200.68, r: [342, 236, 1528, 312], kind: 'bracket'}]} />
      <CountWall t={t} from={202.43} mid={205} to={207.43} />
      <Outro t={t} from={215.78} card={216.98} />
      <EndFade t={t} from={217.48} to={217.7} />
      <Chip t={t} />
      {!noCaps && <Captions t={t} />}
      {[2.85, 4.3, 5.89, 6.89, 8.15, 10.22].map((a) => (
        <Sfx key={a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.22} />
      ))}
      <Sfx at={12.15} file="slam.mp3" vol={0.32} />
      <Sfx at={13.3} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      {[15.25, 15.37, 15.49, 15.61].map((a) => (
        <Sfx key={a} at={a} file="pk-ui-pop.mp3" vol={0.2} />
      ))}
      <Sfx at={17.32} file="slam.mp3" vol={0.28} />
      <Sfx at={23.34} file="pk-scifi-hitech-bleep.mp3" vol={0.28} />
      <Sfx at={27.93} file="pk-paper-paper-slide.mp3" vol={0.3} />
      {[30.58, 32.03].map((a) => (
        <Sfx key={a} at={a} file="pk-ui-ui-click-tone.mp3" vol={0.24} />
      ))}
      {[34.03, 36.03, 36.48].map((a) => (
        <Sfx key={a} at={a} file="pk-paper-paper-slice-quick.mp3" vol={0.2} />
      ))}
      <Sfx at={37.13} file="pk-transition-wind-swoosh-short.mp3" vol={0.22} />
      <Sfx at={47.73} file="pk-transition-air-whoosh-powerful.mp3" vol={0.24} />
      {[52.43, 53.23, 54.03].map((a) => (
        <Sfx key={a} at={a} file="pk-transition-transition-soft.mp3" vol={0.2} />
      ))}
      {[51.58, 55.18, 57.52, 59.72, 62.42, 64.12, 65.82, 69.65, 73.18, 80.22].map((a) => (
        <Sfx key={'c' + a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      ))}
      <Sfx at={56.33} file="pk-camera-ui-zoom-in.mp3" vol={0.26} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={'s' + i} at={65.97 + i * 0.44} file="pk-counter-clock-tick-single.mp3" vol={0.26} />
      ))}
      <Sfx at={68.32} file="pk-impact-impact-deep-whoosh.mp3" vol={0.28} />
      {[82.07, 83.97, 84.77].map((a) => (
        <Sfx key={a} at={a} file="pk-mech-lock-quick.mp3" vol={0.3} />
      ))}
      <Sfx at={81.87} file="pk-transition-transition-soft.mp3" vol={0.2} />
      {[88.92, 92.22, 97.97, 100.81, 104.64, 112.56, 118.01].map((a) => (
        <Sfx key={'d' + a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      ))}
      <Sfx at={92.42} file="pk-data-data-load-os.mp3" vol={0.2} />
      <Sfx at={105.14} file="pk-transition-sweep-scifi-fast.mp3" vol={0.24} />
      <Sfx at={113.61} file="pk-ui-ui-click-tone.mp3" vol={0.26} />
      <Sfx at={115.41} file="pk-camera-ui-zoom-in.mp3" vol={0.28} />
      <Sfx at={117.01} file="pk-camera-camera-lens-shutter.mp3" vol={0.26} />
      <Sfx at={120.07} file="pk-ui-ui-click-tone.mp3" vol={0.24} />
      <Sfx at={121.17} file="pk-camera-ui-zoom-in.mp3" vol={0.28} />
      <Sfx at={126.24} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      {[128.84, 139.79, 143.61, 152.29, 155.09, 158.89, 165.09].map((a) => (
        <Sfx key={'f' + a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      ))}
      <Sfx at={136.14} file="pk-transition-transition-soft.mp3" vol={0.26} />
      <Sfx at={149.11} file="pk-camera-ui-zoom-in.mp3" vol={0.26} />
      {Array.from({length: 12}).map((_, i) => (
        i === 0 ? <Sfx key="g0" at={161.1} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} /> : i === 1 ? <Sfx key="g1" at={163.3} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} /> : i === 2 ? <Sfx key="g2" at={163.7} file="pk-ui-ui-click-tone.mp3" vol={0.22} /> : i === 3 ? <Sfx key="g3" at={164.25} file="pk-impact-hit-fast-exciting.mp3" vol={0.24} /> : null
      ))}
      <Sfx at={199.03} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      <Sfx at={200.68} file="pk-ui-ui-click-tone.mp3" vol={0.24} />
      {Array.from({length: 10}).map((_, i) => (
        <Sfx key={'cw' + i} at={202.48 + i * 0.13} file="pk-ui-pop.mp3" vol={0.12} />
      ))}
      <Sfx at={205} file="pk-data-data-load-os.mp3" vol={0.24} />
      <Sfx at={207.78} file="pk-data-data-load-os.mp3" vol={0.2} />
      {Array.from({length: 8}).map((_, i) => (
        <Sfx key={'o' + i} at={215.78 + i * 0.15} file="pk-transition-wind-swoosh-short.mp3" vol={0.12} />
      ))}
      <Sfx at={216.98} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      <Sfx at={211.03} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      {[212.98, 213.12, 213.26, 213.4].map((a) => (
        <Sfx key={'p' + a} at={a} file="slam.mp3" vol={0.18} />
      ))}
      <Sfx at={213.78} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      <Sfx at={172.04} file="pk-camera-camera-lens-shutter.mp3" vol={0.24} />
      <Sfx at={173.39} file="pk-impact-hit-fast-exciting.mp3" vol={0.26} />
      {[177.07, 179.9, 185.75, 188.15, 191.25, 192.95].map((a) => (
        <Sfx key={'h' + a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.2} />
      ))}
      <Sfx at={180.05} file="pk-camera-click-camera.mp3" vol={0.28} />
      {Array.from({length: 13}).map((_, i) => (
        <Sfx key={'k' + i} at={181.81 + (1300 + i * 322 + 150 - 960) / 820} file="pk-camera-camera-lens-shutter.mp3" vol={0.14} />
      ))}
      {[188.45, 188.9, 189.35].map((a) => (
        <Sfx key={a} at={a} file="pk-ui-pop.mp3" vol={0.22} />
      ))}
      <Sfx at={189.85} file="pk-text-typewriter-hit-soft.mp3" vol={0.22} />
      <Sfx at={156.19} file="pk-impact-hit-fast-exciting.mp3" vol={0.26} />
      <Sfx at={41.03} file="pk-paper-paper-slide.mp3" vol={0.32} />
      <Sfx at={47.03} file="pk-impact-impact-deep-whoosh.mp3" vol={0.26} />
      <Sfx at={88.43} file="pk-transition-air-whoosh-powerful.mp3" vol={0.28} />
      <Sfx at={110.91} file="pk-camera-ui-zoom-in.mp3" vol={0.22} />
      <Sfx at={111.91} file="pk-camera-ui-zoom-in.mp3" vol={0.24} />
      <Sfx at={153.59} file="scratch.mp3" vol={0.3} />
      <Sfx at={168.84} file="ding.mp3" vol={0.26} />
    </AbsoluteFill>
  );
};

// ───── 成片：先放 GTA6 成片开头（R 星片头 + 原声），再接口播 ─────
export const FULL_END = EP_END + INTRO;
export const Full: React.FC<{noCaps?: boolean}> = ({noCaps}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {INTRO_PIECES.map((pc, i) => {
      const st = INTRO_PIECES.slice(0, i).reduce((a, p) => a + p.dur, 0);
      return (
        <Sequence key={i} from={F(st)} durationInFrames={F(st + pc.dur) - F(st)}>
          <OffthreadVideo src={staticFile(`media/${pc.src ?? 'gta.mp4'}`)} startFrom={F(pc.at)} playbackRate={pc.rate ?? 1} muted={i > 0} volume={0.9} style={{width: '100%', height: '100%', objectFit: 'cover', ...(pc.src ? {transform: 'scale(1.14)'} : pc.tags ? {} : noTags('gta.mp4')), filter: pc.dim ? 'brightness(0.85)' : undefined}} />
        </Sequence>
      );
    })}
    {/* R 标之后接配乐：从 2.786 接着往下放（成片的配乐本来就是从 0 起和画面同步的，接上不跳） */}
    <Sequence from={F(INTRO_PIECES[0].dur)} durationInFrames={F(INTRO) - F(INTRO_PIECES[0].dur) + 12}>
      <Audio src={staticFile('bgm_gta.wav')} startFrom={F(INTRO_PIECES[0].dur)} volume={(f) => interpolate(f, [0, 3, F(INTRO) - F(INTRO_PIECES[0].dur), F(INTRO) - F(INTRO_PIECES[0].dur) + 12], [0.6, 0.8, 0.8, 0], clamp)} />
    </Sequence>
    <Sequence from={F(INTRO)}>
      <Ep noCaps={noCaps} />
    </Sequence>
  </AbsoluteFill>
);
