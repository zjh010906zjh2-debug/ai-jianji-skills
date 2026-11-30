import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile} from 'remotion';

// 第三轮审片（2026-11-17）：王座动效、每分钟价格条形图、双小窗剪辑对比、建模赚钱流程图
const ACC = '#D97757';
const FONT = '"PingFang SC", "PingFang TC", "Noto Sans CJK SC", sans-serif';
const SERIF = '"Songti SC", "Songti TC", "Noto Serif SC", Georgia, serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out4 = Easing.out(Easing.poly(4));
const k = (t: number, a: number, d: number, e = out4) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
const F = (s: number) => Math.round(s * 30);

// Claude 的星芒：8 道圆头光芒
const Burst: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {Array.from({length: 8}).map((_, i) => (
      <line key={i} x1={0} y1={0} x2={0} y2={-44} stroke={color} strokeWidth={11} strokeLinecap="round" transform={`rotate(${i * 45 + (i % 2) * 8})`} />
    ))}
  </svg>
);

// ───── 「世界顶尖大模型」：Claude 升上王座，其他模型一个个低头 ─────
const SUBJECTS = ['GPT', 'Gemini', 'Grok', 'DeepSeek', 'Qwen', 'Llama'];
export const Throne: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const u = t - from;
  const rise = k(t, from, 0.5);
  const cam = 1.1 - 0.1 * k(t, from, to - from, Easing.out(Easing.quad));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #2a1a14 0%, #0d0f1a 55%, #05060a 100%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 30%'}}>
        {/* 顶上打下来的光 */}
        <div style={{position: 'absolute', left: 960 - 1100, top: -700, width: 2200, height: 2200, background: `repeating-conic-gradient(from ${u * 6}deg at 50% 50%, rgba(255,214,170,0.10) 0deg 5deg, transparent 5deg 15deg)`, maskImage: 'radial-gradient(circle, #000 0%, transparent 60%)', WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 60%)', opacity: rise}} />
        <div style={{position: 'absolute', left: 960 - 420, top: 0, width: 840, height: 640, background: `radial-gradient(circle, rgba(217,119,87,${0.55 * rise}) 0%, transparent 65%)`}} />
        {/* 宝座上的 Claude */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - rise) * 160}px) scale(${0.7 + 0.3 * rise})`, opacity: rise}}>
          <div style={{transform: `rotate(${u * 25}deg)`, filter: `drop-shadow(0 0 40px ${ACC})`}}>
            <Burst size={250} color={ACC} />
          </div>
          <div style={{fontFamily: SERIF, fontSize: 160, fontWeight: 700, color: '#f6efe6', letterSpacing: -2, marginTop: 10, textShadow: '0 0 50px rgba(217,119,87,0.6)'}}>Claude</div>
        </div>
        {/* 台阶 */}
        <div style={{position: 'absolute', left: 360, right: 360, top: 560, height: 16, background: 'linear-gradient(90deg, transparent, rgba(246,239,230,0.35), transparent)'}} />
        {/* 底下的模型：一个个低头 */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 34, perspective: 900}}>
          {SUBJECTS.map((name, i) => {
            const bow = k(t, from + 0.35 + i * 0.09, 0.4, Easing.inOut(Easing.cubic));
            return (
              <div key={name} style={{fontFamily: FONT, fontSize: 52, fontWeight: 800, color: '#e8e6e3', background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.18)', padding: '14px 30px', borderRadius: 16, transform: `rotateX(${bow * 38}deg) translateY(${bow * 18}px)`, transformOrigin: '50% 100%', opacity: 1 - 0.35 * bow, filter: `grayscale(${bow})`}}>
                {name}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───── 最后一次讲价格：剪 1 分钟视频要多少钱，条形图一次比完 ─────
const BARS = [
  {label: '某鱼剪辑师', value: 100, text: '¥100'},
  {label: '市场价', value: 83, text: '≈ ¥83', note: '¥5000 ÷ 60 分钟'},
  {label: 'API 中转', value: 10, low: 5, text: '¥5–10'},
  {label: 'Claude 会员', value: 2.3, text: '≈ ¥2.3', note: '¥140 ÷ 60 分钟', hot: true},
];
export const PriceBars: React.FC<{t: number; from: number; to: number; punch: number}> = ({t, from, to, punch}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.4);
  const p = k(t, punch, 0.35, Easing.out(Easing.back(2)));
  const MAX = 700;
  return (
    <AbsoluteFill style={{opacity: e}}>
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile('media/host.mp4')} muted style={{width: '100%', height: '100%', filter: 'blur(30px)', transform: 'scale(1.1)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(246,242,236,0.9)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: FONT, fontSize: 72, fontWeight: 900, color: '#1d1d1f', transform: `translateY(${(1 - e) * 30}px)`}}>
        剪 <span style={{color: ACC}}>1 分钟</span>视频，要花多少钱？
      </div>
      {BARS.map((b, i) => {
        const a = k(t, from + 0.25 + i * 0.3, 0.8);
        const y = 290 + i * 150;
        const w = Math.max(14, (b.value / 100) * MAX * a);
        const shown = b.value * a;
        const num = b.low ? b.text : b.text.replace(/[\d.]+/, shown < 10 ? shown.toFixed(1) : String(Math.round(shown)));
        return (
          <div key={i} style={{position: 'absolute', left: 400, top: y, display: 'flex', alignItems: 'center', opacity: Math.min(1, a * 3), transform: b.hot ? `scale(${1 + 0.06 * p})` : undefined, transformOrigin: '0 50%'}}>
            <div style={{width: 360, fontFamily: FONT, fontSize: 50, fontWeight: 800, color: b.hot ? ACC : '#3a3a3c', textAlign: 'right', paddingRight: 34}}>{b.label}</div>
            <div style={{position: 'relative', width: w, height: 92, borderRadius: 14, background: b.hot ? ACC : '#8e8e93', boxShadow: b.hot ? `0 0 ${40 * p}px rgba(217,119,87,0.8)` : 'none'}}>
              {b.low && <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(b.low / b.value) * 100}%`, borderRadius: 14, background: '#636366'}} />}
            </div>
            <div style={{marginLeft: 26, fontFamily: FONT, fontSize: 62, fontWeight: 900, color: b.hot ? ACC : '#1d1d1f', whiteSpace: 'nowrap'}}>
              {num}
              {b.note && <span style={{fontSize: 38, fontWeight: 700, color: '#8e8e93', marginLeft: 18}}>{b.note}</span>}
            </div>
          </div>
        );
      })}
      {p > 0 && (
        <div style={{position: 'absolute', right: 140, top: 690, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: '#fff', background: '#d0261d', padding: '10px 30px', borderRadius: 14, transform: `rotate(-4deg) scale(${p})`, boxShadow: '8px 10px 0 rgba(0,0,0,0.2)'}}>
          便宜 40 倍
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───── 剪辑对比：两个小窗同时播同一段，说到「不在一个级别」时 Claude 那边放大 ─────
export const SideBySide: React.FC<{t: number; from: number; to: number; right: number; win: number}> = ({t, from, to, right, win}) => {
  if (t < from || t >= to) return null;
  const a = k(t, from, 0.5);
  const b = k(t, right, 0.5);
  const c = k(t, win, 0.6, Easing.inOut(Easing.cubic));
  const W = 820;
  const H = 461;
  const box = (src: string, x: number, label: string, hot: boolean, show: number, extra: React.CSSProperties) => (
    <div style={{position: 'absolute', left: x, top: 250, width: W, height: H, opacity: show, ...extra}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: H + 26, textAlign: 'center'}}>
        <span style={{fontFamily: FONT, fontSize: 52, fontWeight: 900, color: hot ? '#fff' : '#1d1d1f', background: hot ? ACC : '#e5e5ea', padding: '6px 30px', borderRadius: 14}}>{label}</span>
      </div>
      <div style={{width: W, height: H, borderRadius: 22, overflow: 'hidden', border: `6px solid ${hot ? ACC : '#fff'}`, boxShadow: hot ? `0 0 ${60 * c}px rgba(217,119,87,0.9), 0 30px 60px rgba(0,0,0,0.5)` : '0 30px 60px rgba(0,0,0,0.5)', background: '#000'}}>
        <OffthreadVideo src={staticFile(`media/${src}`)} muted style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#121110', opacity: a}}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 70% 50%, rgba(217,119,87,0.18), transparent 60%)', opacity: c}} />
        {box('edit_raw.mp4', 100 - 60 * c, '原片', false, a, {transform: `translateX(${(1 - a) * -80}px) scale(${1 - 0.18 * c})`, filter: `grayscale(${0.8 * c}) brightness(${1 - 0.4 * c})`, transformOrigin: '0 50%'})}
        {box('edit_claude.mp4', 1000 - 60 * c, 'Claude 剪', true, b, {transform: `translateX(${(1 - b) * 80}px) scale(${1 + 0.12 * c})`, transformOrigin: '100% 50%'})}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 建模那位是怎么赚钱的：作业 → Claude 建模流程 → 3D 成品 → 收钱 ─────
const STEPS = [
  {at: 0.15, img: 'fl_plan.jpg', label: '大学生交作业'},
  {at: 0.9, img: 'fl_cad.jpg', label: 'Claude 建模流程'},
  {at: 2.3, img: 'fl_3d.jpg', label: '3D 模型交付'},
  {at: 4.76, money: true, label: '一次收几百块'},
];
export const MoneyFlow: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.35);
  const NW = 360;
  const NH = 260;
  const GAP = 100;
  const x0 = (1920 - (NW * 4 + GAP * 3)) / 2;
  const y = 400;
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{opacity: e, overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile('media/x_cad.mp4')} muted style={{width: '100%', height: '100%', filter: 'blur(24px)', transform: 'scale(1.1)'}} />
        <AbsoluteFill style={{background: 'rgba(10,9,8,0.62)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontFamily: FONT, fontSize: 76, fontWeight: 900, color: '#fff'}}>
          他是怎么<span style={{color: ACC}}>赚钱</span>的？
        </div>
        {STEPS.map((s, i) => {
          const a = k(t, from + s.at, 0.45, Easing.out(Easing.back(1.6)));
          const x = x0 + i * (NW + GAP);
          const arrow = i > 0 ? k(t, from + s.at - 0.3, 0.3, Easing.inOut(Easing.quad)) : 0;
          return (
            <React.Fragment key={i}>
              {i > 0 && (
                <svg style={{position: 'absolute', left: x - GAP + 10, top: y + NH / 2 - 20, overflow: 'visible'}} width={GAP - 20} height={40}>
                  <line x1={0} y1={20} x2={(GAP - 34) * arrow} y2={20} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
                  {arrow > 0.95 && <path d={`M ${GAP - 42} 6 L ${GAP - 22} 20 L ${GAP - 42} 34`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
                </svg>
              )}
              <div style={{position: 'absolute', left: x, top: y, width: NW, opacity: Math.min(1, a * 2), transform: `translateY(${(1 - a) * 50}px) scale(${0.85 + 0.15 * a})`}}>
                <div style={{width: NW, height: NH, borderRadius: 20, overflow: 'hidden', border: `6px solid ${s.money ? ACC : '#fff'}`, boxShadow: '0 24px 50px rgba(0,0,0,0.5)', background: s.money ? ACC : '#000'}}>
                  {s.money ? (
                    <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', fontSize: 104}}>¥ 几百</div>
                  ) : (
                    <Img src={staticFile(`media/${s.img}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  )}
                </div>
                <div style={{marginTop: 22, textAlign: 'center', fontFamily: FONT, fontSize: 46, fontWeight: 900, color: s.money ? ACC : '#fff'}}>{s.label}</div>
              </div>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 片头一句：「本视频全程用 Claude 剪辑完成」，写在右上白墙上，Claude 大字出来前收走 ─────
export const Intro: React.FC<{t: number; from: number; to: number}> = ({t, from, to}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from, 0.5);
  const o = k(t, to - 0.3, 0.3);
  const text = '本视频全程用 Claude 剪辑完成';
  const n = Math.round(text.length * k(t, from + 0.2, 0.9, Easing.linear));
  const line = k(t, from + 1.1, 0.5, Easing.inOut(Easing.quad));
  return (
    <div style={{position: 'absolute', left: 1180, top: 70, opacity: e * (1 - o), transform: `translateY(${(1 - e) * -20}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{transform: `rotate(${(t - from) * 60}deg)`, display: 'flex'}}>
          <Burst size={56} color={ACC} />
        </div>
        <div style={{fontFamily: FONT, fontSize: 30, fontWeight: 800, color: '#48484a', letterSpacing: 4}}>MADE WITH CLAUDE</div>
      </div>
      <div style={{marginTop: 10, fontFamily: FONT, fontSize: 50, fontWeight: 900, color: '#1d1d1f', whiteSpace: 'nowrap'}}>
        {text.slice(0, n).split('Claude').map((part, i, arr) => (
          <React.Fragment key={i}>
            {part}
            {i < arr.length - 1 && <span style={{color: ACC}}>Claude</span>}
          </React.Fragment>
        ))}
        <span style={{opacity: n < text.length && Math.floor((t - from) * 4) % 2 === 0 ? 1 : 0, color: ACC}}>|</span>
      </div>
      <div style={{marginTop: 8, height: 6, width: 640 * line, borderRadius: 3, background: ACC}} />
    </div>
  );
};
