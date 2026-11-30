import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';
import {back, clamp01, lerp, p3o, tw} from './anim';

/**
 * s10 「两个找素材的仓库 Pexels 和 Pixabay，里边有海量的图片视频」（人在右下圆章，网站排左侧）
 * 两个真实网站（Chrome headless 2× 截图，非 mock）并排，页面缓慢下滚；说到「海量」时在 Pixabay 页上框出它自己写的那句
 * 「拥有超过 6.4 百万张优质图片和视频素材」并拎成大胶囊（pip-zoom-box：原位框 + 拎出放大）
 * 选卡行：例证 → evidence-scroll-tour（慢滚）；强调 → pip-zoom-box
 */
export const PARAMS = [
  {type: 'text', key: 'head', label: '标题', default: '内置 2 个素材仓库'},
] as const satisfies readonly ParamField[];

const T_HEAD = 73.05; // 「这个 skill 里边」
const T_PEX = 73.4; // 「这个 skill 里边」就进（机器闸：原 73.3–74.4 空台）
const T_PIX = 75.35; // 「找素材的仓库」
const T_MASS = 77.76; // 「海量」
const T_OUT = 79.65;

const WIN_W = 540;
const WIN_H = 600;
const SCALE = WIN_W / 1440; // 页面 1440 CSS px 宽
// Pixabay 截图里那句标语的位置（CSS px，按 480 宽预览实测 ×3：y 322 → 966，x 10~266 → 30~800）
const QUOTE = {x: 30, y: 950, w: 780, h: 36};

const Browser: React.FC<{x: number; k: number; src: string; url: string; scroll: number; children?: React.ReactNode}> = ({x, k, src, url, scroll, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: 190,
      width: WIN_W,
      height: WIN_H,
      borderRadius: 16,
      overflow: 'hidden',
      background: '#fff',
      boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
      opacity: clamp01(k),
      transform: `translateY(${lerp(60, 0, k)}px) scale(${lerp(0.92, 1, k)})`,
    }}
  >
    <div style={{height: 40, background: '#f1f1f4', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', borderBottom: '1px solid #e2e2e6'}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
        <div key={c} style={{width: 11, height: 11, borderRadius: '50%', background: c}} />
      ))}
      <div style={{marginLeft: 12, flex: 1, height: 24, borderRadius: 6, background: '#fff', fontSize: 15, color: '#6e6e73', display: 'flex', alignItems: 'center', paddingLeft: 10, fontFamily: FONT.mono}}>{url}</div>
    </div>
    <div style={{position: 'relative', transform: `translateY(${-scroll}px)`}}>
      <Img src={staticFile(src)} style={{width: WIN_W, display: 'block'}} />
      {children}
    </div>
  </div>
);

export const S10Repos: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);
  if (t < 72.8) return null;
  const out = 1 - tw(t, T_OUT, 0.3, (x) => x * x);
  const head = tw(t, T_HEAD, 0.3, p3o);
  const pex = tw(t, T_PEX, 0.45, back(1.3));
  const pix = tw(t, T_PIX, 0.45, back(1.3));
  const mass = tw(t, T_MASS, 0.3, p3o);
  // 「海量」：相机推近 Pixabay 窗口、对准原位框（不拎胶囊——用户定版：少用贴纸式标注）
  const push = tw(t, T_MASS, 0.6, (x) => 1 - Math.pow(1 - x, 3));
  // 慢滚：约 10% 页高 / s，讲到「海量」时 Pixabay 停住（标语在视口里）
  const pexScroll = lerp(0, 260, tw(t, T_PEX + 0.6, 3.2));
  const pixScroll = lerp(0, 90, tw(t, T_PIX + 0.6, 0.9, p3o));

  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out}}>
      <div style={{position: 'absolute', left: 540, top: 80, display: 'flex', alignItems: 'baseline', gap: 10, opacity: head * (1 - push), transform: `translateY(${lerp(12, 0, head)}px)`}}>
        <span style={{fontSize: 64, fontWeight: 900, color: C.ink}}>{p.head}</span>
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: lerp(1, 0.35, push)}}>
        <Browser x={540} k={pex} src="pages/pexels.png" url="pexels.com" scroll={pexScroll} />
      </div>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '1290px 500px', transform: `translateX(${lerp(0, -260, push)}px) scale(${lerp(1, 1.65, push)})` /* 审片 P1：原 1.4× 原句读不清 */}}>
      <Browser x={1140} k={pix} src="pages/pixabay.png" url="pixabay.com" scroll={pixScroll}>
        {/* 原位框：钉在页面内容坐标上，随页面一起动 */}
        <div
          style={{
            position: 'absolute',
            left: QUOTE.x * SCALE - 6,
            top: QUOTE.y * SCALE - 6,
            width: QUOTE.w * SCALE + 12,
            height: QUOTE.h * SCALE + 12,
            border: `3px solid ${C.accent}`,
            background: 'rgba(255,106,31,0.12)',
            borderRadius: 6,
            opacity: mass,
          }}
        />
      </Browser>
      </div>
    </AbsoluteFill>
  );
};
