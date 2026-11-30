import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {ThemeFrame, frameBox} from '../theme-frame';
import {useAbsT} from './common';

/**
 * s05 「我平常做视频的步骤」——长镜头世界画布（long-take-world）：三个站点排成一行，讲到哪步相机平移到哪站。
 *   站 1 口播稿（真实稿子逐行打出 + AI 辅助气泡）→ 站 2 拍摄素材（录屏 / 真人出镜两个画框）→ 站 3 Claude Code 终端（素材飞进输入框）
 * 人物：B 机位缩在左下圆章常驻（HostLayer CHIP_L）。
 * 选卡行：步骤 → long-take-world；过程演示 → claude-code（终端皮照抄卡：#1B1A18 窗体 / #3A3633 标题栏 / macOS 三色点）；机制 → source-converge（素材沿曲线汇入）
 * 铁律（longtake.tsx）：站间运镜 ≤ 1.5 屏宽/秒；到站后相机仍微漂；内容在相机接近时就开始入场，不等停稳。
 */
export const PARAMS = [
  {type: 'text', key: 's1', label: '站 1 标题', default: '写好剧本与口播稿'},
  {type: 'text', key: 's2', label: '站 2 标题', default: '拍摄 · 准备素材'},
  {type: 'text', key: 's3', label: '站 3 标题', default: '全部丢给 AI'},
  {type: 'text', key: 'ai', label: 'AI 气泡', default: '这句可以再口语一点 👍'},
  {type: 'text', key: 'prompt', label: '终端指令', default: '把这些素材剪成一条口播视频'},
] as const satisfies readonly ParamField[];

// 站点（世界坐标 x）与到站时刻（词锚）
const GAP = 1700;
const STOPS: {t: number; x: number}[] = [
  {t: 33.4, x: 0},
  {t: 45.9, x: 0}, // 「然后有了剧本」之后起步
  {t: 47.05, x: GAP}, // 到站 2：「拍摄」47.11
  {t: 51.0, x: GAP}, // 「然后把这些」起步
  {t: 52.2, x: GAP * 2}, // 到站 3
];
const T_LINES = 35.19; // 「剧本」开始逐行打稿
const T_AI = 37.95; // 「让AI」
const T_UNDERSTAND = 42.91; // 「理解」
const T_REC = 49.07; // 「录屏」
const T_HOST = 49.71; // 「真人出镜」
const T_FLY = 52.4; // 「全部丢给」
const T_TYPE = 52.95;
const T_OUT = 53.7;

