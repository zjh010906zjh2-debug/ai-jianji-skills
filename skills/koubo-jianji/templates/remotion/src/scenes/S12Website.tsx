import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';
import {back, clamp01, lerp, p2io, p3o, sineIO, tw} from './anim';

/**
 * s12 + s13 一个连续的浏览器镜头（人在右下圆章，照片墙时短暂离场）：
 *   「展示某个网页」空窗 + 身后一摞搜索结果页 →「AI 直接帮你找到这个网站」地址栏自动打字、真页面载入 →
 *   「不用一个一个翻」身后那摞页面掉落散开 →「滚动划屏」evidence-scroll-tour 慢滚 →
 *   「照片墙一样的推滚」窗口退场，gallery-wall-dolly：页面里的动效样片铺成 3D 墙，相机横推
 * 真图：video-shotcraft 的 GitHub 页（Chrome headless 全页 2× 截图）；照片墙 = 本片自己的 24 帧成品画面
 * （用户定版：不出现动效库示范人物，原 talkcraft 画廊截图已撤）
 */
export const PARAMS = [
  {type: 'text', key: 'url', label: '网址', default: 'github.com/Vincentwei1021/video-shotcraft'},
] as const satisfies readonly ParamField[];

const T_WIN = 86.62;
const T_TYPE = 87.7; // 「展示」起 AI 就开始打网址（机器闸：原 87.7–91 空台）
const T_LOAD = 90.92; // 「网站」
const T_DROP = 91.56; // 「不用你去」
const T_SCROLL = 94.9; // 「滚动」95.04 前起滚
const T_WALL = 97.0; // 「照片墙」97.12
const T_END = 100.26;

const WX = 560; // 圆章左下，浏览器右移
const WY = 110;
const WW = 1220;
const WH = 720;
const PAGE_SCALE = WW / 1440;

const GHOSTS = ['搜索结果 · 第 1 页', '搜索结果 · 第 2 页', '某某导航站', '搜索结果 · 第 5 页'];

export const S12Website: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);
  if (t < T_WIN - 0.05) return null;
  const win = tw(t, T_WIN, 0.45, p3o);
  const typed = Math.floor(tw(t, T_TYPE, 1.2) * p.url.length);
  const load = tw(t, T_LOAD, 0.4, p3o);
  // evidence-scroll-tour：缓入起滚 → 匀速 → 收在样片网格上
  const scroll = lerp(0, 1300, p2io(clamp01((t - T_SCROLL) / 2.0))); // 停在 README 的镜头封面图
  const winOut = tw(t, T_WALL, 0.45, p2io);
  const wall = tw(t, T_WALL + 0.15, 0.6, p3o);

  return (
    <AbsoluteFill style={{fontFamily: FONT.cn}}>
      {/* 身后一摞搜索结果页：讲到「不用一个一个翻」时掉落散开 */}
      {GHOSTS.map((g, i) => {
        const appear = tw(t, T_WIN + 0.25 + i * 0.12, 0.35, p3o);
        const drop = tw(t, T_DROP + i * 0.07, 0.7, (x) => x * x);
        if (drop >= 1) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: WX + 60 + i * 30,
              top: WY - 50 + i * 16,
              width: WW - 120,
              height: WH - 80,
              borderRadius: 16,
              background: '#f7f7f9',
              border: '2px solid #e2e2e6',
              boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
              opacity: appear * (1 - drop) * (1 - winOut),
              transform: `translate(${(i - 1.5) * 160 * drop}px, ${900 * drop}px) rotate(${(i % 2 ? 1 : -1) * (4 + 30 * drop)}deg)`,
              padding: 30,
              fontSize: 30,
              color: '#8e8e93',
              fontWeight: 700,
            }}
          >
            {g}
          </div>
        );
      })}
      {/* 主浏览器窗口 */}
      <div
        style={{
          position: 'absolute',
          left: WX,
          top: WY,
          width: WW,
          height: WH,
          borderRadius: 18,
          overflow: 'hidden',
          background: '#fff',
          boxShadow: '0 30px 80px rgba(0,0,0,0.22)',
          opacity: clamp01(win) * (1 - winOut),
          transform: `translateY(${lerp(50, 0, win)}px) scale(${lerp(0.94, 1, win) * lerp(1, 0.85, winOut)})`,
        }}
      >
        <div style={{height: 56, background: '#f1f1f4', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', borderBottom: '1px solid #e2e2e6'}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: '50%', background: c}} />
          ))}
          <div style={{marginLeft: 16, flex: 1, height: 34, borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: FONT.mono, fontSize: 20, color: C.ink}}>
            {typed > 0 && <span style={{color: C.accent, fontFamily: FONT.cn, fontWeight: 800, marginRight: 12, fontSize: 18}}>✦ AI</span>}
            {p.url.slice(0, typed)}
            {t < T_LOAD && <span style={{opacity: Math.floor(t * 2.5) % 2 ? 1 : 0}}>|</span>}
          </div>
        </div>
        <div style={{position: 'relative', height: WH - 56, overflow: 'hidden', background: '#fff'}}>
          {/* 新标签页：载入前不是黑屏 */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, opacity: 1 - load}}>
            <div style={{fontSize: 44, fontWeight: 800, color: '#c7c7cc'}}>新标签页</div>
            <div style={{width: 640, height: 64, borderRadius: 32, border: '2px solid #e2e2e6', display: 'flex', alignItems: 'center', padding: '0 26px', fontSize: 26, color: '#aeaeb2'}}>🔍 搜索或输入网址</div>
          </div>
          <div style={{opacity: load, transform: `translateY(${lerp(20, 0, load) - scroll}px)`}}>
            <Img src={staticFile('pages/shotcraft-gh.png')} style={{width: WW, display: 'block'}} />
          </div>
          {/* 加载进度条 */}
          <div style={{position: 'absolute', left: 0, top: 0, height: 4, width: `${tw(t, T_LOAD - 0.3, 0.5, p3o) * 100}%`, background: C.accent, opacity: 1 - tw(t, T_LOAD + 0.3, 0.2)}} />
        </div>
      </div>
      {/* gallery-wall-dolly：样片缩略图铺成 3D 墙，相机横推 */}
      {wall > 0 && (
        <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: '50% 45%', opacity: wall * (1 - tw(t, T_END - 0.15, 0.15))}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 120,
              transformStyle: 'preserve-3d',
              transform: `translateX(${lerp(-80, -1100, sineIO(clamp01((t - T_WALL) / (T_END - T_WALL))))}px) rotateY(-16deg) translateZ(${lerp(-200, 0, wall)}px)`,
            }}
          >
            {Array.from({length: 24}).map((_, i) => {
              const col = Math.floor(i / 3);
              const row = i % 3;
              const k = tw(t, T_WALL + 0.1 + col * 0.06, 0.4, back(1.3));
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: 120 + col * 420,
                    top: row * 260,
                    width: 390,
                    height: 230,
                    borderRadius: 14,
                    overflow: 'hidden',
                    boxShadow: '0 16px 36px rgba(0,0,0,0.22)',
                    border: '4px solid #fff',
                    opacity: clamp01(k),
                    transform: `scale(${lerp(0.85, 1, k)})`,
                  }}
                >
                  <Img src={staticFile(`wall/w${i + 1}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
