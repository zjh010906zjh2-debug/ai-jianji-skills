import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile} from 'remotion';

// 第二轮审片（2026-11-17）加的：墙上手写算帐、原片 vs Claude 滑杆对比、网友素材署名、结尾贴纸
const ACC = '#D97757';
const FONT = '"PingFang SC", "PingFang TC", "Noto Sans CJK SC", sans-serif';
const SERIF = '"Songti SC", "Songti TC", "Noto Serif SC", Georgia, serif';
const HAND = '"Hannotate SC", "Hannotate TC", "Kaiti TC", cursive';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out4 = Easing.out(Easing.poly(4));
const k = (t: number, a: number, d: number, e = out4) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
const F = (s: number) => Math.round(s * 30);

// ───── 墙上手写算帐：像在人右侧的白墙上边说边写（手札体），只写在手扬不到的地方 ─────
type Note = {at: number; text: string; x: number; y: number; size: number; color?: string; strike?: number; circle?: number};
const NOTE_GROUPS: {from: number; to: number; notes: Note[]}[] = [
  {
    from: 131.18,
    to: 152.0,
    notes: [
      {at: 131.35, text: '算一笔账', x: 1340, y: 70, size: 74, color: '#c2410c'},
      {at: 134.6, text: '1 分钟视频', x: 1360, y: 175, size: 60},
      {at: 135.3, text: '= 周额度 10%', x: 1360, y: 255, size: 60, color: '#c2410c'},
      {at: 141.0, text: '1 个月会员', x: 1360, y: 345, size: 60},
      {at: 143.45, text: '≈ 剪 60 分钟', x: 1360, y: 425, size: 60, color: '#c2410c', circle: 144.3},
    ],
  },
  {
    from: 152.2,
    to: 157.6,
    notes: [
      {at: 152.35, text: '市场价 ¥5000', x: 1360, y: 110, size: 66, strike: 154.2},
      {at: 154.47, text: 'Claude ≈ ¥140', x: 1350, y: 230, size: 78, color: '#c2410c', circle: 155.4},
    ],
  },
  {
    from: 157.7,
    to: 165.1,
    notes: [
      {at: 159.95, text: 'API 中转', x: 1380, y: 90, size: 60},
      {at: 164.06, text: '¥5–10 / 分钟', x: 1380, y: 175, size: 66, color: '#c2410c'},
    ],
  },
];
export const NOTE_TIMES = NOTE_GROUPS.flatMap((g) => g.notes.map((n) => n.at));

export const WallNotes: React.FC<{t: number}> = ({t}) => (
  <>
    {NOTE_GROUPS.map((g, gi) => {
      if (t < g.from || t > g.to) return null;
      const o = k(t, g.to - 0.3, 0.3);
      return (
        <AbsoluteFill key={gi} style={{opacity: 1 - o}}>
          {g.notes.map((n, i) => {
            if (t < n.at) return null;
            const w = k(t, n.at, Math.max(0.5, n.text.length * 0.09), Easing.linear); // 一笔一笔写出来
            const st = n.strike ? k(t, n.strike, 0.35, Easing.inOut(Easing.quad)) : 0;
            const ci = n.circle ? k(t, n.circle, 0.6, Easing.inOut(Easing.quad)) : 0;
            const L = n.text.length * n.size * 0.82; // 估算字串宽度
            return (
              <div key={i} style={{position: 'absolute', left: n.x, top: n.y, fontFamily: HAND, fontWeight: 700, fontSize: n.size, color: n.color ?? '#1d1d1f', whiteSpace: 'nowrap', transform: `rotate(${(i % 2 ? 1 : -1) * 1.5}deg)`}}>
                <span style={{display: 'inline-block', clipPath: `inset(0 ${(1 - w) * 100}% -20% 0)`}}>{n.text}</span>
                <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}>
                  {st > 0 && <path d={`M -10 ${n.size * 0.62} L ${L * st} ${n.size * 0.48}`} stroke="#d0261d" strokeWidth={7} strokeLinecap="round" fill="none" />}
                  {ci > 0 && (
                    // 手绘椭圆圈住整串字（从左上起笔，顺时针一圈多一点）
                    <ellipse cx={L / 2} cy={n.size * 0.62} rx={L / 2 + 34} ry={n.size * 0.78} stroke="#d0261d" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ci} transform={`rotate(-3 ${L / 2} ${n.size * 0.62})`} />
                  )}
                </svg>
              </div>
            );
          })}
        </AbsoluteFill>
      );
    })}
  </>
);

// 网友素材的署名（右上角，小）
export const Credit: React.FC<{t: number; from: number; to: number; text: string}> = ({t, from, to, text}) => {
  if (t < from || t >= to) return null;
  const e = k(t, from + 0.2, 0.35);
  return (
    <div style={{position: 'absolute', right: 40, top: 40, fontFamily: FONT, fontSize: 30, fontWeight: 800, color: '#fff', background: 'rgba(12,10,9,0.6)', padding: '8px 18px', borderRadius: 10, opacity: e}}>
      <span style={{color: '#1d9bf0'}}>𝕏 </span>
      {text}
    </div>
  );
};

