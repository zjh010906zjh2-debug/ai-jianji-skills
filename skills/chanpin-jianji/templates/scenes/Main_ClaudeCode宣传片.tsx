// Claude Code · 30 秒宣傳片（video-shotcraft 自主自由創作）
// 視覺從產品本身取：官方片尾的米色底 #f0eee6、陶土橙 ✻、襯線字標；終端是暖石墨暗場。
// 段位（promo-energy-arc）：① 品牌開場 → ② 單主角（官方終端歡迎畫面）→ ③ 終端 3D 三步 → 呼吸字卡 → ④ 真實素材合影 → ⑤ 官方字標收尾
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BrandInkOpen} from './demos/typography/brand-ink-open/BrandInkOpen';
import {Terminal3D} from './demos/camera/terminal-3d/Terminal3D';
import {PaperTitleCard} from './demos/typography/paper-title-card/PaperTitleCard';

export const FPS = 30;
export const TOTAL = 900;

const CREAM = '#f0eee6';
const CLAY = '#d97757';
const INK = '#191714';
const SANS = '"PingFang TC", "PingFang SC", -apple-system, "Helvetica Neue", sans-serif';
const SERIF = 'ui-serif, Georgia, "Times New Roman", serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const io = Easing.bezier(0.65, 0, 0.35, 1);
const r = (f: number, a: number, d: number, e = out) => interpolate(f, [a, a + d], [0, 1], {...clamp, easing: e});

// 段位表（幀）
const S = {
  open: [0, 104],
  hero: [104, 212],
  term: [212, 458],
  card: [458, 513],
  wall: [513, 726],
  end: [726, 900],
} as const;

const Clip: React.FC<{src: string; rate?: number; style?: React.CSSProperties}> = ({src, rate = 1, style}) => (
  <OffthreadVideo src={staticFile(`media/${src}.mp4`)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style}} />
);

/** 浮在米色舞台上的視窗：圓角 + 柔影 */
const Win: React.FC<{w: number; h: number; children: React.ReactNode; style?: React.CSSProperties}> = ({w, h, children, style}) => (
  <div style={{width: w, height: h, borderRadius: 18, overflow: 'hidden', boxShadow: '0 40px 90px rgba(60,40,25,.28), 0 0 0 1px rgba(60,40,25,.08)', background: '#fff', ...style}}>{children}</div>
);

const Title: React.FC<{f: number; at: number; zh: string; en: string; dark?: boolean; y?: number}> = ({f, at, zh, en, dark, y = 84}) => {
  const q = r(f, at, 18);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: q, transform: `translateY(${(1 - q) * 18}px)`, filter: `blur(${(1 - q) * 8}px)`}}>
      <div style={{fontFamily: SANS, fontSize: 58, fontWeight: 800, color: dark ? '#f6f1ea' : INK, letterSpacing: '0.02em'}}>{zh}</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 26, color: dark ? 'rgba(246,241,234,.6)' : 'rgba(25,23,20,.5)', marginTop: 8}}>{en}</div>
    </div>
  );
};

/** ② 單主角：官方終端歡迎畫面從 3D 斜躺立起、緩推 */
const Hero: React.FC = () => {
  const f = useCurrentFrame();
  const up = r(f, 0, 26, out);
  const push = interpolate(f, [0, 108], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{background: `radial-gradient(1200px 700px at 50% 55%, #f7f4ec, ${CREAM})`, perspective: 1800}}>
      <Title f={f} at={10} zh="打開終端，輸入 claude" en="Start in your terminal" />
      <div style={{position: 'absolute', left: 960 - 640, top: 260, transformOrigin: '50% 100%', transform: `rotateX(${(1 - up) * 38}deg) translateY(${(1 - up) * 120}px) scale(${push * (0.9 + 0.1 * up)})`, opacity: Math.min(1, up * 2)}}>
        <Win w={1280} h={720}><Clip src="welcome" /></Win>
      </div>
    </AbsoluteFill>
  );
};

