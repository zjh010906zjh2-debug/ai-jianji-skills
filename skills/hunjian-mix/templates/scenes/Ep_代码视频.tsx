import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import L from './lines.json';

// 《代码视频要干翻视频模型？》：口播按 audio/cut.py 粗剪（lines.json = 字幕句 + 剪辑单）。
// 正视镜头（QCBV/ALSN/GXKB）可以全屏出镜；侧面那条（HXZM）不露人，只放画面，也不放小圆窗。
const ACC = '#D97757';
const FONT = '"PingFang SC", "PingFang TC", sans-serif';
const F = (s: number) => Math.round(s * 30);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const k = (t: number, a: number, d: number, e = Easing.out(Easing.cubic)) => interpolate(t, [a, a + d], [0, 1], {...cl, easing: e});

type Line = {text: string; s: number; e: number};
type Seg = {src: string; in: number; out: number; at: number; cam: string};
const LINES = (L as {lines: Line[]}).lines;
const EDL = (L as {edl: Seg[]}).edl;
const VO_END = (L as {end: number}).end;
const T = (i: number) => LINES[i].s; // 第 i 句开口的时刻

// PPT 收尾：口播完后把那份 PPT 最精彩的几段连着放（ppt.mp4 已从加载完成处开始）
const TAIL: [number, number][] = [[33, 3], [44, 3], [66, 3.5], [88, 3.5]];
const TAIL_LEN = TAIL.reduce((a, [, d]) => a + d, 0);
export const EP_END = VO_END + 0.4 + TAIL_LEN + 0.3;

// ───── 镜头 ─────
// 本人（正视机位）：按剪辑单找当前这段，口型和声音对齐
const Host: React.FC<{t: number; push?: number; slam?: string[]}> = ({t, push = 0, slam}) => {
  const seg = EDL.find((s) => t >= s.at && t < s.at + (s.out - s.in) && s.cam === 'A');
  if (!seg) return null;
  const z = 1.02 + push * k(t - seg.at, 0, 0.25, Easing.out(Easing.back(1.4)));
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Sequence from={F(seg.at)} durationInFrames={F(seg.out - seg.in) + 1} layout="none">
        <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 35%'}}>
          <OffthreadVideo src={staticFile(`media/${seg.src}.mp4`)} startFrom={F(seg.in)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </Sequence>
      {slam && (
        <div style={{position: 'absolute', right: 70, top: 300, textAlign: 'right'}}>
          {slam.map((w, i) => {
            const e = k(t - seg.at, 0.15 + i * 0.35, 0.3, Easing.out(Easing.back(2)));
            return <div key={i} style={{fontFamily: FONT, fontSize: 130, fontWeight: 900, lineHeight: 1.15, color: i === slam.length - 1 ? ACC : '#1d1b19', opacity: e, transform: `translateX(${(1 - e) * 120}px) scale(${0.8 + 0.2 * e})`}}>{w}</div>;
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// 代码短片：src 秒起，可选推近目标、上下电影黑边、调色前后擦除
const Film: React.FC<{t: number; t0: number; src: string; from: number; zoom?: [number, number, number]; bars?: boolean; grade?: boolean; mute?: boolean}> = ({t, t0, src, from, zoom, bars, grade}) => {
  const u = t - t0;
  const zz = zoom ? k(u, 0.2, 2.6, Easing.inOut(Easing.cubic)) : 0;
  const sc = 1 + (zoom ? (zoom[2] - 1) * zz : 0.04 * k(u, 0, 4, Easing.linear));
  const ox = zoom ? (960 - zoom[0]) * zz : 0;
  const oy = zoom ? (540 - zoom[1]) * zz : 0;
  const bar = bars ? 120 * k(u, 0.3, 0.6, Easing.inOut(Easing.cubic)) : 0;
  const wipe = grade ? k(u, 0.4, 1.4, Easing.inOut(Easing.cubic)) : 1;
  const vid = (filter?: string) => (
    <Sequence from={F(t0)} layout="none">
      <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter}} />
    </Sequence>
  );
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${ox}px, ${oy}px) scale(${sc})`, transformOrigin: zoom ? `${zoom[0]}px ${zoom[1]}px` : '50% 50%'}}>
        {grade ? (
          <>
            {vid('saturate(0.35) contrast(0.8) brightness(1.08)')}
            <AbsoluteFill style={{clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`}}>{vid()}</AbsoluteFill>
          </>
        ) : vid()}
      </AbsoluteFill>
      {grade && wipe < 1 && <div style={{position: 'absolute', left: `${wipe * 100}%`, top: 0, bottom: 0, width: 6, marginLeft: -3, background: '#fff', boxShadow: '0 0 20px rgba(0,0,0,0.5)'}} />}
      {bars && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: '#000'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: bar, background: '#000'}} />
        </>
      )}
    </AbsoluteFill>
  );
};

