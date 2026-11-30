import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import type {ParamField} from '../params';
import {useAbsT} from './common';
import {ChapterStrip} from './ChapterStrip';
import {CardPanel} from './CardPanel';
import {back, clamp01, lerp, p2io, p3o, tw} from './anim';
import LineChart from '../cards/line-chart-story-draw';
import UnitGrid from '../cards/unit-grid-proportion';
import Pencil from '../cards/pencil-sketch-draw';
import Focus from '../cards/focus-dim-spotlight';
import Scan from '../cards/scanline-annotate';
import Mag from '../cards/magnifier-detail';
import Glass from '../cards/glass-code-walk';
import MapPin from '../cards/map-route-pin';

/**
 * 第四段 · 动效篇（100.3–150.7s）。口播逐个点名动效，所以画面直接放动效库里对应的那张卡（template/cards 原样复制，
 * 只去掉卡内的灰阶人物占位——人由 HostLayer 的真人圆章提供），卡的起点按词锚对齐，让关键动作落在说到它的那个字上。
 */
const NO_PARAMS = [] as const satisfies readonly ParamField[];

/** s13 「那做视频，除了这些素材，最重要的就是动效」：章节带从 01 素材横移到 02 动效 */
export const P13 = NO_PARAMS;
export const S13Chapter: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  return <ChapterStrip t={t} tIn={100.22} tOut={103.25} stops={[[100.22, 0], [102.97, 1]]} move={0.6} />;
};

/** s14 「有了动效，这个视频才有灵魂」（A 全屏，右侧白墙 per-character-rise） */
export const P14 = NO_PARAMS;
export const S14Soul: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const words = '才有灵魂'.split('');
  const out = 1 - tw(t, 106.25, 0.25);
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn}}>
      <div style={{position: 'absolute', left: 1440, top: 330, opacity: out}}>
        <div style={{fontSize: 44, fontWeight: 700, color: '#55555a', opacity: tw(t, 104.29, 0.3, p3o)}}>有了动效</div>
        <div style={{display: 'flex', marginTop: 6}}>
          {words.map((w, i) => {
            const k = tw(t, 105.33 + i * 0.07, 0.35, p3o);
            return (
              <span key={i} style={{display: 'inline-block', fontSize: 104, fontWeight: 900, color: i >= 2 ? C.accent : C.ink, opacity: k, transform: `translateY(${lerp(40, 0, k)}px)`}}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** s15 「大部分人只会放一张表格或者饼图」——故意平、不动的表格 + 饼图（反面） */
export const P15 = NO_PARAMS;
export const S15Flat: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const head = tw(t, 108.99, 0.3, p3o); // 「数据增长」
  const table = tw(t, 108.99, 0.25); // 「数据增长」就上表（机器闸：原 106.8–112.4 空台）
  const pie = tw(t, 111.79, 0.25); // 「放一张」
  const out = 1 - tw(t, 113.85, 0.25);
  const rows = [['第1期', '30.8%'], ['第3期', '32.1%'], ['第5期', '35.6%'], ['第8期', '38.3%']]; // 与下一镜折线图同一组（示意）数据
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, color: '#555', opacity: out}}>
      <div style={{position: 'absolute', left: 560, top: 130, fontSize: 60, fontWeight: 900, color: C.ink, opacity: head}}>数据增长</div>
      <div style={{position: 'absolute', left: 560, top: 270, width: 620, background: '#fff', border: '2px solid #ddd', opacity: table}}>
        {[['期数', '完播率（示意）'], ...rows].map((r, i) => (
          <div key={i} style={{display: 'flex', borderTop: i ? '1px solid #e5e5e5' : 'none', background: i ? '#fff' : '#f2f2f2', fontSize: 34, padding: '16px 30px', fontWeight: i ? 400 : 700}}>
            <span style={{flex: 1}}>{r[0]}</span>
            <span>{r[1]}</span>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 1300, top: 290, width: 400, height: 400, borderRadius: '50%', opacity: pie, background: 'conic-gradient(#9aa5b1 0 38%, #c3cbd3 38% 66%, #dfe4e8 66% 85%, #eef1f3 85% 100%)'}} />
    </AbsoluteFill>
  );
};

/** s16 「这种动效折线图、点阵动图，甚至直接手绘画出来这个数据」——三张卡接力 */
export const P16 = NO_PARAMS;
export const S16Charts: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const P = {x: 500, y: 150, w: 1320};
  return (
    <AbsoluteFill>
      <CardPanel t={t} shotStart={shot.startSec} cardStart={116.95} Card={LineChart} {...P} inAt={116.9} outAt={118.85} />
      <CardPanel t={t} shotStart={shot.startSec} cardStart={118.6} Card={UnitGrid} {...P} inAt={118.95} outAt={121.75} cardProps={{label: ['的观众', '看完了整条（示意）'], legend: ['看完 · 37 人', '划走 · 63 人', '每格 = 1 人（示意数据）']}} />
      <CardPanel t={t} shotStart={shot.startSec} cardStart={121.6} Card={Pencil} {...P} inAt={121.85} outAt={123.95} />
      {/* 114–116.9：先给一句题眼，避免空台 */}
      <div style={{position: 'absolute', left: 500, top: 420, fontFamily: FONT.cn, fontSize: 80, fontWeight: 900, color: C.ink, opacity: tw(t, 114.3, 0.35, p3o) * (1 - tw(t, 116.7, 0.2))}}>
        同样的数据，<span style={{color: C.accent}}>让它动起来</span>
      </div>
    </AbsoluteFill>
  );
};

