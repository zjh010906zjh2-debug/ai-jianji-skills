import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {Vid} from './kit';
import {C, FONT} from './theme';
import {back, Big, Chamber, clamp, Cut, Flap, inOut, k, out4, PaperCard, Ransom, Scribble, Sfx, Sub, useT, Voice} from './demos';

// 同一句口播 × 五种包装：「其实从整体上来看呢 GPT 做的其实并不差 / 但是呢 Fable 5.2 在这个细节与创新上它能做的更好」
// KVLX2580 0–7.8s（片中 157.39s 起），字级时间（样片内秒）：GPT 1.53 · 并不差 2.25 · 但是 3.17 · Fable 3.61 · 细节 4.85 · 创新 5.81 · 更好 7.25
export const G0 = 157.39;
export const SAME_DUR = 7.8;
export const W = {gpt: 1.53, ok: 2.25, but: 3.17, fable: 3.61, detail: 4.85, inno: 5.81, better: 7.25};
export const LINES: [number, string][] = [
  [0.05, '其实从整体上来看呢'],
  [1.5, 'GPT 做的其实并不差'],
  [3.17, '但是呢 Fable 5.2'],
  [4.4, '在这个细节与创新上'],
  [6.5, '它能做的更好'],
];
// 素材从某一刻开始播
export const At: React.FC<{from: number; children: React.ReactNode}> = ({from, children}) => (
  <Sequence from={Math.round(from * 25)} layout="none">
    {children}
  </Sequence>
);

