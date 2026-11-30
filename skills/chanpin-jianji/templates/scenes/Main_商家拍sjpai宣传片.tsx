// 商家拍 sjpai.cn · 30 秒宣傳片（video-shotcraft 自主自由創作）
// 設計 tokens 全部取自官網：墨綠 #1C3D38、淺底 #F4F8F5、薄荷 #B8F2D9（按鈕）、深字 #113C35、
// 標題字 StudioDisplay（官網自己的宋體 webfont）、正文 PingFang SC；文案用官網原句。
// 動效性格：亲和友好（~26f、bezier(.25,.46,.45,.94)、過衝 ≤1.04），整片慢、多留呼吸。
// 段位：品牌開場 → 單主角（首頁 + 三張店主照片景深浮起）→ 呼吸字卡 → 功能爬升 ×3 → 行業合影 → 收尾
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const FPS = 30;
export const TOTAL = 900;

const G = '#1c3d38';
const G2 = '#163330';
const LIGHT = '#f4f8f5';
const MINT = '#b8f2d9';
const DEEP = '#113c35';
const INK_L = '#f1fbf4';
const SERIF = 'StudioDisplay, "Songti SC", serif';
const SANS = '-apple-system, "PingFang SC", "Helvetica Neue", sans-serif';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const soft = Easing.bezier(0.25, 0.46, 0.45, 0.94);
const out = Easing.bezier(0.16, 1, 0.3, 1);
const io = Easing.bezier(0.65, 0, 0.35, 1);
const over = Easing.bezier(0.34, 1.3, 0.64, 1); // 輕過衝 ≈1.04
const r = (f: number, a: number, d: number, e = soft) => interpolate(f, [a, a + d], [0, 1], {...clamp, easing: e});
const site = (n: string) => staticFile(`site/${n}`);
const tex = (n: string) => staticFile(`textures/${n}`);

const FontFace = () => <style>{`@font-face{font-family:StudioDisplay;src:url(${staticFile('fonts/studio-display.woff2')}) format('woff2');}`}</style>;

const S = {
  open: [0, 108],
  hero: [108, 258],
  card: [258, 318],
  idea: [318, 468],
  shoot: [468, 618],
  director: [618, 738],
  biz: [738, 834],
  end: [834, 900],
} as const;

/** 逐字壓印的宋體大字：scale 1.25→1 + blur→0 + 淡入，逐字 3f */
const Press: React.FC<{text: string; at: number; size: number; color: string; accentFrom?: number; accent?: string}> = ({text, at, size, color, accentFrom, accent}) => {
  const f = useCurrentFrame();
  return (
    <span style={{fontFamily: SERIF, fontSize: size, color, letterSpacing: '0.04em', whiteSpace: 'nowrap'}}>
      {[...text].map((ch, i) => {
        const q = r(f, at + i * 3, 14, out);
        return (
          <span key={i} style={{display: 'inline-block', opacity: q, transform: `scale(${1.25 - 0.25 * q})`, filter: `blur(${(1 - q) * 8}px)`, color: accentFrom !== undefined && i >= accentFrom ? accent : undefined}}>{ch}</span>
        );
      })}
    </span>
  );
};

const Kicker: React.FC<{f: number; at: number; text: string; color: string}> = ({f, at, text, color}) => (
  <div style={{fontFamily: SANS, fontSize: 26, letterSpacing: '0.18em', color, opacity: r(f, at, 18), transform: `translateY(${(1 - r(f, at, 18)) * 10}px)`}}>{text}</div>
);

const Photo: React.FC<{src: string; w: number; h: number; style?: React.CSSProperties; radius?: number}> = ({src, w, h, style, radius = 22}) => (
  <div style={{width: w, height: h, borderRadius: radius, overflow: 'hidden', boxShadow: '0 40px 90px rgba(0,0,0,.35), 0 0 0 1px rgba(255,255,255,.08)', ...style}}>
    <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);

