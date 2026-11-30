import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Vid} from './kit';
import {C, FONT} from './theme';

// 风格样片：同一期素材（Fable 测评）的几句真口播，各换一种剪辑包装。每支 5–9 秒，时间都按样片内秒数（字级时间戳实测）
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out4 = Easing.out(Easing.poly(4));
export const back = Easing.out(Easing.back(1.8));
export const inOut = Easing.inOut(Easing.cubic);
export const k = (t: number, a: number, d: number, e = out4) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
export const useT = () => useCurrentFrame() / useVideoConfig().fps;

export const Voice: React.FC<{g0: number; dur: number}> = ({g0, dur}) => (
  <Audio src={staticFile('narration.wav')} startFrom={Math.round(g0 * 25)} endAt={Math.round((g0 + dur) * 25)} />
);
export const Sfx: React.FC<{at: number; file: string; vol?: number}> = ({at, file, vol = 0.3}) => (
  <Sequence from={Math.round(at * 25)} durationInFrames={30} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
  </Sequence>
);
export const Cut: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
  <OffthreadVideo src={staticFile(`demo/${src}`)} transparent muted style={style} />
);
// 底部字幕（按句切换）
export const Sub: React.FC<{t: number; lines: [number, string][]; paper?: boolean; bottom?: number}> = ({t, lines, paper, bottom = 70}) => {
  const cur = [...lines].reverse().find(([a]) => t >= a);
  if (!cur) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: FONT.cn,
          fontSize: 44,
          fontWeight: 800,
          padding: '10px 26px',
          borderRadius: paper ? 2 : 12,
          color: paper ? '#1d1d1f' : '#fff',
          background: paper ? '#fffdf7' : 'rgba(0,0,0,0.55)',
          boxShadow: paper ? '4px 6px 0 rgba(0,0,0,0.18)' : undefined,
          transform: paper ? 'rotate(-1deg)' : undefined,
        }}
      >
        {cur[1]}
      </div>
    </div>
  );
};