// ───────── 1 纸片拼贴 ─────────
export const SameCollage: React.FC = () => {
  const t = useT();
  const step = Math.floor(t * 12);
  const jit = (n: number) => ((Math.sin(step * 12.9898 + n * 78.233) * 43758.5453) % 1) * 2;
  const gptGray = k(t, W.fable, 0.3); // Fable 拍下来时 GPT 那张褪色
  const better = k(t, W.better, 0.18, back);
  return (
    <AbsoluteFill style={{background: '#efe6d2', overflow: 'hidden'}}>
      <Voice g0={G0} dur={SAME_DUR} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(120,90,40,0.13) 1.3px, transparent 1.3px)', backgroundSize: '9px 9px'}} />
      <div style={{position: 'absolute', left: -60, top: 620, width: 1100, height: 120, background: '#1d1d1f', transform: 'rotate(-4deg)'}} />
      <div style={{filter: `grayscale(${gptGray}) brightness(${1 - 0.15 * gptGray})`}}>
        <PaperCard t={t} at={W.gpt} x={90} y={80} rot={-6}>
          <At from={W.gpt}><Vid src="web/home_gpt" at={1} /></At>
        </PaperCard>
      </div>
      {t > W.gpt && <Ransom text="GPT" t={t} at={W.gpt + 0.05} x={770} y={70} />}
      {t > W.ok && <Ransom text="并不差" t={t} at={W.ok} x={770} y={170} />}
      <PaperCard t={t} at={W.fable} x={420} y={270} rot={4}>
        <At from={W.fable}><Vid src="web/home_fable" at={1} /></At>
      </PaperCard>
      <PaperCard t={t} at={W.detail} x={70} y={560} rot={-4}>
        <At from={W.detail}><Vid src="web/ring_fable" at={4} /></At>
      </PaperCard>
      <Scribble t={t} at={W.detail + 0.15} x={70} y={560} w={640} h={370} />
      <PaperCard t={t} at={W.inno} x={560} y={600} rot={6}>
        <At from={W.inno}><Vid src="web/retail_fable" at={2} /></At>
      </PaperCard>
      {t > W.fable && <Ransom text="Fable5.2" t={t} at={W.fable + 0.05} x={700} y={290} />}
      {t > W.detail && <Ransom text="细节" t={t} at={W.detail} x={70} y={520} />}
      {t > W.inno && <Ransom text="创新" t={t} at={W.inno} x={900} y={560} />}
      <div style={{position: 'absolute', left: 1010 + jit(1), top: 170 + jit(2), width: 1180, height: 664, transform: `rotate(${2 + jit(3) * 0.4}deg)`, transformOrigin: '50% 100%', filter: 'drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(10px 14px 0 rgba(0,0,0,0.25))'}}>
        <Cut src="kv_cut.webm" style={{width: 1180, height: 664}} />
      </div>
      {better > 0 && (
        <div style={{position: 'absolute', left: 1260, top: 640, fontFamily: FONT.cn, fontSize: 150, fontWeight: 900, color: '#fff', background: C.accent, padding: '0 34px', transform: `rotate(-7deg) scale(${better})`, boxShadow: '8px 10px 0 rgba(0,0,0,0.3)'}}>更好！</div>
      )}
      <Sub paper t={t} lines={LINES} />
      {[W.gpt, W.fable, W.detail, W.inno].map((a) => (
        <Sfx key={a} at={a} file="pk-paper-paper-slide.mp3" vol={0.45} />
      ))}
      <Sfx at={W.detail + 0.15} file="pk-text-marker-pen-line.mp3" vol={0.35} />
      <Sfx at={W.better} file="slam.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

// ───────── 2 走进画面 ─────────
// GPT 页面在大屏上 →「但是呢」大屏甩成 Fable 页面 → 说到 Fable 冲进屏幕 → 人落进页面里，细节 / 创新两处依次放出
export const SameWalkIn: React.FC = () => {
  const t = useT();
  const PUSH = W.fable;
  const p = k(t, PUSH, 0.7, Easing.inOut(Easing.quad));
  const sS = 0.6 + 0.4 * p;
  const room = 1 - p;
  const swap = k(t, W.but, 0.3, inOut); // 屏内 GPT → Fable 甩切
  const hostOut = k(t, PUSH, 0.5, Easing.in(Easing.quad));
  const drop = k(t, 4.5, 0.45, back);
  const flash = interpolate(t, [PUSH + 0.5, PUSH + 0.65, PUSH + 0.9], [0, 0.9, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#07080c', overflow: 'hidden'}}>
      <Voice g0={G0} dur={SAME_DUR} />
      <AbsoluteFill style={{opacity: room, background: 'radial-gradient(ellipse at 50% 38%, #1d2a44 0%, #07080c 65%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, height: 320, opacity: room, background: 'linear-gradient(#0d1220, #05060a)', borderTop: '1px solid rgba(120,160,255,0.25)'}} />
      <div style={{position: 'absolute', left: 960, top: 420, width: 1920, height: 1080, transform: `translate(-50%, -50%) scale(${sS})`}}>
        <div style={{position: 'absolute', inset: -26, borderRadius: 34 * room, background: '#111', boxShadow: `0 0 ${140 * room}px rgba(80,140,255,${0.45 * room})`, border: `${4 * room}px solid #2a2f3a`}} />
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 14 * room}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${-swap * 1920}px)`, filter: `blur(${Math.sin(swap * Math.PI) * 18}px)`}}>
            <Vid src="web/home_gpt" at={1} />
          </div>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - swap) * 1920}px)`, filter: `blur(${Math.sin(swap * Math.PI) * 18}px)`}}>
            {t < W.detail ? <Vid src="web/home_fable" at={1} /> : t < W.inno ? <At from={W.detail}><Vid src="web/ring_fable" at={4} /></At> : <At from={W.inno}><Vid src="web/retail_fable" at={2} /></At>}
          </div>
        </div>
        {/* 屏幕标签 */}
        <div style={{position: 'absolute', right: 40, top: 40, fontFamily: FONT.cn, fontSize: 54, fontWeight: 900, color: '#fff', background: swap > 0.5 ? C.accent : '#4b5568', padding: '8px 24px', borderRadius: 12, opacity: room}}>{swap > 0.5 ? 'Fable 5.2' : 'GPT-6 Astra'}</div>
      </div>
      <div style={{position: 'absolute', left: 400, top: 790, width: 1120, height: 160, opacity: 0.25 * room, background: 'linear-gradient(rgba(90,150,255,0.6), transparent)', filter: 'blur(20px)'}} />
      {hostOut < 1 && (
        <div style={{position: 'absolute', left: -60 - 900 * hostOut, top: 160 + 300 * hostOut, width: 1240, height: 698, transform: `scale(${1.15 + 0.9 * hostOut})`, transformOrigin: '30% 100%', filter: `blur(${hostOut * 24}px) drop-shadow(0 30px 40px rgba(0,0,0,0.6))`, opacity: 1 - hostOut * 0.6}}>
          <Cut src="kv_cut.webm" style={{width: 1240, height: 698}} />
        </div>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {t >= 4.5 && (
        <>
          <div style={{position: 'absolute', left: 1420, top: 1000, width: 460, height: 60, borderRadius: '50%', background: 'rgba(0,0,0,0.5)', filter: 'blur(14px)', opacity: drop}} />
          <div style={{position: 'absolute', left: 1180, top: 470 - (1 - drop) * 700, width: 960, height: 540, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))'}}>
            <Cut src="kv_cut.webm" style={{width: 960, height: 540}} />
          </div>
        </>
      )}
      <Sub t={t} lines={LINES} />
      <Sfx at={W.but} file="pk-transition-wind-swoosh-short.mp3" vol={0.35} />
      <Sfx at={PUSH} file="pk-transition-air-whoosh-powerful.mp3" vol={0.4} />
      <Sfx at={4.6} file="pk-impact-impact-deep-whoosh.mp3" vol={0.35} />
      <Sfx at={W.inno} file="pk-transition-transition-soft.mp3" vol={0.3} />
    </AbsoluteFill>
  );
};

// ───────── 3 文字动画（字在人后 + 人前盖章） ─────────
export const SameKinetic: React.FC = () => {
  const t = useT();
  const flip = k(t, W.but, 0.3, inOut);
  const bg = `rgb(${Math.round(232 + 23 * flip)}, ${Math.round(232 - 126 * flip)}, ${Math.round(236 - 205 * flip)})`;
  const slam = (a: number) => (t > a && t < a + 0.25 ? Math.sin((t - a) * 90) * 10 * (1 - (t - a) / 0.25) : 0);
  const shake = slam(W.ok) + slam(W.detail) + slam(W.inno) + slam(W.better) * 1.6;
  const pk = (a: number, amt: number) => amt * (k(t, a, 0.12) - k(t, a + 0.12, 0.35));
  const punch = 1 + pk(W.gpt, 0.03) + pk(W.fable, 0.04) + pk(W.better, 0.07);
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden', transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Voice g0={G0} dur={SAME_DUR} />
      <Big t={t} at={0.05} out={1.4} text="从整体上来看" size={150} color="#b9b9c0" y={80} from="up" />
      <Big t={t} at={W.gpt} out={W.but - 0.1} text="GPT" size={380} color="#bdbdc3" y={20} from="left" spacing={-20} />
      <Big t={t} at={W.fable} text="Fable 5.2" size={250} color="rgba(255,255,255,0.92)" y={40} from="right" spacing={-12} />
      <div style={{position: 'absolute', left: 0, top: 40, width: 1920, height: 1080, transform: `scale(${punch * 0.86})`, transformOrigin: '50% 100%'}}>
        <Cut src="kv_cut.webm" style={{width: 1920, height: 1080}} />
      </div>
      <Big t={t} at={W.ok} out={W.but - 0.1} text="并不差" size={200} color="#1d1d1f" y={660} />
      {/* 细节 / 创新：左右两侧砸下 */}
      {t > W.detail && (
        <div style={{position: 'absolute', left: 120, top: 560, fontFamily: FONT.cn, fontSize: 210, fontWeight: 900, color: '#fff', transform: `rotate(-6deg) scale(${1.6 - 0.6 * k(t, W.detail, 0.2, Easing.out(Easing.cubic))})`, opacity: k(t, W.detail, 0.12) * (1 - k(t, W.better - 0.1, 0.2)), textShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>细节</div>
      )}
      {t > W.inno && (
        <div style={{position: 'absolute', right: 120, top: 560, fontFamily: FONT.cn, fontSize: 210, fontWeight: 900, color: '#1d1d1f', transform: `rotate(5deg) scale(${1.6 - 0.6 * k(t, W.inno, 0.2, Easing.out(Easing.cubic))})`, opacity: k(t, W.inno, 0.12) * (1 - k(t, W.better - 0.1, 0.2))}}>创新</div>
      )}
      <Big t={t} at={W.better} text="更好" size={330} color="#fff" y={580} />
      {t > W.better && <div style={{position: 'absolute', left: 560, right: 560, top: 930, height: 18, background: '#1d1d1f', transformOrigin: '0 50%', transform: `scaleX(${k(t, W.better + 0.15, 0.3)})`}} />}
      <Sfx at={W.gpt} file="pk-transition-wind-swoosh-short.mp3" vol={0.35} />
      <Sfx at={W.ok} file="pk-text-typewriter-hit-soft.mp3" vol={0.35} />
      <Sfx at={W.but} file="pk-transition-sweep-scifi-fast.mp3" vol={0.3} />
      <Sfx at={W.detail} file="slam.mp3" vol={0.3} />
      <Sfx at={W.inno} file="slam.mp3" vol={0.3} />
      <Sfx at={W.better} file="pk-impact-hit-fast-exciting.mp3" vol={0.4} />
    </AbsoluteFill>
  );
};

// ───────── 4 新闻台 ─────────
// 主播窗 + 评分板（整体 / 细节 / 创新三行，说到哪行打哪行的分）+ 快讯条 + 滚动字条
const TICK = '网页审美实测：同一段提示词　｜　GPT-6 Astra 整体并不差　｜　Fable 5.2 细节与创新更胜一筹　｜　环形字幕带贴纸动效　｜　零售板块做成鼠标视差场景　｜　';
const Mark: React.FC<{t: number; at: number; good: boolean}> = ({t, at, good}) => {
  if (t < at) return <div style={{width: 120, textAlign: 'center', color: '#3b4660', fontSize: 50, fontWeight: 900}}>—</div>;
  const s = k(t, at, 0.25, back);
  return <div style={{width: 120, textAlign: 'center', color: good ? '#3ddc84' : '#8a94aa', fontSize: 58, fontWeight: 900, transform: `scale(${s})`}}>{good ? '★' : '○'}</div>;
};
export const SameNews: React.FC = () => {
  const t = useT();
  const live = 0.5 + 0.5 * Math.sin(t * 8);
  const frame = k(t, 0, 0.5);
  const strap = k(t, 0.4, 0.45);
  const board = k(t, 0.8, 0.5);
  const verdict = k(t, W.better, 0.3, back);
  const rows: [string, number, boolean, number, boolean][] = [
    ['整体完成度', W.ok, true, W.ok + 0.1, true],
    ['细节', W.detail, true, W.detail + 0.1, false],
    ['创新', W.inno, true, W.inno + 0.1, false],
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(135deg, #0a1630 0%, #081022 55%, #120a1c 100%)', overflow: 'hidden', fontFamily: FONT.cn}}>
      <Voice g0={G0} dur={SAME_DUR} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: -400 + ((t * 220 + i * 700) % 2700), top: -200, width: 160, height: 1500, background: 'linear-gradient(rgba(80,140,255,0), rgba(80,140,255,0.12), rgba(80,140,255,0))', transform: 'rotate(22deg)'}} />
      ))}
      <div style={{position: 'absolute', left: 60, top: 44, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{background: '#e5302a', color: '#fff', fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: live}} />
          LIVE
        </div>
        <div style={{color: '#fff', fontSize: 34, fontWeight: 800, letterSpacing: 2}}>AI 测评快讯 · 网页审美</div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 120, width: 1060, height: 640, borderRadius: 18, overflow: 'hidden', border: '3px solid rgba(120,170,255,0.45)', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transform: `translateX(${(frame - 1) * 300}px)`, opacity: frame}}>
        <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 1060, height: 640, objectFit: 'cover', objectPosition: '50% 30%'}} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 780, height: 96, display: 'flex', clipPath: `inset(0 ${(1 - strap) * 100}% 0 0)`}}>
        <div style={{background: C.accent, color: '#fff', fontSize: 44, fontWeight: 900, padding: '0 28px', display: 'flex', alignItems: 'center'}}>主播</div>
        <div style={{background: 'rgba(255,255,255,0.95)', color: '#0a1630', fontSize: 34, fontWeight: 800, padding: '0 28px', display: 'flex', alignItems: 'center'}}>同一段提示词 · Fable 5.2 vs GPT-6 Astra</div>
      </div>
      {/* 评分板 */}
      <div style={{position: 'absolute', left: 1150, top: 120, width: 710, height: 756, borderRadius: 18, background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.12)', opacity: board, transform: `translateY(${(1 - board) * 40}px)`, padding: '40px 40px', boxSizing: 'border-box'}}>
        <div style={{display: 'flex', color: '#9aa3b5', fontSize: 30, fontWeight: 800}}>
          <div style={{flex: 1}}>评分项</div>
          <div style={{width: 120, textAlign: 'center', color: C.accent}}>Fable</div>
          <div style={{width: 120, textAlign: 'center', color: '#8fb3ff'}}>GPT</div>
        </div>
        {rows.map(([name, fa, fg, ga, gg], i) => {
          const hot = t > fa && t < fa + 1.0;
          return (
            <div key={name} style={{display: 'flex', alignItems: 'center', height: 130, marginTop: i ? 0 : 20, borderTop: '1px solid rgba(255,255,255,0.1)', background: hot ? 'rgba(255,106,31,0.12)' : undefined, borderRadius: 10}}>
              <div style={{flex: 1, color: '#fff', fontSize: 46, fontWeight: 900, paddingLeft: 10}}>{name}</div>
              <Mark t={t} at={fa} good={fg} />
              <Mark t={t} at={ga} good={gg} />
            </div>
          );
        })}
        {verdict > 0 && (
          <div style={{marginTop: 40, background: C.accent, color: '#fff', fontSize: 58, fontWeight: 900, padding: '14px 0', textAlign: 'center', borderRadius: 12, transform: `scale(${verdict})`}}>Fable 5.2 更胜一筹</div>
        )}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, background: '#f2f2f2', display: 'flex', alignItems: 'center', overflow: 'hidden'}}>
        <div style={{background: '#e5302a', color: '#fff', fontWeight: 900, fontSize: 36, height: '100%', padding: '0 30px', display: 'flex', alignItems: 'center', zIndex: 2}}>最新</div>
        <div style={{whiteSpace: 'nowrap', fontSize: 36, fontWeight: 700, color: '#0a1630', transform: `translateX(${1900 - t * 260}px)`}}>{TICK + TICK}</div>
      </div>
      <Sub bottom={118} t={t} lines={LINES} />
      <Sfx at={0} file="pk-scifi-hitech-bleep.mp3" vol={0.3} />
      <Sfx at={W.ok} file="pk-ui-pop.mp3" vol={0.3} />
      <Sfx at={W.detail} file="pk-ui-pop.mp3" vol={0.3} />
      <Sfx at={W.inno} file="pk-ui-pop.mp3" vol={0.3} />
      <Sfx at={W.better} file="pk-impact-hit-fast-exciting.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