// 价格对比：左边视频模型「1 秒 · 几块钱」，右边代码视频「1 分钟 · 不到几块钱」
const Price: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const u = t - t0;
  const a = k(u, 0, 0.4, Easing.out(Easing.back(1.4)));
  const b = k(u, T(23) - t0, 0.4, Easing.out(Easing.back(1.4)));
  const side = (x: number, e: number, title: string, unit: string, money: string, hot: boolean, src: string, from: number) => (
    <div style={{position: 'absolute', left: x, top: 0, width: 960, height: 1080, overflow: 'hidden', opacity: e, transform: `translateY(${(1 - e) * 80}px)`}}>
      <Sequence from={F(t0)} layout="none">
        <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(6px) brightness(0.32)'}} />
      </Sequence>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 18}}>
        <div style={{fontFamily: FONT, fontSize: 92, fontWeight: 900, color: '#fff'}}>{title}</div>
        <div style={{fontFamily: FONT, fontSize: 200, fontWeight: 900, color: hot ? ACC : '#ff5a4e', lineHeight: 1}}>{unit}</div>
        <div style={{fontFamily: FONT, fontSize: 96, fontWeight: 900, color: '#fff'}}>{money}</div>
      </AbsoluteFill>
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#0c0b0a'}}>
      {side(0, a, '视频大模型', '1 秒', '要几块钱', false, 'film.mp4', 40)}
      {side(960, b, '代码视频', '1 分钟', '不到几块钱', true, 'film.mp4', 70)}
      <div style={{position: 'absolute', left: 957, top: 120, bottom: 120, width: 6, background: 'rgba(255,255,255,0.5)', opacity: b}} />
    </AbsoluteFill>
  );
};