// ───────────────────────── 1 纸片拼贴 ─────────────────────────
// 「有人用它来造 LOL / QQ 飞车 / 还有穿越火线」：剪报纸卡逐张拍下（定格动画 12fps 抖动）、胶带、红笔圈、勒索信拼字标题
export const TORN = 'polygon(0% 3%, 6% 0%, 14% 2%, 22% 0%, 31% 3%, 40% 1%, 49% 3%, 58% 0%, 67% 2%, 76% 0%, 85% 3%, 93% 1%, 100% 2%, 99% 12%, 100% 24%, 98% 37%, 100% 50%, 99% 63%, 100% 76%, 98% 88%, 100% 98%, 92% 100%, 83% 97%, 74% 100%, 65% 98%, 56% 100%, 47% 97%, 38% 100%, 29% 98%, 20% 100%, 11% 97%, 3% 100%, 0% 97%, 1% 85%, 0% 72%, 2% 60%, 0% 47%, 1% 34%, 0% 21%, 2% 10%)';
const RANSOM = ['#ffd84d', '#fff', '#1d1d1f', C.accent, '#7fd1ff', '#fff'];
export const Ransom: React.FC<{text: string; t: number; at: number; x: number; y: number}> = ({text, t, at, x, y}) => (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', gap: 6}}>
    {text.split('').map((ch, i) => {
      const kk = k(t, at + i * 0.06, 0.18, back);
      const bg = RANSOM[(i * 3 + text.length) % RANSOM.length];
      return (
        <div
          key={i}
          style={{
            fontFamily: i % 2 ? 'Georgia, serif' : FONT.cn,
            fontSize: 74,
            fontWeight: 900,
            padding: '0 12px',
            background: bg,
            color: bg === '#1d1d1f' ? '#fff' : '#1d1d1f',
            transform: `rotate(${((i * 37) % 11) - 5}deg) scale(${kk})`,
            boxShadow: '3px 4px 0 rgba(0,0,0,0.25)',
          }}
        >
          {ch}
        </div>
      );
    })}
  </div>
);
export const Scribble: React.FC<{t: number; at: number; x: number; y: number; w: number; h: number}> = ({t, at, x, y, w, h}) => {
  const d = k(t, at, 0.45, inOut);
  return (
    <svg width={w + 80} height={h + 80} style={{position: 'absolute', left: x - 40, top: y - 40, overflow: 'visible'}}>
      <path
        d={`M ${w * 0.1 + 40} ${30} C ${w * 0.9} 0, ${w + 90} ${h * 0.3}, ${w + 60} ${h * 0.7} S ${w * 0.4} ${h + 100}, 30 ${h * 0.75} S ${w * 0.2} 10, ${w * 0.62} 24`}
        fill="none"
        stroke="#e5302a"
        strokeWidth={9}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - d}
      />
    </svg>
  );
};
export const PaperCard: React.FC<{t: number; at: number; x: number; y: number; rot: number; children: React.ReactNode}> = ({t, at, x, y, rot, children}) => {
  if (t < at) return null;
  const land = k(t, at, 0.22, Easing.in(Easing.quad));
  const s = 1.5 - 0.5 * land;
  const shake = t < at + 0.32 && t > at + 0.22 ? Math.sin((t - at) * 120) * 6 : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 640, height: 370, transform: `rotate(${rot + (1 - land) * 12}deg) scale(${s}) translateX(${shake}px)`, opacity: Math.min(1, land * 3)}}>
      <div style={{position: 'absolute', inset: 0, background: '#fffdf7', clipPath: TORN, filter: 'drop-shadow(6px 10px 0 rgba(0,0,0,0.2))'}} />
      <div style={{position: 'absolute', left: 18, top: 18, right: 18, bottom: 18, overflow: 'hidden', filter: 'contrast(1.1) saturate(1.15)'}}>{children}</div>
      <div style={{position: 'absolute', left: -30, top: -14, width: 150, height: 44, background: 'rgba(240,226,180,0.85)', transform: 'rotate(-28deg)'}} />
      <div style={{position: 'absolute', right: -30, bottom: -10, width: 150, height: 44, background: 'rgba(240,226,180,0.85)', transform: 'rotate(-24deg)'}} />
    </div>
  );
};
export const DemoCollage: React.FC = () => {
  const t = useT();
  const step = Math.floor(t * 12); // 12fps 定格抖动
  const jit = (n: number) => ((Math.sin(step * 12.9898 + n * 78.233) * 43758.5453) % 1) * 2;
  return (
    <AbsoluteFill style={{background: '#efe6d2', overflow: 'hidden'}}>
      <Voice g0={5.08} dur={5.3} />
      {/* 纸纹 + 网点 */}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(120,90,40,0.13) 1.3px, transparent 1.3px), linear-gradient(115deg, rgba(255,255,255,0.35), rgba(0,0,0,0.05))', backgroundSize: '9px 9px, 100% 100%'}} />
      <div style={{position: 'absolute', left: -60, top: 690, width: 1100, height: 120, background: '#1d1d1f', transform: 'rotate(-4deg)'}} />
      <PaperCard t={t} at={1.15} x={120} y={90} rot={-6}>
        <Sequence from={29} layout="none"><Vid src="lol_fight" at={1.2} /></Sequence>
      </PaperCard>
      <PaperCard t={t} at={3.0} x={430} y={330} rot={5}>
        <Sequence from={75} layout="none"><Vid src="race_desert" at={3.0} /></Sequence>
      </PaperCard>
      <PaperCard t={t} at={4.35} x={160} y={560} rot={-3}>
        <Sequence from={109} layout="none"><Vid src="cf_scope" at={0.6} /></Sequence>
      </PaperCard>
      <Scribble t={t} at={1.5} x={120} y={90} w={640} h={370} />
      {t > 1.15 && <Ransom text="LOL" t={t} at={1.2} x={600} y={60} />}
      {t > 3.0 && <Ransom text="QQ飞车" t={t} at={3.1} x={880} y={300} />}
      {t > 4.35 && <Ransom text="穿越火线" t={t} at={4.4} x={830} y={620} />}
      {/* 人：剪下来的贴纸（白描边 + 硬投影），12fps 微抖 */}
      <div style={{position: 'absolute', left: 1010 + jit(1), top: 150 + jit(2), width: 1080, height: 810, transform: `rotate(${2 + jit(3) * 0.4}deg) scale(${0.9 + 0.1 * k(t, 0, 0.3, back)})`, transformOrigin: '50% 100%', filter: 'drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(10px 14px 0 rgba(0,0,0,0.25))'}}>
        <Cut src="collage_cut.webm" style={{width: 1080, height: 810}} />
      </div>
      <Sub paper t={t} lines={[[0.1, '有人用它来造 LOL'], [1.9, '有人用它开发出了 QQ 飞车'], [3.85, '还有穿越火线']]} />
      <Sfx at={1.15} file="pk-paper-paper-slide.mp3" vol={0.5} />
      <Sfx at={3.0} file="pk-paper-paper-slide.mp3" vol={0.5} />
      <Sfx at={4.35} file="pk-paper-paper-slice-quick.mp3" vol={0.5} />
      <Sfx at={1.5} file="pk-text-marker-pen-line.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 2 走进画面 ─────────────────────────
// 「我们来看一下这个穿越火线的运输船 / 这个真的非常厉害 / 可以随便调试场景选择阵营」：人站在大屏前 → 镜头冲进屏幕 → 人落进游戏大厅里接着讲
export const DemoWalkIn: React.FC = () => {
  const t = useT();
  const PUSH = 2.35;
  const p = k(t, PUSH, 0.75, Easing.inOut(Easing.quad));
  // 屏幕：0.6 → 铺满（边框推出画外）
  const sS = 0.6 + 0.4 * p;
  const room = 1 - p;
  // 进场前：人在屏前（缓慢推近）；冲屏时人往左下甩出、糊掉
  const hostA = interpolate(t, [0, PUSH], [1, 1.05], clamp);
  const hostOut = k(t, PUSH, 0.5, Easing.in(Easing.quad));
  const drop = k(t, 3.3, 0.45, back);
  const flash = interpolate(t, [PUSH + 0.55, PUSH + 0.7, PUSH + 0.95], [0, 0.9, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#07080c', overflow: 'hidden'}}>
      <Voice g0={55.87} dur={6.5} />
      {/* 房间：地面反光 + 光束 */}
      <AbsoluteFill style={{opacity: room, background: 'radial-gradient(ellipse at 50% 38%, #1d2a44 0%, #07080c 65%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, height: 320, opacity: room, background: 'linear-gradient(#0d1220, #05060a)', borderTop: '1px solid rgba(120,160,255,0.25)'}} />
      {/* 大屏 */}
      <div style={{position: 'absolute', left: 960, top: 420, width: 1920, height: 1080, transform: `translate(-50%, -50%) scale(${sS})`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', inset: -26, borderRadius: 34 * room, background: '#111', boxShadow: `0 0 ${140 * room}px rgba(80,140,255,${0.45 * room})`, border: `${4 * room}px solid #2a2f3a`}} />
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 14 * room}}>
          {t < 3.0 ? <Vid src="cf_deck" at={0.5} /> : <Sequence from={75} layout="none"><Vid src="cf_lobby" at={0.4} /></Sequence>}
        </div>
      </div>
      {/* 屏幕在地上的倒影 */}
      <div style={{position: 'absolute', left: 960 - 560, top: 790, width: 1120, height: 160, opacity: 0.25 * room, background: 'linear-gradient(rgba(90,150,255,0.6), transparent)', filter: 'blur(20px)'}} />
      {/* 人（进屏前） */}
      {hostOut < 1 && (
        <div style={{position: 'absolute', left: 120 - 900 * hostOut, top: 200 + 300 * hostOut, width: 1240, height: 930, transform: `scale(${hostA + 0.9 * hostOut})`, transformOrigin: '30% 100%', filter: `blur(${hostOut * 24}px) drop-shadow(0 30px 40px rgba(0,0,0,0.6))`, opacity: 1 - hostOut * 0.6}}>
          <Cut src="walkin_cut.webm" style={{width: 1240, height: 930}} />
        </div>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {/* 冲进游戏后：人从上方落进大厅，站在右下角 */}
      {t >= 3.3 && (
        <>
          <div style={{position: 'absolute', left: 1420, top: 990, width: 460, height: 60, borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: 'blur(14px)', opacity: drop}} />
          <div style={{position: 'absolute', left: 1300, top: 470 - (1 - drop) * 700, width: 720, height: 540, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))'}}>
            <Cut src="walkin_cut.webm" style={{width: 720, height: 540}} />
          </div>
          {/* 框：设置区 */}
          {t > 4.6 && (
            <div style={{position: 'absolute', left: 864, top: 334, width: 630 * k(t, 4.6, 0.25), height: 372, border: `5px solid ${C.accent}`, borderRadius: 12, boxShadow: '0 0 30px rgba(255,106,31,0.5)'}} />
          )}
        </>
      )}
      <Sub t={t} lines={[[0.15, '我们来看一下这个穿越火线的运输船'], [2.4, '这个真的非常厉害'], [3.45, '可以随便调试场景选择阵营']]} />
      <Sfx at={PUSH} file="pk-transition-air-whoosh-powerful.mp3" vol={0.4} />
      <Sfx at={3.55} file="pk-impact-impact-deep-whoosh.mp3" vol={0.35} />
      <Sfx at={4.6} file="pk-ui-pop.mp3" vol={0.3} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 3 文字动画（字在人后） ─────────────────────────
// 「用通俗的话来讲呢 / GPT 可能像一个实习生 / 但是呢 Fable 5.2 它更像一个职场老油条」
export const Big: React.FC<{t: number; at: number; out?: number; text: string; size: number; color: string; y: number; from?: 'up' | 'left' | 'right' | 'stamp'; weight?: number; spacing?: number}> = ({t, at, out = 99, text, size, color, y, from = 'stamp', weight = 900, spacing = -4}) => {
  if (t < at || t > out + 0.25) return null;
  const e = k(t, at, from === 'stamp' ? 0.2 : 0.35, from === 'stamp' ? Easing.out(Easing.cubic) : out4);
  const o = k(t, out, 0.2, Easing.in(Easing.cubic));
  const tr =
    from === 'stamp' ? `scale(${1.6 - 0.6 * e})` : from === 'up' ? `translateY(${(1 - e) * 200}px)` : from === 'left' ? `translateX(${(e - 1) * 1400}px)` : `translateX(${(1 - e) * 1400}px)`;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: FONT.cn, fontSize: size, fontWeight: weight, letterSpacing: spacing, lineHeight: 1, color, opacity: e * (1 - o), transform: `${tr} translateY(${o * -120}px)`, whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};
export const DemoKinetic: React.FC = () => {
  const t = useT();
  const flip = k(t, 3.5, 0.3, inOut); // 「但是呢」：底色从灰翻成橙
  const bg = flip < 1 ? `rgb(${Math.round(232 + (255 - 232) * flip)}, ${Math.round(232 + (106 - 232) * flip)}, ${Math.round(236 + (31 - 236) * flip)})` : C.accent;
  const slam = (a: number) => (t > a && t < a + 0.25 ? Math.sin((t - a) * 90) * 10 * (1 - (t - a) / 0.25) : 0);
  const shake = slam(2.77) + slam(5.33);
  const punch = 1 + 0.04 * (k(t, 1.37, 0.15) - k(t, 1.52, 0.3)) + 0.06 * (k(t, 5.33, 0.12) - k(t, 5.45, 0.4));
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden', transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Voice g0={165.19} dur={6.5} />
      {/* 人后的大字 */}
      <Big t={t} at={0.13} out={1.3} text="用通俗的话来讲" size={140} color="#b9b9c0" y={80} from="up" />
      <Big t={t} at={1.37} out={3.45} text="GPT" size={380} color="#bdbdc3" y={20} from="left" spacing={-20} />
      <Big t={t} at={3.93} out={6.6} text="Fable 5.2" size={250} color="rgba(255,255,255,0.92)" y={40} from="right" spacing={-12} />
      {/* 人：字在人后（抠像压在字上），每个重音轻推一下 */}
      <div style={{position: 'absolute', left: 0, top: 40, width: 1920, height: 1080, transform: `scale(${punch * 0.86})`, transformOrigin: '50% 100%'}}>
        {t < 6.2 ? <Cut src="kinetic_cut.webm" style={{width: 1920, height: 1080}} /> : <Freeze frame={155}><Cut src="kinetic_cut.webm" style={{width: 1920, height: 1080}} /></Freeze>}
      </div>
      {/* 人前的字：盖章 */}
      <Big t={t} at={2.77} out={3.45} text="实习生" size={210} color="#1d1d1f" y={640} />
      <Big t={t} at={5.33} text="职场老油条" size={230} color="#fff" y={620} weight={900} />
      {t > 5.33 && <div style={{position: 'absolute', left: 340, right: 340, top: 880, height: 16, background: '#1d1d1f', transformOrigin: '0 50%', transform: `scaleX(${k(t, 5.5, 0.35)})`}} />}
      <Sfx at={1.37} file="pk-transition-wind-swoosh-short.mp3" vol={0.35} />
      <Sfx at={2.77} file="slam.mp3" vol={0.35} />
      <Sfx at={3.5} file="pk-transition-sweep-scifi-fast.mp3" vol={0.3} />
      <Sfx at={5.33} file="pk-impact-hit-fast-exciting.mp3" vol={0.4} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 4 新闻台 ─────────────────────────
// 「我也去查了官方文档 / Fable 5.2 相较于 5.1 来说 / 它的代码编程能力提升了 17%」
const TICK = 'Fable 5.2 正式发布　｜　代码编程能力 +17%（FrontierCode 2.0：32.4% → 49.1%）　｜　Unity：更擅长从零搭建 3D 场景　｜　网友一句话做出 LOL / QQ 飞车 / 穿越火线　｜　';
export const DemoNews: React.FC = () => {
  const t = useT();
  const live = 0.5 + 0.5 * Math.sin(t * 8);
  const frame = k(t, 0, 0.5);
  const strap = k(t, 0.4, 0.45);
  const board = k(t, 1.8, 0.5);
  const v1 = 32.4 * k(t, 2.3, 0.8);
  const v2 = 49.1 * k(t, 5.4, 0.9);
  const breaking = k(t, 0.9, 0.3) * (1 - k(t, 1.75, 0.3));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(135deg, #0a1630 0%, #081022 55%, #120a1c 100%)', overflow: 'hidden', fontFamily: FONT.cn}}>
      <Voice g0={40.97} dur={7.0} />
      {/* 演播室光带 */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: -400 + ((t * 220 + i * 700) % 2700), top: -200, width: 160, height: 1500, background: 'linear-gradient(rgba(80,140,255,0), rgba(80,140,255,0.12), rgba(80,140,255,0))', transform: 'rotate(22deg)'}} />
      ))}
      <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '60px 60px'}} />
      {/* 顶栏：LIVE + 栏目名 */}
      <div style={{position: 'absolute', left: 60, top: 44, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{background: '#e5302a', color: '#fff', fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: live}} />
          LIVE
        </div>
        <div style={{color: '#fff', fontSize: 34, fontWeight: 800, letterSpacing: 2}}>AI 测评快讯</div>
      </div>
      {/* 主播窗 */}
      <div style={{position: 'absolute', left: 60, top: 120, width: 1060, height: 795, borderRadius: 18, overflow: 'hidden', border: '3px solid rgba(120,170,255,0.45)', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transform: `translateX(${(frame - 1) * 300}px)`, opacity: frame}}>
        <OffthreadVideo src={staticFile('host/FFIO7201.mp4')} muted style={{width: 1060, height: 795, objectFit: 'cover'}} />
      </div>
      {/* 名牌条 */}
      <div style={{position: 'absolute', left: 60, top: 780, height: 96, display: 'flex', clipPath: `inset(0 ${(1 - strap) * 100}% 0 0)`}}>
        <div style={{background: C.accent, color: '#fff', fontSize: 44, fontWeight: 900, padding: '0 28px', display: 'flex', alignItems: 'center'}}>主播</div>
        <div style={{background: 'rgba(255,255,255,0.95)', color: '#0a1630', fontSize: 34, fontWeight: 800, padding: '0 28px', display: 'flex', alignItems: 'center'}}>Fable 5.2 实测 · 查了官方文档</div>
      </div>
      {/* 快讯横幅 */}
      {breaking > 0 && (
        <div style={{position: 'absolute', left: 1150, top: 140, width: 710, height: 120, background: '#e5302a', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(0 ${(1 - breaking) * 100}% 0 0)`}}>官方文档 · 快讯</div>
      )}
      {/* 数据板 */}
      <div style={{position: 'absolute', left: 1150, top: 120, width: 710, height: 795, borderRadius: 18, background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.12)', opacity: board, transform: `translateY(${(1 - board) * 40}px)`, padding: 44, boxSizing: 'border-box'}}>
        <div style={{color: '#8fb3ff', fontSize: 30, fontWeight: 700}}>Agentic coding</div>
        <div style={{color: '#fff', fontSize: 46, fontWeight: 900, marginTop: 6}}>FrontierCode 2.0</div>
        {[
          {n: 'Fable 5.1', v: v1, hot: false},
          {n: 'Fable 5.2', v: v2, hot: true},
        ].map((r, i) => (
          <div key={r.n} style={{marginTop: i ? 60 : 80}}>
            <div style={{color: r.hot ? C.accent : '#b7c3dc', fontSize: 34, fontWeight: 800}}>{r.n}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 14}}>
              <div style={{width: r.v * 9, height: 64, borderRadius: 8, background: r.hot ? C.accent : '#5d6b88'}} />
              <div style={{color: '#fff', fontSize: 56, fontWeight: 900, fontFamily: FONT.mono}}>{r.v.toFixed(1)}%</div>
            </div>
          </div>
        ))}
        {t > 6.3 && (
          <div style={{marginTop: 64, display: 'inline-block', background: C.accent, color: '#fff', fontSize: 56, fontWeight: 900, padding: '8px 26px', borderRadius: 10, transform: `scale(${k(t, 6.3, 0.25, back)})`}}>+17%</div>
        )}
      </div>
      {/* 滚动字条 */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, background: '#f2f2f2', display: 'flex', alignItems: 'center', overflow: 'hidden'}}>
        <div style={{background: '#e5302a', color: '#fff', fontWeight: 900, fontSize: 36, height: '100%', padding: '0 30px', display: 'flex', alignItems: 'center', zIndex: 2}}>最新</div>
        <div style={{whiteSpace: 'nowrap', fontSize: 36, fontWeight: 700, color: '#0a1630', transform: `translateX(${1900 - t * 260}px)`}}>{TICK + TICK}</div>
      </div>
      <Sub bottom={118} t={t} lines={[[0.03, '我也去查了官方文档'], [1.83, 'Fable 5.2 相较于 5.1 来说'], [4.07, '它的代码编程能力提升了 17%']]} />
      <Sfx at={0} file="pk-scifi-hitech-bleep.mp3" vol={0.3} />
      <Sfx at={0.9} file="pk-transition-sweep-scifi-fast.mp3" vol={0.3} />
      <Sfx at={2.3} file="pk-data-data-load-os.mp3" vol={0.25} />
      <Sfx at={6.3} file="pk-impact-hit-fast-exciting.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

// ───────────────────────── 5 对比实验室 ─────────────────────────
// 「比如说在这里的这些小组件 / GPT 的入场更集中 / 但是 Fable 的这里分段移动 / 它的这个层次感更足」：两间斜对着的实验舱、计时器、说到谁谁亮灯，结论时亮 WIN、比分翻牌
export const Chamber: React.FC<{t: number; side: -1 | 1; lit: number; win: number; label: string; children: React.ReactNode}> = ({t, side, lit, win, label, children}) => {
  const enter = k(t, 0.1 + (side > 0 ? 0.12 : 0), 0.5);
  const col = win > 0 ? '#3ddc84' : lit > 0.5 ? (side < 0 ? C.accent : '#8fb3ff') : 'rgba(255,255,255,0.18)';
  return (
    <div style={{position: 'absolute', left: side < 0 ? 110 : 990, top: 250, width: 820, height: 520, transform: `perspective(1600px) rotateY(${side * -14}deg) translateY(${(1 - enter) * 300}px) scale(${1 + 0.04 * lit})`, opacity: enter}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 20, overflow: 'hidden', border: `5px solid ${col}`, boxShadow: lit > 0.5 || win > 0 ? `0 0 60px ${col}` : '0 30px 60px rgba(0,0,0,0.5)', filter: `brightness(${0.45 + 0.55 * Math.max(lit, win)}) saturate(${0.3 + 0.7 * Math.max(lit, win)})`}}>
        {children}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: FONT.cn, fontSize: 44, fontWeight: 900, color: lit > 0.5 || win > 0 ? '#fff' : '#777'}}>
        {label}
      </div>
      {/* 舱顶指示灯 */}
      <div style={{position: 'absolute', left: '50%', top: -40, width: 26, height: 26, marginLeft: -13, borderRadius: 13, background: col, boxShadow: `0 0 24px ${col}`}} />
      {win > 0 && (
        <div style={{position: 'absolute', left: '50%', top: '50%', fontFamily: FONT.cn, fontSize: 170, fontWeight: 900, color: '#3ddc84', border: '12px solid #3ddc84', borderRadius: 22, padding: '0 40px', transform: `translate(-50%,-50%) rotate(-10deg) scale(${2 - win})`, opacity: win, background: 'rgba(0,0,0,0.35)'}}>WIN</div>
      )}
    </div>
  );
};
export const Flap: React.FC<{v: number; flip: number}> = ({v, flip}) => (
  <div style={{width: 110, height: 140, borderRadius: 12, background: '#16181d', color: '#fff', fontFamily: FONT.mono, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `perspective(400px) rotateX(${flip < 1 ? (1 - Math.abs(1 - 2 * flip)) * 90 : 0}deg)`, boxShadow: 'inset 0 -70px 0 rgba(255,255,255,0.03)'}}>
    {flip > 0.5 ? v + 1 : v}
  </div>
);
export const DemoLab: React.FC = () => {
  const t = useT();
  const focus = t < 2.45 ? 0.5 : t < 4.97 ? 1 : 0; // 0 = Fable 亮，1 = GPT 亮
  const fLit = t < 2.45 ? 1 : 1 - focus;
  const gLit = t < 2.45 ? 1 : focus;
  const WINT = 7.73; // 「层次感」
  const win = k(t, WINT, 0.3, back);
  const flip = k(t, WINT + 0.2, 0.5, inOut);
  const timer = Math.min(t, WINT);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #1b1f2a 0%, #07080b 70%)', overflow: 'hidden'}}>
      <Voice g0={121.51} dur={9.0} />
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 6px)'}} />
      {/* 顶部：回合 + 比分 + 计时 */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 36, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, fontFamily: FONT.cn}}>
        <div style={{color: C.accent, fontSize: 40, fontWeight: 900, width: 330, textAlign: 'right'}}>Fable 5.2</div>
        <Flap v={0} flip={flip} />
        <div style={{color: '#fff', fontSize: 80, fontWeight: 900}}>:</div>
        <Flap v={0} flip={0} />
        <div style={{color: '#8fb3ff', fontSize: 40, fontWeight: 900, width: 330}}>GPT-6 Astra</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', fontFamily: FONT.mono, fontSize: 30, color: '#9aa3b5', letterSpacing: 4}}>
        ROUND 2 · 小组件入场 · {timer.toFixed(2)}s
      </div>
      <Chamber t={t} side={-1} lit={fLit} win={win} label="Fable 5.2">
        <Vid src="web/card_fable" at={6} />
      </Chamber>
      <Chamber t={t} side={1} lit={gLit} win={0} label="GPT-6 Astra">
        <Vid src="web/card_gpt" at={2.1} />
      </Chamber>
      {/* 人：底部中间小圆窗（主持人） */}
      <div style={{position: 'absolute', left: 50, top: 40, width: 190, height: 190, borderRadius: 95, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
        <OffthreadVideo src={staticFile('host/BVFT1522.mp4')} startFrom={Math.round(14.2 * 25)} muted style={{width: 340, height: 255, marginLeft: -60, marginTop: -10}} />
      </div>
      <Sub t={t} lines={[[0.09, '比如说在这里的这些小组件'], [2.45, 'GPT 的入场它可能会更集中一点'], [4.97, '但是 Fable 的这里呢它是分段移动'], [7.29, '它的这个层次感更足']]} />
      <Sfx at={2.45} file="pk-ui-ui-click-tone.mp3" vol={0.35} />
      <Sfx at={4.97} file="pk-ui-ui-click-tone.mp3" vol={0.35} />
      <Sfx at={WINT} file="pk-impact-hit-fast-exciting.mp3" vol={0.4} />
      <Sfx at={WINT + 0.2} file="pk-mech-lock-quick.mp3" vol={0.4} />
    </AbsoluteFill>
  );
};

export const DEMOS = [
  {id: 'Demo1-Collage', c: DemoCollage, dur: 5.3},
  {id: 'Demo2-WalkIn', c: DemoWalkIn, dur: 6.5},
  {id: 'Demo3-Kinetic', c: DemoKinetic, dur: 6.5},
  {id: 'Demo4-News', c: DemoNews, dur: 7.0},
  {id: 'Demo5-Lab', c: DemoLab, dur: 9.0},
];
