import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Captions, Open169} from './Open169';

// 9:16（TikTok）：16:9 成片原样放中间，上面标题，下面字幕
const ACC = '#D97757';
const FONT = '"PingFang SC", "PingFang TC", "Noto Sans CJK SC", sans-serif';
const TOP = (1920 - 608) / 2;

export const Vert: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #4a2a1c 0%, #2a1912 22%, #15100d 50%, #2a1912 78%, #4a2a1c 100%)'}}>
      {/* 上下两块不再纯黑：暖棕渐变 + 品牌色柔光 */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 30% at 50% 12%, rgba(217,119,87,0.35), transparent 70%), radial-gradient(ellipse 90% 30% at 50% 90%, rgba(217,119,87,0.25), transparent 70%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#fff', fontSize: 66, letterSpacing: 4}}>
        全程用 <span style={{color: ACC}}>Claude</span> 剪辑
      </div>
      <div style={{position: 'absolute', left: 0, top: TOP, width: 1080, height: 608, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1920, height: 1080, transform: 'scale(0.5625)', transformOrigin: '0 0', position: 'relative'}}>
          <Open169 noCaps />
        </div>
      </div>
      <Captions t={t} vert />
    </AbsoluteFill>
  );
};