/** s17 「做特写镜头，你用剪映自己搞特别麻烦：关键帧、蒙版」——一条挤满关键帧的时间线（示意 UI，不仿任何品牌） */
export const P17 = NO_PARAMS;
export const S17Keyframes: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const {fps} = useVideoConfig();
  const inK = tw(t, 124.4, 0.4, p3o);
  const out = 1 - tw(t, 130.3, 0.25);
  // 关键帧逐个冒出（125.6 → 129.7，越到「关键帧」越密）；预览里是真人画面，随关键帧一档档推近（手动做特写的样子）
  const kfAt = (r: number, i: number) => 125.6 + Math.pow((r * 9 + i) / 44, 0.7) * 4.1;
  const kfK = (r: number, i: number) => tw(t, kfAt(r, i), 0.12, back(2));
  const steps = [125.6, 126.6, 127.6, 128.4, 129.2];
  const zoom = 1 + 0.12 * steps.filter((x) => t >= x).length;
  const mask = tw(t, 130.03, 0.25, p3o); // 「蒙版」
  const tracks = ['位置', '缩放', '旋转', '透明度', '蒙版'];
  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, opacity: out}}>
      <div style={{position: 'absolute', left: 520, top: 110, width: 1240, height: 720, borderRadius: 20, background: '#1e1f24', boxShadow: '0 30px 70px rgba(0,0,0,0.3)', opacity: inK, transform: `translateY(${lerp(40, 0, inK)}px)`, overflow: 'hidden'}}>
        <div style={{height: 380, background: '#2a2b31', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 560, height: 315, borderRadius: 6, overflow: 'hidden', position: 'relative', background: '#000'}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: '54% 38%', transform: `scale(${zoom})`, clipPath: mask > 0 ? `circle(${lerp(80, 34, mask)}% at 54% 40%)` : undefined}}>
              <Sequence from={Math.round((124.4 - shot.startSec) * fps)} layout="none">
                <OffthreadVideo src={staticFile('dh/a.mp4')} startFrom={Math.round(12 * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              </Sequence>
            </div>
            {mask > 0 && <div style={{position: 'absolute', left: '54%', top: '40%', width: 2 * 0.34 * 315 * 1.6, height: 2 * 0.34 * 315 * 1.6, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: '3px dashed #FFB020', opacity: mask}} />}
          </div>
        </div>
        {tracks.map((name, r) => (
          <div key={r} style={{position: 'absolute', left: 0, top: 410 + r * 60, width: '100%', height: 50, display: 'flex', alignItems: 'center'}}>
            <div style={{width: 150, fontSize: 24, color: r === 4 && mask > 0.5 ? '#FFB020' : '#9a9ba3', paddingLeft: 24}}>{name}</div>
            <div style={{flex: 1, height: 8, background: '#33343b', borderRadius: 4, position: 'relative', marginRight: 30}}>
              {Array.from({length: 9}).map((_, i) => (
                <div key={i} style={{position: 'absolute', left: `${4 + i * 11 + (r * 3) % 7}%`, top: -9, width: 22, height: 22, background: '#FFB020', transform: `rotate(45deg) scale(${r === 4 ? (i < 3 ? mask : 0) : kfK(r, i)})`, borderRadius: 3}} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** s18 「AI 迅速做出这种聚焦、标准线、放大镜」——三格接力（三个词只隔 0.6s，并排逐格点亮） */
export const P18 = NO_PARAMS;
export const S18Focus: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  // 审片 P1：三格各 480 宽手机上看不清 → 改为同一大面板依次接力（聚焦 → 标准线 → 放大镜），每张都全尺寸
  const P = {x: 500, y: 150, w: 1320};
  return (
    <AbsoluteFill>
      <CardPanel t={t} shotStart={shot.startSec} cardStart={131.9} Card={Focus} {...P} inAt={131.95} outAt={134.05} />
      <CardPanel t={t} shotStart={shot.startSec} cardStart={133.75} Card={Scan} {...P} inAt={134.1} outAt={135.4} />
      <CardPanel t={t} shotStart={shot.startSec} cardStart={135.0} Card={Mag} {...P} inAt={135.45} outAt={137.25} />
    </AbsoluteFill>
  );
};

/** s19 / s20 出血全屏卡（玻璃代码 / 地图）：画在人物层之下（Main 的 Underlay），人物圆章浮在卡上——
 *  审片 P1「圆章 + 中间卡」连用 8 镜，改出血全屏打破版式；放在场景层会把圆章整个盖掉 */
export const P19 = NO_PARAMS;
export const S19Glass: React.FC<{shot: Shot}> = () => null;
export const P20 = NO_PARAMS;
export const S20Map: React.FC<{shot: Shot}> = () => null;

export const Seg4Underlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < 137.6 || t > 151) return null;
  return (
    <AbsoluteFill>
      <CardPanel t={t} shotStart={0} cardStart={138.2} Card={Glass} x={0} y={0} w={1920} inAt={137.75} outAt={144.95} />
      <CardPanel t={t} shotStart={0} cardStart={146.6} Card={MapPin} x={0} y={0} w={1920} inAt={145.35} outAt={150.6} />
    </AbsoluteFill>
  );
};

// 未用到的导入防 lint
void clamp01;
void p2io;
