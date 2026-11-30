import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile} from 'remotion';
import {Vid} from './kit';
import {C, FONT} from './theme';
import {back, clamp, inOut, k, Sfx, Sub, useT, Voice} from './demos';
import {At, G0, LINES, SAME_DUR, W} from './demos2';

// 同一句口播的另外三种包装：聊天界面 / 游戏 HUD / 3D 卡片墙

// ───────── 6 聊天界面 ─────────
// 你的话变成右侧橙色气泡（跟着口播逐字打出），GPT / Fable 两个「AI」用作品卡回复；右上角视频通话小窗
type Msg = {at: number; end: number; side: 'me' | 'gpt' | 'fable'; text?: string; media?: React.ReactNode; tag?: string};
const MSGS: Msg[] = [
  {at: 0.05, end: 1.4, side: 'me', text: '其实从整体上来看呢'},
  {at: 1.53, end: 2.7, side: 'me', text: 'GPT 做的其实并不差'},
  {at: 2.4, end: 2.4, side: 'gpt', tag: 'GPT-6 Astra', media: <At from={2.4}><Vid src="web/home_gpt" at={1} /></At>},
  {at: 3.17, end: 4.3, side: 'me', text: '但是呢 Fable 5.2'},
  {at: 4.85, end: 4.85, side: 'fable', tag: '细节 · 环形字幕贴纸', media: <At from={4.85}><Vid src="web/ring_fable" at={4} /></At>},
  {at: 5.81, end: 5.81, side: 'fable', tag: '创新 · 鼠标视差场景', media: <At from={5.81}><Vid src="web/retail_fable" at={2} /></At>},
  {at: 6.57, end: 7.6, side: 'me', text: '它能做的更好'},
];
const msgH = (m: Msg) => (m.media ? 330 : 96) + 24;
export const SameChat: React.FC = () => {
  const t = useT();
  const shown = MSGS.filter((m) => t >= m.at);
  // 新消息进来时整列往上滚（0.3s 缓动）
  const total = shown.reduce((n, m) => n + msgH(m) * k(t, m.at, 0.3), 0);
  const scroll = Math.max(0, total - 740);
  const typing = (t > 2.0 && t < 2.4) || (t > 4.4 && t < 4.85);
  const speak = 0.5 + 0.5 * Math.sin(t * 22) * Math.sin(t * 7.3);
  const reaction = k(t, W.better, 0.3, back);
  let y = 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #f5f5f7 0%, #e9e9ee 100%)', fontFamily: FONT.cn, overflow: 'hidden'}}>
      <Voice g0={G0} dur={SAME_DUR} />
      {/* 聊天窗 */}
      <div style={{position: 'absolute', left: 300, top: 50, width: 1000, height: 900, borderRadius: 36, background: '#fff', boxShadow: '0 40px 100px rgba(0,0,0,0.12)', overflow: 'hidden'}}>
        <div style={{height: 110, borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <div style={{width: 46, height: 46, borderRadius: 23, background: C.accent}} />
          <div style={{width: 46, height: 46, borderRadius: 23, background: '#8e8e93', marginLeft: -26, border: '3px solid #fff'}} />
          <div style={{fontSize: 36, fontWeight: 800, color: '#1d1d1f'}}>网页审美对决 · 3 人</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 130, bottom: 20, overflow: 'hidden'}}>
          <div style={{transform: `translateY(${-scroll}px)`}}>
            {shown.map((m, i) => {
              const top = y;
              y += msgH(m);
              const e = k(t, m.at, 0.3, back);
              const me = m.side === 'me';
              const n = m.text ? Math.ceil(m.text.length * interpolate(t, [m.at, m.end], [0, 1], clamp)) : 0;
              return (
                <div key={i} style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', padding: '0 40px', transform: `scale(${e})`, transformOrigin: me ? '100% 100%' : '0% 100%', opacity: e}}>
                  {!me && <div style={{width: 64, height: 64, borderRadius: 32, background: m.side === 'gpt' ? '#8e8e93' : C.accent, color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 18, alignSelf: 'flex-end'}}>{m.side === 'gpt' ? 'G' : 'F'}</div>}
                  {m.text ? (
                    <div style={{background: me ? C.accent : '#f0f0f3', color: me ? '#fff' : '#1d1d1f', fontSize: 46, fontWeight: 700, padding: '18px 32px', borderRadius: 34, borderBottomRightRadius: me ? 10 : 34, maxWidth: 700}}>
                      {m.text.slice(0, n)}
                    </div>
                  ) : (
                    <div style={{width: 540, borderRadius: 26, overflow: 'hidden', background: '#f0f0f3', border: m.side === 'fable' ? `4px solid ${C.accent}` : '4px solid #d1d1d6'}}>
                      <div style={{height: 260, overflow: 'hidden'}}>{m.media}</div>
                      <div style={{padding: '12px 20px', fontSize: 30, fontWeight: 800, color: m.side === 'fable' ? C.accent : '#6e6e73'}}>{m.tag}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {typing && (
          <div style={{position: 'absolute', left: 40, bottom: 30, display: 'flex', gap: 10, background: '#f0f0f3', padding: '20px 26px', borderRadius: 30}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#8e8e93', transform: `translateY(${Math.sin(t * 14 - i) * 6}px)`}} />
            ))}
          </div>
        )}
      </div>
      {/* 视频通话小窗 + 声波 */}
      <div style={{position: 'absolute', left: 1360, top: 50, width: 480, height: 600, borderRadius: 36, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.25)'}}>
        <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 1067, height: 600, marginLeft: -294}} />
        <div style={{position: 'absolute', left: 24, bottom: 24, display: 'flex', gap: 6, alignItems: 'flex-end', height: 40}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{width: 8, borderRadius: 4, background: '#3ddc84', height: 10 + 28 * Math.abs(Math.sin(t * 9 + i * 1.3)) * speak}} />
          ))}
        </div>
        <div style={{position: 'absolute', right: 24, bottom: 24, color: '#fff', fontSize: 28, fontWeight: 800, background: 'rgba(0,0,0,0.4)', padding: '6px 16px', borderRadius: 14}}>主播</div>
      </div>
      {/* 「更好」：反应贴纸飞到通话窗 */}
      {reaction > 0 && (
        <div style={{position: 'absolute', left: 1400, top: 690, fontSize: 96, fontWeight: 900, color: '#fff', background: C.accent, padding: '10px 40px', borderRadius: 60, transform: `scale(${reaction}) rotate(-6deg)`, boxShadow: '0 20px 50px rgba(255,106,31,0.45)'}}>Fable 胜</div>
      )}
      <Sfx at={0.05} file="pk-text-keyboard.mp3" vol={0.25} />
      <Sfx at={1.53} file="pk-ui-pop.mp3" vol={0.3} />
      <Sfx at={2.4} file="ding.mp3" vol={0.3} />
      <Sfx at={3.17} file="pk-ui-pop.mp3" vol={0.3} />
      <Sfx at={4.85} file="ding.mp3" vol={0.3} />
      <Sfx at={5.81} file="ding.mp3" vol={0.3} />
      <Sfx at={W.better} file="pk-impact-hit-fast-exciting.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

// ───────── 7 游戏 HUD ─────────
// 你是游戏角色：血条 / 经验条 / 任务；GPT 是对手（名牌 + 血条），说到细节 / 创新飘暴击伤害数字，「更好」LEVEL UP
const Bar: React.FC<{w: number; v: number; color: string; h?: number}> = ({w, v, color, h = 22}) => (
  <div style={{width: w, height: h, background: 'rgba(0,0,0,0.55)', border: '2px solid rgba(255,255,255,0.5)', borderRadius: 4, overflow: 'hidden'}}>
    <div style={{width: `${v * 100}%`, height: '100%', background: color, boxShadow: `inset 0 -6px 0 rgba(0,0,0,0.25)`}} />
  </div>
);
const Dmg: React.FC<{t: number; at: number; text: string; x: number; y: number; color: string}> = ({t, at, text, x, y, color}) => {
  if (t < at || t > at + 1.4) return null;
  const e = k(t, at, 0.18, back);
  const rise = interpolate(t, [at, at + 1.4], [0, -140], clamp);
  const o = 1 - k(t, at + 1.0, 0.4);
  return (
    <div style={{position: 'absolute', left: x, top: y + rise, fontFamily: FONT.cn, fontSize: 92, fontWeight: 900, color, opacity: o, transform: `scale(${e * 1.1})`, WebkitTextStroke: '4px #1d1d1f', paintOrder: 'stroke', textShadow: '0 6px 0 rgba(0,0,0,0.4)', fontStyle: 'italic', whiteSpace: 'nowrap'}}>{text}</div>
  );
};
export const SameHUD: React.FC = () => {
  const t = useT();
  const enemy = k(t, W.gpt, 0.3);
  const ehp = 1 - 0.1 * k(t, W.ok, 0.3) - 0.35 * k(t, W.detail, 0.3) - 0.4 * k(t, W.inno, 0.3) - 0.15 * k(t, W.better, 0.3);
  const xp = 0.35 + 0.25 * k(t, W.detail, 0.4) + 0.25 * k(t, W.inno, 0.4) + 0.15 * k(t, W.better, 0.3);
  const lvl = t > W.better + 0.3 ? 53 : 52;
  const cast = k(t, W.fable, 0.35);
  const castOut = k(t, W.fable + 1.0, 0.3);
  const up = k(t, W.better, 0.35, back);
  const flash = interpolate(t, [W.better, W.better + 0.08, W.better + 0.4], [0, 0.6, 0], clamp);
  const hit = (a: number) => (t > a && t < a + 0.2 ? Math.sin((t - a) * 110) * 9 : 0);
  const shake = hit(W.detail) + hit(W.inno) + hit(W.better) * 1.5;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden', fontFamily: FONT.cn}}>
      <Voice g0={G0} dur={SAME_DUR} />
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.5}px) scale(1.04)`}}>
        <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 1920, height: 1080, filter: 'contrast(1.12) saturate(1.2)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.55) 100%)'}} />
      {/* 玩家卡 */}
      <div style={{position: 'absolute', left: 40, top: 36, display: 'flex', gap: 18, alignItems: 'center'}}>
        <div style={{width: 120, height: 120, borderRadius: 14, border: '4px solid #ffd84d', overflow: 'hidden', background: '#222', position: 'relative'}}>
          <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 380, height: 214, marginLeft: -130, marginTop: -16}} />
          <div style={{position: 'absolute', right: 0, bottom: 0, background: '#ffd84d', color: '#1d1d1f', fontWeight: 900, fontSize: 26, padding: '0 8px', transform: `scale(${t > W.better + 0.3 ? 1 + 0.3 * (1 - k(t, W.better + 0.3, 0.3)) : 1})`}}>{lvl}</div>
        </div>
        <div>
          <div style={{color: '#fff', fontSize: 36, fontWeight: 900, textShadow: '0 3px 0 #000'}}>EVAN · 测评师</div>
          <div style={{marginTop: 8}}><Bar w={420} v={0.92} color="#e5484d" /></div>
          <div style={{marginTop: 8}}><Bar w={420} v={xp} color="#ffd84d" h={14} /></div>
        </div>
      </div>
      {/* 任务 */}
      <div style={{position: 'absolute', right: 40, top: 220, width: 420, color: '#fff', textShadow: '0 2px 0 #000'}}>
        <div style={{color: '#ffd84d', fontSize: 30, fontWeight: 900}}>任务：网页审美对决</div>
        {[
          ['评估 GPT 整体表现', W.ok],
          ['发现「细节」', W.detail],
          ['发现「创新」', W.inno],
        ].map(([s, a]) => (
          <div key={s as string} style={{fontSize: 28, fontWeight: 700, marginTop: 8, color: t > (a as number) ? '#3ddc84' : '#ddd'}}>{t > (a as number) ? '✔' : '□'} {s}</div>
        ))}
      </div>
      {/* 对手名牌 */}
      <div style={{position: 'absolute', right: 40, top: 40, opacity: enemy, transform: `translateX(${(1 - enemy) * 80}px)`, textAlign: 'right'}}>
        <div style={{color: '#8fb3ff', fontSize: 34, fontWeight: 900, textShadow: '0 3px 0 #000'}}>对手 · GPT-6 Astra</div>
        <div style={{marginTop: 8, display: 'flex', justifyContent: 'flex-end'}}><Bar w={420} v={ehp} color="#8fb3ff" /></div>
        <div style={{color: '#fff', fontSize: 24, marginTop: 6, textShadow: '0 2px 0 #000'}}>评价：整体并不差</div>
      </div>
      {/* 技能栏 */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center', gap: 16}}>
        {[
          ['F', 'Fable', W.fable],
          ['细', '细节', W.detail],
          ['新', '创新', W.inno],
          ['↑', '更好', W.better],
        ].map(([ic, nm, a]) => {
          const on = t > (a as number);
          const pop = on ? 1 + 0.25 * (1 - k(t, a as number, 0.3)) : 1;
          return (
            <div key={nm as string} style={{width: 96, height: 96, borderRadius: 14, background: on ? C.accent : 'rgba(0,0,0,0.6)', border: `3px solid ${on ? '#ffd84d' : 'rgba(255,255,255,0.35)'}`, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop})`, boxShadow: on ? '0 0 30px rgba(255,106,31,0.7)' : undefined}}>
              {ic}
            </div>
          );
        })}
      </div>
      {/* 召唤 Fable 5.2 */}
      {cast > 0 && castOut < 1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', opacity: cast * (1 - castOut)}}>
          <div style={{display: 'inline-block', color: '#fff', fontSize: 70, fontWeight: 900, padding: '10px 50px', background: 'linear-gradient(90deg, transparent, rgba(255,106,31,0.85), transparent)', transform: `scaleX(${cast})`, textShadow: '0 4px 0 rgba(0,0,0,0.4)'}}>召唤 Fable 5.2</div>
        </div>
      )}
      <Dmg t={t} at={W.ok} text="并不差 B" x={1260} y={420} color="#8fb3ff" />
      <Dmg t={t} at={W.detail} text="细节 暴击！" x={180} y={420} color="#ffd84d" />
      <Dmg t={t} at={W.inno} text="创新 暴击！" x={1240} y={460} color="#ffd84d" />
      <AbsoluteFill style={{background: '#fff3c4', opacity: flash}} />
      {up > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', transform: `scale(${up})`}}>
          <div style={{fontSize: 170, fontWeight: 900, fontStyle: 'italic', color: '#ffd84d', WebkitTextStroke: '6px #1d1d1f', paintOrder: 'stroke', textShadow: '0 10px 0 rgba(0,0,0,0.45)', letterSpacing: -4}}>LEVEL UP!</div>
          <div style={{fontSize: 56, fontWeight: 900, color: '#fff', textShadow: '0 4px 0 #000'}}>Fable 5.2 · 做得更好</div>
        </div>
      )}
      <Sub t={t} lines={LINES} />
      <Sfx at={W.gpt} file="pk-scifi-scifi-click.mp3" vol={0.35} />
      <Sfx at={W.fable} file="pk-transition-sweep-scifi-fast.mp3" vol={0.35} />
      <Sfx at={W.detail} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      <Sfx at={W.inno} file="pk-impact-hit-fast-exciting.mp3" vol={0.3} />
      <Sfx at={W.better} file="pk-scifi-hitech-bleep.mp3" vol={0.4} />
      <Sfx at={W.better} file="slam.mp3" vol={0.3} />
    </AbsoluteFill>
  );
};

