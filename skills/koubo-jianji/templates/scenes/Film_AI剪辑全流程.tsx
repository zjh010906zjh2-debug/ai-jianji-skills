import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ACC, Beats, Check, Clip, F, FONT, Grade, Host, k, Loud, Marks5, Montage, Page, Pair, Rerender, Sfx, STATIONS, V, Wave} from './Body';
import vo from './vo.json';
import olzl from './olzl.json';

// 《我的 AI 剪辑全流程》v2：按克隆配音的实测时长排（vo.json 由 audio/make_vo.py 生成），
// 画面尽量用做过的成片里的真实镜头（混剪片、赚钱片、Fable、工作流那几期），代码只做字、标注和转场。
type FV =
  | V
  | {type: 'deck'}
  | {type: 'tornado'}
  | {type: 'follow'}
  | {type: 'tx'; mode: 'words' | 'fillers' | 'pauses'}
  | {type: 'tri'; clips: string[]}
  | {type: 'code'; clips: string[]}
  | {type: 'money'}
  | {type: 'wall'}
  | {type: 'map'}
  | {type: 'phones'}
  | {type: 'vphone'; src: string}
  | {type: 'end'};
type Line = {text: string; kws?: string[]; step?: number; big?: boolean; v: FV};

export const LINES: Line[] = [
  // 开头：封面 → 变现数字 → 百部作品墙 → 本人 → 八步地图
  {text: '我的AI全自动剪辑流程来啦', kws: ['全自动剪辑'], v: {type: 'tornado'}},
  {text: '过去一个月 我用AI自动剪辑工作流 累计变现了一万多元', kws: ['一万多元'], big: true, v: {type: 'money'}},
  {text: '接单剪辑超百部作品', kws: ['超百部'], big: true, v: {type: 'wall'}},
  {text: '今天呢 就正式把我这套完整的流程公布出来', kws: ['完整的流程'], v: {type: 'host', at: 7.5, push: 'slow'}},
  {text: '先点赞收藏 赶紧学起来吧', kws: ['点赞收藏'], v: {type: 'map'}},
  // ① 录口播
  {step: 1, text: '第一步 录口播 手机怎样录制都可以', kws: ['录口播'], v: {type: 'phones'}},
  {text: '说错了也不用停 接着再说一遍就行', kws: ['接着再说一遍'], v: {type: 'pair', a: ['host2.mp4', 15.5, '第 1 遍'], b: ['host2.mp4', 25.5, '第 2 遍'], win: 'b'}},
  {text: '录完连同口播稿 一起丢给AI', kws: ['丢给AI'], v: {type: 'page', img: 'pg_chat1.png', h: 1317, from: 0, to: 0}},
  {text: '然后我的活 就干完了', kws: ['干完了'], v: {type: 'host', at: 31, push: 'punch'}},
  // ② 粗剪
  {step: 2, text: '第二步 粗剪 AI先把每一句话转成文字', kws: ['粗剪'], v: {type: 'tx', mode: 'words'}},
  {text: '对着稿子 挑出说得最好的那一遍', kws: ['最好的那一遍'], v: {type: 'pair', a: ['host2.mp4', 56, '第 1 遍'], b: ['host2.mp4', 60, '第 2 遍'], win: 'b'}},
  {text: '比如嗯 啊这些口水词 还有长停顿 全部剪掉', kws: ['口水词', '长停顿'], v: {type: 'tx', mode: 'fillers'}},
  {text: '停顿也不是一刀切 逗号留零点四秒 句号零点五五秒', kws: ['不是一刀切'], v: {type: 'tx', mode: 'pauses'}},
  {text: '我们踩过一个坑 剪着剪着 把句尾的字吃掉了', kws: ['吃掉了'], v: {type: 'host', at: 40, gray: true}},
  {text: '所以现在剪完之后 它会把每个字都对回原录像 少一个字都会补回来', kws: ['每个字'], v: {type: 'check'}},
  // ③ 人物
  {step: 3, text: '第三步 处理人物 给它一张调好色的截图', kws: ['调好色'], v: {type: 'grade'}},
  {text: '全片照着统一调色', kws: ['统一调色'], v: {type: 'host', at: 42, grade: true, push: 'slow'}},
  {text: '它还会把人从背景里抠出来 大字就能放在人身后', kws: ['人身后'], v: {type: 'clip', src: 'e_behind.mp4', at: 0}},
  // ④ 分镜
  {step: 4, text: '第四步 分镜 这是最关键的一步', kws: ['最关键'], v: {type: 'host', at: 48.5, push: 'punch'}},
  {text: '我们不按整片套模板 而是看这句话在说什么 再挑对应的手法', kws: ['这句话在说什么'], v: {type: 'page', img: 'pg_readme.png', h: 5928, from: 715, to: 715, marks: [{at: 0.9, r: [190, 1150, 2690, 1900], kind: 'bracket'}]}},
  {text: '说头疼 画面就去色发灰', kws: ['头疼'], v: {type: 'host', at: 44, gray: true, push: 'punch'}},
  {text: '说对比 两个画面就并排', kws: ['对比'], v: {type: 'clip', src: 'f_cmp.mp4', at: 0}},
  {text: '说越切越快 就把节奏画成时间线', kws: ['节奏'], v: {type: 'beats'}},
  {text: '一个手法只用一次 全片不重复', kws: ['只用一次'], v: {type: 'page', img: 'pg_readme.png', h: 5928, from: 265, to: 265, marks: [{at: 0.6, r: [170, 1020, 1720, 1130], kind: 'spot'}]}},
  {text: '这是我们一个月攒下来的手法库', kws: ['手法库'], v: {type: 'page', img: 'pg_readme.png', h: 5948, from: 400, to: 2900}},
  {text: '而且先只做开头三十秒 开头满意了再做后面', kws: ['开头三十秒'], v: {type: 'vphone', src: 'vert_a.mp4'}},
  // ⑤ 找素材
  {step: 5, text: '第五步 找素材 全部是真实素材', kws: ['真实素材'], v: {type: 'clip', src: 'r_news.mp4', at: 0}},
  {text: '官方预告 新闻原片 网页截图', v: {type: 'tri', clips: ['m_gta.mp4', 'r_news.mp4', 'r_page.mp4']}},
  {text: '有版权问题的 它会自己避开', kws: ['避开'], v: {type: 'clip', src: 'm_official.mp4', at: 0}},
  {text: '水印和字幕 也会想办法裁掉', kws: ['裁掉'], v: {type: 'clip', src: 'm_wm.mp4', at: 0}},
  {text: '它还会把素材排成一张张缩略图 像剪辑师一样挑', kws: ['像剪辑师一样'], v: {type: 'clip', src: 'm_pick.mp4', at: 0}},
  // ⑥ 动效
  {step: 6, text: '第六步 动效 这些全是它写代码做出来的', kws: ['写代码'], v: {type: 'code', clips: ['f_ui.mp4', 'a_cartoon.mp4']}},
  {text: '同一家店 从1971年一下切到今天', kws: ['1971年'], v: {type: 'clip', src: 'm_match2.mp4', at: 1.8}},
  {text: '数据一变 图表自己画出来', kws: ['图表'], v: {type: 'clip', src: 'p_chart.mp4', at: 0}},
  {text: '甚至能直接做出一个小游戏', kws: ['小游戏'], v: {type: 'clip', src: 'f_game.mp4', at: 0}},
  {text: '每一处标注都换一种方式 框 圈 下划线 准星 聚焦', kws: ['换一种方式'], v: {type: 'marks5'}},
  {text: '它还会给每一段打分 画面超过两秒没变化 就自己补上动作', kws: ['打分'], v: {type: 'page', img: 'scan.png', h: 3990, from: 1256, to: 1256, marks: [{at: 0.8, r: [20, 1763, 2860, 2370], kind: 'reticle'}]}},
  // ⑦ 声音
  {step: 7, text: '第七步 声音 人声先统一调到标准响度', kws: ['标准响度'], v: {type: 'loud'}},
  {text: '背景音乐按段落来回切 每一刀都卡在拍子上', kws: ['拍子'], v: {type: 'clip', src: 'm_wave.mp4', at: 0}},
  {text: '音效也是它自己配的', kws: ['音效'], v: {type: 'clip', src: 'm_filter.mp4', at: 0}},
  // ⑧ 审片出片
  {step: 8, text: '第八步 审片 我只要截个图 说哪里不好 它就改那一段', kws: ['截个图'], v: {type: 'page', img: 'pg_chat2.png', h: 2063, from: 0, to: 600}},
  {text: '改哪段只重渲那几秒 不用整片重来', kws: ['只重渲那几秒'], v: {type: 'rerender'}},
  {text: '最后导出竖屏 统一响度 直接发', kws: ['直接发'], v: {type: 'vphone', src: 'vert_b.mp4'}},
  // 结尾
  {text: '最重要的是 每次我提的意见 它都会记住 写进自己的规则里', kws: ['写进自己的规则里'], v: {type: 'page', img: 'pg_rules.png', h: 8103, from: 0, to: 5200}},
  {text: '所以它越剪越懂我', kws: ['越剪越懂我'], v: {type: 'host', at: 62, push: 'punch', grade: true}},
  {text: '你要是也想这样剪 评论区告诉我 下期把这套skill分享出来', kws: ['评论区'], v: {type: 'end'}},
  {text: '记得关注我 我们下期见', kws: ['关注我'], v: {type: 'follow'}},
];