/** ① 品牌開場 */
const Open: React.FC = () => {
  const f = useCurrentFrame();
  const exit = r(f, 96, 12, io);
  return (
    <AbsoluteFill style={{background: `radial-gradient(60% 50% at 50% 45%, #2b5a50, ${G})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center', opacity: 1 - exit, transform: `translateY(${-exit * 40}px)`}}>
        <Kicker f={f} at={4} text="给每一种生意，一个创作搭档" color="rgba(184,242,217,.75)" />
        <div style={{marginTop: 30, lineHeight: 1.2}}>
          <Press text="让生意，" at={12} size={150} color={INK_L} />
          <br />
          <Press text="被看见。" at={28} size={150} color={INK_L} accentFrom={0} accent={MINT} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** ② 單主角：真實首頁做底，三張店主照片分三層景深浮起、反向視差漂移，吉祥物最後彈入 */
const Hero: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 150], [1.04, 1.12], clamp);
  const cards = [
    {src: 'hero-baker.jpg', x: 820, y: 230, w: 360, h: 520, depth: 1.0, at: 6, rot: -4},
    {src: 'hero-barista.jpg', x: 1210, y: 150, w: 260, h: 380, depth: 0.6, at: 14, rot: 3},
    {src: 'florist.jpg', x: 1500, y: 260, w: 280, h: 420, depth: 0.8, at: 22, rot: 5},
  ];
  return (
    <AbsoluteFill style={{background: G, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, filter: 'blur(14px) brightness(.38)'}}>
        <Img src={tex('screen-00.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 130, top: 330}}>
        <Kicker f={f} at={4} text="你的日常，值得一条好视频。" color={MINT} />
        <div style={{marginTop: 26, lineHeight: 1.25}}>
          <Press text="把拍摄这件事，" at={14} size={78} color={INK_L} />
          <br />
          <Press text="交给你和商家拍。" at={30} size={78} color={INK_L} accentFrom={5} accent={MINT} />
        </div>
        <div style={{marginTop: 40, display: 'inline-block', background: MINT, color: DEEP, fontFamily: SANS, fontSize: 30, fontWeight: 700, padding: '18px 34px', borderRadius: 14, opacity: r(f, 60, 16), transform: `scale(${0.9 + 0.1 * r(f, 60, 16, over)})`}}>进入创作工作台 ↗</div>
      </div>
      {cards.map((c) => {
        const q = r(f, c.at, 30, out);
        const drift = interpolate(f, [0, 150], [30, -30], clamp) * c.depth;
        return (
          <div key={c.src} style={{position: 'absolute', left: c.x, top: c.y + (1 - q) * 160 + drift, opacity: q, transform: `rotate(${c.rot * q}deg) scale(${0.85 + 0.15 * c.depth})`}}>
            <Photo src={site(c.src)} w={c.w} h={c.h} />
          </div>
        );
      })}
      <Img src={site('mascot.png')} style={{position: 'absolute', left: 1520, top: 640, width: 260, transform: `scale(${r(f, 72, 18, over)}) rotate(${(1 - r(f, 72, 18)) * -20}deg)`, transformOrigin: '50% 80%'}} />
    </AbsoluteFill>
  );
};

/** 呼吸字卡（paper-title-card 語法，官網淺底） */
const Card: React.FC<{zh: string; accent: string; sub: string}> = ({zh, accent, sub}) => {
  const f = useCurrentFrame();
  const line = r(f, 22, 16, out);
  return (
    <AbsoluteFill style={{background: `radial-gradient(70% 60% at 50% 42%, #ffffff, ${LIGHT})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center'}}>
        <Press text={zh} at={0} size={110} color={DEEP} accentFrom={zh.length - accent.length} accent="#2f8a6c" />
        <div style={{margin: '26px auto 0', width: 120 * line, height: 3, background: '#2f8a6c', borderRadius: 2}} />
        <div style={{marginTop: 22, fontFamily: SANS, fontSize: 28, color: 'rgba(17,60,53,.6)', opacity: r(f, 26, 14)}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/** ③ 靈感：真實「靈感或素材」頁斜立滑行（steep-tilt-glide）→ 轉正，螢光筆掃過 AI 寫出的文案 */
const Idea: React.FC = () => {
  const f = useCurrentFrame();
  const flat = r(f, 34, 40, io);
  const ry = interpolate(flat, [0, 1], [-34, 0]);
  const rx = interpolate(flat, [0, 1], [10, 0]);
  const tx = interpolate(f, [0, 34], [260, 0], {...clamp, easing: out});
  const push = interpolate(f, [74, 150], [1, 1.32], {...clamp, easing: soft});
  const hl = r(f, 92, 18, out);
  return (
    <AbsoluteFill style={{background: LIGHT, perspective: 2200, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 924, transformOrigin: '62% 32%', transform: `translateX(${tx}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${0.86 * push})`, boxShadow: '0 60px 140px rgba(17,60,53,.22)', borderRadius: 26, overflow: 'hidden', marginTop: 78}}>
        <Img src={tex('section-01.png')} style={{width: 1920, height: 924, display: 'block'}} />
        <div style={{position: 'absolute', left: 1120, top: 520, width: 330 * hl, height: 40, background: 'rgba(184,242,217,.75)', mixBlendMode: 'multiply', borderRadius: 6}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center', fontFamily: SANS, fontSize: 34, fontWeight: 700, color: DEEP, opacity: r(f, 96, 16)}}>选一个方向，AI 写好第一句</div>
    </AbsoluteFill>
  );
};

/** ④ 拍一條：四步清單逐張壓入（list-stack-press 語法），左側大圖跟著換 */
const STEPS = [
  {no: '01', t: '选择商品', img: 'shoot-select.jpg'},
  {no: '02', t: '文案分镜', img: 'shoot-script.jpg'},
  {no: '03', t: '跟拍素材', img: 'product-shoot.jpg'},
  {no: '04', t: '合成成片', img: 'shoot-finish.jpg'},
];
const Shoot: React.FC = () => {
  const f = useCurrentFrame();
  const at = (i: number) => 26 + i * 26;
  const cur = Math.max(0, STEPS.filter((_, i) => f >= at(i)).length - 1);
  return (
    <AbsoluteFill style={{background: G}}>
      <div style={{position: 'absolute', left: 130, top: 120}}>
        <Kicker f={f} at={0} text="拍一条" color={MINT} />
        <div style={{marginTop: 18}}><Press text="镜头有方向，拍摄更简单。" at={4} size={68} color={INK_L} /></div>
      </div>
      {STEPS.map((s, i) => {
        const q = r(f, at(i), 16, out);
        const on = i === cur;
        return (
          <div key={s.no} style={{position: 'absolute', left: 130, top: 330 + i * 140, width: 640, height: 112, borderRadius: 18, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px',
            background: on ? MINT : 'rgba(241,251,244,.07)', border: `1px solid ${on ? MINT : 'rgba(241,251,244,.14)'}`,
            opacity: q, transform: `translateY(${(1 - q) * -40}px) scale(${on ? 1 : 0.97})`}}>
            <span style={{fontFamily: SERIF, fontSize: 44, color: on ? DEEP : MINT}}>{s.no}</span>
            <span style={{fontFamily: SANS, fontSize: 40, fontWeight: 700, color: on ? DEEP : INK_L}}>{s.t}</span>
          </div>
        );
      })}
      {STEPS.map((s, i) => {
        const q = r(f, at(i), 20, out);
        if (i < cur - 1 || q <= 0) return null;
        return (
          <div key={s.img} style={{position: 'absolute', left: 1120 + i * 14, top: 170 + i * 12, opacity: q, transform: `translateX(${(1 - q) * 120}px) rotate(${(i - 1.5) * 2}deg)`}}>
            <Photo src={site(s.img)} w={640} h={740} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** ⑤ AI 導演：真實「導演工作室」區塊急推特寫（crash-zoom-punch），剪輯風格三選一輪換 */
const STYLES = ['自然日常', '突出商品', '活力快剪'];
const Director: React.FC = () => {
  const f = useCurrentFrame();
  const punch = r(f, 30, 8, out);
  const settle = interpolate(f, [38, 50], [1.06, 1], {...clamp, easing: out});
  const scale = interpolate(punch, [0, 1], [0.78, 1.32]) * (f > 38 ? settle : 1);
  const idx = Math.min(STYLES.length - 1, Math.floor(Math.max(0, f - 56) / 18));
  return (
    <AbsoluteFill style={{background: G, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 120, top: 110, zIndex: 2}}>
        <Kicker f={f} at={0} text="AI DIRECTOR" color={MINT} />
        <div style={{marginTop: 16}}><Press text="你说想法，导演来成片。" at={4} size={64} color={INK_L} /></div>
      </div>
      <div style={{position: 'absolute', left: 960, top: 560, width: 0, height: 0}}>
        <div style={{position: 'absolute', left: -960, top: -323, width: 1920, height: 646, transform: `translateX(-120px) scale(${scale})`, transformOrigin: '76% 45%'}}>
          <Img src={tex('section-03.png')} style={{width: 1920, height: 646}} />
        </div>
      </div>
      <AbsoluteFill style={{background: `linear-gradient(90deg, ${G} 0%, ${G} 30%, rgba(28,61,56,0) 46%)`}} />
      <div style={{position: 'absolute', left: 120, bottom: 110, display: 'flex', gap: 18, zIndex: 2, opacity: r(f, 52, 12)}}>
        {STYLES.map((s, i) => (
          <div key={s} style={{fontFamily: SANS, fontSize: 32, fontWeight: 700, padding: '14px 28px', borderRadius: 999, background: i === idx ? MINT : 'rgba(22,51,48,.85)', color: i === idx ? DEEP : INK_L, border: `1px solid ${i === idx ? MINT : 'rgba(241,251,244,.25)'}`}}>{s}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** ⑥ 行業合影：五張真實場景照從底部發牌入場、扇形站定 */
const BIZ = [
  {img: 'scene-retail.jpg', t: '零售', s: '把好商品，讲给更多人'},
  {img: 'scene-food.jpg', t: '餐饮', s: '把认真，藏进一餐一饭'},
  {img: 'beauty.jpg', t: '美业', s: '让专业，被更多人看见'},
  {img: 'education.jpg', t: '教培', s: '让知识，也有好表达'},
  {img: 'service.jpg', t: '生活服务', s: '记录身边的每一份用心'},
];
const Biz: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(70% 60% at 50% 60%, #275148, ${G})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center'}}>
        <Press text="每一种生意，都有值得被看见的日常。" at={0} size={58} color={INK_L} />
      </div>
      {BIZ.map((b, i) => {
        const q = r(f, 10 + i * 6, 22, over);
        const x = 160 + i * 330;
        return (
          <div key={b.t} style={{position: 'absolute', left: x, top: 270 + (i % 2) * 36, opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 500}px) rotate(${(i - 2) * 3 * q}deg)`}}>
            <Photo src={site(b.img)} w={300} h={430} />
            <div style={{marginTop: 18, fontFamily: SERIF, fontSize: 40, color: MINT}}>{b.t}</div>
            <div style={{fontFamily: SANS, fontSize: 22, color: 'rgba(241,251,244,.7)', marginTop: 4}}>{b.s}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** ⑦ 收尾：標誌 + 字標 + 官網結語，落定 hold */
const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(60% 55% at 50% 45%, #2b5a50, ${G2})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center'}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 22, opacity: r(f, 0, 14), transform: `scale(${0.9 + 0.1 * r(f, 0, 16, over)})`}}>
          <Img src={site('symbol.png')} style={{width: 92, height: 92}} />
          <span style={{fontFamily: SANS, fontSize: 64, fontWeight: 700, color: INK_L, letterSpacing: '0.06em'}}>商家拍</span>
        </div>
        <div style={{marginTop: 40, lineHeight: 1.25}}>
          <Press text="下一条，就拍你的生意。" at={8} size={72} color={INK_L} accentFrom={5} accent={MINT} />
        </div>
        <div style={{marginTop: 40, display: 'inline-block', background: MINT, color: DEEP, fontFamily: SANS, fontSize: 32, fontWeight: 700, padding: '16px 40px', borderRadius: 14, opacity: r(f, 20, 12)}}>sjpai.cn</div>
      </div>
    </AbsoluteFill>
  );
};

const SFX: [number, string, number][] = [
  [12, 'pk-text-typewriter-hit-soft.mp3', 0.3],
  [108, 'pk-transition-transition-soft.mp3', 0.3],
  [108 + 72, 'pk-ui-pop.mp3', 0.32],
  [258, 'paper.mp3', 0.32],
  [318, 'pk-transition-wind-swoosh-short.mp3', 0.26],
  [318 + 92, 'pk-text-marker-pen-line.mp3', 0.3],
  [468 + 26, 'pk-ui-ui-click-tone.mp3', 0.25],
  [468 + 52, 'pk-ui-ui-click-tone.mp3', 0.25],
  [468 + 78, 'pk-ui-ui-click-tone.mp3', 0.25],
  [468 + 104, 'pk-ui-ui-click-tone.mp3', 0.25],
  [618 + 30, 'pk-camera-ui-zoom-in.mp3', 0.35],
  [738 + 10, 'pk-paper-paper-slide.mp3', 0.3],
  [834, 'ding.mp3', 0.3],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const seg = (k: keyof typeof S, node: React.ReactNode) => <Sequence from={S[k][0]} durationInFrames={S[k][1] - S[k][0]}>{node}</Sequence>;
  return (
    <AbsoluteFill style={{background: G}}>
      <FontFace />
      {seg('open', <Open />)}
      {seg('hero', <Hero />)}
      {seg('card', <Card zh="灵感，交给我。" accent="交给我。" sub="AI 帮你找灵感、写文案、做成片" />)}
      {seg('idea', <Idea />)}
      {seg('shoot', <Shoot />)}
      {seg('director', <Director />)}
      {seg('biz', <Biz />)}
      {seg('end', <End />)}
      <Audio src={staticFile('bgm.mp3')} volume={(fr) => interpolate(fr, [0, 15, TOTAL - 40, TOTAL], [0, 0.5, 0.5, 0], clamp)} />
      {SFX.map(([at, file, vol]) => (
        <Sequence key={`${at}${file}`} from={at} durationInFrames={36} layout="none"><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