// ───────── 5 对比实验室 ─────────
// 两间实验舱：说到 GPT 亮 GPT（并不差 → 打勾）、说到 Fable 亮 Fable，细节 / 创新两根能量条依次充满，「更好」WIN + 比分翻牌
const Meter: React.FC<{t: number; at: number; label: string; x: number}> = ({t, at, label, x}) => {
  const v = k(t, at, 0.6, out4);
  return (
    <div style={{position: 'absolute', left: x, top: 846, width: 380, fontFamily: FONT.cn}}>
      <div style={{color: v > 0 ? '#fff' : '#555', fontSize: 34, fontWeight: 900, marginBottom: 10}}>{label}</div>
      <div style={{height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
        <div style={{width: `${v * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.accent}, #ffb020)`, boxShadow: `0 0 20px ${C.accent}`}} />
      </div>
    </div>
  );
};
export const SameLab: React.FC = () => {
  const t = useT();
  const gLit = t < W.gpt ? 1 : t < W.but ? 1 : 0;
  const fLit = t < W.gpt ? 1 : t < W.but ? 0 : 1;
  const win = k(t, W.better, 0.3, back);
  const flip = k(t, W.better + 0.2, 0.5, inOut);
  const check = k(t, W.ok, 0.3, back) * (1 - k(t, W.but, 0.3));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #1b1f2a 0%, #07080b 70%)', overflow: 'hidden'}}>
      <Voice g0={G0} dur={SAME_DUR} />
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 6px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 36, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, fontFamily: FONT.cn}}>
        <div style={{color: C.accent, fontSize: 40, fontWeight: 900, width: 330, textAlign: 'right'}}>Fable 5.2</div>
        <Flap v={2} flip={flip} />
        <div style={{color: '#fff', fontSize: 80, fontWeight: 900}}>:</div>
        <Flap v={0} flip={0} />
        <div style={{color: '#8fb3ff', fontSize: 40, fontWeight: 900, width: 330}}>GPT-6 Astra</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', fontFamily: FONT.mono, fontSize: 30, color: '#9aa3b5', letterSpacing: 4}}>
        ROUND 3 · 整体审美 · {Math.min(t, W.better).toFixed(2)}s
      </div>
      <Chamber t={t} side={-1} lit={fLit} win={win} label="Fable 5.2">
        {t < W.detail ? <Vid src="web/home_fable" at={1} /> : t < W.inno ? <At from={W.detail}><Vid src="web/ring_fable" at={4} /></At> : <At from={W.inno}><Vid src="web/retail_fable" at={2} /></At>}
      </Chamber>
      <Chamber t={t} side={1} lit={gLit} win={0} label="GPT-6 Astra">
        <Vid src="web/home_gpt" at={1} />
      </Chamber>
      {/* GPT「并不差」：绿勾 */}
      {check > 0 && (
        <div style={{position: 'absolute', left: 1400 - 90, top: 420, width: 180, height: 180, borderRadius: 90, background: 'rgba(61,220,132,0.9)', color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${check})`, boxShadow: '0 0 40px rgba(61,220,132,0.7)'}}>✓</div>
      )}
      <Meter t={t} at={W.detail} label="细节" x={160} />
      <Meter t={t} at={W.inno} label="创新" x={560} />
      <div style={{position: 'absolute', left: 50, top: 40, width: 190, height: 190, borderRadius: 95, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 12px 30px rgba(0,0,0,0.5)'}}>
        <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 420, height: 236, marginLeft: -115, marginTop: -6}} />
      </div>
      <Sub t={t} lines={LINES} />
      <Sfx at={W.gpt} file="pk-ui-ui-click-tone.mp3" vol={0.35} />
      <Sfx at={W.ok} file="ding.mp3" vol={0.3} />
      <Sfx at={W.but} file="pk-ui-ui-click-tone.mp3" vol={0.35} />
      <Sfx at={W.detail} file="pk-data-data-load-os.mp3" vol={0.25} />
      <Sfx at={W.inno} file="pk-data-data-load-os.mp3" vol={0.25} />
      <Sfx at={W.better} file="pk-impact-hit-fast-exciting.mp3" vol={0.4} />
      <Sfx at={W.better + 0.2} file="pk-mech-lock-quick.mp3" vol={0.4} />
    </AbsoluteFill>
  );
};

export const SAME = [
  {id: 'Same1-Collage', c: SameCollage},
  {id: 'Same2-WalkIn', c: SameWalkIn},
  {id: 'Same3-Kinetic', c: SameKinetic},
  {id: 'Same4-News', c: SameNews},
  {id: 'Same5-Lab', c: SameLab},
];