const VO = vo as {t0: number[]; dur: number[]; end: number};
type Timed = Line & {t0: number; t1: number};
const TIMED: Timed[] = LINES.map((l, i) => ({...l, t0: VO.t0[i] ?? 0, t1: VO.t0[i + 1] ?? VO.end}));
export const FILM_END = VO.end;
const STEP1 = TIMED.find((x) => x.step === 1)!.t0;
const OUTRO = TIMED.find((x) => x.text.startsWith('最重要的是'))!.t0;

// ───── 开头的几个画面 ─────
const COVERS = ['cv3.jpg', 'cv5.jpg', 'cv4.jpg', 'cv1.jpg', 'cv2.jpg', 'cv5.jpg']; // 不放「重生之Claude」那张：片子里不出现 Claude
// 封面一张张甩上桌，叠成一摞（同一系列，风格统一）
const Deck: React.FC<{u: number; d: number}> = ({u, d}) => {
  const step = Math.min(0.42, (d - 0.6) / COVERS.length);
  const push = 1 + 0.05 * k(u, 0, d, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #3a2619, #0c0b0a 75%)', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {COVERS.map((c, i) => {
          const e = k(u, i * step, 0.38, Easing.out(Easing.back(1.3)));
          if (e <= 0) return null;
          const rot = [-9, 7, -4, 10, -7, 3][i];
          const x = [-430, 420, -160, 300, -330, 40][i];
          const y = [-30, 20, 40, -40, 30, 0][i];
          return (
            <div key={c} style={{position: 'absolute', left: 960 - 330 + x, top: 540 - 248 + y, width: 660, height: 495, borderRadius: 18, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.6)', border: '6px solid #fff', transform: `translate(${(1 - e) * (x > 0 ? 900 : -900)}px, ${(1 - e) * -300}px) rotate(${rot + (1 - e) * (x > 0 ? 40 : -40)}deg)`}}>
              <Img src={staticFile(`media/${c}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 龙卷风：封面绕竖轴转成漏斗，从中心甩出去，越转越快
export const Tornado: React.FC<{u: number; d: number}> = ({u, d}) => {
  const P = 1600;
  const cards = Array.from({length: 18}, (_, i) => i);
  const spin = u * 1.2 + 0.5 * u * u * 0.25;
  const els = cards.map((i) => {
    const ring = Math.floor(i / 6);
    const out = k(u, 0.08 * i, 0.7, Easing.out(Easing.cubic));
    const R = (330 + ring * 190) * out;
    const a = (i % 6) * (Math.PI / 3) + ring * 0.5 + spin * (1.3 - ring * 0.2);
    const x = Math.sin(a) * R;
    const z = Math.cos(a) * R;
    const y = (ring - 1) * 290 - 20;
    const s = P / (P - z);
    return {i, x: 960 + x * s, y: 540 + y * s, s: s * (0.4 + 0.6 * out), z, ring};
  });
  els.sort((p, q) => p.z - q.z);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #4a2c1c, #0c0b0a 72%)', overflow: 'hidden'}}>
      {els.map((e) => (
        <div key={e.i} style={{position: 'absolute', left: e.x - 180, top: e.y - 135, width: 360, height: 270, borderRadius: 14, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 20px 50px rgba(0,0,0,0.55)', transform: `scale(${e.s}) rotate(${Math.sin(e.i) * 6}deg)`, filter: `brightness(${0.55 + 0.45 * Math.min(1, (e.z + 700) / 1100)})`}}>
          <Img src={staticFile(`media/${COVERS[e.i % 6]}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// 三联：三块画面依次推上来，各自在播（不快闪）
const Tri: React.FC<{u: number; d: number; t0: number; clips: string[]}> = ({u, d, t0, clips}) => {
  const step = Math.max(0.6, (d - 0.6) / clips.length);
  return (
    <AbsoluteFill style={{background: '#121110'}}>
      {clips.map((c, i) => {
        const e = k(u, i * step, 0.45, Easing.out(Easing.back(1.3)));
        if (e <= 0) return null;
        const W = 600;
        return (
          <div key={c} style={{position: 'absolute', left: 30 + i * (W + 30), top: 270, width: W, height: 338, borderRadius: 18, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 24px 60px rgba(0,0,0,0.5)', opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 160}px) scale(${0.9 + 0.1 * e})`}}>
            <Sequence from={F(t0 + i * step)} layout="none">
              <OffthreadVideo src={staticFile(`media/${c}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </Sequence>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 代码 → 画面：左边是这条片子真实的 Remotion 代码在滚，右边是代码跑出来的动效
const SRC = `export const Tornado = ({u, d}) => {
  const cards = Array.from({length: 18}, (_, i) => i);
  const spin = u * 1.2 + 0.5 * u * u * 0.25;
  const els = cards.map((i) => {
    const ring = Math.floor(i / 6);
    const out = k(u, 0.08 * i, 0.7, Easing.out(Easing.cubic));
    const R = (330 + ring * 190) * out;
    const a = (i % 6) * (Math.PI / 3) + spin;
    const x = Math.sin(a) * R;
    const z = Math.cos(a) * R;
    return {x: 960 + x, y: 540 + (ring - 1) * 290, z};
  });
  ...
const Wall = ({u, d}) => {
  const p = k(u, 0.1, d - 0.9, Easing.inOut(Easing.quad));
  const shown = Math.floor(p * 100);
  return order.map((cell, i) => (
    <div style={{opacity: i < shown ? 1 : 0.08}} />
  ));
};
const Money = ({u, d}) => {
  const n = Math.round(10000 * k(u, 0.4, d - 1.4));
  return <div>¥{n.toLocaleString()}+</div>;
};`;
const Code: React.FC<{u: number; d: number; t0: number; clips: string[]}> = ({u, d, t0, clips}) => {
  const lines = SRC.split('\n');
  const shown = Math.floor(k(u, 0, d * 0.8, Easing.linear) * lines.length);
  const half = d / 2;
  const i = u < half ? 0 : 1;
  const e = k(u, 0.3, 0.45, Easing.out(Easing.back(1.2)));
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      <div style={{position: 'absolute', left: 40, top: 60, width: 760, height: 960, borderRadius: 18, background: '#16141a', border: '2px solid #2c2930', padding: '28px 30px', overflow: 'hidden', fontFamily: 'Menlo, monospace', fontSize: 24, lineHeight: 1.55, color: '#d6d3dc', whiteSpace: 'pre'}}>
        {lines.slice(0, shown).map((ln, j) => <div key={j} style={{color: /const|return|export/.test(ln) ? '#ffb35c' : '#d6d3dc'}}>{ln}</div>)}
        <span style={{display: 'inline-block', width: 14, height: 30, background: ACC, opacity: Math.floor(u * 3) % 2 ? 1 : 0}} />
      </div>
      <div style={{position: 'absolute', left: 820, top: 520, fontFamily: FONT, fontSize: 90, fontWeight: 900, color: ACC, opacity: e}}>→</div>
      <div style={{position: 'absolute', left: 920, top: 270, width: 960, height: 540, borderRadius: 18, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 24px 60px rgba(0,0,0,0.5)', opacity: e, transform: `scale(${0.9 + 0.1 * e})`}}>
        <Sequence from={F(t0 + i * half)} layout="none">
          <OffthreadVideo src={staticFile(`media/${clips[i]}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

// 转写：真实波形 + 一行大字（字少、对齐，不堆字）
const O = olzl as {env: number[]; step: number};
const TOK: Record<string, string[]> = {
  words: ['在', 'GTA6', '视频中', '有一段', '炫酷的', '闪屏效果'],
  fillers: ['这个', '呢', '是根据', '整体', '节奏', '啦'],
  pauses: ['快进', '·', '然后', '·', '切屏'],
};
const Tx: React.FC<{u: number; d: number; mode: 'words' | 'fillers' | 'pauses'}> = ({u, d, mode}) => {
  const toks = TOK[mode];
  const cut = mode === 'fillers' ? k(u, d * 0.5, 0.5, Easing.inOut(Easing.cubic)) : 0;
  const p = mode === 'words' ? k(u, 0.3, d - 0.9, Easing.linear) : 1;
  const env = O.env.slice(40, 280);
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      {env.map((v, i) => {
        if (i % 2) return null;
        const h = v * 380 + 6;
        const lit = i / env.length <= p;
        return <div key={i} style={{position: 'absolute', left: 120 + i * 7.3, top: 400 - h / 2, width: 8, height: h, borderRadius: 4, background: lit ? '#ffb35c' : 'rgba(255,255,255,0.18)'}} />;
      })}
      {mode === 'words' && <div style={{position: 'absolute', left: 120 + p * 1680 - 3, top: 160, width: 6, height: 480, background: '#fff', boxShadow: '0 0 14px #fff'}} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, fontFamily: FONT, fontSize: 96, fontWeight: 900}}>
        {toks.map((w, i) => {
          const vis = mode !== 'words' || i / toks.length <= p * 1.05;
          const red = mode === 'fillers' && (w === '呢' || w === '啦');
          const gap = mode === 'pauses' && w === '·';
          const gw = gap ? 160 - 110 * k(u, 0.6 + i * 0.25, 0.5, Easing.inOut(Easing.cubic)) : undefined;
          return (
            <span key={i} style={{color: red ? '#ff3b30' : gap ? ACC : '#fff', opacity: vis ? (red ? 1 - cut : 1) : 0.12, maxWidth: red ? (1 - cut) * 120 : gw, width: gw, overflow: 'hidden', whiteSpace: 'nowrap', textAlign: 'center', textDecoration: red && cut > 0.2 ? 'line-through' : undefined, display: 'inline-block', height: gap ? 90 : undefined, background: gap ? 'rgba(217,119,87,0.3)' : undefined, border: gap ? `3px solid ${ACC}` : undefined, borderRadius: gap ? 10 : undefined, fontSize: gap ? 40 : undefined, lineHeight: gap ? '84px' : undefined}}>
              {gap ? `${(0.4 + (gw ?? 0) / 160 * 0.8).toFixed(1)}s` : w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 关注按钮：光标移过来点一下，「+ 关注」变成「已关注 ✓」，周围一圈光点炸开
const Follow: React.FC<{u: number; d: number}> = ({u, d}) => {
  const e = k(u, 0, 0.4, Easing.out(Easing.back(1.6)));
  const tap = 0.9;
  const press = u > tap && u < tap + 0.15 ? 0.9 : 1;
  const done = k(u, tap + 0.1, 0.3, Easing.out(Easing.back(2)));
  const cx = interpolate(u, [0.3, tap], [1500, 1010], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const cy = interpolate(u, [0.3, tap], [900, 600], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const burst = k(u, tap + 0.1, 0.6, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{background: '#0c0b0a'}}>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.35)'}}>
        <Tornado u={u + 6} d={d + 6} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        {done > 0 && Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <div key={i} style={{position: 'absolute', left: 960 + Math.cos(a) * 330 * burst - 10, top: 540 + Math.sin(a) * 200 * burst - 10, width: 20, height: 20, borderRadius: 10, background: ACC, opacity: 1 - burst}} />;
        })}
        <div style={{transform: `scale(${(0.6 + 0.4 * e) * press})`, opacity: Math.min(1, e * 2), padding: '30px 90px', borderRadius: 120, background: done > 0.5 ? '#2c2a28' : ACC, border: `5px solid ${done > 0.5 ? '#fff' : ACC}`, fontFamily: FONT, fontSize: 130, fontWeight: 900, color: '#fff', boxShadow: done > 0.5 ? 'none' : `0 0 60px rgba(217,119,87,0.6)`}}>
          {done > 0.5 ? '已关注 ✓' : '＋ 关注'}
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, borderLeft: '28px solid transparent', borderRight: '28px solid transparent', borderBottom: '70px solid #fff', transform: `rotate(-30deg) scale(${press})`, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))', opacity: k(u, 0.2, 0.2)}} />
    </AbsoluteFill>
  );
};

// 变现数字：封面摞子压暗退后，¥ 数字从 0 滚到 10,000+
const Money: React.FC<{u: number; d: number}> = ({u, d}) => {
  const n = Math.round(10000 * k(u, 0.4, Math.max(1, d - 1.4), Easing.out(Easing.cubic)));
  const done = k(u, d - 1.0, 0.25, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill style={{background: '#0c0b0a', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.35)', transform: 'scale(1.1)'}}>
        <Deck u={9} d={10} />
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{fontFamily: FONT, fontSize: 96, fontWeight: 900, color: '#fff', opacity: k(u, 0, 0.3)}}>一个月 变现</div>
        <div style={{fontFamily: 'Menlo, "SF Mono", monospace', fontSize: 280, fontWeight: 900, color: ACC, lineHeight: 1.05, transform: `scale(${1 + 0.12 * done * (1 - k(u, d - 0.75, 0.3))})`, textShadow: `0 0 ${40 * done}px rgba(217,119,87,0.7)`}}>
          ¥{n.toLocaleString('en-US')}
          {done > 0 && <span style={{opacity: done}}>+</span>}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 百部作品墙：100 格真实成片画面一格格亮起，计数到 100+
const Wall: React.FC<{u: number; d: number}> = ({u, d}) => {
  const order = Array.from({length: 100}, (_, i) => (i * 37) % 100);
  const p = k(u, 0.1, Math.max(0.8, d - 0.9), Easing.inOut(Easing.quad));
  const shown = Math.floor(p * 100);
  const z = 1.25 - 0.25 * k(u, 0, d, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        {order.map((cell, i) => {
          const on = i < shown;
          const fresh = on ? Math.max(0, 1 - (p * 100 - i) / 6) : 0;
          return <div key={cell} style={{position: 'absolute', left: (cell % 10) * 192, top: Math.floor(cell / 10) * 108, width: 192, height: 108, backgroundImage: `url(${staticFile('media/wall.jpg')})`, backgroundPosition: `-${(cell % 10) * 192}px -${Math.floor(cell / 10) * 108}px`, opacity: on ? 1 : 0.08, filter: on ? `brightness(${0.6 + 0.6 * fresh})` : undefined, outline: fresh > 0.5 ? `3px solid ${ACC}` : undefined}} />;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT, fontSize: 200, fontWeight: 900, color: '#fff', background: 'rgba(12,10,9,0.72)', padding: '0 60px', borderRadius: 30, textShadow: '0 6px 0 rgba(0,0,0,0.4)'}}>
          {Math.max(1, shown)}{shown >= 100 ? <span style={{color: ACC}}>+</span> : ''} <span style={{fontSize: 120}}>部</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 八步地图：八站逐个弹出（开头用一次）；之后每一步只在顶部亮一条
const MAPIMG = ['s1.jpg', 's2.jpg', 's3.jpg', 's4.jpg', 's5.jpg', 's6.jpg', 's7.png', 's8.jpg'];
const LABELS = ['录口播', '粗剪', '人物', '分镜', '找素材', '动效', '声音', '出片'];
const FullMap: React.FC<{u: number; d: number}> = ({u, d}) => {
  const CW = 400;
  const CH = 225;
  const x0 = (1920 - CW * 4 - 40 * 3) / 2;
  const step = Math.min(0.22, (d - 0.5) / 8);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2a201a, #0c0b0a 70%)'}}>
      {LABELS.map((s, i) => {
        const e = k(u, 0.1 + i * step, 0.35, Easing.out(Easing.back(1.6)));
        return (
          <div key={s} style={{position: 'absolute', left: x0 + (i % 4) * (CW + 40), top: 120 + Math.floor(i / 4) * (CH + 150), width: CW, opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 60}px) scale(${0.85 + 0.15 * e})`}}>
            <div style={{width: CW, height: CH, borderRadius: 18, overflow: 'hidden', border: '5px solid rgba(255,255,255,0.85)'}}>
              <Img src={staticFile(`media/${MAPIMG[i]}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
            </div>
            <div style={{position: 'absolute', left: -18, top: -24, width: 76, height: 76, borderRadius: 38, background: ACC, color: '#fff', fontFamily: FONT, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div style={{marginTop: 14, textAlign: 'center', fontFamily: FONT, fontSize: 86, fontWeight: 900, color: '#fff', lineHeight: 1}}>{s}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const StepStrip: React.FC<{u: number; step: number}> = ({u, step}) => {
  const show = k(u, 0, 0.3) * (1 - k(u, 2.4, 0.35, Easing.in(Easing.cubic)));
  if (show <= 0) return null;
  const lit = k(u, 0.2, 0.35, Easing.out(Easing.back(2)));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: 'linear-gradient(180deg, rgba(12,10,9,0.92), rgba(12,10,9,0.75))', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, transform: `translateY(${(1 - show) * -160}px)`}}>
      {LABELS.map((s, i) => {
        const on = i === step - 1;
        const done = i < step - 1;
        return (
          <div key={s} style={{fontFamily: FONT, fontSize: 86, fontWeight: 900, lineHeight: 1, color: on ? '#fff' : done ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.28)', background: on ? ACC : 'transparent', padding: on ? '6px 16px' : 0, borderRadius: 14, transform: on ? `scale(${1 + 0.1 * lit})` : undefined}}>
            {s}
          </div>
        );
      })}
    </div>
  );
};

// 「手机怎样录都行」：横着的手机（BDXO 横屏原录像）+ 竖着的手机（NFII 竖屏原录像）
const Phones: React.FC<{u: number; t0: number}> = ({u, t0}) => {
  const a = k(u, 0, 0.45, Easing.out(Easing.back(1.3)));
  const b = k(u, 0.6, 0.45, Easing.out(Easing.back(1.3)));
  const frame = (w: number, h: number, src: string, from: number, e: number, rot: number, left: number) => (
    <div style={{position: 'absolute', left, top: 540 - h / 2, width: w, height: h, borderRadius: 60, background: '#111', padding: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', opacity: Math.min(1, e * 2), transform: `translateY(${(1 - e) * 220}px) rotate(${rot * (1 - e) + rot * 0.3}deg)`}}>
      <div style={{width: '100%', height: '100%', borderRadius: 44, overflow: 'hidden', background: '#000'}}>
        <Sequence from={F(t0)} layout="none">
          <OffthreadVideo src={staticFile(`media/${src}`)} startFrom={F(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a201a, #0c0b0a 70%)'}}>
      {frame(1080, 600, 'host2.mp4', 30, a, -4, 120)}
      {frame(470, 860, 'nfii.mp4', 0, b, 5, 1320)}
    </AbsoluteFill>
  );
};

// 竖屏成片在手机里播（用发布过的竖屏成片）
const VPhone: React.FC<{u: number; t0: number; src: string}> = ({u, t0, src}) => {
  const e = k(u, 0, 0.45, Easing.out(Easing.back(1.3)));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a201a, #0c0b0a 70%)', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 520, height: 1000, borderRadius: 70, background: '#111', padding: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', transform: `translateY(${(1 - e) * 220}px) rotate(${(1 - e) * 6}deg) scale(${1 + 0.04 * k(u, 0.5, 3, Easing.inOut(Easing.quad))})`}}>
        <div style={{width: '100%', height: '100%', borderRadius: 54, overflow: 'hidden', background: '#000'}}>
          <Sequence from={F(t0)} layout="none">
            <OffthreadVideo src={staticFile(`media/${src}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 结尾：封面摞子再出现 → 「评论区见」
const End: React.FC<{u: number; d: number}> = ({u, d}) => {
  const card = k(u, d * 0.5, 0.45, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill style={{background: '#0c0b0a'}}>
      <AbsoluteFill style={{filter: `blur(${card * 12}px) brightness(${1 - card * 0.65})`}}>
        <Tornado u={u + 3} d={d + 3} />
      </AbsoluteFill>
      {card > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: FONT, fontSize: 170, fontWeight: 900, color: '#fff', transform: `scale(${0.7 + 0.3 * card})`, opacity: card}}>
            评论区 <span style={{color: ACC}}>见</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Visual: React.FC<{l: Timed; t: number}> = ({l, t}) => {
  const u = t - l.t0;
  const d = l.t1 - l.t0;
  const v = l.v;
  const seq = (n: React.ReactNode) => <Sequence from={F(l.t0)} durationInFrames={F(d) + 2} layout="none">{n}</Sequence>;
  switch (v.type) {
    case 'deck': return <Deck u={u} d={d} />;
    case 'tornado': return <Tornado u={u} d={d} />;
    case 'follow': return <Follow u={u} d={d} />;
    case 'tx': return <Tx u={u} d={d} mode={v.mode} />;
    case 'tri': return <Tri u={u} d={d} t0={l.t0} clips={v.clips} />;
    case 'code': return <Code u={u} d={d} t0={l.t0} clips={v.clips} />;
    case 'money': return <Money u={u} d={d} />;
    case 'wall': return <Wall u={u} d={d} />;
    case 'map': return <FullMap u={u} d={d} />;
    case 'phones': return <Phones u={u} t0={l.t0} />;
    case 'vphone': return <VPhone u={u} t0={l.t0} src={v.src} />;
    case 'end': return <End u={u} d={d} />;
    case 'host': return seq(<Host u={u} d={d} v={v} />);
    case 'clip': return seq(<Clip u={u} d={d} v={v} />);
    case 'pair': return seq(<Pair u={u} d={d} v={v} />);
    case 'page': return <Page u={u} d={d} v={v} />;
    case 'wave': return <Wave u={u} d={d} mode={v.mode} />;
    case 'check': return <Check u={u} d={d} />;
    case 'grade': return seq(<Grade u={u} d={d} />);
    case 'montage': return <Montage u={u} d={d} t0={l.t0} clips={v.clips} />;
    case 'marks5': return <Marks5 u={u} d={d} />;
    case 'loud': return <Loud u={u} d={d} />;
    case 'beats': return <Beats u={u} d={d} />;
    case 'rerender': return <Rerender u={u} d={d} />;
    default: return null;
  }
};

// 小圆窗：配音和口型对不上，所以放小（150），用会说话的那段原录像；本人全屏、开头、结尾、手机画面不放
const NO_CHIP = new Set(['follow', 'host', 'deck', 'tornado', 'money', 'wall', 'map', 'phones', 'vphone', 'end', 'grade', 'pair', 'clip', 'montage', 'tri', 'code']); // 成片片段里本来就有圆窗，不再叠一个
const CHIP_FROM = [2, 26, 40, 55]; // 原录像里都是中景、在说话的段落（避开推近的特写）
const Chip: React.FC<{l: Timed; i: number}> = ({l, i}) => {
  if (NO_CHIP.has(l.v.type)) return null;
  const D = 150;
  const VW = D * 2.3;
  const VH = (VW * 9) / 16;
  return (
    <div style={{position: 'absolute', left: 30, top: 1080 - D - 30, width: D, height: D, borderRadius: D / 2, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.5)', background: '#ddd'}}>
      <Sequence from={F(l.t0)} layout="none">
        <OffthreadVideo src={staticFile('media/host2.mp4')} startFrom={F(CHIP_FROM[i % 4])} muted style={{position: 'absolute', left: D / 2 - VW * 0.5, top: D * 0.52 - VH * 0.42, width: VW, height: VH}} />
      </Sequence>
    </div>
  );
};

export const FilmCaptions: React.FC<{t: number; vert?: boolean}> = ({t, vert}) => {
  const l = TIMED.find((x) => t >= x.t0 && t < x.t1);
  if (!l) return null;
  const parts: React.ReactNode[] = [];
  let rest = l.text;
  const kws = l.kws ?? [];
  const n = rest.replace(/\s/g, '').length;
  if (vert && n > 14) {
    const sp = [...rest].map((c, j) => (c === ' ' ? j : -1)).filter((j) => j > 0);
    if (sp.length) {
      const mid = rest.length / 2;
      const b = sp.sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid))[0];
      rest = rest.slice(0, b) + '\n' + rest.slice(b + 1);
    }
  }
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
  const e = k(t - l.t0, 0, 0.18);
  const longest = Math.max(...rest.split('\n').map((x) => x.replace(/\s/g, '').length));
  const fs = vert ? Math.min(64, Math.floor(920 / Math.max(1, longest))) : 58;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, ...(vert ? {top: 1330} : {bottom: 60}), display: 'flex', justifyContent: 'center', opacity: e, transform: `translateY(${(1 - e) * 14}px)`}}>
      <div style={{fontFamily: FONT, fontSize: fs, fontWeight: 900, color: '#fff', padding: '8px 28px', borderRadius: 14, background: vert ? 'transparent' : 'rgba(12,10,9,0.55)', textShadow: '0 2px 0 rgba(0,0,0,0.5)', maxWidth: vert ? 1060 : undefined, textAlign: 'center', lineHeight: 1.35, whiteSpace: 'pre-line'}}>{parts}</div>
    </div>
  );
};

export const Film: React.FC<{noCaps?: boolean}> = ({noCaps}) => {
  const t = useCurrentFrame() / 30;
  const l = TIMED.find((x) => t >= x.t0 && t < x.t1) ?? TIMED[TIMED.length - 1];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Visual l={l} t={t} />
      {l.step && <StepStrip u={t - l.t0} step={l.step} />}
      {!noCaps && <FilmCaptions t={t} />}
      <Audio src={staticFile('voice.wav')} />
      {/* 配乐分三段（audio/make_bgm.py 按 vo.json 拼）：开头用副歌、讲方法用压暗的中段、结尾再起来 */}
      <Audio src={staticFile('bgm_film.wav')} volume={(f) => interpolate(f / 30, [0, 0.4, STEP1 - 0.5, STEP1 + 0.5, OUTRO - 0.8, OUTRO + 0.4, FILM_END - 1.5, FILM_END], [0, 0.15, 0.15, 0.11, 0.11, 0.16, 0.16, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {TIMED.map((x, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Sfx at={x.t0} file={x.step ? 'pk-transition-air-whoosh-powerful.mp3' : x.v.type === 'host' ? 'pk-transition-transition-soft.mp3' : 'pk-transition-wind-swoosh-short.mp3'} vol={x.step ? 0.2 : 0.13} />}
          {x.step && <Sfx at={x.t0 + 0.2} file="pk-ui-pop.mp3" vol={0.2} />}
          {x.v.type === 'pair' && x.v.win && <Sfx at={x.t0 + (x.t1 - x.t0) * 0.55} file="pk-ui-ui-click-tone.mp3" vol={0.22} />}
          {x.v.type === 'host' && x.v.push === 'punch' && <Sfx at={x.t0 + 0.25} file="pk-impact-hit-fast-exciting.mp3" vol={0.18} />}
          {x.v.type === 'wave' && x.v.mode === 'fillers' && <Sfx at={x.t0 + (x.t1 - x.t0) * 0.55} file="scratch.mp3" vol={0.18} />}
          {x.v.type === 'money' && <Sfx at={x.t1 - 1.0} file="slam.mp3" vol={0.28} />}
          {x.v.type === 'end' && <Sfx at={x.t0 + (x.t1 - x.t0) * 0.5} file="slam.mp3" vol={0.28} />}
          {x.v.type === 'follow' && <Sfx at={x.t0 + 1.0} file="pk-ui-pop.mp3" vol={0.3} />}
          {x.v.type === 'deck' && [0, 1, 2, 3, 4, 5].map((j) => <Sfx key={j} at={x.t0 + j * Math.min(0.42, (x.t1 - x.t0 - 0.6) / 6)} file="pk-ui-pop.mp3" vol={0.16} />)}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

export const FilmVert: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #4a2a1c 0%, #2a1912 22%, #15100d 50%, #2a1912 78%, #4a2a1c 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 30% at 50% 12%, rgba(217,119,87,0.35), transparent 70%), radial-gradient(ellipse 90% 30% at 50% 90%, rgba(217,119,87,0.25), transparent 70%)'}} />
      <div style={{position: 'absolute', left: 0, top: (1920 - 608) / 2, width: 1080, height: 608, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: '0 0', position: 'relative'}}>
          <Film noCaps />
        </div>
      </div>
      <FilmCaptions t={t} vert />
    </AbsoluteFill>
  );
};
