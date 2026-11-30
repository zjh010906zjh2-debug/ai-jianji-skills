import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Captions, Host, KeywordSfx, k, Props, useT, Voice, kwAt} from './common';

// 原樣字幕：人物全屏，字幕關鍵詞彈出；有關鍵詞的卡極緩推近，下一張無關鍵詞的卡慢慢拉回（不在 1 秒內一推一拉）
export const Plain: React.FC<Props> = (p) => {
  const t = useT();
  let z = 1;
  for (const c of p.cards) {
    if (!c.keywords.length || t < c.start) continue;
    const a = kwAt(c, c.keywords[0]);
    z = 1 + 0.06 * k(t, a, 0.6) * (1 - k(t, c.end + 0.8, 1.2));
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Voice src={p.audio} />
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 40%'}}>
        <Host src={p.video} />
      </AbsoluteFill>
      <Captions cards={p.cards} accent={p.accent} />
      <KeywordSfx cards={p.cards} />
    </AbsoluteFill>
  );
};