/** ④ 真實素材 bento：四格逐格亮起 → 焦點落到「Open PR」急推 */
const TILES = [
  {src: 'slack', zh: '在 Slack 裡 @Claude', en: 'From a Slack thread'},
  {src: 'todos', zh: '自己拆任務、列計畫', en: 'It plans the work'},
  {src: 'diff', zh: '直接改好代碼', en: 'It edits the code'},
  {src: 'desktop', zh: '桌面 App 也能用', en: 'Or the desktop app'},
];
const Wall: React.FC = () => {
  const f = useCurrentFrame();
  const W = 660, H = 371, G = 40;
  const x0 = 960 - W - G / 2, y0 = 170;
  const zoomAt = 150;
  const z = r(f, zoomAt, 14, Easing.bezier(0.7, 0, 0.2, 1));
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Title f={f} at={4} zh="在你工作的地方，接手你的活" en="Wherever you already work" y={52} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - z, transform: `scale(${1 + z * 0.25})`}}>
        {TILES.map((t, i) => {
          const q = r(f, 14 + i * 9, 20);
          const x = x0 + (i % 2) * (W + G), y = y0 + Math.floor(i / 2) * (H + 74);
          return (
            <div key={t.src} style={{position: 'absolute', left: x, top: y, opacity: q, transform: `translateY(${(1 - q) * 40}px) scale(${0.94 + 0.06 * q})`}}>
              <Win w={W} h={H}><Sequence from={14 + i * 9} layout="none"><Clip src={t.src} rate={t.src === 'diff' ? 0.8 : 1} /></Sequence></Win>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 12}}>
                <span style={{width: 10, height: 10, borderRadius: 5, background: CLAY, alignSelf: 'center'}} />
                <span style={{fontFamily: SANS, fontSize: 30, fontWeight: 800, color: INK}}>{t.zh}</span>
                <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 20, color: 'rgba(25,23,20,.5)'}}>{t.en}</span>
              </div>
            </div>
          );
        })}
      </div>
      {f >= zoomAt && (
        <AbsoluteFill style={{opacity: z, transform: `scale(${1.3 - 0.3 * z})`}}>
          <Sequence from={zoomAt} layout="none"><Clip src="openpr" rate={0.9} /></Sequence>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: SANS, fontSize: 52, fontWeight: 800, color: INK, opacity: r(f, zoomAt + 12, 14)}}>PR 開好了，等你審</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** ⑤ 官方字標片尾 + 安裝命令打出來，落定後 hold */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const cmd = 'npm install -g @anthropic-ai/claude-code';
  const t0 = 40;
  const n = Math.max(0, Math.min(cmd.length, Math.floor((f - t0) / 1.1)));
  const box = r(f, t0 - 8, 16);
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Clip src="endcard" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', justifyContent: 'center', opacity: box, transform: `translateY(${(1 - box) * 16}px)`}}>
        <div style={{fontFamily: MONO, fontSize: 34, color: '#f6f1ea', background: INK, padding: '20px 34px', borderRadius: 14, boxShadow: '0 20px 50px rgba(60,40,25,.25)', whiteSpace: 'pre'}}>
          <span style={{color: CLAY}}>$ </span>
          {cmd.slice(0, n)}
          <span style={{display: 'inline-block', width: 18, height: 34, marginLeft: 4, verticalAlign: '-6px', background: CLAY, opacity: Math.floor(f / 8) % 2 ? 1 : 0.25}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 段間的米色硬切遮罩：0.2s 白閃 */
const Flash: React.FC<{at: number; color?: string}> = ({at, color = '#fff'}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + 6], [0, 0.85, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{background: color, opacity: o}} /> : null;
};

const SFX: [number, string, number][] = [
  [10, 'pk-text-typewriter-hit-soft.mp3', 0.35],
  [104, 'pk-transition-air-whoosh-powerful.mp3', 0.3],
  [212, 'pk-impact-impact-deep-whoosh.mp3', 0.35],
  [212 + 62, 'whoosh.mp3', 0.25],
  [212 + 152, 'whoosh.mp3', 0.25],
  [212 + 222, 'pk-ui-pop.mp3', 0.4],
  [458, 'paper.mp3', 0.35],
  [513, 'pk-transition-sweep-scifi-fast.mp3', 0.28],
  [513 + 150, 'pk-impact-hit-fast-exciting.mp3', 0.42],
  [726, 'pk-transition-air-whoosh-powerful.mp3', 0.28],
  [726 + 40, 'pk-text-keyboard.mp3', 0.25],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const seg = (k: keyof typeof S, node: React.ReactNode) => (
    <Sequence from={S[k][0]} durationInFrames={S[k][1] - S[k][0]}>{node}</Sequence>
  );
  return (
    <AbsoluteFill style={{background: CREAM}}>
      {seg('open', <BrandInkOpen />)}
      {seg('hero', <Hero />)}
      {seg('term', <Terminal3D />)}
      {seg('card', <PaperTitleCard />)}
      {seg('wall', <Wall />)}
      {seg('end', <End />)}
      <Flash at={S.term[0]} />
      <Flash at={S.end[0]} color={CREAM} />
      {f >= S.term[0] && f < S.term[1] && (
        <div style={{position: 'absolute', left: 48, bottom: 40, fontFamily: SANS, fontSize: 20, color: 'rgba(246,241,234,.45)'}}>示意畫面</div>
      )}
      <Audio src={staticFile('bgm.mp3')} startFrom={7 * FPS} volume={(fr) => interpolate(fr, [0, 12, TOTAL - 45, TOTAL], [0, 0.55, 0.55, 0], clamp)} />
      {SFX.map(([at, file, vol]) => (
        <Sequence key={`${at}${file}`} from={at} durationInFrames={36} layout="none">
          <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
