import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Shot} from '../shots';
import {C, FONT} from '../theme';
import {useParams, type ParamField} from '../params';
import {useAbsT} from './common';

/**
 * s06 「重点来了……离不开这四项：动效、素材、转场与镜头」（A 全屏，字在右侧白墙 x ≥ 1430）
 * 「这四项」时白板从右推入、把人挤到左 42%（HostLayer LEFT40，同一时长同一缓动）
 * 选卡行：列举 → count-badge-title（「4 项」）→ numbered-step-stack（四枚大号编号卡，参考卡 demo 的左人右卡版式）
 * 蒙皮行：编号块暖橙实色、横条白底 hairline 无投影；横条按口播词锚逐枚堆入（卡内是固定 0.11s 错峰——这里四个词跨 2.3s，跟词走）
 */
export const PARAMS = [
  {type: 'text', key: 'num', label: '数字', default: '4'},
  {type: 'text', key: 'unit', label: '量词', default: '项'},
  {type: 'text', key: 'line2', label: '第二行', default: '好口播离不开'},
  {type: 'textarea', key: 'items', label: '四项（逗号分隔）', default: '素材,动效,转场,镜头'},
] as const satisfies readonly ParamField[];

const T_NUM = 57.63; // 「四项」
// 审片 P1：编号与后面章节带统一（01 素材 / 02 动效 …）；每行仍在说到它的那个字时进场，所以 02 先于 01 出现
const T_ITEMS = [59.23, 58.55, 59.95, 60.63]; // 素材「素材」· 动效「动效」· 转场 · 镜头
const T_OUT = 61.9; // 审片 P1：四项完整显示原只有 0.35s，留到 61.9
const T_SQUEEZE = 57.2; // 「这四项」前 0.4s 开始挤

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const tw = (t: number, t0: number, d: number, e: (x: number) => number) => e(clamp01((t - t0) / d));
const p3o = (x: number) => 1 - Math.pow(1 - x, 4);
const p2o = (x: number) => 1 - Math.pow(1 - x, 3);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const S06Four: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  const p = useParams(shot.id, PARAMS);
  const items = p.items.split(/[,，]/).slice(0, 4);
  if (t < T_SQUEEZE - 0.05 || t > T_OUT + 0.5) return null;

  // 白板从右侧推入，与 HostLayer 的 FULL → LEFT40 同一时长同一缓动（挤人感）
  const sq = tw(t, T_SQUEEZE, 0.42, (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2));
  const exit = tw(t, T_OUT, 0.4, (x) => x * x);
  const panelX = lerp(1920, 800, sq) + exit * 1120;
  // count-badge-title：数字压下来 → 落定换色 → 量词被带出 → 第二行 → punch
  const num = tw(t, T_NUM, 0.3, p3o);
  const color = tw(t, T_NUM + 0.23, 0.14, (x) => x);
  const unit = tw(t, T_NUM + 0.32, 0.22, p3o);
  const l2 = tw(t, T_NUM + 0.42, 0.28, p3o);
  const settle = tw(t, Math.max(...T_ITEMS) + 0.24 + 0.133 + 0.08, 0.2, p2o);

  return (
    <AbsoluteFill style={{fontFamily: FONT.cn, color: C.ink}}>
      <div style={{position: 'absolute', left: panelX, top: 0, width: 1120, height: 1080, background: '#FFFFFF', boxShadow: '-20px 0 60px rgba(0,0,0,0.12)'}}>
        <div style={{position: 'absolute', left: 90, top: 96, display: 'flex', alignItems: 'baseline', gap: 18}}>
          <span style={{fontSize: 64, fontWeight: 600, opacity: l2}}>{p.line2}</span>
          <span
            style={{
              display: 'inline-block',
              fontSize: 150,
              fontWeight: 700,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              color: color > 0.5 ? C.accent : C.ink,
              opacity: num,
              transformOrigin: '50% 72%',
              transform: `scale(${lerp(1.6, 1, num)})`,
            }}
          >
            {p.num}
          </span>
          <span style={{fontSize: 64, fontWeight: 600, clipPath: `inset(0 ${(1 - unit) * 100}% 0 0)`}}>{p.unit}</span>
        </div>
        {/* numbered-step-stack：大号编号卡 */}
        <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 28, transform: `translateY(${-6 * settle}px)`}}>
          {items.map((it, i) => {
            const at = T_ITEMS[i];
            const k = tw(t, at, 0.24, p3o);
            const pk = t < at + 0.24 ? 1.12 : lerp(1.12, 1, tw(t, at + 0.24, 0.133, p2o));
            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  width: 900,
                  height: 128,
                  background: '#fff',
                  border: '2px solid #e0e0e0',
                  borderRadius: 18,
                  overflow: 'hidden',
                  opacity: k,
                  transform: `translateX(${lerp(60, 0, k)}px)`,
                }}
              >
                <div
                  style={{
                    width: 128,
                    height: 128,
                    background: C.accent,
                    color: '#fff',
                    fontFamily: FONT.mono,
                    fontSize: 52,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${k > 0 ? pk : 1})`,
                  }}
                >
                  0{i + 1}
                </div>
                <div style={{fontSize: 64, fontWeight: 800, letterSpacing: 8, marginLeft: 44}}>{it}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
