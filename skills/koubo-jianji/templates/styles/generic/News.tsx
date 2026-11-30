import React from 'react';
import {AbsoluteFill} from 'remotion';
import {back, Captions, FONT, Host, k, KeywordSfx, kwAt, Props, Sfx, useT, Voice} from './common';

// 新聞台：主播窗 + 重點板（每個關鍵詞到點就加一行並打星，最多顯示 5 行）+ LIVE + 名牌條 + 滾動字條
export const News: React.FC<Props> = (p) => {
  const t = useT();
  const live = 0.5 + 0.5 * Math.sin(t * 8);
  const frame = k(t, 0, 0.5);
  const strap = k(t, 0.4, 0.45);
  const board = k(t, 0.8, 0.5);
  const items = p.cards.flatMap((c) => c.keywords.map((x) => ({x, at: kwAt(c, x)}))).filter((i, n, all) => all.findIndex((o) => o.x === i.x) === n);
  const shown = items.filter((i) => t >= i.at);
  const rows = shown.slice(-5);
  const tick = p.cards.map((c) => c.text).join('　｜　') + '　｜　';
  return (
    <AbsoluteFill style={{background: 'linear-gradient(135deg, #0a1630 0%, #081022 55%, #120a1c 100%)', overflow: 'hidden', fontFamily: FONT}}>
      <Voice src={p.audio} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: -400 + ((t * 220 + i * 700) % 2700), top: -200, width: 160, height: 1500, background: 'linear-gradient(rgba(80,140,255,0), rgba(80,140,255,0.12), rgba(80,140,255,0))', transform: 'rotate(22deg)'}} />
      ))}
      <div style={{position: 'absolute', left: 60, top: 44, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{background: '#e5302a', color: '#fff', fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 10}}>
          <div style={{width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: live}} />
          LIVE
        </div>
        <div style={{color: '#fff', fontSize: 34, fontWeight: 800, letterSpacing: 2}}>{p.title}</div>
      </div>
      <div style={{position: 'absolute', left: 60, top: 120, width: 1060, height: 640, borderRadius: 18, overflow: 'hidden', border: '3px solid rgba(120,170,255,0.45)', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transform: `translateX(${(frame - 1) * 300}px)`, opacity: frame}}>
        <Host src={p.video} style={{objectPosition: '50% 30%'}} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 780, height: 96, display: 'flex', clipPath: `inset(0 ${(1 - strap) * 100}% 0 0)`}}>
        <div style={{background: p.accent, color: '#fff', fontSize: 44, fontWeight: 900, padding: '0 28px', display: 'flex', alignItems: 'center'}}>{p.name || '主播'}</div>
        <div style={{background: 'rgba(255,255,255,0.95)', color: '#0a1630', fontSize: 34, fontWeight: 800, padding: '0 28px', display: 'flex', alignItems: 'center'}}>{p.title}</div>
      </div>
      <div style={{position: 'absolute', left: 1150, top: 120, width: 710, height: 756, borderRadius: 18, background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(255,255,255,0.12)', opacity: board, transform: `translateY(${(1 - board) * 40}px)`, padding: 40, boxSizing: 'border-box'}}>
        <div style={{color: '#8fb3ff', fontSize: 30, fontWeight: 800}}>本段重點</div>
        {rows.map((r, i) => {
          const e = k(t, r.at, 0.3, back);
          const hot = t - r.at < 1.2;
          return (
            <div key={r.x} style={{display: 'flex', alignItems: 'center', gap: 20, height: 118, borderTop: i ? '1px solid rgba(255,255,255,0.1)' : undefined, marginTop: i ? 0 : 16, transform: `translateX(${(1 - e) * 60}px)`, opacity: Math.min(1, e * 2)}}>
              <div style={{color: hot ? p.accent : '#3ddc84', fontSize: 52, fontWeight: 900, transform: `scale(${e})`}}>★</div>
              <div style={{color: '#fff', fontSize: Math.min(56, Math.floor(560 / Math.max(1, r.x.length))), fontWeight: 900, whiteSpace: 'nowrap'}}>{r.x}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, background: '#f2f2f2', display: 'flex', alignItems: 'center', overflow: 'hidden'}}>
        <div style={{background: '#e5302a', color: '#fff', fontWeight: 900, fontSize: 36, height: '100%', padding: '0 30px', display: 'flex', alignItems: 'center', zIndex: 2}}>最新</div>
        <div style={{whiteSpace: 'nowrap', fontSize: 36, fontWeight: 700, color: '#0a1630', transform: `translateX(${1900 - t * 260}px)`}}>{tick + tick + tick}</div>
      </div>
      <Captions cards={p.cards} accent={p.accent} bottom={118} />
      <Sfx at={0} file="pk-scifi-hitech-bleep.mp3" vol={0.25} />
      <KeywordSfx cards={p.cards} />
    </AbsoluteFill>
  );
};
