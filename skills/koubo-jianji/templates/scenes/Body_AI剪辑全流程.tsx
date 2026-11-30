import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import olzl from './olzl.json';

// 《我的 AI 剪辑全流程》正文（接在开头 21 秒之后）。口播没录：每句先按读速排时间、用字幕代替；
// 录好后把 LINES 的时长换成实测，画面跟着走。每句一种画面，素材全部是做过的成片、真实录像、真实文件和聊天记录。
export const ACC = '#D97757';
export const FONT = '"PingFang SC", "PingFang TC", sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const k = (t: number, a: number, d: number, e = Easing.out(Easing.cubic)) => interpolate(t, [a, a + d], [0, 1], {...clamp, easing: e});
export const F = (s: number) => Math.round(s * 30);
export type R = [number, number, number, number];

export type V =
  | {type: 'host'; at: number; push?: 'slow' | 'punch'; gray?: boolean; grade?: boolean}
  | {type: 'clip'; src: string; at: number; phone?: boolean; zoomTo?: R; label?: string}
  | {type: 'pair'; a: [string, number, string]; b: [string, number, string]; win?: 'a' | 'b'; gradeB?: boolean}
  | {type: 'page'; img: string; h: number; from: number; to: number; marks?: {at: number; r: R; kind: Kind}[]}
  | {type: 'wave'; mode: 'words' | 'fillers' | 'pauses'}
  | {type: 'check'}
  | {type: 'grade'}
  | {type: 'montage'; clips: string[]}
  | {type: 'marks5'}
  | {type: 'loud'}
  | {type: 'beats'}
  | {type: 'rerender'}
  | {type: 'phone'}
  | {type: 'spot'}
  | {type: 'outro'};
type Line = {text: string; kws?: string[]; step?: number; v: V};