// 引语卡：压暗的画面做底，说话人名字 + 几块关键词依次出现（不重复整句字幕）
type Beat = {at: number; kind: 'name' | 'tiles' | 'strike' | 'merge' | 'trash' | 'only'; text?: string; sub?: string};
const TILES = ['生图模型', '视频模型'];
const Quote: React.FC<{t: number; t0: number; bgFrom: number; beats: Beat[]}> = ({t, t0, bgFrom, beats}) => {
  const cur = [...beats].reverse().find((b) => t >= b.at) ?? beats[0];
  const u = t - cur.at;
  const e = k(u, 0, 0.4, Easing.out(Easing.back(1.5)));
  const tile = (txt: string, i: number, n: number, opts: {strike?: number; fade?: number; glow?: boolean; fall?: number} = {}) => {
    const x = 960 + (i - (n - 1) / 2) * 560;
    return (
      <div key={txt} style={{position: 'absolute', left: x - 250, top: 420 + (opts.fall ?? 0) * 700, width: 500, height: 220, borderRadius: 26, background: opts.glow ? ACC : 'rgba(255,255,255,0.1)', border: `4px solid ${opts.glow ? ACC : 'rgba(255,255,255,0.7)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 92, fontWeight: 900, color: '#fff', opacity: (1 - (opts.fade ?? 0)) * e, transform: `scale(${0.8 + 0.2 * e}) rotate(${(opts.fall ?? 0) * 25 * (i % 2 ? 1 : -1)}deg)`, boxShadow: opts.glow ? `0 0 60px rgba(217,119,87,0.7)` : 'none'}}>
        {txt}
        {opts.strike ? <div style={{position: 'absolute', left: 20, right: 20, top: '50%', height: 12, marginTop: -6, background: '#ff3b30', transformOrigin: 'left', transform: `scaleX(${opts.strike})`, borderRadius: 6}} /> : null}
      </div>
    );
  };
  let body: React.ReactNode = null;
  if (cur.kind === 'name')
    body = (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{fontFamily: FONT, fontSize: 200, fontWeight: 900, color: '#fff', opacity: e, transform: `scale(${0.85 + 0.15 * e})`}}>{cur.text}</div>
        {cur.sub && <div style={{fontFamily: FONT, fontSize: 92, fontWeight: 900, color: ACC, marginTop: 10, opacity: k(u, 0.3, 0.4)}}>{cur.sub}</div>}
      </AbsoluteFill>
    );
  if (cur.kind === 'tiles') body = <>{TILES.map((w, i) => tile(w, i, 2))}</>;
  if (cur.kind === 'strike') body = <>{TILES.map((w, i) => tile(w, i, 2, {strike: k(u, 0.2 + i * 0.25, 0.35)}))}</>;
  if (cur.kind === 'merge')
    body = (
      <>
        {['图片', '视频', '配音'].map((w, i) => {
          const m = k(u, 0.5 + i * 0.2, 0.7, Easing.inOut(Easing.cubic));
          const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
          return <div key={w} style={{position: 'absolute', left: 960 + Math.cos(a) * 520 * (1 - m) - 130, top: 540 + Math.sin(a) * 330 * (1 - m) - 60, width: 260, height: 120, borderRadius: 20, border: '3px solid rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff', opacity: 1 - m * 0.9, transform: `scale(${1 - 0.5 * m})`}}>{w}</div>;
        })}
        <div style={{position: 'absolute', left: 960 - 330, top: 540 - 110, width: 660, height: 220, borderRadius: 30, background: ACC, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 100, fontWeight: 900, color: '#fff', boxShadow: `0 0 ${40 + 60 * k(u, 1.2, 0.5)}px rgba(217,119,87,0.8)`, transform: `scale(${0.9 + 0.1 * e + 0.06 * k(u, 1.2, 0.3)})`}}>语言大模型</div>
      </>
    );
  if (cur.kind === 'trash')
    body = (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT, fontSize: 210, fontWeight: 900, color: '#fff', letterSpacing: 10, opacity: e, textShadow: `${Math.sin(u * 40) * 8}px 0 rgba(255,59,48,0.8), ${-Math.sin(u * 37) * 8}px 0 rgba(0,200,255,0.7)`}}>{cur.text}</div>
      </AbsoluteFill>
    );
  if (cur.kind === 'only')
    body = (
      <>
        {['生图', '视频', '语言大模型'].map((w, i) => {
          const keep = w === '语言大模型';
          return <div key={w} style={{position: 'absolute', left: 960 + (i - 1) * 580 - 260, top: 430, width: 520, height: 220, borderRadius: 26, background: keep ? ACC : 'rgba(255,255,255,0.1)', border: `4px solid ${keep ? ACC : 'rgba(255,255,255,0.6)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: keep ? 92 : 100, fontWeight: 900, color: '#fff', opacity: keep ? e : e * (1 - 0.85 * k(u, 0.6, 0.6)), filter: keep ? undefined : `grayscale(${k(u, 0.6, 0.6)})`, transform: keep ? `scale(${1 + 0.1 * k(u, 0.6, 0.4)})` : undefined}}>{w}</div>;
        })}
      </>
    );
  return (
    <AbsoluteFill style={{background: '#0c0b0a', overflow: 'hidden'}}>
      <Sequence from={F(t0)} layout="none">
        <OffthreadVideo src={staticFile('media/film.mp4')} startFrom={F(bgFrom)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(14px) brightness(0.28) saturate(0.7)', transform: 'scale(1.1)'}} />
      </Sequence>
      {body}
    </AbsoluteFill>
  );
};

// 拼贴风：米色纸底 + 新闻剪报（白边、胶带）+ 人物抠像贴纸（粗白描边）+ 大号关键词贴纸
const EDGE = (w: number) => `drop-shadow(${w}px 0 0 #fff) drop-shadow(-${w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 -${w}px 0 #fff) drop-shadow(${w * 0.7}px ${w * 0.7}px 0 #fff) drop-shadow(-${w * 0.7}px -${w * 0.7}px 0 #fff) drop-shadow(${w * 0.7}px -${w * 0.7}px 0 #fff) drop-shadow(-${w * 0.7}px ${w * 0.7}px 0 #fff) drop-shadow(0 22px 30px rgba(60,35,20,0.35))`;
const pop = (u: number, at = 0) => k(u, at, 0.34, Easing.out(Easing.back(1.9)));
const Tape: React.FC<{x: number; y: number; r: number; w?: number}> = ({x, y, r, w = 170}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 52, background: 'rgba(255,236,170,0.82)', transform: `rotate(${r}deg)`, boxShadow: '0 2px 4px rgba(0,0,0,0.12)'}} />
);
const Paper: React.FC = () => (
  <AbsoluteFill style={{background: '#efe4d2'}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(120,80,40,0.10) 1.4px, transparent 1.6px)', backgroundSize: '22px 22px'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(110,70,35,0.22) 100%)'}} />
  </AbsoluteFill>
);
const Word: React.FC<{u: number; at?: number; x: number; y: number; r: number; text: string; bg?: string; fg?: string; size?: number; strike?: number}> = ({u, at = 0, x, y, r, text, bg = '#fff', fg = '#1d1b19', size = 110, strike = 0}) => {
  const e = pop(u, at);
  if (e <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${1.5 - 0.5 * e}) rotate(${r}deg)`, opacity: Math.min(1, e * 2.5)}}>
      <div style={{position: 'relative', background: bg, padding: '18px 44px', borderRadius: 18, fontFamily: FONT, fontSize: size, fontWeight: 900, color: fg, whiteSpace: 'nowrap', boxShadow: '0 16px 26px rgba(60,35,20,0.3)'}}>
        {text}
        {strike > 0 && (
          <svg style={{position: 'absolute', left: -20, top: 0, overflow: 'visible'}} width="110%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
            <path d="M2 24 Q 30 14 55 22 T 98 16" stroke="#e5281d" strokeWidth="5" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - strike} />
          </svg>
        )}
      </div>
    </div>
  );
};
type SBeat = {at: number; kind: 'page' | 'person' | 'tiles' | 'strike' | 'merge' | 'trash' | 'only'};
const Stickers: React.FC<{t: number; t0: number; page: string; page2?: string; page2At?: number; person: string; pw: number; name: string; sub: string; beats: SBeat[]}> = ({t, t0, page, page2, page2At, person, pw, name, sub, beats}) => {
  const cur = [...beats].reverse().find((b) => t >= b.at) ?? beats[0];
  const u = t - cur.at;
  const at = (kind: SBeat['kind']) => beats.find((b) => b.kind === kind)?.at ?? 1e9;
  const pAt = at('person');
  const quoteAt = Math.min(at('tiles'), at('trash'));
  const q = t >= quoteAt ? k(t - quoteAt, 0, 0.5, Easing.inOut(Easing.cubic)) : 0; // 进入引语：剪报退到后面
  const usePage2 = page2 !== undefined && page2At !== undefined && t >= page2At;
  const clipAt = usePage2 ? page2At! : t0;
  const ce = k(t - clipAt, 0, 0.5, Easing.out(Easing.back(1.3)));
  const pe = pop(t - pAt);
  const breathe = 1 + 0.012 * Math.sin(t * 2.4);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Paper />
      {/* 新闻剪报：右上，白边 + 胶带，引语时缩小退后 */}
      <div style={{position: 'absolute', left: 760 + 260 * q, top: 70 + 30 * q, width: 1060, transformOrigin: '70% 20%', transform: `translateY(${(1 - ce) * -500}px) rotate(${-3 + 2 * q}deg) scale(${1 - 0.38 * q})`, opacity: 1 - 0.35 * q}}>
        <div style={{background: '#fff', padding: 16, boxShadow: '0 24px 40px rgba(60,35,20,0.32)'}}>
          <Img src={staticFile(`media/${usePage2 ? page2 : page}`)} style={{width: '100%', display: 'block'}} />
        </div>
        <Tape x={-40} y={-18} r={-28} />
        <Tape x={920} y={-14} r={24} />
      </div>
      {/* 人物贴纸：左下，大 */}
      {pe > 0 && (
        <div style={{position: 'absolute', left: 40, bottom: -20, width: pw, transformOrigin: '40% 100%', transform: `scale(${(1.25 - 0.25 * pe) * breathe}) rotate(${-2 * pe}deg)`, opacity: Math.min(1, pe * 2.5)}}>
          <Img src={staticFile(`media/${person}`)} style={{width: '100%', display: 'block', filter: EDGE(9)}} />
        </div>
      )}
      {/* 名字：黑字 + 橙色马克笔底 */}
      {pe > 0 && (
        <div style={{position: 'absolute', left: 70, top: 70, opacity: pop(t - pAt, 0.25), transform: `rotate(-3deg) scale(${1.4 - 0.4 * pop(t - pAt, 0.25)})`, transformOrigin: 'left center'}}>
          <div style={{position: 'relative', fontFamily: FONT, fontSize: 130, fontWeight: 900, color: '#1d1b19', lineHeight: 1}}>
            <div style={{position: 'absolute', left: -14, right: -14, bottom: 6, height: 52, background: ACC, opacity: 0.85, transform: 'skewX(-12deg)'}} />
            <span style={{position: 'relative'}}>{name}</span>
          </div>
          <div style={{fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#6b4a32', marginTop: 18}}>{sub}</div>
        </div>
      )}
      {(cur.kind === 'tiles' || cur.kind === 'strike') && (
        <>
          <Word u={t - at('tiles')} x={830} y={420} r={-5} text="生图模型" strike={cur.kind === 'strike' ? k(u, 0.1, 0.35) : 0} />
          <Word u={t - at('tiles')} at={0.3} x={1230} y={650} r={4} text="视频模型" strike={cur.kind === 'strike' ? k(u, 0.35, 0.35) : 0} />
          <Tape x={820} y={410} r={-30} w={120} />
        </>
      )}
      {cur.kind === 'merge' && <Word u={u} x={860} y={470} r={-3} text="语言大模型" bg={ACC} fg="#fff" size={130} />}
      {cur.kind === 'trash' && <Word u={u} x={860} y={470} r={-6} text="电子垃圾" bg="#e5281d" fg="#fff" size={150} />}
      {cur.kind === 'only' && (
        <>
          <Word u={u} x={860} y={380} r={-4} text="生图 · 视频" strike={k(u, 0.4, 0.4)} size={100} />
          <Word u={u} at={0.5} x={980} y={640} r={3} text="只剩语言大模型" bg={ACC} fg="#fff" size={110} />
        </>
      )}
    </AbsoluteFill>
  );
};

// 推文截图当贴纸拍在画面上（底下的画面压暗模糊）
const TweetOver: React.FC<{t: number; t0: number; img: string; bg: React.ReactNode; w?: number}> = ({t, t0, img, bg, w = 760}) => {
  const e = pop(t - t0, 0.15);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: `blur(${10 * Math.min(1, e)}px) brightness(${1 - 0.45 * Math.min(1, e)})`}}>{bg}</AbsoluteFill>
      {e > 0 && (
        <div style={{position: 'absolute', left: 960 - w / 2, top: 60, width: w, transform: `scale(${1.4 - 0.4 * e}) rotate(${-3 * e}deg)`, opacity: Math.min(1, e * 2.5)}}>
          <Img src={staticFile(`media/${img}`)} style={{width: '100%', display: 'block', borderRadius: 24, boxShadow: '0 30px 60px rgba(0,0,0,0.5)', border: '8px solid #fff'}} />
          <Tape x={-30} y={-16} r={-25} />
          <Tape x={w - 140} y={-12} r={22} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// 大字划掉：深色底，两行巨字，红色马克笔一笔划过，再出「全是弯路」+ 一条弯来弯去的线
const KineticStrike: React.FC<{t: number; t0: number; strikeAt: number; detourAt: number}> = ({t, t0, strikeAt, detourAt}) => {
  const u = t - t0;
  const row = (txt: string, i: number) => {
    const e = k(u, i * 0.18, 0.4, Easing.out(Easing.back(1.4)));
    const st = k(t - strikeAt, i * 0.2, 0.35, Easing.inOut(Easing.cubic));
    const fade = k(t - detourAt, 0, 0.4);
    return (
      <div key={txt} style={{position: 'absolute', left: 140 + i * 120, top: 170 + i * 300, fontFamily: FONT, fontSize: 250, fontWeight: 900, color: '#f4efe6', opacity: e * (1 - 0.7 * fade), transform: `translateX(${(1 - e) * -200}px) scale(${1 - 0.15 * fade})`, transformOrigin: 'left center', whiteSpace: 'nowrap'}}>
        {txt}
        <svg style={{position: 'absolute', left: -30, top: 0, overflow: 'visible'}} width="110%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
          <path d="M1 22 Q 25 12 50 21 T 99 15" stroke="#e5281d" strokeWidth="4.5" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - st} />
        </svg>
      </div>
    );
  };
  const d = k(t - detourAt, 0, 1.4, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{background: '#16120f'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1.4px, transparent 1.6px)', backgroundSize: '26px 26px'}} />
      {row('生图模型', 0)}
      {row('视频模型', 1)}
      {t >= detourAt && (
        <>
          <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080} viewBox="0 0 1920 1080">
            <path d="M120 900 C 420 980, 360 640, 700 700 S 980 980, 1180 760 S 1300 380, 1560 520 S 1800 860, 1840 300" stroke={ACC} strokeWidth="22" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
          </svg>
          <div style={{position: 'absolute', right: 120, top: 120, fontFamily: FONT, fontSize: 200, fontWeight: 900, color: ACC, opacity: k(t - detourAt, 0.3, 0.4), transform: `rotate(-4deg) scale(${0.8 + 0.2 * k(t - detourAt, 0.3, 0.4, Easing.out(Easing.back(2)))})`}}>全是弯路</div>
        </>
      )}
    </AbsoluteFill>
  );
};

// 电子垃圾：故障风全屏大字（RGB 错位 + 扫描线 + 抖动）
const Glitch: React.FC<{t: number; t0: number; text: string}> = ({t, t0, text}) => {
  const u = t - t0;
  const e = k(u, 0, 0.25);
  const j = (n: number) => Math.sin(u * 47 + n) * Math.sin(u * 13 + n * 2);
  const burst = Math.floor(u * 6) % 4 === 0 ? 1 : 0.3;
  return (
    <AbsoluteFill style={{background: '#0b0b0d', overflow: 'hidden'}}>
      <Sequence from={F(t0)} layout="none">
        <OffthreadVideo src={staticFile('media/ppt.mp4')} startFrom={F(66)} muted style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25, filter: 'grayscale(1) contrast(1.6)'}} />
      </Sequence>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        {[['#ff2a3d', -1], ['#22d3ff', 1], ['#fff', 0]].map(([c, s]) => (
          <div key={c as string} style={{position: 'absolute', fontFamily: FONT, fontSize: 300, fontWeight: 900, color: c as string, opacity: e * (s ? 0.85 : 1), mixBlendMode: s ? 'screen' : 'normal', transform: `translate(${(s as number) * 14 * burst + j(s as number) * 10}px, ${j(3) * 4}px) skewX(${j(5) * 6 * burst}deg)`}}>{text}</div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 3px, transparent 3px 7px)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 540 + j(7) * 300, height: 26, background: 'rgba(255,255,255,0.12)'}} />
    </AbsoluteFill>
  );
};

// 只剩语言大模型：橙色整屏，生图 / 视频两块掉下去，中间巨字砸下
const OrangeSlam: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const u = t - t0;
  const fall = k(u, 0.9, 0.7, Easing.in(Easing.cubic));
  const slam = k(u, 1.2, 0.3, Easing.out(Easing.back(2.2)));
  const shake = u > 1.2 && u < 1.5 ? Math.sin(u * 90) * 10 * (1.5 - u) * 3 : 0;
  return (
    <AbsoluteFill style={{background: ACC, overflow: 'hidden', transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      {['生图模型', '视频模型'].map((w, i) => (
        <div key={w} style={{position: 'absolute', left: 300 + i * 760, top: 380 + fall * 900, padding: '24px 56px', background: '#fff', borderRadius: 20, fontFamily: FONT, fontSize: 120, fontWeight: 900, color: '#1d1b19', opacity: k(u, i * 0.2, 0.3), transform: `rotate(${(i ? 1 : -1) * (4 + 40 * fall)}deg)`}}>{w}</div>
      ))}
      {slam > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: FONT, fontSize: 230, fontWeight: 900, color: '#fff', transform: `scale(${2 - slam})`, opacity: Math.min(1, slam * 2), textShadow: '0 14px 0 rgba(120,50,20,0.35)'}}>只剩语言大模型</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// 价格对比：左右两块整屏大字（左黑：视频模型 1 秒 / 右橙：代码视频 1 分钟），右边推进来时把左边挤窄
const PriceSplit: React.FC<{t: number; t0: number; rightAt: number}> = ({t, t0, rightAt}) => {
  const a = k(t - t0, 0, 0.35, Easing.out(Easing.cubic));
  const b = k(t - rightAt, 0, 0.45, Easing.inOut(Easing.cubic));
  const lw = 1920 - 960 * b;
  const big = (v: string, c: string) => <div style={{fontFamily: FONT, fontSize: 260, fontWeight: 900, color: c, lineHeight: 1}}>{v}</div>;
  const small = (v: string, c: string) => <div style={{fontFamily: FONT, fontSize: 96, fontWeight: 900, color: c, marginTop: 18}}>{v}</div>;
  return (
    <AbsoluteFill style={{background: '#121110', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: lw, height: 1080, overflow: 'hidden', opacity: a}}>
        <Sequence from={F(t0)} layout="none">
          <OffthreadVideo src={staticFile('media/muse.mp4')} startFrom={F(2)} muted style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, objectFit: 'cover'}} />
        </Sequence>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,30,52,0.72), rgba(10,16,30,0.82))'}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: lw, height: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 60}px)`}}>
        {small('视频大模型', '#c9d6ea')}
        {big('1 秒', '#fff')}
        {small('要几块钱', '#ff8a7a')}
      </div>
      <div style={{position: 'absolute', left: 1920 - 960 * b, top: 0, width: 960, height: 1080, overflow: 'hidden', boxShadow: '-20px 0 60px rgba(0,0,0,0.4)'}}>
        <Sequence from={F(rightAt)} layout="none">
          <OffthreadVideo src={staticFile('media/film.mp4')} startFrom={F(30)} muted style={{position: 'absolute', left: -480, top: 0, width: 1920, height: 1080, objectFit: 'cover'}} />
        </Sequence>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(217,119,87,0.78), rgba(190,90,55,0.86))'}} />
      </div>
      <div style={{position: 'absolute', left: 1920 - 960 * b, top: 0, width: 960, height: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        {small('代码视频', '#ffe9dc')}
        {big('1 分钟', '#fff')}
        {small('不到几块钱', '#1d1b19')}
      </div>
    </AbsoluteFill>
  );
};

