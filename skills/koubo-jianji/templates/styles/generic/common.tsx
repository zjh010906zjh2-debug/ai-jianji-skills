import React from 'react';
import {Audio, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export type Card = {start: number; end: number; text: string; keywords: string[]; turn: boolean};
export type Props = {video: string; cutout: string; audio: string; duration: number; width: number; height: number; cards: Card[]; title: string; accent: string; name: string};

export const FONT = '"PingFang SC", "PingFang TC", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out4 = Easing.out(Easing.poly(4));
export const back = Easing.out(Easing.back(1.8));
export const inOut = Easing.inOut(Easing.cubic);
export const k = (t: number, a: number, d: number, e = out4) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
export const useT = () => useCurrentFrame() / useVideoConfig().fps;

// 關鍵詞在卡內出現的時刻：按它在字幕裡的字位置，在卡的起止之間線性估計
export const kwAt = (c: Card, kw: string) => {
  const i = Math.max(0, c.text.indexOf(kw));
  return c.start + (c.end - c.start) * (i / Math.max(1, c.text.length)) - 0.05;
};
export const cardAt = (cards: Card[], t: number) => cards.find((c, i) => t >= c.start - 0.05 && t < (cards[i + 1]?.start ?? c.end + 0.6));

export const Voice: React.FC<{src: string}> = ({src}) => (src ? <Audio src={src} /> : null);
export const Sfx: React.FC<{at: number; file: string; vol?: number}> = ({at, file, vol = 0.3}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(fps * 1.2)} layout="none">
      <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
    </Sequence>
  );
};
export const Host: React.FC<{src: string; style?: React.CSSProperties; transparent?: boolean}> = ({src, style, transparent}) =>
  src ? <OffthreadVideo src={src} muted transparent={transparent} style={{width: '100%', height: '100%', objectFit: 'cover', ...style}} /> : <div style={{width: '100%', height: '100%', background: '#888', ...style}} />;

// 底部一行字幕：關鍵詞換強調色並輕彈一下
export const Captions: React.FC<{cards: Card[]; accent: string; bottom?: number; dark?: boolean}> = ({cards, accent, bottom = 70, dark}) => {
  const t = useT();
  const c = cardAt(cards, t);
  if (!c || t > c.end + 0.6) return null;
  const parts: React.ReactNode[] = [];
  let rest = c.text;
  const kws = c.keywords.filter((x) => x && c.text.includes(x));
  while (rest) {
    const hits = kws.map((x) => ({x, i: rest.indexOf(x)})).filter((h) => h.i >= 0).sort((a, b) => a.i - b.i);
    if (!hits.length) {
      parts.push(rest);
      break;
    }
    const h = hits[0];
    if (h.i) parts.push(rest.slice(0, h.i));
    const pop = k(t, kwAt(c, h.x), 0.25, back);
    parts.push(
      <span key={parts.length} style={{color: t >= kwAt(c, h.x) ? accent : undefined, display: 'inline-block', transform: `scale(${t >= kwAt(c, h.x) ? 0.9 + 0.1 * pop + 0.08 * (1 - Math.abs(pop - 1)) : 1})`}}>
        {h.x}
      </span>,
    );
    rest = rest.slice(h.i + h.x.length);
  }
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontSize: 52, fontWeight: 800, color: dark ? '#1d1d1f' : '#fff', padding: '10px 28px', borderRadius: 14, background: dark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{parts}</div>
    </div>
  );
};

// 每個關鍵詞一個輕卡點音效
export const KeywordSfx: React.FC<{cards: Card[]; file?: string; vol?: number}> = ({cards, file = 'pk-ui-pop.mp3', vol = 0.22}) => (
  <>
    {cards.flatMap((c, i) => c.keywords.map((x, j) => <Sfx key={`${i}-${j}`} at={kwAt(c, x)} file={file} vol={vol} />))}
  </>
);