// 每句：文字（字幕）、关键词（橙色）、所属步骤（第一句标出来，开头放 1.5 秒地图）、画面
const LINES: Line[] = [
  // ① 录口播
  {step: 1, text: '第一步 录口播 手机横着录就行', kws: ['录口播'], v: {type: 'clip', src: 'host_long.mp4', at: 1, phone: true}},
  {text: '说错了不用停 接着重说一遍', kws: ['接着重说'], v: {type: 'pair', a: ['host_long.mp4', 3, '第 1 遍'], b: ['host_long.mp4', 8, '第 2 遍'], win: 'b'}},
  {text: '录完连同口播稿 一起丢给 Claude', kws: ['丢给 Claude'], v: {type: 'page', img: 'pg_chat1.png', h: 1317, from: 0, to: 0}},
  {text: '我的活 就干完了', kws: ['干完了'], v: {type: 'host', at: 10, push: 'punch'}},
  // ② 粗剪
  {step: 2, text: '第二步 粗剪 Claude 先把每一句话转成文字', kws: ['粗剪'], v: {type: 'wave', mode: 'words'}},
  {text: '对着稿子 挑出说得最好的那一遍', kws: ['最好的那一遍'], v: {type: 'pair', a: ['host_long.mp4', 5, '第 1 遍'], b: ['host_long.mp4', 11, '第 2 遍'], win: 'b'}},
  {text: '嗯 啊这些口水词 还有长停顿 全部剪掉', kws: ['口水词', '长停顿'], v: {type: 'wave', mode: 'fillers'}},
  {text: '停顿也不是一刀切 逗号留零点四秒 句号零点五五秒', kws: ['不是一刀切'], v: {type: 'wave', mode: 'pauses'}},
  {text: '我们踩过一个坑 剪着剪着 把句尾的字吃掉了', kws: ['吃掉了'], v: {type: 'host', at: 2, gray: true}},
  {text: '所以现在剪完之后 它会把每个字都对回原录像 少一个字都会补回来', kws: ['每个字'], v: {type: 'check'}},
  // ③ 人物
  {step: 3, text: '第三步 处理人物 给它一张调好色的截图', kws: ['调好色'], v: {type: 'grade'}},
  {text: '全片照着统一调色', kws: ['统一调色'], v: {type: 'host', at: 6, grade: true, push: 'slow'}},
  {text: '它还会把人从背景里抠出来 大字就能放在人身后', kws: ['人身后'], v: {type: 'clip', src: 'e_behind.mp4', at: 0}},
  {text: '镜头切走的时候 人缩进一个小圆窗 圆窗会自动跟着脸走', kws: ['跟着脸走'], v: {type: 'clip', src: 'e_chip.mp4', at: 0}},
  // ④ 分镜
  {step: 4, text: '第四步 分镜 这是最关键的一步', kws: ['最关键'], v: {type: 'host', at: 12, push: 'punch'}},
  {text: '我们不按整片套模板 而是看这句话在说什么 再挑对应的手法', kws: ['这句话在说什么'], v: {type: 'page', img: 'pg_readme.png', h: 5948, from: 0, to: 700, marks: [{at: 1.6, r: [160, 470, 2720, 1180], kind: 'bracket'}]}},
  {text: '说头疼 画面就去色发灰', kws: ['头疼'], v: {type: 'host', at: 4, gray: true, push: 'punch'}},
  {text: '说对比 两个画面就并排', kws: ['对比'], v: {type: 'pair', a: ['e_pages.mp4', 0, '之前'], b: ['r_build.mp4', 0, '之后'], win: 'b'}},
  {text: '说越切越快 就把节奏画成时间线', kws: ['节奏'], v: {type: 'beats'}},
  {text: '一个手法只用一次 全片不重复', kws: ['只用一次'], v: {type: 'page', img: 'pg_readme.png', h: 5948, from: 3600, to: 4300, marks: [{at: 0.8, r: [160, 3850, 2720, 4320], kind: 'spot'}]}},
  {text: '这是我们一个月攒下来的手法库', kws: ['手法库'], v: {type: 'page', img: 'pg_readme.png', h: 5948, from: 400, to: 2900}},
  {text: '而且先只做开头三十秒 开头满意了再做后面', kws: ['开头三十秒'], v: {type: 'phone'}},
  // ⑤ 找素材
  {step: 5, text: '第五步 找素材 全部是真实素材', kws: ['真实素材'], v: {type: 'clip', src: 'r_news.mp4', at: 0}},
  {text: '官方预告 新闻原片 网页截图', kws: [], v: {type: 'montage', clips: ['r_photo.mp4', 'r_page.mp4', 'r_maze.mp4']}},
  {text: '有版权问题的它会自己避开 水印和字幕也会想办法裁掉', kws: ['避开'], v: {type: 'clip', src: 'd_dog.mp4', at: 0, zoomTo: [0, 260, 1920, 820], label: '裁掉边框'}},
  {text: '连挑素材用的缩略图都是自己生成的 像剪辑师一样一张张翻', kws: ['一张张翻'], v: {type: 'spot'}},
  // ⑥ 动效
  {step: 6, text: '第六步 动效 这些全是它写代码做出来的', kws: ['写代码'], v: {type: 'montage', clips: ['e_wall.mp4', 'r_count.mp4', 'e_3d.mp4', 'r_lego.mp4', 'e_code.mp4', 'e_map.mp4']}},
  {text: '每一处标注都换一种方式 框 圈 下划线 准星 聚焦', kws: ['换一种方式'], v: {type: 'marks5'}},
  {text: '它还会给每一段打分 画面超过两秒没变化 就自己补上动作', kws: ['打分'], v: {type: 'page', img: 'scan.png', h: 3990, from: 0, to: 1400, marks: [{at: 1.8, r: [0, 1190, 1944, 1600], kind: 'reticle'}]}},
  // ⑦ 声音
  {step: 7, text: '第七步 声音 人声先统一调到标准响度', kws: ['标准响度'], v: {type: 'loud'}},
  {text: '背景音乐按段落来回切 每一刀都卡在拍子上', kws: ['拍子'], v: {type: 'beats'}},
  {text: '音效也是它自己配的', kws: ['音效'], v: {type: 'clip', src: 'r_build.mp4', at: 0}},
  // ⑧ 审片出片
  {step: 8, text: '第八步 审片 我只要截个图 说哪里不好 它就改那一段', kws: ['截个图'], v: {type: 'page', img: 'pg_chat2.png', h: 2063, from: 0, to: 600}},
  {text: '改哪段只重渲那几秒 不用整片重来', kws: ['只重渲那几秒'], v: {type: 'rerender'}},
  {text: '最后导出竖屏 统一响度 直接发', kws: ['直接发'], v: {type: 'phone'}},
  // 结尾
  {text: '最重要的是 每次我提的意见 它都会记住 写进自己的规则里', kws: ['写进自己的规则里'], v: {type: 'page', img: 'pg_rules.png', h: 8103, from: 0, to: 5200}},
  {text: '所以它越剪越懂我', kws: ['越剪越懂我'], v: {type: 'host', at: 9, push: 'punch', grade: true}},
  {text: '你要是也想这样剪 评论区告诉我 下期把这套 skill 分享出来', kws: ['评论区'], v: {type: 'outro'}},
];

// 时长：按读速约 4 字/秒 + 0.6 秒，最少 2.4 秒；每一步的第一句前加 1.5 秒地图
const MAPDUR = 1.5;
type Timed = Line & {t0: number; t1: number; v0: number};
export const TIMED: Timed[] = [];
{
  let t = 0;
  for (const l of LINES) {
    const n = l.text.replace(/\s/g, '').length;
    const d = Math.max(2.4, n * 0.25 + 0.6);
    const pre = l.step && l.step > 1 ? MAPDUR : 0;
    TIMED.push({...l, t0: t, v0: t + pre, t1: t + pre + d});
    t += pre + d;
  }
}
export const BODY_END = TIMED[TIMED.length - 1].t1 + 1.2;

export const Sfx: React.FC<{at: number; file: string; vol?: number}> = ({at, file, vol = 0.3}) => (
  <Sequence from={Math.max(0, F(at))} durationInFrames={36} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
  </Sequence>
);

