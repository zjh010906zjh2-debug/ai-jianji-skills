import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {C, FONT} from '../theme';
import {lerp, p2io, tw} from './anim';

/**
 * 章节导航 · timeline-photo-strip（用户定版：章节一律用这种，按片内实际顺序：素材 → 动效 → 转场 → 镜头）
 * 一条时间线 + 四张白边卡上下交替；相机横移到当前站停靠（z 1.05），当前站点亮（brightness 1 + scale 1.03），其余 .7。
 * 卡 demo 960×540 → 画布 ×2：线 y 600，卡 480×320，卡心 x 480 / 1200 / 1920 / 2640。
 * camTo(z, px, py) = {scale: z, x: 960 − z·px, y: 540 − z·py}
 */
// 站卡画面（用户定版：不出现动效库的示范人物）：素材 = 实拍；动效 = 代码生成的跳动几何；转场 = 实拍快闪；镜头 = 摄像机实拍
export const CHAPTERS: {no: string; name: string; video?: string; kind?: 'geo' | 'flash'}[] = [
  {no: '01', name: '素材', video: 'broll/mk-49845.mp4'},
  {no: '02', name: '动效', kind: 'geo'},
  {no: '03', name: '转场', kind: 'flash'},
  {no: '04', name: '镜头', video: 'broll/cam-1512.mp4'},
];

/** 动效站：几枚几何体按各自相位弹跳 / 旋转（frame 驱动、零随机） */
const Geo: React.FC<{t: number}> = ({t}) => {
  const shapes = [
    {x: 70, y: 150, s: 90, c: '#FF6A1F', r: '50%'},
    {x: 190, y: 120, s: 80, c: '#1D1D1F', r: '14px'},
    {x: 300, y: 160, s: 70, c: '#FFB020', r: '50%'},
    {x: 140, y: 40, s: 54, c: '#6E6E73', r: '10px'},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFF4EC'}}>
      {shapes.map((sh, i) => {
        const ph = t * (2.2 + i * 0.35) + i * 1.1;
        const jump = Math.abs(Math.sin(ph)) * 60;
        return (
          <div key={i} style={{position: 'absolute', left: sh.x, top: sh.y - jump, width: sh.s, height: sh.s, borderRadius: sh.r, background: sh.c, transform: `rotate(${ph * 40}deg) scale(${1 + 0.15 * Math.sin(ph * 2)})`}} />
        );
      })}
      <div style={{position: 'absolute', left: 250, top: 40, width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderBottom: '70px solid #FF6A1F', transform: `rotate(${t * 90}deg)`, transformOrigin: '50% 66%'}} />
    </div>
  );
};

/** 转场站：几条实拍每 0.25s 一闪切，切点带一帧白闪 */
const FLASH = ['broll/mk-11.mp4', 'broll/mk-4000.mp4', 'broll/mk-4881.mp4', 'broll/mk-41576.mp4'];
const Flash: React.FC<{t: number}> = ({t}) => {
  const k = Math.floor(t / 0.25);
  const phase = t / 0.25 - k;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <OffthreadVideo src={staticFile(FLASH[k % FLASH.length])} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: phase < 0.15 ? 0.8 * (1 - phase / 0.15) : 0}} />
    </div>
  );
};
const CX = [480, 1200, 1920, 2640];
const TOP = [true, false, true, false]; // 卡在线上方 / 下方交替
const LINE_Y = 600;

/** stops: [到站时刻, 站号]——从 stops[0] 的站出发，依次横移；到站时刻 = 说到该章名的那个字（卡点），移动时长 move（默认 0.5s） */
export const ChapterStrip: React.FC<{t: number; tIn: number; tOut: number; stops: [number, number][]; move?: number}> = ({t, tIn, tOut, stops, move = 0.5}) => {
  if (t < tIn - 0.05 || t > tOut + 0.4) return null;
  // 当前相机注视的 x（按站号插值）
  let pos = stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [at, st] = stops[i];
    const k = tw(t, at - move, move, p2io);
    if (k > 0) pos = lerp(stops[i - 1][1], st, k);
  }
  const px = lerp(CX[Math.floor(pos)], CX[Math.min(3, Math.ceil(pos))], pos - Math.floor(pos));
  const z = 0.92;
  // 相机竖直方向也对准当前站：上排卡看卡 + 线，下排卡同理——整组（卡 + 站名 + 线）落在画面正中
  const FOCUS_Y = [LINE_Y - 150, LINE_Y + 150];
  const fy = (i: number) => FOCUS_Y[TOP[i] ? 0 : 1];
  const py = lerp(fy(Math.floor(pos)), fy(Math.min(3, Math.ceil(pos))), pos - Math.floor(pos));
  const push = tw(t, tIn, 0.36, p2io);
  const out = tw(t, tOut, 0.36, p2io);
  return (
    <AbsoluteFill style={{background: '#FAF8F5', overflow: 'hidden', transform: `translateX(${(1 - push) * 1920 - out * 1920}px)`, fontFamily: FONT.cn}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${960 - z * px}px, ${500 - z * py}px) scale(${z})`}}>
        <div style={{position: 'absolute', left: 120, top: LINE_Y, width: 2880, height: 6, background: C.ink, borderRadius: 3}} />
        {CHAPTERS.map((c, i) => {
          // 点亮：离当前注视点越近越亮（移动中段起亮，0.45s）
          const lit = Math.max(0, 1 - Math.abs(pos - i) * 2) * tw(t, tIn + 0.4, 0.4); // 进场 0.4s 后才点亮
          const cardY = TOP[i] ? LINE_Y - 420 : LINE_Y + 100;
          const capY = TOP[i] ? LINE_Y + 40 : LINE_Y - 110;
          return (
            <React.Fragment key={i}>
              <div
                style={{
                  position: 'absolute',
                  left: CX[i] - 240,
                  top: cardY,
                  width: 480,
                  height: 320,
                  padding: 12,
                  background: '#fff',
                  borderRadius: 18,
                  boxShadow: '0 24px 50px rgba(0,0,0,0.16)',
                  filter: `brightness(${lerp(0.7, 1, lit)})`,
                  transform: `scale(${lerp(1, 1.03, lit)})`,
                }}
              >
                <div style={{width: '100%', height: '100%', borderRadius: 10, overflow: 'hidden', background: '#000'}}>
                  {c.video ? (
                    <OffthreadVideo src={staticFile(c.video)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                  ) : c.kind === 'geo' ? (
                    <Geo t={t} />
                  ) : (
                    <Flash t={t} />
                  )}
                </div>
              </div>
              <div style={{position: 'absolute', left: CX[i] - 240, top: capY, whiteSpace: 'nowrap', opacity: lerp(0.35, 1, lit), display: 'flex', alignItems: 'baseline', gap: 18}}>
                <span style={{fontFamily: FONT.mono, fontSize: 48, fontWeight: 700, color: lit > 0.5 ? C.accent : C.sub}}>{c.no}</span>
                <span style={{fontSize: 72, fontWeight: 900, color: C.ink}}>{c.name}</span>
              </div>
              {/* 线上的站点圆点 */}
              <div style={{position: 'absolute', left: CX[i] - 14, top: LINE_Y - 11, width: 28, height: 28, borderRadius: '50%', background: lit > 0.5 ? C.accent : C.ink}} />
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