// 裂屏：左「图片模型」右「视频模型」两块，咔嚓一道裂缝，两半飞走，中间砸出「语言大模型」
const CRACK = 'M 980 0 L 930 180 L 1010 300 L 940 460 L 1030 600 L 950 760 L 1010 900 L 960 1080';
const Crack: React.FC<{t: number; t0: number; crackAt: number; revealAt: number}> = ({t, t0, crackAt, revealAt}) => {
  const u = t - t0;
  const inE = k(u, 0, 0.35, Easing.out(Easing.back(1.3)));
  const line = k(t - crackAt, 0, 0.12, Easing.linear);
  const fly = k(t - crackAt, 0.25, 0.7, Easing.in(Easing.cubic));
  const flash = t >= crackAt ? Math.max(0, 1 - (t - crackAt) / 0.18) : 0;
  const shake = t >= crackAt && t < crackAt + 0.3 ? Math.sin((t - crackAt) * 120) * 14 * (1 - (t - crackAt) / 0.3) : 0;
  const rv = k(t - revealAt, 0, 0.35, Easing.out(Easing.back(2)));
  const half = (side: 0 | 1, label: string, bg: string) => {
    const clip = side === 0 ? `path('M 0 0 L 980 0 L 930 180 L 1010 300 L 940 460 L 1030 600 L 950 760 L 1010 900 L 960 1080 L 0 1080 Z')` : `path('M 980 0 L 1920 0 L 1920 1080 L 960 1080 L 1010 900 L 950 760 L 1030 600 L 940 460 L 1010 300 L 930 180 Z')`;
    const dir = side === 0 ? -1 : 1;
    return (
      <AbsoluteFill style={{clipPath: clip, transform: `translate(${dir * fly * 1100}px, ${fly * 260}px) rotate(${dir * fly * 14}deg)`, transformOrigin: side === 0 ? '0% 100%' : '100% 100%'}}>
        <div style={{position: 'absolute', left: side === 0 ? 0 : 960, top: 0, width: 980, height: 1080, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: FONT, fontSize: 170, fontWeight: 900, color: '#fff', opacity: inE, transform: `scale(${0.8 + 0.2 * inE})`}}>{label}</div>
        </div>
      </AbsoluteFill>
    );
  };
  return (
    <AbsoluteFill style={{background: '#0c0b0a', overflow: 'hidden', transform: `translate(${shake}px, ${shake * 0.5}px)`}}>
      {rv > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: `radial-gradient(ellipse at 50% 50%, rgba(217,119,87,${0.55 * rv}), transparent 65%)`}}>
          <div style={{fontFamily: FONT, fontSize: 230, fontWeight: 900, color: '#fff', transform: `scale(${2 - rv})`, opacity: Math.min(1, rv * 2), textShadow: `0 0 ${60 * rv}px rgba(217,119,87,0.9)`}}>语言大模型</div>
        </AbsoluteFill>
      )}
      {fly < 1 && half(0, '图片模型', '#2c3e57')}
      {fly < 1 && half(1, '视频模型', '#3d2b55')}
      {line > 0 && fly < 0.9 && (
        <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
          <path d={CRACK} stroke="#fff" strokeWidth={10} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - line} style={{filter: 'drop-shadow(0 0 12px #fff)'}} />
        </svg>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.8}} />
    </AbsoluteFill>
  );
};

