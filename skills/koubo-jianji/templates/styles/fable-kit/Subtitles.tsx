import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {timing, CharStamp} from './timing';
import {C, FONT} from './theme';

type Phrase = {chars: CharStamp[]; start: number; end: number};

// 字幕显示用阿拉伯数字（用户 2026-11-12：「文中所有的 5.2 都用阿拉伯数字」「2D 这种以后都用阿拉伯数字」）
const DIGITS: [string, string][] = [
  ['五点二', ' 5.2 '], ['五点一', ' 5.1 '], ['五点五', ' 5.5 '], ['百分之十七', ' 17% '], ['五百美元', ' 500 美元 '],
  ['八个小时', ' 8 个小时 '], ['二D', ' 2D '], ['三D', ' 3D '], ['三A', ' 3A '],
];
const toDigits = (s: string) => {
  let out = s;
  for (const [a, b] of DIGITS) out = out.split(a).join(b);
  // 数字与中文之间留一个空格（「Fable 5.2 来了」），开头结尾不留
  return out.replace(/\s+/g, ' ').trim();
};

const BREAKS = new Set(['，', '。', '？', '！', '；', '：', '、']);

// Pre-split every scene's text into phrases at punctuation so the subtitle
// line stays short. Times are absolute seconds from the ASR alignment.
// 逐句手工断点（用户规矩：按词和语义断，绝不拆词；英文单词整体不拆）：整句文本 → 各卡文本
const SPLITS: Record<string, string[]> = {
  '普通人能用的最强AI模型Fable五点二来了': ['普通人能用的最强AI模型', 'Fable五点二来了'],
  '这个穿越火线跟QQ飞车我是真的去体验了好久': ['这个穿越火线跟QQ飞车', '我是真的去体验了好久'],
  '玩了之后我发现这个游戏行业以后可能真的要完蛋了': ['玩了之后我发现', '这个游戏行业以后', '可能真的要完蛋了'],
  '所以呢今天这个视频呢我们就来带大家体验一下Fable五点二它到底有多强': ['所以呢今天这个视频呢', '我们就来带大家体验一下', 'Fable五点二它到底有多强'],
  '大家看到的最多的就是各种各样好玩的小游戏': ['大家看到的最多的就是', '各种各样好玩的小游戏'],
  'Fable五点二相较于五点一来说': ['Fable五点二', '相较于五点一来说'],
  '它的代码编程能力提升了百分之十七': ['它的代码编程能力', '提升了百分之十七'],
  '也能照着参考图直接把三D场景搭建出来': ['也能照着参考图', '直接把三D场景搭建出来'],
  '我们来看一下这个穿越火线的运输船': ['我们来看一下', '这个穿越火线的运输船'],
  '整个场景都是模仿正版的游戏来做的': ['整个场景都是', '模仿正版的游戏来做的'],
  '无论是走动跳跃还是上墙爬梯子都可以玩': ['无论是走动跳跃', '还是上墙爬梯子都可以玩'],
  '比如说QQ飞车和LOL都是非常不错的': ['比如说QQ飞车和LOL', '都是非常不错的'],
  '都说Claude模型不仅它的代码能力强': ['都说Claude模型', '不仅它的代码能力强'],
  'Fable五点二模型与其他模型做出来的这个UI设计感差距到底有多大': ['Fable五点二模型与其他模型', '做出来的这个UI设计感', '差距到底有多大'],
  '在首页这里呢明显感觉到Fable五点二可能做的更好一点': ['在首页这里呢', '明显感觉到Fable五点二', '可能做的更好一点'],
  '就是我们在拉动的时候可以感觉到它有更好的纵深感': ['就是我们在拉动的时候', '可以感觉到它有更好的纵深感'],
  '然后就是Fable的动效感做的会更足一点': ['然后就是Fable的动效感', '做的会更足一点'],
  '但是Fable的这里呢它是分段移动': ['但是Fable的这里呢', '它是分段移动'],
  '它是带有这种小型的动态效果与贴纸卡片': ['它是带有这种小型的', '动态效果与贴纸卡片'],
  'Fable直接把这个板块做成了一个可以跟鼠标联动的视差场景': ['Fable直接把这个板块', '做成了一个', '可以跟鼠标联动的视差场景'],
  '随着鼠标的移动有一个非常棒的全景效果': ['随着鼠标的移动', '有一个非常棒的全景效果'],
  '而GPT这里呢主要就是用一张店铺背景图': ['而GPT这里呢', '主要就是用一张店铺背景图'],
  '其实从整体上来看呢GPT做的其实并不差': ['其实从整体上来看呢', 'GPT做的其实并不差'],
  '但是呢Fable五点二在这个细节与创新上它能做的更好': ['但是呢Fable五点二', '在这个细节与创新上', '它能做的更好'],
  '但是呢Fable五点二它更像一个职场老油条': ['但是呢Fable五点二', '它更像一个职场老油条'],
  '这是一位设计师运用Fable五点二设计的关于房屋建模的视频': ['这是一位设计师', '运用Fable五点二设计的', '关于房屋建模的视频'],
  '只要给Fable提供一张二D的平面图纸': ['只要给Fable', '提供一张二D的平面图纸'],
  'Fable就能把这个二D图纸直接变成一个完整的三D漫游体验': ['Fable就能把这个二D图纸', '直接变成一个完整的', '三D漫游体验'],
  '然后呢我个人也测试了用GPT与Fable五点二': ['然后呢我个人也测试了', '用GPT与Fable五点二'],
  '测试使用一句话生成关于咖啡店的平面与三D设计图': ['测试使用一句话生成', '关于咖啡店的平面与三D设计图'],
  '还有这个动态的顾客点单路线图等等': ['还有这个动态的', '顾客点单路线图等等'],
  '甚至把店内的设备规格都详细的单列了出来': ['甚至把店内的设备规格', '都详细的单列了出来'],
  '而反观GPT做出来的就比较简洁粗糙': ['而反观GPT做出来的', '就比较简洁粗糙'],
  '在功能与视觉方面远不如Fable做的好': ['在功能与视觉方面', '远不如Fable做的好'],
  '大家都知道用Opus五点五模型来做科普视频呢效果非常好': ['大家都知道用Opus五点五模型', '来做科普视频呢', '效果非常好'],
  '那它大哥Fable五点二做科普视频会怎么样呢': ['那它大哥Fable五点二', '做科普视频会怎么样呢'],
  '他们用代码视频做出了这种视频大模型一样的质感': ['他们用代码视频做出了', '这种视频大模型一样的质感'],
  '最后呢让我们一起来欣赏一下Fable五点二带给我们的视觉盛宴': ['最后呢让我们一起来欣赏一下', 'Fable五点二带给我们的视觉盛宴'],
};