const SCRIPT = [
  '这期视频教大家用AI剪出',
  '超级专业的口播视频',
  '其实用AI剪视频不是新鲜事',
  '而且网上有很多很多的教程',
  '但大部分你看到的效果……',
];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const tw = (t: number, t0: number, d: number, e: (x: number) => number) => e(clamp01((t - t0) / d));
const p3o = (x: number) => 1 - Math.pow(1 - x, 4);
const p2io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (s: number) => (x: number) => {
  const u = x - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const camX = (t: number) => {
  for (let i = 0; i + 1 < STOPS.length; i++) {
    const a = STOPS[i];
    const b = STOPS[i + 1];
    if (t < b.t) return lerp(a.x, b.x, p2io(clamp01((t - a.t) / (b.t - a.t))));
  }
  return STOPS[STOPS.length - 1].x;
};

/** 站标题：编号 + 大字，随站点一起在世界里 */
const StationTitle: React.FC<{n: number; text: string; k: number}> = ({n, text, k}) => (
  <div style={{position: 'absolute', left: -560, top: -400, display: 'flex', alignItems: 'baseline', gap: 18, whiteSpace: 'nowrap', opacity: k, transform: `translateY(${lerp(14, 0, k)}px)`}}>
    <span style={{fontFamily: FONT.mono, fontSize: 40, fontWeight: 700, color: C.accent}}>0{n}</span>
    <span style={{fontSize: 64, fontWeight: 900, color: C.ink}}>{text}</span>
  </div>
);

export const S05Workflow: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const {fps} = useVideoConfig();
  const p = useParams(shot.id, PARAMS);
  const cam = camX(t) + 6 * Math.sin(t * 0.7); // 到站后仍微漂
  const out = 1 - tw(t, T_OUT, 0.25, (x) => x * x);
  // 世界 → 屏幕：站点中心落在屏幕 (1010, 500)，左下留给圆章
  const sx = (wx: number) => wx - cam + 1010;
  const near = (wx: number) => clamp01(1 - Math.abs(wx - cam) / (GAP * 0.7)); // 相机接近度
  const fromShot = (abs: number) => Math.round((abs - shot.startSec) * fps);

  const lines = SCRIPT.map((_, i) => tw(t, T_LINES + i * 0.5, 0.35, p3o));
  const ai = tw(t, T_AI, 0.35, back(1.5));
  const und = tw(t, T_UNDERSTAND, 0.3, p3o);
  const recK = tw(t, T_REC, 0.3, back(1.4));
  const hostK = tw(t, T_HOST, 0.3, back(1.4));
  const fly = tw(t, T_FLY, 0.55, (x) => x * x);
  const typed = Math.floor(clamp01((t - T_TYPE) / 0.5) * p.prompt.length);
  const reply = tw(t, T_TYPE + 0.55, 0.2, p3o);
  const box = frameBox('browser-retro', 440, 275);

  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out}}>
      {/* 世界里的虚线路径：三站一条线，空间连续性本身就是转场 */}
      <AbsoluteFill style={{clipPath: 'inset(0 0 0 490px)'}}>
        <div style={{position: 'absolute', left: sx(-400), top: 860, width: GAP * 2 + 800, height: 0, borderTop: '3px dashed rgba(29,29,31,0.18)'}} />
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: sx(GAP * i) - 14, top: 846, width: 28, height: 28, borderRadius: '50%', background: Math.abs(cam - GAP * i) < 200 ? C.accent : '#c7c7cc'}} />
        ))}
      </AbsoluteFill>

      {/* —— 站 1：口播稿 —— */}
      <div style={{position: 'absolute', left: sx(0), top: 500}}>
        <StationTitle n={1} text={p.s1} k={tw(t, 33.5, 0.4, p3o) * near(0)} />
        <div
          style={{
            position: 'absolute',
            left: -560,
            top: -280,
            width: 760,
            height: 560,
            background: '#fff',
            borderRadius: 18,
            boxShadow: '0 24px 60px rgba(0,0,0,0.14)',
            padding: '28px 40px',
            opacity: tw(t, 33.6, 0.4, p3o),
          }}
        >
          <div style={{fontFamily: FONT.mono, fontSize: 22, color: C.sub, borderBottom: '2px solid #eee', paddingBottom: 12, marginBottom: 18}}>📝 口播稿.txt</div>
          {SCRIPT.map((ln, i) => (
            <div
              key={i}
              style={{
                fontSize: 36,
                lineHeight: '64px',
                color: C.ink,
                opacity: lines[i],
                clipPath: `inset(0 ${(1 - lines[i]) * 100}% 0 0)`,
                background: i === 3 && ai > 0 ? `rgba(255,106,31,${0.16 * ai})` : 'transparent',
                borderRadius: 8,
                padding: '0 8px',
              }}
            >
              {ln}
            </div>
          ))}
        </div>
        {/* AI 辅助气泡：指向第 4 行 */}
        <div
          style={{
            position: 'absolute',
            left: 230,
            top: -10,
            padding: '18px 26px',
            borderRadius: 22,
            background: C.ink,
            color: '#fff',
            fontSize: 32,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            opacity: clamp01(ai),
            transform: `scale(${lerp(0.7, 1, ai)})`,
            transformOrigin: '0% 50%',
            boxShadow: '0 16px 40px rgba(0,0,0,0.2)',
          }}
        >
          <span style={{color: C.accent}}>✦ AI</span>　{p.ai}
        </div>
        <div style={{position: 'absolute', left: 230, top: 90, fontSize: 34, color: C.sub, fontWeight: 600, opacity: und, transform: `translateY(${lerp(8, 0, und)}px)`, whiteSpace: 'nowrap'}}>
          → 后期剪辑时 AI 更懂你要什么
        </div>
      </div>

      {/* —— 站 2：拍摄素材 —— */}
      <div style={{position: 'absolute', left: sx(GAP), top: 500}}>
        <StationTitle n={2} text={p.s2} k={near(GAP)} />
        {[
          {label: '录屏', k: recK, x: -560},
          {label: '真人出镜', k: hostK, x: 40},
        ].map((f, i) => (
          <div key={i} style={{position: 'absolute', left: f.x, top: -270, opacity: lerp(0.35, 1, clamp01(f.k)) * clamp01(near(GAP) * 2), transform: `scale(${lerp(0.94, 1, f.k)})`}}>
            <ThemeFrame kind="browser-retro" width={440} height={275} at={fromShot(45.9)}>
              {i === 0 ? (
                // 录屏：talkcraft 的真实页面在窗口里缓缓滚动
                <Img
                  src={staticFile('pages/talkcraft-gh.png')}
                  style={{width: 440, transform: `translateY(${-lerp(0, 260, clamp01((t - 46.5) / 6))}px)`}}
                />
              ) : (
                <Sequence from={fromShot(45.9)} layout="none">
                  <OffthreadVideo src={staticFile('dh/a.mp4')} startFrom={Math.round(30 * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </Sequence>
              )}
            </ThemeFrame>
            <div
              style={{
                position: 'absolute',
                left: box.x,
                top: box.h + 18,
                padding: '8px 22px',
                borderRadius: 999,
                background: f.k > 0.5 ? C.accent : '#e5e5ea',
                color: f.k > 0.5 ? '#fff' : C.sub,
                fontSize: 32,
                fontWeight: 800,
              }}
            >
              {f.label}
            </div>
          </div>
        ))}
      </div>

      {/* —— 站 3：Claude Code 终端 —— */}
      <div style={{position: 'absolute', left: sx(GAP * 2), top: 500}}>
        <StationTitle n={3} text={p.s3} k={near(GAP * 2)} />
        <div
          style={{
            position: 'absolute',
            left: -560,
            top: -280,
            width: 1000,
            height: 540,
            borderRadius: 16,
            overflow: 'hidden',
            background: '#1B1A18',
            boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
            fontFamily: FONT.mono,
            color: '#E8E5DD',
            opacity: clamp01(near(GAP * 2) * 1.6),
          }}
        >
          <div style={{height: 44, background: '#3A3633', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 18}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
              <div key={c} style={{width: 14, height: 14, borderRadius: '50%', background: c}} />
            ))}
            <span style={{marginLeft: 18, fontSize: 18, color: '#B8B2A7'}}>claude — ~/opus剪辑</span>
          </div>
          <div style={{padding: '26px 34px', fontSize: 26, lineHeight: '44px'}}>
            <div style={{border: '2px solid #D97757', borderRadius: 10, padding: '14px 20px', marginBottom: 22}}>
              <span style={{color: '#D97757'}}>✻</span> Welcome to <b>Claude Code</b>
            </div>
            {/* 附件：飞进来的素材落成三枚附件胶囊 */}
            <div style={{display: 'flex', gap: 14, marginBottom: 14, opacity: fly >= 1 ? 1 : 0}}>
              {['📝 口播稿.txt', '🎬 真人出镜.mp4', '🖥 录屏.mp4'].map((a) => (
                <span key={a} style={{padding: '2px 14px', borderRadius: 8, background: '#2D2A27', color: '#E8E5DD', fontSize: 22}}>{a}</span>
              ))}
            </div>
            <div style={{border: '2px solid #6B6660', borderRadius: 10, padding: '10px 18px'}}>
              <span style={{color: '#D97757'}}>&gt;</span> {p.prompt.slice(0, typed)}
              <span style={{opacity: Math.floor(t * 2.5) % 2 ? 1 : 0}}>▍</span>
            </div>
            <div style={{marginTop: 18, opacity: reply}}>
              <span style={{color: '#D97757'}}>⏺</span> 好的，开始剪辑：对齐字幕 · 挑选动效 · 找素材…
            </div>
          </div>
        </div>
      </div>

      {/* 素材从左侧（站 1、站 2 的方向）沿弧线飞进终端输入区 */}
      {t >= T_FLY && fly < 1 &&
        ['📝', '🎬', '🖥'].map((ic, i) => {
          const tx = sx(GAP * 2) - 400 + i * 200;
          const ty = 500 - 280 + 180;
          const x0 = -80;
          const y0 = 260 + i * 160;
          const u = clamp01(fly * 1.15 - i * 0.07);
          const x = lerp(x0, tx, u);
          const y = lerp(y0, ty, u) - Math.sin(u * Math.PI) * 140;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 64, transform: `scale(${lerp(1.2, 0.5, u)})`}}>
              {ic}
            </div>
          );
        })}
    </AbsoluteFill>
  );
};
