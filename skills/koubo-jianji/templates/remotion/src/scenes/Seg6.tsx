import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import type {ParamField} from '../params';
import {useAbsT} from './common';
import {back, clamp01, lerp, p2io, p3o, tw} from './anim';

/**
 * 第六段 · 字幕与结尾（178.0–211.3s，结尾落版到 212.6s）
 * 真图：03 原片前 7 秒的真实波形（ffmpeg showwavespic）+ ASR 逐字时间（两个「呢」在 0.64s / 5.64s，正是本片剪掉的口水词）；
 *       迭代那一镜用本片 v1→v4 样片的真实画面。
 */
const NO_PARAMS = [] as const satisfies readonly ParamField[];
const SX = 520; // 圆章左下，大屏右移
const SW = 1280;

// 03 原片 0–7s 的 ASR 逐字（audio/asr_A.json）
const WORDS: [string, number, number][] = [
  ['这', 0.08, 0.24], // ASR 漏了首字（录音开头被切），按稿补上，两行对齐
  ['期', 0.24, 0.4], ['视', 0.4, 0.48], ['频', 0.48, 0.64], ['呢', 0.64, 0.8], ['教', 0.8, 0.96], ['大', 0.96, 1.08], ['家', 1.08, 1.24], ['用', 1.24, 1.44],
  ['AI', 1.44, 1.8], ['来', 1.8, 1.96], ['剪', 1.96, 2.12], ['出', 2.12, 2.28], ['这', 2.28, 2.4], ['种', 2.4, 2.6], ['超', 2.6, 2.8], ['级', 2.8, 3.0],
  ['专', 3.0, 3.2], ['业', 3.2, 3.32], ['的', 3.32, 3.52], ['口', 3.52, 3.72], ['播', 3.72, 3.88], ['视', 3.88, 4.04], ['频', 4.04, 4.36], ['其', 4.36, 4.52],
  ['实', 4.52, 4.64], ['用', 4.64, 4.8], ['AI', 4.8, 5.08], ['来', 5.08, 5.2], ['剪', 5.2, 5.36], ['视', 5.36, 5.48], ['频', 5.48, 5.64], ['呢', 5.64, 5.76],
  ['并', 5.76, 5.92], ['不', 5.92, 6.0], ['是', 6.0, 6.16], ['什', 6.16, 6.24], ['么', 6.24, 6.36], ['新', 6.36, 6.52], ['鲜', 6.52, 6.72], ['事', 6.72, 7.0],
];
const CUTS: [number, number][] = [[0.64, 0.8], [5.64, 5.76]];
const DUR = 7.0;
const PX = SW / DUR;