// ───── 标注（和混剪那期同一套：一处一种）─────
export type Kind = 'bracket' | 'reticle' | 'underline' | 'ellipse' | 'spot';
export const Mark: React.FC<{kind: Kind; x: number; y: number; w: number; h: number; d: number}> = ({kind, x, y, w, h, d}) => {
  if (d <= 0) return null;
  if (kind === 'bracket' || kind === 'reticle') {
    const g = (1 - d) * (kind === 'reticle' ? 160 : 40);
    const L = Math.min(80, Math.min(w, h) * 0.35);
    const c = kind === 'reticle' ? '#ff3b30' : ACC;
    const st = {position: 'absolute' as const, width: L, height: L, borderColor: c, borderStyle: 'solid', borderWidth: 0};
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: Math.min(1, d * 2)}}>
        <div style={{...st, left: -g - 10, top: -g - 10, borderLeftWidth: 8, borderTopWidth: 8}} />
        <div style={{...st, right: -g - 10, top: -g - 10, borderRightWidth: 8, borderTopWidth: 8}} />
        <div style={{...st, left: -g - 10, bottom: -g - 10, borderLeftWidth: 8, borderBottomWidth: 8}} />
        <div style={{...st, right: -g - 10, bottom: -g - 10, borderRightWidth: 8, borderBottomWidth: 8}} />
      </div>
    );
  }
  if (kind === 'underline')
    return (
      <svg style={{position: 'absolute', left: x - 10, top: y + h - 4, overflow: 'visible'}} width={w + 20} height={30}>
        <path d={`M 4 14 Q ${(w + 20) * 0.35} 4 ${(w + 20) * 0.6} 12 T ${w + 16} 10`} stroke={ACC} strokeWidth={12} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      </svg>
    );
  if (kind === 'ellipse')
    return (
      <svg style={{position: 'absolute', left: x - 24, top: y - 20, overflow: 'visible'}} width={w + 48} height={h + 40}>
        <ellipse cx={(w + 48) / 2} cy={(h + 40) / 2} rx={(w + 48) / 2} ry={(h + 40) / 2} stroke="#e0261d" strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
      </svg>
    );
  return <div style={{position: 'absolute', left: x - 8, top: y - 8, width: w + 16, height: h + 16, borderRadius: 12, boxShadow: `0 0 0 4000px rgba(0,0,0,${0.62 * d})`, border: `4px solid rgba(255,255,255,${0.85 * d})`}} />;
};