// ───────── 8 3D 卡片墙 ─────────
// 你和四张作品卡悬在 3D 空间里，镜头说到哪张飞到哪张，最后拉远看全景
type Card = {id: string; x: number; y: number; z: number; ry: number; label: string; node: React.ReactNode; hot?: boolean};
const CARDS: Card[] = [
  {id: 'host', x: 0, y: 0, z: 0, ry: 0, label: '主播', node: <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 640, height: 360}} />},
  {id: 'gpt', x: -980, y: -60, z: -420, ry: 38, label: 'GPT-6 Astra', node: <Vid src="web/home_gpt" at={1} />},
  {id: 'fable', x: 980, y: -60, z: -420, ry: -38, label: 'Fable 5.2', node: <Vid src="web/home_fable" at={1} />, hot: true},
  {id: 'detail', x: 640, y: 520, z: -1250, ry: -22, label: '细节', node: <Vid src="web/ring_fable" at={4} />, hot: true},
  {id: 'inno', x: -640, y: 520, z: -1250, ry: 22, label: '创新', node: <Vid src="web/retail_fable" at={2} />, hot: true},
];
// 镜头关键帧：[时刻, 看哪张, 推近量]
const SHOTS: [number, string, number][] = [
  [0, 'host', 380],
  [W.gpt - 0.2, 'gpt', 520],
  [W.but - 0.1, 'fable', 520],
  [W.detail - 0.2, 'detail', 560],
  [W.inno - 0.2, 'inno', 560],
  [W.better - 0.25, 'all', -1100],
];
const camAt = (t: number) => {
  const pos = (id: string, d: number) => (id === 'all' ? {x: 0, y: 230, z: -500, ry: 0, d} : {...CARDS.find((c) => c.id === id)!, d});
  let i = 0;
  while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const a = pos(SHOTS[i][1], SHOTS[i][2]);
  if (i === 0 && t < SHOTS[1][0]) return {...a, d: a.d + 40 * t}; // 开头极缓推近
  const prev = i > 0 ? pos(SHOTS[i - 1][1], SHOTS[i - 1][2]) : a;
  const e = interpolate(t, [SHOTS[i][0], SHOTS[i][0] + 0.65], [0, 1], {...clamp, easing: inOut});
  const L = (p: number, q: number) => p + (q - p) * e;
  // 转场途中往后退一点（弧线飞行）
  const arc = Math.sin(e * Math.PI) * 260;
  return {x: L(prev.x, a.x), y: L(prev.y, a.y), z: L(prev.z, a.z), ry: L(prev.ry, a.ry), d: L(prev.d, a.d) - arc};
};
export const SameWall: React.FC = () => {
  const t = useT();
  const cam = camAt(t);
  const focus = [...SHOTS].reverse().find(([a]) => t >= a)![1];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #1a1d2b 0%, #050508 75%)', overflow: 'hidden', fontFamily: FONT.cn}}>
      <Voice g0={G0} dur={SAME_DUR} />
      {/* 远处星点 */}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1.5px)', backgroundSize: '80px 80px', backgroundPosition: `${-cam.x * 0.05}px ${-cam.y * 0.05}px`, opacity: 0.5}} />
      <AbsoluteFill style={{perspective: 1400, perspectiveOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', left: 960, top: 540, transformStyle: 'preserve-3d', transform: `translateZ(${cam.d}px) rotateY(${-cam.ry}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${-cam.z}px)`}}>
          {CARDS.map((c) => {
            const on = focus === c.id || (focus === 'all' && c.hot);
            return (
              <div key={c.id} style={{position: 'absolute', left: -320, top: -180, width: 640, height: 360, transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px) rotateY(${c.ry}deg)`}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', border: `4px solid ${on ? (c.id === 'gpt' ? '#8fb3ff' : C.accent) : 'rgba(255,255,255,0.15)'}`, boxShadow: on ? `0 0 70px ${c.id === 'gpt' ? 'rgba(143,179,255,0.6)' : 'rgba(255,106,31,0.6)'}` : '0 30px 60px rgba(0,0,0,0.6)', filter: on || c.id === 'host' ? undefined : 'brightness(0.55)'}}>
                  {c.node}
                </div>
                <div style={{position: 'absolute', left: 0, right: 0, top: -60, textAlign: 'center', fontSize: 40, fontWeight: 900, color: on ? '#fff' : '#777'}}>{c.label}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* 人不在镜头里时：左上角小窗继续说话 */}
      {focus !== 'host' && focus !== 'all' && (
        <div style={{position: 'absolute', left: 50, top: 40, width: 190, height: 190, borderRadius: 95, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 12px 30px rgba(0,0,0,0.5)', opacity: k(t, W.gpt, 0.3)}}>
          <OffthreadVideo src={staticFile('demo/kv.mp4')} muted style={{width: 420, height: 236, marginLeft: -115, marginTop: -6}} />
        </div>
      )}
      <Sub t={t} lines={LINES} />
      {SHOTS.slice(1).map(([a]) => (
        <Sfx key={a} at={a} file="pk-transition-wind-swoosh-short.mp3" vol={0.3} />
      ))}
      <Sfx at={W.better} file="pk-impact-impact-deep-whoosh.mp3" vol={0.35} />
    </AbsoluteFill>
  );
};

export const SAME3 = [
  {id: 'Same6-Chat', c: SameChat},
  {id: 'Same7-HUD', c: SameHUD},
  {id: 'Same8-Wall', c: SameWall},
];