// PPT 段：放进演示软件的界面里（标题栏 + 左侧幻灯片缩略图 + 页码），一眼看出是 PPT
const THUMBS = [18, 26, 33, 44, 66, 88];
const PptDeck: React.FC<{t: number; t0: number; from: number; tweet?: {at: number}}> = ({t, t0, from, tweet}) => {
  const src = from + (t - t0);
  const curI = THUMBS.reduce((a, v, i) => (src >= v - 1 ? i : a), 0);
  const e = k(t - t0, 0, 0.4, Easing.out(Easing.cubic));
  const tw = tweet ? pop(t - tweet.at, 0.1) : 0;
  return (
    <AbsoluteFill style={{background: '#1e1e20', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 64, background: '#2b2b2e', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
        <div style={{flex: 1, textAlign: 'center', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: '#ddd'}}>The Last Boring Slide.pptx</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 64, bottom: 0, width: 300, background: '#232326', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 18}}>
        {THUMBS.map((v, i) => (
          <div key={v} style={{display: 'flex', gap: 10, alignItems: 'flex-start'}}>
            <div style={{fontFamily: FONT, fontSize: 24, color: i === curI ? ACC : '#888', width: 26, textAlign: 'right'}}>{i + 1}</div>
            <Img src={staticFile(`media/pthumb_${v}.jpg`)} style={{width: 220, borderRadius: 6, border: `4px solid ${i === curI ? ACC : 'transparent'}`, opacity: i === curI ? 1 : 0.6}} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 340, top: 104, width: 1540, height: 866, borderRadius: 8, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.6)', transform: `scale(${0.96 + 0.04 * e})`, filter: tw > 0 ? `blur(${8 * Math.min(1, tw)}px) brightness(${1 - 0.4 * Math.min(1, tw)})` : undefined}}>
        <Sequence from={F(t0)} layout="none">
          <OffthreadVideo src={staticFile('media/ppt.mp4')} startFrom={F(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </div>
      <div style={{position: 'absolute', right: 50, bottom: 30, fontFamily: FONT, fontSize: 28, color: '#999'}}>{curI + 1} / {THUMBS.length}</div>
      {tw > 0 && (
        <div style={{position: 'absolute', left: 700, top: 80, width: 820, transform: `scale(${1.4 - 0.4 * tw}) rotate(${-3 * tw}deg)`, opacity: Math.min(1, tw * 2.5)}}>
          <Img src={staticFile('media/tw_ppt.png')} style={{width: '100%', display: 'block', borderRadius: 24, boxShadow: '0 30px 60px rgba(0,0,0,0.5)', border: '8px solid #fff'}} />
          <Tape x={-30} y={-16} r={-25} />
          <Tape x={680} y={-12} r={22} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// PPT：录下来的网页 PPT（真实画面），整帧放
const Ppt: React.FC<{t0: number; from: number}> = ({t0, from}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence from={F(t0)} layout="none">
      <OffthreadVideo src={staticFile('media/ppt.mp4')} startFrom={F(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </Sequence>
  </AbsoluteFill>
);

// ───── 时间线：每句一个画面 ─────
type Shot = {from: number; to: number; r: (t: number) => React.ReactNode};
const SHOTS: Shot[] = [];
const add = (from: number, to: number, r: (t: number, t0: number) => React.ReactNode) => SHOTS.push({from, to, r: (t) => r(t, from)});
const FilmBg = (t0: number, from: number) => (
  <Sequence from={F(t0)} layout="none">
    <OffthreadVideo src={staticFile('media/film.mp4')} startFrom={F(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </Sequence>
);
// 开头不放真人：夜里灯笼那段最有电影感，巨字砸在画面上
const Hook: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const u = t - T(1);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.02 + 0.05 * k(t - t0, 0, 4, Easing.linear)})`}}>{FilmBg(t0, 64.5)}</AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(0,0,0,${0.35 * k(u, 0, 0.3)})`}} />
      {u > 0 && (() => {
        const l = k(u, 0, 0.3, Easing.out(Easing.back(1.8)));
        const r = k(u, 0.15, 0.3, Easing.out(Easing.back(1.8)));
        const vs = k(u, 0.45, 0.25, Easing.out(Easing.back(2.5)));
        const word = (w: string, c: string, e: number, dir: number) => (
          <div style={{width: 760, textAlign: dir < 0 ? 'right' : 'left', fontFamily: FONT, fontSize: 190, fontWeight: 900, color: c, opacity: Math.min(1, e * 2), transform: `translateX(${(1 - e) * dir * 500}px)`, textShadow: '0 10px 30px rgba(0,0,0,0.6)'}}>{w}</div>
        );
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 0}}>
            {word('代码视频', ACC, l, -1)}
            <div style={{width: 300, textAlign: 'center', fontFamily: FONT, fontSize: 150, fontWeight: 900, fontStyle: 'italic', color: '#fff', opacity: vs, transform: `scale(${2.2 - 1.2 * vs})`, textShadow: '0 0 40px rgba(255,255,255,0.6)'}}>VS</div>
            {word('视频模型', '#fff', r, 1)}
          </AbsoluteFill>
        );
      })()}
    </AbsoluteFill>
  );
};
// 价格：真人出镜（ALSN），右边白墙上拍两张价格贴纸
const PriceHost: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Host t={t} />
    {t >= T(22) && (
      <>
        <Word u={t - T(22)} x={1120} y={150} r={-4} text="视频模型 1秒几块钱" size={72} />
        <Word u={t - T(23)} x={1180} y={420} r={3} text="代码视频 1分钟" bg={ACC} fg="#fff" size={80} />
        <Word u={t - T(24)} x={1280} y={660} r={-2} text="不到几块钱" bg="#1d1b19" fg="#fff" size={90} />
      </>
    )}
  </AbsoluteFill>
);

add(0, T(2), (t, t0) => <Hook t={t} t0={t0} />);
add(T(2), T(4), (t, t0) => <TweetOver t={t} t0={t0} img="tw_film.png" w={720} bg={FilmBg(t0, 0)} />);
add(T(4), T(6), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={2.5} />);
add(T(6), T(7), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={60} />);
add(T(7), T(8), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={14} />);
add(T(8), T(9), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={19} />);
add(T(9), T(12), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={8.4} zoom={[980, 360, 1.3]} />);
add(T(12), T(13), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={50} />);
add(T(13), T(15), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={27.6} />);
add(T(15), T(18), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={73.5} />);
add(T(18), T(20), (t, t0) => <Film t={t} t0={t0} src="film.mp4" from={38} grade />);
add(T(20), T(22), (t) => <Host t={t} push={0.1} />);
add(T(22), T(25), (t, t0) => <PriceSplit t={t} t0={t0} rightAt={T(23)} />);
add(T(25), T(29), (t, t0) => (
  <Stickers t={t} t0={t0} page="clip_liang.png" person="st_liang.png" pw={760} name="梁文锋" sub="DeepSeek 创始人" beats={[{at: T(25), kind: 'page'}, {at: T(26), kind: 'person'}, {at: T(27), kind: 'tiles'}, {at: T(28), kind: 'strike'}]} />
));
add(T(29), T(32), (t, t0) => <Crack t={t} t0={t0} crackAt={T(29) + 0.9} revealAt={T(30)} />);
add(T(32), T(35), (t, t0) => (
  <Stickers t={t} t0={t0} page="clip_dario.png" page2="clip_dario2.png" page2At={T(34)} person="st_dario.png" pw={740} name="达里奥" sub="Anthropic 创始人" beats={[{at: T(32), kind: 'page'}, {at: T(33), kind: 'person'}]} />
));
add(T(35), T(37), (t, t0) => <Glitch t={t} t0={t0} text="电子垃圾" />);
add(T(37), T(39), (t, t0) => <OrangeSlam t={t} t0={t0} />);
add(T(39), T(41), (t) => <Host t={t} />);
add(T(41), T(42), (t) => <Host t={t} push={0.14} />);
// 紫色部分：直接上 PPT 最炫的变形段，说到「一句话做出来」拍上作者的推文
add(T(42), VO_END + 0.4, (t, t0) => <PptDeck t={t} t0={t0} from={17.5} tweet={{at: T(45)}} />);
{
  let at = VO_END + 0.4;
  for (const [from, d] of TAIL) {
    const a = at;
    add(a, a + d, (t, t0) => <PptDeck t={t} t0={t0} from={from} />);
    at += d;
  }
}

const Captions: React.FC<{t: number}> = ({t}) => {
  const i = LINES.findIndex((l, n) => t >= l.s - 0.1 && t < (LINES[n + 1]?.s ?? l.e + 0.6) - 0.1);
  if (i < 0 || t > LINES[i].e + 0.6) return null;
  const l = LINES[i];
  const e = k(t - l.s + 0.1, 0, 0.15);
  const n = l.text.length;
  const fs = Math.min(66, Math.floor(980 / Math.max(1, n)));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center', opacity: e, transform: `translateY(${(1 - e) * 12}px)`}}>
      <div style={{fontFamily: FONT, fontSize: fs, fontWeight: 900, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>{l.text}</div>
    </div>
  );
};

export const Ep: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {shot.r(t)}
      <Audio src={staticFile('narration.wav')} />
      {/* 配乐两段：前面用较平的段落垫人声；PPT 段切到第二段副歌（96 秒起），口播一结束抬起来 */}
      <Audio src={staticFile('bgm.wav')} startFrom={F(16.3)} volume={(f) => interpolate(f / 30, [0, 0.5, T(42) - 0.6, T(42) + 0.4], [0, 0.09, 0.09, 0], cl)} />
      <Sequence from={F(T(42) - 0.6)} layout="none">
        <Audio src={staticFile('bgm.wav')} startFrom={F(96)} volume={(f) => interpolate(f / 30 + T(42) - 0.6, [T(42) - 0.6, T(42) + 0.4, VO_END - 0.2, VO_END + 0.5, EP_END - 1.8, EP_END], [0, 0.11, 0.11, 0.38, 0.38, 0], cl)} />
      </Sequence>
      {SHOTS.slice(1).map((s, i) => (
        <Sequence key={i} from={F(s.from)} durationInFrames={20} layout="none">
          <Audio src={staticFile('sfx/pk-transition-wind-swoosh-short.mp3')} volume={0.12} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const EpVert: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #1a1a1d 0%, #111113 30%, #0c0c0e 50%, #111113 70%, #1a1a1d 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 22% at 50% 30%, rgba(217,119,87,0.10), transparent 70%), radial-gradient(ellipse 80% 22% at 50% 70%, rgba(217,119,87,0.08), transparent 70%)'}} />
      <div style={{position: 'absolute', left: 0, top: (1920 - 608) / 2, width: 1080, height: 608, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: '0 0', position: 'relative'}}>
          <Ep />
        </div>
      </div>
      <Captions t={t} />
    </AbsoluteFill>
  );
};