/** s26 「它会根据你提供的口播稿，直接把你所有的语气词、叹词等多余的部分直接剪掉」——稿子为真值：录音里稿子没有的「呢」被找出、剪掉，波形合拢 */
export const P26 = NO_PARAMS;
export const S26Trim: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const inK = tw(t, 178.15, 0.45, p3o); // 审片 P1：提前到段首，避免 2.3s 空台
  const script = tw(t, 182.57, 0.4, p3o); // 「口播稿」
  const mark = tw(t, 184.89, 0.3, p3o); // 「语气词」
  const cut = tw(t, 187.37, 0.5, p2io); // 「剪掉」
  const out = 1 - tw(t, 187.95, 0.25);
  // 把源时间映射到合拢后的横坐标：被剪段宽度随 cut 缩到 0
  const xOf = (sec: number) => {
    let removed = 0;
    for (const [a, b] of CUTS) removed += Math.max(0, Math.min(sec, b) - a) * cut;
    return (sec - removed) * PX;
  };
  const segs: [number, number, boolean][] = [];
  let p = 0;
  for (const [a, b] of CUTS) {
    segs.push([p, a, false], [a, b, true]);
    p = b;
  }
  segs.push([p, DUR, false]);
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out, transformOrigin: '42% 45%', transform: `scale(${1 + 0.03 * tw(t, 178.15, 9.8)})`}}>
      {/* 口播稿（真值） */}
      <div style={{position: 'absolute', left: SX, top: 200, width: SW, padding: '22px 34px', borderRadius: 18, background: '#fff', boxShadow: '0 16px 40px rgba(0,0,0,0.10)', fontSize: 40, fontWeight: 700, color: C.ink, opacity: script, transform: `translateY(${lerp(16, 0, script)}px)`}}>
        <span style={{fontFamily: FONT.mono, fontSize: 24, color: C.sub, marginRight: 20}}>口播稿</span>
        这期视频教大家用AI来剪出这种超级专业的口播视频
      </div>
      <div style={{position: 'absolute', left: SX, top: 360, width: SW, height: 330, borderRadius: 18, background: '#fff', boxShadow: '0 16px 40px rgba(0,0,0,0.10)', opacity: inK, transform: `translateY(${lerp(30, 0, inK)}px)`, overflow: 'hidden'}}>
        {/* 录音转写：一行正常排版；稿子里没有的「呢」标橙 → 剪掉时宽度收为 0，整行合拢 */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center', fontSize: 30, fontWeight: 700, color: C.ink, whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: FONT.mono, fontSize: 22, color: C.sub, marginRight: 18, alignSelf: 'center'}}>录音</span>
          {WORDS.map(([w], i) => {
            const filler = w === '呢';
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  color: filler && mark > 0.5 ? '#fff' : C.ink,
                  background: filler ? `rgba(255,106,31,${mark})` : 'transparent',
                  borderRadius: 6,
                  maxWidth: filler ? `${(1 - cut) * 1.2}em` : undefined,
                  overflow: 'hidden',
                  opacity: filler ? 1 - cut : 1,
                  textDecoration: filler && mark > 0.5 ? 'line-through' : undefined,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
        {/* 真实波形：分段渲染，被剪段宽度收为 0，后段左移合拢 */}
        {segs.map(([a, b, filler], i) => {
          const w = (b - a) * PX * (filler ? 1 - cut : 1);
          return (
            <div key={i} style={{position: 'absolute', left: xOf(a), top: 100, width: w, height: 200, overflow: 'hidden', background: filler ? `rgba(255,106,31,${0.22 * mark})` : 'transparent'}}>
              <Img src={staticFile('wave/a03_0-7.png')} style={{position: 'absolute', left: -a * PX, top: 0, width: SW, height: 200, filter: filler && mark > 0 ? 'sepia(1) saturate(6) hue-rotate(-20deg)' : undefined}} />
            </div>
          );
        })}
        {/* 播放头：随口播从左扫到右（审片 P1：波形卡不能 7s 不动） */}
        <div style={{position: 'absolute', left: lerp(0, SW, tw(t, 180.3, 7.0)), top: 90, width: 3, height: 220, background: C.accent, opacity: inK * (1 - cut)}} />
      </div>
    </AbsoluteFill>
  );
};

/** s27 「还可以直接给你配备上这种字幕关键词、字幕动效入场」——在人物画面上演：关键词变色弹出 → 下一句逐字升起入场 */
export const P27 = NO_PARAMS;
export const S27Subs: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const {fps} = useVideoConfig();
  const inK = tw(t, 188.05, 0.4, p3o);
  const out = 1 - tw(t, 192.45, 0.25);
  const kw = t - 190.09; // 「关键词」
  const pop = kw < 0 ? 1 : kw < 0.18 ? lerp(1, 1.5, kw / 0.18) : kw < 0.4 ? lerp(1.5, 1.12, (kw - 0.18) / 0.22) : 1.12;
  const line2At = 191.3; // 「动效入场」191.45 前起
  const line2 = '有了动效视频才有灵魂'.split('');
  const W = SW;
  const H = 720;
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out}}>
      <div style={{position: 'absolute', left: SX, top: 130, width: W, height: H, borderRadius: 22, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.22)', opacity: inK, transform: `translateY(${lerp(40, 0, inK)}px)`}}>
        <Sequence from={Math.round((188.0 - shot.startSec) * fps)} layout="none">
          <OffthreadVideo src={staticFile('dh/a.mp4')} startFrom={Math.round(25.0 * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, display: 'flex', justifyContent: 'center'}}>
          {t < line2At ? (
            <div style={{padding: '12px 34px', borderRadius: 12, background: 'rgba(16,16,20,0.62)', color: '#fff', fontSize: 44, fontWeight: 700, letterSpacing: 2}}>
              更有
              <span style={{display: 'inline-block', color: kw >= 0 ? C.accent : '#fff', transform: `scale(${pop})`, margin: '0 6px'}}>活人感</span>
              的AI视频
            </div>
          ) : (
            <div style={{display: 'flex', padding: '12px 34px', borderRadius: 12, background: 'rgba(16,16,20,0.62)'}}>
              {line2.map((c, i) => {
                const k = tw(t, line2At + 0.1 + i * 0.05, 0.35, back(1.6));
                return (
                  <span key={i} style={{display: 'inline-block', color: i >= 7 ? C.accent : '#fff', fontSize: 44, fontWeight: 700, opacity: clamp01(k), transform: `translateY(${lerp(30, 0, k)}px)`}}>
                    {c}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** s28 「最后，本期视频全部是由 AI 来剪辑完成的」（A 全屏，右侧白墙逐字升起） */
export const P28 = NO_PARAMS;
export const S28AllAI: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const out = 1 - tw(t, 199.5, 0.3);
  const l1 = '全部由'.split('');
  const l2 = 'AI 剪辑'.split('');
  const rise = (i: number, base: number) => tw(t, base + i * 0.06, 0.35, p3o);
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out}}>
      <div style={{position: 'absolute', left: 1440, top: 300}}>
        <div style={{fontSize: 40, fontWeight: 700, color: '#55555a', opacity: tw(t, 193.27, 0.3, p3o)}}>本期视频</div>
        <div style={{display: 'flex', marginTop: 4}}>
          {l1.map((c, i) => (
            <span key={i} style={{fontSize: 96, fontWeight: 900, color: C.ink, opacity: rise(i, 193.99), transform: `translateY(${lerp(30, 0, rise(i, 193.99))}px)`}}>{c}</span>
          ))}
        </div>
        <div style={{display: 'flex'}}>
          {l2.map((c, i) => (
            <span key={i} style={{fontSize: 96, fontWeight: 900, color: C.accent, opacity: rise(i, 194.67), transform: `translateY(${lerp(30, 0, rise(i, 194.67))}px)`, whiteSpace: 'pre'}}>{c}</span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** s29 「想要做出非常好的口播视频，需要迭代优化很多个版本」：白板推入把人挤到左边，右侧是本片 v1→v4 的真实样片画面，叠成一摞 → 扇开 → 停在最新版 */
export const P29 = NO_PARAMS;
export const S29Versions: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const sq = tw(t, 200.0, 0.42, (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2));
  const exit = tw(t, 205.95, 0.4, (x) => x * x);
  const panelX = lerp(1920, 800, sq) + exit * 1120;
  const fan = tw(t, 204.51, 0.6, p2io); // 「迭代」
  const pick = tw(t, 205.19, 0.35, p3o); // 「很多个版本」
  const W = 480;
  const H = 270;
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn}}>
      <div style={{position: 'absolute', left: panelX, top: 0, width: 1120, height: 1080, background: '#fff', boxShadow: '-20px 0 60px rgba(0,0,0,0.12)'}}>
        {[1, 2, 3, 4].map((v, i) => {
          const appear = tw(t, 200.6 + i * 0.35, 0.35, back(1.4));
          // 一摞（错开几像素）→ 扇开成 2×2 → 最新版放大
          const stackX = 300 + i * 14;
          const stackY = 360 + i * 14;
          const fanX = 70 + (i % 2) * (W + 40);
          const fanY = 200 + Math.floor(i / 2) * (H + 50);
          const isNew = v === 4;
          const x = lerp(stackX, fanX, fan);
          const y = lerp(stackY, fanY, fan);
          const rot = lerp((i - 1.5) * 4, 0, fan);
          return (
            <div
              key={v}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: W,
                height: H,
                borderRadius: 14,
                overflow: 'hidden',
                border: `${isNew ? lerp(2, 6, pick) : 2}px solid ${isNew ? C.accent : '#e0e0e0'}`,
                boxShadow: '0 16px 36px rgba(0,0,0,0.16)',
                opacity: clamp01(appear) * (isNew ? 1 : lerp(1, 0.55, pick)),
                transform: `rotate(${rot}deg) scale(${lerp(0.85, 1, clamp01(appear)) * (isNew ? lerp(1, 1.05, pick) : 1)})`,
                zIndex: isNew ? 10 : i,
              }}
            >
              <Img src={staticFile(`versions/v${v}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              <div style={{position: 'absolute', left: 12, top: 12, padding: '4px 14px', borderRadius: 8, background: isNew ? C.accent : 'rgba(16,16,20,0.7)', color: '#fff', fontFamily: FONT.mono, fontSize: 26, fontWeight: 700}}>v{v}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** s30 「所以大家可以多进行尝试，让 AI 能够更好地理解你的想法」→ 落版 */
export const P30 = NO_PARAMS;
export const S30End: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const end = tw(t, 210.75, 0.5, p2io);
  const txt = tw(t, 211.05, 0.5, p3o);
  const credit = tw(t, 211.45, 0.5, p3o);
  if (end <= 0) return null;
  return (
    <AbsoluteFill style={{background: `rgba(250,248,245,${end})`, fontFamily: FONT.cn, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
      <div style={{fontSize: 120, fontWeight: 900, color: C.ink, opacity: txt, transform: `translateY(${lerp(30, 0, txt)}px)`, letterSpacing: 6}}>
        用 AI 剪出<span style={{color: C.accent}}>活人感</span>
      </div>
      <div style={{marginTop: 36, fontFamily: FONT.mono, fontSize: 30, color: C.sub, opacity: credit, letterSpacing: 4}}>Edited with Claude Code · video-talkcraft</div>
    </AbsoluteFill>
  );
};