const buildPhrases = (): Phrase[] => {
  const phrases: Phrase[] = [];
  for (const scene of timing.scenes) {
    const manual = SPLITS[scene.text.replace(/[，。？！；：、\s]/g, '')];
    if (manual) {
      const vis = scene.chars.filter((c) => c.ch.trim() && !BREAKS.has(c.ch));
      let k = 0;
      for (const part of manual) {
        const cs = vis.slice(k, k + part.length);
        k += part.length;
        phrases.push({chars: cs, start: cs[0].t, end: cs[cs.length - 1].e});
      }
      continue;
    }
    let current: CharStamp[] = [];
    for (const c of scene.chars) {
      current.push(c);
      if (BREAKS.has(c.ch) && current.some((x) => x.ch.trim() && !BREAKS.has(x.ch))) {
        phrases.push({
          chars: current,
          start: current[0].t,
          end: current[current.length - 1].e,
        });
        current = [];
      }
    }
    if (current.some((x) => x.ch.trim() && !BREAKS.has(x.ch))) {
      phrases.push({
        chars: current,
        start: current[0].t,
        end: current[current.length - 1].e,
      });
    }
  }
  // 长句按字数均分成 ≤15 字的卡，保证字幕一行（停顿靠拆卡）
  const MAX = 15;
  return phrases.flatMap((p) => {
    const vis = p.chars.filter((c) => !BREAKS.has(c.ch));
    if (vis.length <= MAX) return [p];
    const parts = Math.ceil(vis.length / MAX);
    // 切点吸附到"像句首"的字前（这/那/或/还/而/就/把/可/让…），离均分点 ±4 字内找，找不到才均分
    const STARTERS = '这那或还而就把可让然但更今比我你它在用';
    const cuts: number[] = [0];
    for (let k = 1; k < parts; k++) {
      const mid = Math.round((vis.length * k) / parts);
      let best = mid;
      for (let d = 0; d <= 4; d++) {
        if (STARTERS.includes(vis[mid - d]?.ch ?? '') && mid - d > cuts[cuts.length - 1] + 3) { best = mid - d; break; }
        if (STARTERS.includes(vis[mid + d]?.ch ?? '') && mid + d < vis.length - 3) { best = mid + d; break; }
      }
      cuts.push(best);
    }
    cuts.push(vis.length);
    const out: Phrase[] = [];
    for (let k = 0; k + 1 < cuts.length; k++) {
      const cs = vis.slice(cuts[k], cuts[k + 1]);
      if (cs.length) out.push({chars: cs, start: cs[0].t, end: cs[cs.length - 1].e});
    }
    return out;
  });
};