// ───── 各种画面 ─────
const HOST_LEN = 67;
export const Host: React.FC<{u: number; d: number; v: Extract<V, {type: 'host'}>}> = ({u, d, v}) => {
  const z = v.push === 'punch' ? 1 + 0.14 * k(u, 0.25, 0.25) : 1 + 0.06 * k(u, 0, d, Easing.inOut(Easing.quad));
  const sh = v.gray && u > 0.5 && u < 0.95 ? Math.pow(1 - (u - 0.5) / 0.45, 2) : 0;
  const filt = [v.gray ? `grayscale(${k(u, 0.2, 0.4)}) contrast(1.1)` : '', v.grade ? 'sepia(0.18) saturate(1.18) contrast(1.06) brightness(1.04)' : ''].join(' ');
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${Math.sin(u * 90) * 16 * sh}px, 0) scale(${z})`, transformOrigin: '50% 35%', filter: filt || undefined}}>
        <OffthreadVideo src={staticFile('media/host2.mp4')} startFrom={F(v.at % (HOST_LEN - d))} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {v.gray && <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 70% at 50% 42%, transparent 40%, rgba(0,0,0,0.7) 100%)', opacity: k(u, 0.2, 0.4)}} />}
    </AbsoluteFill>
  );
};

export const Clip: React.FC<{u: number; d: number; v: Extract<V, {type: 'clip'}>}> = ({u, d, v}) => {
  const e = k(u, 0, 0.35);
  if (v.phone) {
    // 横着的手机：真机的边框和刘海
    return (
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a201a, #0c0b0a 70%)', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 1440, height: 720, borderRadius: 90, background: '#111', padding: 26, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', transform: `rotate(${-8 + 8 * e}deg) scale(${0.85 + 0.15 * e})`, position: 'relative'}}>
          <div style={{width: '100%', height: '100%', borderRadius: 64, overflow: 'hidden'}}>
            <OffthreadVideo src={staticFile(`media/${v.src}`)} startFrom={F(v.at)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
          <div style={{position: 'absolute', left: 8, top: '50%', width: 18, height: 120, marginTop: -60, borderRadius: 9, background: '#000'}} />
          <div style={{position: 'absolute', right: 60, top: 60, display: 'flex', gap: 14, alignItems: 'center', fontFamily: FONT, fontSize: 48, fontWeight: 900, color: '#fff'}}>
            <span style={{width: 30, height: 30, borderRadius: 15, background: '#ff3b30', opacity: Math.floor(u * 2) % 2 ? 1 : 0.3}} />REC
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  const zz = v.zoomTo ? k(u, d * 0.4, 0.8, Easing.inOut(Easing.cubic)) : 0;
  const r = v.zoomTo ?? [0, 0, 1920, 1080];
  const sc = 1 + (1920 / (r[2] - r[0]) - 1) * zz;
  const cy = (r[1] + r[3]) / 2;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${(540 - cy) * zz}px) scale(${sc * (1.05 - 0.05 * e)})`}}>
        <OffthreadVideo src={staticFile(`media/${v.src}`)} startFrom={F(v.at)} muted style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </AbsoluteFill>
      {v.label && zz > 0.5 && <div style={{position: 'absolute', right: 60, top: 50, fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff', background: ACC, padding: '6px 30px', borderRadius: 16, opacity: k(u, d * 0.4 + 0.6, 0.3)}}>{v.label}</div>}
    </AbsoluteFill>
  );
};

export const Pair: React.FC<{u: number; d: number; v: Extract<V, {type: 'pair'}>}> = ({u, d, v}) => {
  const W = 900;
  const H = 506;
  const pick = k(u, d * 0.55, 0.5, Easing.inOut(Easing.cubic));
  const box = (x: [string, number, string], left: number, isWin: boolean, delay: number) => {
    const e = k(u, delay, 0.4, Easing.out(Easing.back(1.4)));
    const lose = v.win && !isWin ? pick : 0;
    const win = isWin ? pick : 0;
    return (
      <div style={{position: 'absolute', left, top: 200, width: W, opacity: Math.min(1, e * 2) * (1 - 0.5 * lose), transform: `translateY(${(1 - e) * 50}px) scale(${1 - 0.12 * lose + 0.08 * win})`, filter: lose ? `grayscale(${lose})` : undefined}}>
        <div style={{width: W, height: H, borderRadius: 20, overflow: 'hidden', border: `6px solid ${win ? ACC : '#fff'}`, boxShadow: win ? `0 0 ${50 * win}px ${ACC}` : '0 24px 60px rgba(0,0,0,0.5)', background: '#000'}}>
          <OffthreadVideo src={staticFile(`media/${x[0]}`)} startFrom={F(x[1])} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{marginTop: 22, textAlign: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff'}}>
          {x[2]} {v.win && (isWin ? <span style={{color: ACC, opacity: win}}>✓</span> : <span style={{color: '#ff3b30', opacity: lose}}>✗</span>)}
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{background: '#121110'}}>
      {box(v.a, 40, v.win === 'a', 0)}
      {box(v.b, 980, v.win === 'b', 0.25)}
    </AbsoluteFill>
  );
};

export const Page: React.FC<{u: number; d: number; v: Extract<V, {type: 'page'}>}> = ({u, d, v}) => {
  const s = 1920 / 2880;
  const y = v.from + (v.to - v.from) * k(u, 0.3, Math.max(0.5, d - 0.8), Easing.inOut(Easing.quad));
  const e = k(u, 0, 0.35);
  return (
    <AbsoluteFill style={{background: '#faf9f5', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: -y * s, width: 1920, transform: `translateY(${(1 - e) * 120}px)`, opacity: Math.min(1, e * 2)}}>
        <Img src={staticFile(`media/${v.img}`)} style={{width: '100%', display: 'block'}} />
        {v.marks?.map((m, i) => (
          <Mark key={i} kind={m.kind} x={m.r[0] * s} y={m.r[1] * s} w={(m.r[2] - m.r[0]) * s} h={(m.r[3] - m.r[1]) * s} d={k(u, m.at, 0.45)} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 真实波形 + 转写（原始录像 OLZL7645 的实测数据）
const O = olzl as {words: {t: string; s: number; e: number}[]; env: number[]; step: number; rms: number};
const FILLERS = new Set(['呢', '啦']);
export const Wave: React.FC<{u: number; d: number; mode: 'words' | 'fillers' | 'pauses'}> = ({u, d, mode}) => {
  const T0 = 2.0;
  const T1 = 14.0;
  const X0 = 80;
  const X1 = 1840;
  const xOf = (t: number) => X0 + ((t - T0) / (T1 - T0)) * (X1 - X0);
  const words = O.words.filter((w) => w.s >= T0 && w.e <= T1 + 0.3);
  const reveal = mode === 'words' ? k(u, 0.3, d - 0.8, Easing.linear) : 1;
  const cut = mode === 'fillers' ? k(u, d * 0.55, 0.6, Easing.inOut(Easing.cubic)) : 0;
  // 停顿：词与词之间 > 0.35 秒的空档
  const gaps: {a: number; b: number}[] = [];
  for (let i = 1; i < words.length; i++) if (words[i].s - words[i - 1].e > 0.3) gaps.push({a: words[i - 1].e, b: words[i].s});
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: FONT, fontSize: 64, fontWeight: 900, color: '#fff'}}>
        {mode === 'words' ? '每一句转成文字' : mode === 'fillers' ? <>口水词 <span style={{color: '#ff3b30'}}>剪掉</span></> : <>停顿 <span style={{color: ACC}}>按标点留</span></>}
      </div>
      {O.env.map((v, i) => {
        const t = i * O.step;
        if (t < T0 || t > T1) return null;
        const inFiller = words.some((w) => FILLERS.has(w.t) && t >= w.s && t <= w.e);
        const h = v * 300 * (inFiller ? 1 - cut : 1) + 4;
        return <div key={i} style={{position: 'absolute', left: xOf(t), top: 380 - h / 2, width: 5, height: h, borderRadius: 3, background: inFiller && mode === 'fillers' ? '#ff3b30' : mode === 'words' && t > T0 + (T1 - T0) * reveal ? 'rgba(255,255,255,0.25)' : '#ffb35c'}} />;
      })}
      <div style={{position: 'absolute', left: 280, right: 120, top: 600, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', rowGap: 6, fontFamily: FONT, fontSize: 72, fontWeight: 800}}>
        {words.map((w, i) => {
          const vis = mode !== 'words' || w.s <= T0 + (T1 - T0) * reveal;
          const red = mode === 'fillers' && FILLERS.has(w.t);
          return (
            <span key={i} style={{color: red ? '#ff3b30' : '#fff', opacity: !vis ? 0.15 : red ? 1 - cut * 0.85 : 1, textDecoration: red && cut > 0.3 ? 'line-through' : undefined, maxWidth: red ? `${(1 - cut) * 80 + 4}px` : undefined, overflow: 'hidden', display: 'inline-block'}}>
              {w.t}
            </span>
          );
        })}
      </div>
      {mode === 'pauses' &&
        gaps.map((g, i) => {
          const dd = k(u, 0.5 + i * 0.35, 0.5, Easing.inOut(Easing.cubic));
          const target = i % 2 ? 0.55 : 0.4;
          const len = (g.b - g.a) * (1 - dd) + Math.min(g.b - g.a, target) * dd;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: xOf(g.a), top: 210, width: xOf(g.a + len) - xOf(g.a), height: 340, background: 'rgba(217,119,87,0.25)', border: `3px solid ${ACC}`, borderRadius: 8}} />
              <div style={{position: 'absolute', left: xOf(g.a) - 30, top: 150, fontFamily: 'Menlo, monospace', fontSize: 40, fontWeight: 700, color: ACC}}>{len.toFixed(2)}s</div>
            </React.Fragment>
          );
        })}
    </AbsoluteFill>
  );
};

// 逐字核对：每个字依次打勾，有一个字漏了标红，再补回来
export const Check: React.FC<{u: number; d: number}> = ({u, d}) => {
  const text = '同一家店一九七一年到今天'.split('');
  const miss = [10, 11];
  const step = (d - 1.2) / text.length;
  return (
    <AbsoluteFill style={{background: '#0d0b10', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 90, fontFamily: FONT, fontSize: 64, fontWeight: 900, color: '#fff'}}>原录像 ↔ 成片 <span style={{color: ACC}}>逐字对</span></div>
      <div style={{display: 'flex', gap: 10}}>
        {text.map((ch, i) => {
          const at = 0.4 + i * step;
          const d1 = k(u, at, 0.2);
          const isMiss = miss.includes(i);
          const fix = isMiss ? k(u, at + 0.5, 0.35, Easing.out(Easing.back(2))) : 0;
          return (
            <div key={i} style={{width: 126, textAlign: 'center'}}>
              <div style={{fontFamily: FONT, fontSize: 110, fontWeight: 900, color: isMiss ? (fix > 0 ? ACC : '#ff3b30') : '#fff', opacity: isMiss && fix === 0 ? 0.35 : 1, transform: isMiss ? `scale(${0.8 + 0.2 * fix + (fix > 0 ? 0.15 * (1 - fix) : 0)})` : undefined, border: isMiss && fix === 0 && d1 > 0 ? '4px dashed #ff3b30' : '4px solid transparent', borderRadius: 12}}>{ch}</div>
              <div style={{fontSize: 60, color: isMiss && fix === 0 ? '#ff3b30' : '#34c759', opacity: d1}}>{isMiss && fix === 0 ? '✗' : '✓'}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 调色：同一个画面，分界线从右往左推，推过的地方套上暖色调
export const Grade: React.FC<{u: number; d: number}> = ({u, d}) => {
  const x = 1920 - 1920 * k(u, 0.5, d - 1.2, Easing.inOut(Easing.cubic));
  const lab = (txt: string, right: boolean) => <div style={{position: 'absolute', top: 50, ...(right ? {right: 60} : {left: 60}), fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff', background: right ? ACC : 'rgba(0,0,0,0.55)', padding: '4px 28px', borderRadius: 16}}>{txt}</div>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile('media/host2.mp4')} startFrom={F(16)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${x}px)`}}>
        <OffthreadVideo src={staticFile('media/host2.mp4')} startFrom={F(16)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.18) saturate(1.18) contrast(1.06) brightness(1.04)'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: x - 4, top: 0, bottom: 0, width: 8, background: '#fff', boxShadow: '0 0 24px rgba(0,0,0,0.5)'}} />
      {lab('原片', false)}
      {x < 1700 && lab('调色后', true)}
    </AbsoluteFill>
  );
};

// 快闪：每刀 0.45 秒左右
export const Montage: React.FC<{u: number; d: number; t0: number; clips: string[]}> = ({u, d, t0, clips}) => {
  const step = d / clips.length;
  const i = Math.min(clips.length - 1, Math.floor(u / step));
  const z = 1.08 - 0.08 * k(u, i * step, 0.3);
  return (
    <Sequence from={F(t0 + i * step)} durationInFrames={Math.max(1, F(step) + 1)} layout="none">
      <AbsoluteFill style={{background: '#000', transform: `scale(${z})`}}>
        <OffthreadVideo src={staticFile(`media/${clips[i]}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
    </Sequence>
  );
};

// 五种标注轮流演示（在手法库页面上）
export const Marks5: React.FC<{u: number; d: number}> = ({u, d}) => {
  const kinds: Kind[] = ['bracket', 'ellipse', 'underline', 'reticle', 'spot'];
  const step = (d - 0.6) / kinds.length;
  const i = Math.min(kinds.length - 1, Math.floor(Math.max(0, u - 0.3) / step));
  const boxes: R[] = [[300, 250, 900, 420], [1050, 300, 1650, 460], [300, 560, 1100, 640], [1100, 560, 1620, 760], [500, 750, 1400, 900]];
  const names = ['框', '圈', '下划线', '准星', '聚焦'];
  const b = boxes[i];
  return (
    <AbsoluteFill style={{background: '#faf9f5', overflow: 'hidden'}}>
      <Img src={staticFile('media/pg_readme.png')} style={{position: 'absolute', left: 0, top: -560 * (1920 / 2880), width: 1920, opacity: 0.9}} />
      <Mark kind={kinds[i]} x={b[0]} y={b[1]} w={b[2] - b[0]} h={b[3] - b[1]} d={k(u, 0.3 + i * step, 0.35)} />
      <div style={{position: 'absolute', right: 60, top: 40, fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff', background: ACC, padding: '4px 30px', borderRadius: 16}}>{names[i]}</div>
    </AbsoluteFill>
  );
};

// 响度：原始人声 vs 标准化后（-33.5 dB → 约 -17 LUFS，同一段真实波形放大）
export const Loud: React.FC<{u: number; d: number}> = ({u, d}) => {
  const g = 1 + 4.5 * k(u, d * 0.45, 0.8, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 80, textAlign: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff'}}>
        人声 <span style={{color: '#ff3b30', opacity: 1 - k(u, d * 0.45, 0.4)}}>-33 dB</span> → <span style={{color: '#34c759', opacity: k(u, d * 0.45 + 0.4, 0.4)}}>-17 LUFS</span>
      </div>
      {O.env.map((v, i) => {
        if (i % 2) return null;
        const h = Math.min(520, v * 70 * g) + 4;
        return <div key={i} style={{position: 'absolute', left: 60 + i * 5.6, top: 620 - h / 2, width: 7, height: h, borderRadius: 3, background: g > 2 ? '#34c759' : '#8e8e93'}} />;
      })}
    </AbsoluteFill>
  );
};

// 节拍：音乐波形 + 节拍点，播放头扫过时亮起
export const Beats: React.FC<{u: number; d: number}> = ({u, d}) => {
  const p = k(u, 0.2, d - 0.4, Easing.linear);
  const N = 16;
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      {Array.from({length: 120}).map((_, i) => {
        const v = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31));
        const past = i / 120 <= p;
        return <div key={i} style={{position: 'absolute', left: 80 + i * 14.7, top: 470 - v * 140, width: 8, height: v * 280, borderRadius: 4, background: past ? '#ffb35c' : 'rgba(255,255,255,0.2)'}} />;
      })}
      {Array.from({length: N}).map((_, i) => {
        const bt = (i + 0.5) / N;
        const hit = p >= bt ? Math.max(0, 1 - (p - bt) * 12) : 0;
        return <div key={i} style={{position: 'absolute', left: 80 + bt * 1760 - 16, top: 720, width: 32, height: 32, borderRadius: 16, background: p >= bt ? ACC : 'rgba(255,255,255,0.3)', transform: `scale(${1 + hit * 1.2})`}} />;
      })}
      <div style={{position: 'absolute', left: 80 + p * 1760 - 3, top: 250, width: 6, height: 560, background: '#fff', boxShadow: '0 0 16px #fff'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff'}}>每一刀 <span style={{color: ACC}}>卡在拍子上</span></div>
    </AbsoluteFill>
  );
};

// 只重渲改动的那几秒：时间线上只有一小段变色、进度条走
export const Rerender: React.FC<{u: number; d: number}> = ({u, d}) => {
  const p = k(u, 0.6, d - 1.2, Easing.linear);
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff'}}>只重渲 <span style={{color: ACC}}>这几秒</span></div>
      {Array.from({length: 24}).map((_, i) => {
        const hot = i === 15;
        return (
          <div key={i} style={{position: 'absolute', left: 80 + i * 73, top: 440, width: 66, height: 160, borderRadius: 8, overflow: 'hidden', background: hot ? '#2a1a12' : '#2c2c2e', border: hot ? `4px solid ${ACC}` : '2px solid #3a3a3c', opacity: hot ? 1 : 0.6}}>
            {hot && <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${p * 100}%`, background: ACC}} />}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 80 + 15 * 73 - 60, top: 640, width: 190, textAlign: 'center', fontFamily: 'Menlo, monospace', fontSize: 48, color: ACC}}>{Math.round(p * 100)}%</div>
    </AbsoluteFill>
  );
};

// 竖屏成片：开头样片在手机里播
const Phone: React.FC<{u: number; d: number; t0: number}> = ({u, t0}) => {
  const e = k(u, 0, 0.45, Easing.out(Easing.back(1.3)));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a201a, #0c0b0a 70%)', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 470, height: 960, borderRadius: 70, background: '#111', padding: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', transform: `translateY(${(1 - e) * 200}px) rotate(${(1 - e) * 6}deg)`}}>
        <div style={{width: '100%', height: '100%', borderRadius: 54, overflow: 'hidden', background: '#000'}}>
          <Sequence from={F(t0)} layout="none">
            <OffthreadVideo src={staticFile('media/open_vert.mp4')} startFrom={F(2)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 联系表：整张压暗，亮框跳到被选中的几帧，镜头跟着推近
export const Spot: React.FC<{u: number; d: number}> = ({u, d}) => {
  const picks: R[] = [[480, 0, 720, 135], [1440, 135, 1680, 270], [240, 405, 480, 540], [1200, 540, 1440, 675]];
  const s = 1920 / 1920;
  const top = (1080 - 810) / 2;
  let r: R = [0, 0, 1920, 810];
  const step = (d - 0.8) / picks.length;
  picks.forEach((p, i) => {
    const e = k(u, 0.5 + i * step, 0.35, Easing.inOut(Easing.cubic));
    r = r.map((v, j) => v + (p[j] - v) * e) as R;
  });
  const zin = k(u, 0.3, 0.6, Easing.inOut(Easing.cubic));
  const cx = (r[0] + r[2]) / 2;
  const cy = top + (r[1] + r[3]) / 2;
  const on = u > 0.5;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${(960 - cx) * zin}px, ${(540 - cy) * zin}px) scale(${1 + 1.3 * zin})`, transformOrigin: `${cx}px ${cy}px`}}>
        <Img src={staticFile('media/sheet_rie.jpg')} style={{position: 'absolute', left: 0, top, width: 1920}} />
        {on && <div style={{position: 'absolute', left: r[0] * s - 6, top: top + r[1] * s - 6, width: (r[2] - r[0]) * s + 12, height: (r[3] - r[1]) * s + 12, boxShadow: '0 0 0 4000px rgba(0,0,0,0.68)', border: '5px solid #ffd84d', borderRadius: 8}} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 结尾：四支片子闪一下 → 「评论区见」
export const Outro: React.FC<{u: number; d: number; t0: number}> = ({u, d, t0}) => {
  const clips = ['e_behind.mp4', 'r_count.mp4', 'd_dog.mp4', 'e_wall.mp4'];
  const card = d * 0.55;
  if (u < card) {
    const step = card / clips.length;
    const i = Math.min(clips.length - 1, Math.floor(u / step));
    return (
      <Sequence from={F(t0 + i * step)} durationInFrames={Math.max(1, F(step) + 1)} layout="none">
        <AbsoluteFill style={{background: '#000', transform: `scale(${1.08 - 0.08 * k(u, i * step, 0.3)})`}}>
          <OffthreadVideo src={staticFile(`media/${clips[i]}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </Sequence>
    );
  }
  const e = k(u, card, 0.4, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill style={{background: '#0c0b0a', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontSize: 150, fontWeight: 900, color: '#fff', transform: `scale(${0.7 + 0.3 * e})`, opacity: e}}>
        评论区 <span style={{color: ACC}}>见</span>
      </div>
    </AbsoluteFill>
  );
};

// 每一步开头的 1.5 秒：八站地图，当前这站亮起放大，其他变灰
export const STATIONS = ['录口播', '粗剪', '人物', '分镜', '找素材', '动效', '声音', '出片'];
export const IMGS = ['s1.jpg', 's2.jpg', 's3.jpg', 's4.jpg', 's5.jpg', 's6.jpg', 's7.png', 's8.jpg'];
export const StepMap: React.FC<{u: number; step: number}> = ({u, step}) => {
  const e = k(u, 0, 0.3);
  const lit = k(u, 0.25, 0.4, Easing.out(Easing.back(1.6)));
  const CW = 400;
  const CH = 225;
  const x0 = (1920 - CW * 4 - 40 * 3) / 2;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2a201a, #0c0b0a 70%)', opacity: e}}>
      {STATIONS.map((s, i) => {
        const on = i === step - 1;
        const done = i < step - 1;
        return (
          <div key={s} style={{position: 'absolute', left: x0 + (i % 4) * (CW + 40), top: 140 + Math.floor(i / 4) * (CH + 140), width: CW, opacity: on ? 1 : done ? 0.55 : 0.35, transform: `scale(${on ? 1 + 0.12 * lit : 0.96})`, filter: on ? undefined : 'grayscale(1)'}}>
            <div style={{width: CW, height: CH, borderRadius: 18, overflow: 'hidden', border: `5px solid ${on ? ACC : 'rgba(255,255,255,0.6)'}`, boxShadow: on ? `0 0 ${50 * lit}px ${ACC}` : 'none'}}>
              <Img src={staticFile(`media/${IMGS[i]}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
            <div style={{position: 'absolute', left: -18, top: -24, width: 76, height: 76, borderRadius: 38, background: on ? ACC : done ? '#34c759' : '#555', color: '#fff', fontFamily: FONT, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{done ? '✓' : i + 1}</div>
            <div style={{marginTop: 14, textAlign: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff', lineHeight: 1}}>{s}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Visual: React.FC<{l: Timed; t: number}> = ({l, t}) => {
  const u = t - l.v0;
  const d = l.t1 - l.v0;
  const v = l.v;
  switch (v.type) {
    case 'host': return <Host u={u} d={d} v={v} />;
    case 'clip': return (
      <Sequence from={F(l.v0)} durationInFrames={F(d) + 2} layout="none"><Clip u={u} d={d} v={v} /></Sequence>
    );
    case 'pair': return <Sequence from={F(l.v0)} durationInFrames={F(d) + 2} layout="none"><Pair u={u} d={d} v={v} /></Sequence>;
    case 'page': return <Page u={u} d={d} v={v} />;
    case 'wave': return <Wave u={u} d={d} mode={v.mode} />;
    case 'check': return <Check u={u} d={d} />;
    case 'grade': return <Sequence from={F(l.v0)} durationInFrames={F(d) + 2} layout="none"><Grade u={u} d={d} /></Sequence>;
    case 'montage': return <Montage u={u} d={d} t0={l.v0} clips={v.clips} />;
    case 'marks5': return <Marks5 u={u} d={d} />;
    case 'loud': return <Loud u={u} d={d} />;
    case 'beats': return <Beats u={u} d={d} />;
    case 'rerender': return <Rerender u={u} d={d} />;
    case 'phone': return <Phone u={u} d={d} t0={l.v0} />;
    case 'spot': return <Spot u={u} d={d} />;
    case 'outro': return <Outro u={u} d={d} t0={l.v0} />;
  }
};

// 讲解画面时，左下角放本人小圆窗（地图、本人全屏、结尾时不放）
const NO_CHIP = new Set(['host', 'outro']);
const Chip: React.FC<{t: number; l: Timed}> = ({t, l}) => {
  if (t < l.v0 || NO_CHIP.has(l.v.type) || (l.v.type === 'clip' && l.v.phone)) return null;
  const D = 200;
  const VW = D * 3.2;
  const VH = (VW * 9) / 16;
  return (
    <div style={{position: 'absolute', left: 36, top: 1080 - D - 28, width: D, height: D, borderRadius: D / 2, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,0.5)', background: '#222'}}>
      <OffthreadVideo src={staticFile('media/host_long.mp4')} startFrom={F(2 + (l.v0 % 10))} muted style={{position: 'absolute', left: D / 2 - VW * 0.5, top: D * 0.45 - VH * 0.33, width: VW, height: VH}} />
    </div>
  );
};

export const BodyCaptions: React.FC<{t: number; vert?: boolean}> = ({t, vert}) => {
  const l = TIMED.find((x) => t >= x.t0 && t < x.t1);
  if (!l) return null;
  const parts: React.ReactNode[] = [];
  let rest = l.text;
  const kws = l.kws ?? [];
  while (rest) {
    const hit = kws.map((w) => ({w, p: rest.indexOf(w)})).filter((h) => h.p >= 0).sort((a, b) => a.p - b.p)[0];
    if (!hit) {
      parts.push(rest);
      break;
    }
    if (hit.p) parts.push(rest.slice(0, hit.p));
    parts.push(<span key={parts.length} style={{color: ACC}}>{hit.w}</span>);
    rest = rest.slice(hit.p + hit.w.length);
  }
  return (
    <div style={{position: 'absolute', left: 0, right: 0, ...(vert ? {top: 1330} : {bottom: 60}), display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontSize: vert ? 64 : 58, fontWeight: 900, color: '#fff', padding: '8px 28px', borderRadius: 14, background: vert ? 'transparent' : 'rgba(12,10,9,0.55)', textShadow: '0 2px 0 rgba(0,0,0,0.5)', maxWidth: vert ? 980 : undefined, textAlign: 'center'}}>{parts}</div>
    </div>
  );
};

export const Body: React.FC<{noCaps?: boolean}> = ({noCaps}) => {
  const t = useCurrentFrame() / 30;
  const l = TIMED.find((x) => t >= x.t0 && t < x.t1) ?? TIMED[TIMED.length - 1];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < l.v0 && l.step ? <StepMap u={t - l.t0} step={l.step} /> : <Visual l={l} t={t} />}
      <Chip t={t} l={l} />
      {!noCaps && <BodyCaptions t={t} />}
      {TIMED.map((x, i) => (
        <React.Fragment key={i}>
          {x.step && x.step > 1 && <Sfx at={x.t0} file="pk-transition-air-whoosh-powerful.mp3" vol={0.22} />}
          {x.step && x.step > 1 && <Sfx at={x.t0 + 0.25} file="pk-ui-pop.mp3" vol={0.22} />}
          <Sfx at={x.v0} file={x.v.type === 'host' ? 'pk-transition-transition-soft.mp3' : 'pk-transition-wind-swoosh-short.mp3'} vol={0.16} />
          {x.v.type === 'pair' && x.v.win && <Sfx at={x.v0 + (x.t1 - x.v0) * 0.55} file="pk-ui-ui-click-tone.mp3" vol={0.24} />}
          {x.v.type === 'host' && x.v.push === 'punch' && <Sfx at={x.v0 + 0.25} file="pk-impact-hit-fast-exciting.mp3" vol={0.2} />}
          {x.v.type === 'wave' && x.v.mode === 'fillers' && <Sfx at={x.v0 + (x.t1 - x.v0) * 0.55} file="scratch.mp3" vol={0.2} />}
          {x.v.type === 'outro' && <Sfx at={x.v0 + (x.t1 - x.v0) * 0.55} file="slam.mp3" vol={0.3} />}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
