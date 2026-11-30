import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SHOTS, shotSequence, SAMPLE_END} from './shots';
import {SCENES} from './scenes';
import {Environment, Overlays} from './Environment';
import {HostLayer} from './HostLayer';
import {Seg4Underlay} from './scenes/Seg4';
import {Subtitles} from './Subtitles';
import {CUES} from './sfx';
import {C} from './theme';

const ShotCam: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
  const f = useCurrentFrame();
  const k = Math.min(1, Math.max(0, f / Math.max(1, duration)));
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  return <AbsoluteFill style={{transform: `scale(${1 + 0.06 * e})`, transformOrigin: '50% 45%'}}>{children}</AbsoluteFill>;
};

/** plate = 剪映底片：无字幕、无任何声音（剪映里字幕走原生文本轨、人声/BGM/音效走独立音轨） */
export const Main: React.FC<{sfxSolo?: boolean; plate?: boolean}> = ({sfxSolo = false, plate = false}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      {!sfxSolo && !plate && (
        <Audio src={staticFile('narration.wav')} />
      )}
      {/* BGM：用户提供的「背景音乐.mp3」（132s）。片长 212s：第一遍 130.5s 起淡出，同曲从头淡入接上；全程压在人声下 */}
      {!sfxSolo && !plate && (
        <Audio
          src={staticFile('bgm/user_bgm.mp3')}
          volume={(f) => interpolate(f / fps, [0, 1.0, 130.5, 132.2], [0, 0.08, 0.08, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
      {!sfxSolo && !plate && (
        <Sequence from={Math.round(130.5 * fps)} layout="none">
          <Audio
            src={staticFile('bgm/user_bgm.mp3')}
            volume={(f) => {
              const t = f / fps + 130.5;
              return interpolate(t, [130.5, 132.2, SAMPLE_END - 2.0, SAMPLE_END], [0, 0.08, 0.08, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            }}
          />
        </Sequence>
      )}
      {!plate && CUES.map((c, i) => (
        // 每条音效限长（键盘声素材长 19.6s，曾整条播完成了一大段"滴滴答答"）：打字 1.2s，其余 ≤1.5s
        <Sequence key={i} from={Math.round(c.t * fps)} durationInFrames={Math.round((c.file.includes('keyboard') ? 1.2 : 1.5) * fps)} layout="none">
          <Audio src={staticFile(`sfx/${c.file}`)} volume={c.vol} />
        </Sequence>
      ))}
      <Environment />
      <Seg4Underlay />
      <HostLayer />
      {SHOTS.map((shot) => {
        const {from, duration} = shotSequence(shot, fps);
        const Scene = SCENES[shot.id];
        return (
          <Sequence key={shot.id} from={from} durationInFrames={duration}>
            {/* G1 相机：每镜一条极缓推近 1.00→1.06（机器闸 freezedetect 报 64–151s 静止 21 段——圆章里的人太小撑不动整帧） */}
            <ShotCam duration={duration}>{Scene ? <Scene shot={shot} /> : null}</ShotCam>
          </Sequence>
        );
      })}
      <Overlays />
      {!plate && <Subtitles hideAfter={210.95} maxWidth="52%" keywords={['活人感']} accent={C.accent} />}
    </AbsoluteFill>
  );
};