/** 保留原 Subtitles.find 的优先级：前句的 0.3s 留白结束后，后句才可接管。
 * 两条渲染路径共用实际可见窗口，避免拆解后提前切到下一句。时间戳按时间顺序排列。 */
const buildVisiblePhrases = (): Phrase[] => {
  let coveredUntil = -Infinity;
  return buildPhrases().flatMap((p) => {
    const start = Math.max(p.start, coveredUntil);
    const end = p.end + 0.3;
    coveredUntil = Math.max(coveredUntil, end);
    return end > start ? [{...p, start, end}] : [];
  });
};

/** 拆解契约：全部可见字幕段，起止窗口与 Subtitles 共用。 */
export type SubPhrase = {text: string; start: number; end: number; dark: boolean};
export const phrases = (): SubPhrase[] => {
  return buildVisiblePhrases().map((p) => ({
    text: p.chars.map((c) => c.ch).join('').trim(),
    start: p.start,
    end: p.end,
    dark: false,
  }));
};

/** 拆解契约：单句静态渲染（与下面 Subtitles 同一套样式；工作台字幕句片段用它画，改文本不改样式） */
export const SubtitleLine: React.FC<{text: string; dark?: boolean; bottom?: number; fontSize?: number; maxWidth?: number | string}> = ({
  text,
  bottom = 100,
  fontSize = 44,
  maxWidth = '66%',
}) => {
  if (!text) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          marginBottom: bottom,
          padding: '14px 42px',
          borderRadius: 14,
          background: 'rgba(16, 16, 20, 0.62)',
          fontFamily: FONT.cn,
          fontSize: text.length > 24 ? Math.round(fontSize * 0.86) : fontSize,
          fontWeight: 600,
          letterSpacing: 2,
          maxWidth,
          textAlign: 'center',
          color: '#ffffff',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

type KeywordRun = {from: number; to: number; at: number}; // char index range [from, to) + 语音锚点秒

// 在一个 phrase 里找关键词的字符区间（每个 phrase 只取首次出现），锚点 = 首字的 ASR 时间戳。
const findRuns = (phrase: Phrase, keywords: string[]): KeywordRun[] => {
  const text = phrase.chars.map((c) => c.ch).join('');
  const runs: KeywordRun[] = [];
  for (const kw of keywords) {
    const i = text.indexOf(kw);
    if (i >= 0) runs.push({from: i, to: i + kw.length, at: phrase.chars[i].t});
  }
  return runs;
};

/**
 * 底部跟读字幕 · 素排版（2026-08-27 用户定版）。
 * 铁律：不加任何动效——整句硬现、整句硬走，无淡入淡出、无逐字上色、无 pop、无浮动。
 * 唯一例外是 keywords prop（keyword-pop-highlight）：关键词在自己的语音时间戳处
 * 弹一下并换强调色，全片最多 3 个；超过必须显式传 allowExtraKeywordPops（仅限用户明确要求）。
 * 默认参数 = design-language §5 横屏红线（bottom 100 / 字号 44、>24 字降 38 / maxWidth 66%）；
 * 竖屏传 bottom={350} maxWidth="90%"。
 */
export const Subtitles: React.FC<{
  bottom?: number;
  fontSize?: number;
  maxWidth?: number | string;
  /** 关键词弹出（keyword-pop-highlight）用的词表；每词按 phrase 文本连续匹配 */
  keywords?: string[];
  /** 关键词 >3 个时的显式放行开关，只在用户明确要求更多时打开 */
  allowExtraKeywordPops?: boolean;
  accent?: string;
  hideAfter?: number;
}> = ({
  hideAfter = Infinity,
  bottom = 100,
  fontSize = 44,
  maxWidth = '66%',
  keywords = [],
  allowExtraKeywordPops = false,
  accent = C.cyan,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const phrases = useMemo(buildVisiblePhrases, []);

  const allRuns = useMemo(() => {
    const map = new Map<Phrase, KeywordRun[]>();
    let total = 0;
    for (const p of phrases) {
      const runs = findRuns(p, keywords);
      if (runs.length) {
        map.set(p, runs);
        total += runs.length;
      }
    }
    if (total > 3 && !allowExtraKeywordPops) {
      throw new Error(
        `Subtitles: keyword-pop 命中 ${total} 处，超过全片上限 3 次。` +
          `减少 keywords，或在用户明确要求更多时传 allowExtraKeywordPops。`
      );
    }
    return map;
  }, [phrases, keywords, allowExtraKeywordPops]);

  const phrase = t < hideAfter ? phrases.find((p) => t >= p.start && t < p.end) : undefined;
  if (!phrase) return null;

  const runs = allRuns.get(phrase) ?? [];
  // 没有关键词弹跳时整句一次出：口语数字换成阿拉伯数字显示（时间戳仍按口语逐字对齐）
  const plain = runs.length === 0;
  const runOf = (i: number) => runs.find((r) => i >= r.from && i < r.to);

  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          marginBottom: bottom,
          padding: '14px 42px',
          borderRadius: 14,
          background: 'rgba(16, 16, 20, 0.62)',
          fontFamily: FONT.cn,
          fontSize: phrase.chars.length > 24 ? Math.round(fontSize * 0.86) : fontSize,
          fontWeight: 600,
          letterSpacing: 2,
          maxWidth,
          textAlign: 'center',
          color: '#ffffff',
        }}
      >
        {plain && toDigits(phrase.chars.filter((c) => !BREAKS.has(c.ch)).map((c) => c.ch).join(''))}
        {!plain && phrase.chars.map((c, i) => {
          if (BREAKS.has(c.ch)) return null; // 素排字幕无标点（design-language §5）
          const run = runOf(i);
          let scale = 1;
          let popped = false;
          if (run && t >= run.at) {
            popped = true;
            const since = t - run.at;
            // keyword-pop-highlight 落到字幕上的适配：整句先素排可读，
            // 关键词到自己的语音时间戳才弹（1→1.65 punch 0.18s → 回落 1.15 带过冲 0.22s），
            // 之后保持 1.15 + 强调色常驻。
            scale =
              since < 0.18
                ? interpolate(since, [0, 0.18], [1, 1.65], {easing: Easing.out(Easing.quad)})
                : since < 0.4
                  ? interpolate(since, [0.18, 0.3, 0.4], [1.65, 1.08, 1.15], {
                      easing: Easing.inOut(Easing.quad),
                      extrapolateRight: 'clamp',
                    })
                  : 1.15;
          }
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                color: popped ? accent : undefined,
                fontWeight: popped ? 700 : undefined,
                transform: scale !== 1 ? `scale(${scale})` : undefined,
              }}
            >
              {/* inline-block span 里普通空格塌为零宽（英文短语会连成一串），换 NBSP */}
              {c.ch === ' ' ? ' ' : c.ch}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
