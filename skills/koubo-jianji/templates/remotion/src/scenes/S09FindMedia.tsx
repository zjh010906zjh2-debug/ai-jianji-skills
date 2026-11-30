import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';
import {back, clamp01, lerp, p3o, tw} from './anim';

/**
 * s09 「剪辑最头疼的就是找素材，但有了这个 skill，AI 会自动帮你去找」（人在右下圆章）
 * 前半：搜索栏 + 六格永远在转圈的空位（找不到；用户定版：不加吐槽贴纸）；后半：AI 标签点亮，空位逐格翻成真实素材（Mixkit 免费授权实拍）
 * 选卡行：对比 → grid-to-hero 的格阵；例证 → media-pop-in 的逐格错峰（0.12s）
 */
export const PARAMS = [
  {type: 'text', key: 'query', label: '搜索词', default: '城市 夜景 车流 素材'},
  {type: 'text', key: 'ai', label: 'AI 标签', default: '✦ AI 自动匹配'},
] as const satisfies readonly ParamField[];

const T_TYPE = 66.4;
const T_BUT = 69.23; // 「但是」
const T_AI = 70.67; // 「AI 会自动」
const T_FILL = 70.95;
const T_OUT = 72.3;

const CLIPS = ['mk-11', 'mk-49845', 'mk-4000', 'mk-918', 'mk-4809', 'mk-51214'];
const COLS = [540, 970, 1400]; // 圆章左下，格阵右移让位
const ROWS = [300, 555];
const W = 400;
const H = 225;

export const S09FindMedia: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const {fps} = useVideoConfig();
  const p = useParams(shot.id, PARAMS);
  if (t < 66.2) return null;
  const inK = tw(t, 66.25, 0.4, p3o);
  const out = 1 - tw(t, T_OUT, 0.3, (x) => x * x);
  const typed = Math.floor(tw(t, T_TYPE, 0.9) * p.query.length);
  const ai = tw(t, T_AI, 0.3, back(1.6));

  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out * inK}}>
      {/* 搜索栏 */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 140,
          width: 1260,
          height: 96,
          borderRadius: 48,
          background: '#fff',
          boxShadow: '0 14px 40px rgba(0,0,0,0.10)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 36px',
          fontSize: 40,
          color: C.ink,
          transform: `translateY(${lerp(20, 0, inK)}px)`,
        }}
      >
        <span style={{marginRight: 22}}>🔍</span>
        {p.query.slice(0, typed)}
        <span style={{opacity: Math.floor(t * 2.5) % 2 ? 1 : 0, color: C.sub}}>|</span>
        <span
          style={{
            marginLeft: 'auto',
            padding: '10px 26px',
            borderRadius: 999,
            background: C.accent,
            color: '#fff',
            fontSize: 32,
            fontWeight: 800,
            opacity: clamp01(ai),
            transform: `scale(${lerp(0.6, 1, ai)})`,
          }}
        >
          {p.ai}
        </span>
      </div>
      {CLIPS.map((c, i) => {
        const x = COLS[i % 3];
        const y = ROWS[Math.floor(i / 3)];
        const at = T_FILL + i * 0.12;
        const flip = tw(t, at, 0.36, p3o);
        const showVid = flip > 0.5;
        const rot = showVid ? lerp(-90, 0, (flip - 0.5) * 2) : lerp(0, 90, flip * 2);
        const gray = tw(t, T_BUT, 0.3) * 0.6;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: W, height: H, perspective: 1200}}>
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 16,
                overflow: 'hidden',
                transform: `rotateY(${rot}deg)`,
                background: showVid ? '#000' : '#ececf0',
                boxShadow: showVid ? '0 16px 36px rgba(0,0,0,0.18)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: tw(t, 66.4 + i * 0.08, 0.3, p3o),
              }}
            >
              {showVid ? (
                <Sequence from={Math.round((at - shot.startSec) * fps)} layout="none">
                  <OffthreadVideo src={staticFile(`broll/${c}.mp4`)} muted style={{width: W, height: H, objectFit: 'cover'}} />
                </Sequence>
              ) : (
                // 转圈的空位：永远加载不出来
                <div style={{width: 54, height: 54, borderRadius: '50%', border: `6px solid rgba(29,29,31,${0.15 + gray * 0.2})`, borderTopColor: 'rgba(29,29,31,0.45)', transform: `rotate(${t * 400 + i * 40}deg)`}} />
              )}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
