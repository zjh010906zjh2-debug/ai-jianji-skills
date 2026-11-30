import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';
import {back, clamp01, lerp, p2o, p3o, tw} from './anim';

/**
 * s11 「AI 会理解你的剧本与每段口播，然后自动去两个仓库里进行匹配」（人在右下圆章）
 * 左列三句口播 → 关键词被划亮 → 连线长出、中间生成英文检索词 → 右列落下匹配到的实拍（Mixkit 免费授权）→ 打勾
 * 选卡行：机制 → callout-line-label（引线标注）+ highlighter-sweep（划关键词）；例证 → media-pop-in
 */
export const PARAMS = [
  {type: 'text', key: 'head', label: '标题', default: 'AI 读懂每段口播 → 自动匹配素材'},
] as const satisfies readonly ParamField[];

const ROWS = [
  {line: '夜晚的城市，车流不息', kw: '城市', q: 'city night traffic', clip: 'mk-11'},
  {line: '团队在办公室里开会', kw: '办公室', q: 'office meeting', clip: 'mk-4809'},
  {line: '科技正在改变生活', kw: '科技', q: 'future technology', clip: 'mk-51214'},
];
const T_HEAD = 80.1;
const T_LINES = [80.64, 81.4, 82.08]; // 「理解」「剧本」「每段」（机器闸：原 80.4–81.5 空台）
const T_KW = [83.52, 83.8, 84.08]; // 「自动」起逐句划词
const T_CLIP = [84.55, 84.95, 85.35];
const T_CHECK = 86.08; // 「匹配」
const T_OUT = 86.15;
const Y = [200, 440, 680];
const LX = 520; // 圆章左下，整体右移
const RX = 1470;

export const S11Match: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const {fps} = useVideoConfig();
  const p = useParams(shot.id, PARAMS);
  if (t < 79.9) return null;
  const out = 1 - tw(t, T_OUT, 0.3, (x) => x * x);
  const head = tw(t, T_HEAD, 0.35, p3o);
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, color: C.ink, opacity: out}}>
      <div style={{position: 'absolute', left: LX, top: 80, fontSize: 56, fontWeight: 900, opacity: head, transform: `translateY(${lerp(12, 0, head)}px)`}}>{p.head}</div>
      {ROWS.map((r, i) => {
        const ln = tw(t, T_LINES[i], 0.3, p3o);
        const kw = tw(t, T_KW[i], 0.3, p3o);
        const wire = tw(t, T_KW[i] + 0.15, 0.4, p2o);
        const clip = tw(t, T_CLIP[i], 0.35, back(1.5));
        const check = tw(t, T_CHECK + i * 0.08, 0.25, back(2));
        const idx = r.line.indexOf(r.kw);
        return (
          <React.Fragment key={i}>
            {/* 口播句 */}
            <div
              style={{
                position: 'absolute',
                left: LX,
                top: Y[i] + 40,
                padding: '18px 28px',
                background: '#fff',
                borderRadius: 16,
                border: '2px solid #e5e5ea',
                fontSize: 40,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                opacity: ln,
                transform: `translateX(${lerp(-30, 0, ln)}px)`,
              }}
            >
              <span style={{color: C.sub, fontSize: 28, marginRight: 14}}>口播 {i + 1}</span>
              {r.line.slice(0, idx)}
              <span style={{position: 'relative', display: 'inline-block'}}>
                <span style={{position: 'absolute', left: -4, right: -4, bottom: 4, height: 18, background: C.accent, opacity: 0.45, transformOrigin: '0% 50%', transform: `scaleX(${kw})`}} />
                <span style={{position: 'relative'}}>{r.kw}</span>
              </span>
              {r.line.slice(idx + r.kw.length)}
            </div>
            {/* 连线 + 英文检索词 */}
            <div style={{position: 'absolute', left: 1100, top: Y[i] + 82, width: (RX - 1110) * wire, height: 3, background: C.accent}} />
            <div
              style={{
                position: 'absolute',
                left: 1110,
                top: Y[i] + 100,
                fontFamily: FONT.mono,
                fontSize: 26,
                fontWeight: 700,
                color: C.accent,
                opacity: wire,
                whiteSpace: 'nowrap',
              }}
            >
              🔎 {r.q}
            </div>
            {/* 匹配到的素材 */}
            <div
              style={{
                position: 'absolute',
                left: RX,
                top: Y[i] - 10,
                width: 336,
                height: 189,
                padding: 6,
                background: '#fff',
                borderRadius: 12,
                boxShadow: '0 14px 32px rgba(0,0,0,0.16)',
                opacity: clamp01(clip),
                transform: `scale(${lerp(0.8, 1, clip)}) rotate(${(i - 1) * 2}deg)`,
              }}
            >
              <div style={{width: '100%', height: '100%', borderRadius: 8, overflow: 'hidden'}}>
                <Sequence from={Math.round((T_CLIP[i] - shot.startSec) * fps)} layout="none">
                  <OffthreadVideo src={staticFile(`broll/${r.clip}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </Sequence>
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: -16,
                  top: -16,
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: '#30A46C',
                  color: '#fff',
                  fontSize: 30,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${check})`,
                }}
              >
                ✓
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