// 「同一个 Skill，剪出来完全不在一个级别」：同一段口播的原片 vs Claude 剪的成片，滑杆从右往左推
export const Compare: React.FC<{t: number; from: number; to: number; mid: number; full: number}> = ({t, from, to, mid, full}) => {
  if (t < from || t >= to) return null;
  const a = k(t, from + 0.2, 0.8, Easing.inOut(Easing.cubic));
  const b = k(t, full, 0.9, Easing.inOut(Easing.cubic));
  const x = 1920 - 960 * a - 820 * b;
  const lab = (txt: string, left: boolean, hot: boolean) => (
    <div style={{position: 'absolute', ...(left ? {left: 48, top: 370} : {right: 48, top: 40}), fontFamily: FONT, fontSize: 40, fontWeight: 900, color: hot ? '#fff' : '#1d1d1f', background: hot ? ACC : 'rgba(255,255,255,0.88)', padding: '6px 22px', borderRadius: 12}}>{txt}</div>
  );
  return (
    <Sequence from={F(from)} durationInFrames={F(to - from) + 2} layout="none">
      <AbsoluteFill style={{background: '#000'}}>
        <OffthreadVideo src={staticFile('media/edit_raw.mp4')} muted style={{width: '100%', height: '100%', filter: 'saturate(0.75)'}} />
        <AbsoluteFill style={{clipPath: `inset(0 0 0 ${x}px)`}}>
          <OffthreadVideo src={staticFile('media/edit_claude.mp4')} muted style={{width: '100%', height: '100%'}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: x - 3, top: 0, bottom: 0, width: 6, background: '#fff', boxShadow: '0 0 24px rgba(0,0,0,0.5)'}} />
        <div style={{position: 'absolute', left: x - 34, top: 506, width: 68, height: 68, borderRadius: 34, background: '#fff', boxShadow: '0 6px 20px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, color: '#1d1d1f'}}>⇆</div>
        {x > 700 && lab('原片', true, false)}
        {t >= mid && lab('Claude 剪', false, true)}
      </AbsoluteFill>
    </Sequence>
  );
};

// ───── 结尾贴纸：白描边、硬投影、拍上墙（只在结尾用）─────
const STICKERS: {at: number; out: number; x: number; y: number; w: number; rot: number; img?: string; text?: string}[] = [
  {at: 255.14, out: 257.4, x: 1330, y: 90, w: 470, rot: -6, img: 'st_cash.jpg'},
  {at: 257.54, out: 263.6, x: 1340, y: 110, w: 500, rot: 4, text: 'Claude'},
  {at: 260.18, out: 263.6, x: 1380, y: 330, w: 420, rot: -5, img: 'st_term.jpg'},
  {at: 261.78, out: 263.6, x: 1290, y: 470, w: 380, rot: 6, img: 'claudeskills.png'},
];
export const STICKER_TIMES = [...STICKERS.map((s) => s.at), 263.74];
export const Stickers: React.FC<{t: number}> = ({t}) => (
  <>
    {STICKERS.map((s, i) => {
      if (t < s.at || t > s.out + 0.3) return null;
      const e = k(t, s.at, 0.22, Easing.in(Easing.quad));
      const o = k(t, s.out, 0.3);
      return (
        <div key={i} style={{position: 'absolute', left: s.x, top: s.y, width: s.w, transform: `rotate(${s.rot + (1 - e) * 10}deg) scale(${1.5 - 0.5 * e})`, opacity: Math.min(1, e * 3) * (1 - o), border: '10px solid #fff', borderRadius: 8, boxShadow: '10px 14px 0 rgba(0,0,0,0.22)', background: '#fff'}}>
          {s.img ? (
            <Img src={staticFile(`media/${s.img}`)} style={{width: '100%', display: 'block', aspectRatio: '16 / 9', objectFit: 'cover'}} />
          ) : (
            <div style={{fontFamily: SERIF, fontSize: 120, fontWeight: 700, color: '#1d1d1f', background: '#f4efe6', textAlign: 'center', padding: '20px 0'}}>
              <span style={{color: ACC}}>✳</span> {s.text}
            </div>
          )}
        </div>
      );
    })}
    {t >= 263.74 && (
      // 「下一期」：勒索信拼字贴在墙上，留到片尾
      <div style={{position: 'absolute', left: 1360, top: 140, display: 'flex', gap: 12}}>
        {'下期见'.split('').map((ch, i) => {
          const e = k(t, 263.74 + i * 0.12, 0.2, Easing.out(Easing.back(1.8)));
          const bg = ['#ffd84d', ACC, '#1d1d1f'][i % 3];
          return (
            <div key={i} style={{fontFamily: i % 2 ? SERIF : FONT, fontSize: 130, fontWeight: 900, padding: '0 18px', background: bg, color: bg === '#ffd84d' ? '#1d1d1f' : '#fff', transform: `rotate(${[-6, 4, -3][i]}deg) scale(${e})`, boxShadow: '6px 8px 0 rgba(0,0,0,0.25)'}}>
              {ch}
            </div>
          );
        })}
      </div>
    )}
  </>
);
