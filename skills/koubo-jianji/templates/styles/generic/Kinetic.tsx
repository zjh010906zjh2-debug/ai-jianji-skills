import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {Card, Captions, FONT, Host, inOut, k, kwAt, Props, Sfx, useT, Voice} from './common';

// 文字動畫：底色 + 人後大字（第一個關鍵詞）+ 人前蓋章（第二個關鍵詞）；轉折卡底色翻轉；最後一張卡重錘 + 底線
const fit = (s: string, max: number, width: number) => Math.min(max, Math.floor(width / Math.max(1, [...s].reduce((n, ch) => n + (/[\x00-\xff]/.test(ch) ? 0.58 : 1), 0))));

const Behind: React.FC<{t: number; c: Card; idx: number; next: number}> = ({t, c, idx, next}) => {
  const kw = c.keywords[0] || (c.keywords.length ? '' : c.text);
  if (!kw) return null;
  const a = c.keywords[0] ? kwAt(c, kw) : c.start;
  const z = Math.min(next, c.end + 0.5);
  if (t < a || t > z + 0.25) return null;
  const big = !!c.keywords[0];
  const e = k(t, a, 0.4);
  const o = k(t, z, 0.22, Easing.in(Easing.cubic));
  const dir = idx % 3;
  const tr = dir === 0 ? `translateX(${(e - 1) * 1300}px)` : dir === 1 ? `translateX(${(1 - e) * 1300}px)` : `translateY(${(1 - e) * 220}px)`;
  const size = big ? fit(kw, 380, 1760) : fit(kw, 130, 1500);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: big ? 40 : 110, textAlign: 'center', fontFamily: FONT, fontSize: size, fontWeight: 900, letterSpacing: big ? -6 : -2, lineHeight: 1, whiteSpace: 'nowrap', color: big ? 'var(--big)' : 'var(--mute)', opacity: e * (1 - o), transform: `${tr} translateY(${o * -100}px)`}}>
      {kw}
    </div>
  );
};

const Stamp: React.FC<{t: number; c: Card; next: number; last: boolean}> = ({t, c, next, last}) => {
  const kw = last ? c.keywords[c.keywords.length - 1] : c.keywords[1];
  if (!kw) return null;
  const a = kwAt(c, kw);
  const z = last ? 1e9 : Math.min(next, c.end + 0.5);
  if (t < a || t > z + 0.2) return null;
  const e = k(t, a, 0.2, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 610, textAlign: 'center', fontFamily: FONT, fontSize: fit(kw, last ? 300 : 210, 1500), fontWeight: 900, color: 'var(--stamp)', whiteSpace: 'nowrap', transform: `scale(${1.6 - 0.6 * e})`, opacity: Math.min(1, e * 3) * (1 - k(t, z, 0.2)), textShadow: '0 10px 30px rgba(0,0,0,0.18)'}}>{kw}</div>
      {last && <div style={{position: 'absolute', left: 560, right: 560, top: 930, height: 18, background: 'var(--stamp-line)', transformOrigin: '0 50%', transform: `scaleX(${k(t, a + 0.15, 0.3)})`}} />}
    </>
  );
};

export const Kinetic: React.FC<Props> = (p) => {
  const t = useT();
  // 每遇到一張轉折卡，底色在灰 / 強調色之間翻一次
  const turns = p.cards.filter((c) => c.turn).map((c) => c.start);
  let flip = 0;
  turns.forEach((a, i) => {
    const e = k(t, a, 0.3, inOut);
    flip = i % 2 === 0 ? flip + e * (1 - flip) : flip * (1 - e);
  });
  const hot = flip > 0.5;
  const bg = mix('#e8e8ec', p.accent, flip);
  const slams = p.cards.flatMap((c) => c.keywords.slice(1, 2).map((x) => kwAt(c, x)));
  const lastC = p.cards[p.cards.length - 1];
  if (lastC?.keywords.length) slams.push(kwAt(lastC, lastC.keywords[lastC.keywords.length - 1]));
  const shake = slams.reduce((n, a) => n + (t > a && t < a + 0.25 ? Math.sin((t - a) * 90) * 9 * (1 - (t - a) / 0.25) : 0), 0);
  const punches = p.cards.flatMap((c) => c.keywords.slice(0, 1).map((x) => kwAt(c, x)));
  const punch = 1 + punches.reduce((n, a) => n + 0.035 * (k(t, a, 0.12) - k(t, a + 0.12, 0.35)), 0);
  const vars = {'--big': hot ? 'rgba(255,255,255,0.92)' : '#bdbdc3', '--mute': hot ? 'rgba(255,255,255,0.6)' : '#b9b9c0', '--stamp': hot ? '#fff' : '#1d1d1f', '--stamp-line': hot ? '#1d1d1f' : p.accent} as React.CSSProperties;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden', transform: `translate(${shake}px, ${shake * 0.6}px)`, ...vars}}>
      <Voice src={p.audio} />
      {p.cards.map((c, i) => (
        <Behind key={i} t={t} c={c} idx={i} next={p.cards[i + 1]?.start ?? p.duration} />
      ))}
      <div style={{position: 'absolute', left: 0, top: 40, width: 1920, height: 1080, transform: `scale(${punch * 0.86})`, transformOrigin: '50% 100%'}}>
        <Host src={p.cutout} transparent style={{objectFit: 'contain'}} />
      </div>
      {p.cards.map((c, i) => (
        <Stamp key={i} t={t} c={c} next={p.cards[i + 1]?.start ?? p.duration} last={i === p.cards.length - 1} />
      ))}
      <Captions cards={p.cards} accent={hot ? '#1d1d1f' : p.accent} bottom={40} dark={!hot} />
      {punches.map((a, i) => (
        <Sfx key={'w' + i} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.25} />
      ))}
      {slams.map((a, i) => (
        <Sfx key={'s' + i} at={a} file="slam.mp3" vol={0.3} />
      ))}
      {turns.map((a, i) => (
        <Sfx key={'t' + i} at={a} file="pk-transition-sweep-scifi-fast.mp3" vol={0.25} />
      ))}
    </AbsoluteFill>
  );
};

function mix(a: string, b: string, f: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * f)).join(',')})`;
}
