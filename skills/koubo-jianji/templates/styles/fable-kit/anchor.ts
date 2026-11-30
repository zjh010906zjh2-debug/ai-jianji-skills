import {timing} from './timing';

// 全片逐字时间轴（timing.json 的 chars 与文本逐字 1:1）：所有动效落点都按「字」查，不写死秒数——口播重剪后自动跟着走
const CHARS = timing.scenes.flatMap((s) => s.chars).filter((c) => c.ch.trim() && !'，。？！；：、'.includes(c.ch));
const TEXT = CHARS.map((c) => c.ch).join('');

const idx = (text: string, nth: number, after: number): number => {
  let from = 0;
  let k = -1;
  for (;;) {
    const i = TEXT.indexOf(text, from);
    if (i < 0) throw new Error(`anchor not found: ${text} #${nth}`);
    if (CHARS[i].t >= after && ++k === nth) return i;
    from = i + 1;
  }
};

/** 第 nth 次（从 0 起）出现的 text 开口时刻（绝对秒）；after = 只在这之后找 */
export const T = (text: string, nth = 0, after = 0): number => CHARS[idx(text, nth, after)].t;

/** text 最后一个字说完的时刻 */
export const E = (text: string, nth = 0, after = 0): number => CHARS[idx(text, nth, after) + text.length - 1].e;
