// 镜头表（绝对秒；来自 audio/timestamps.json）。样片 = s01–s04。
export type Shot = {id: string; startSec: number; durationSec: number; lead: number; tail: number};

export const SHOTS: Shot[] = [
  {id: 's01', startSec: 0, durationSec: 9.533, lead: 0, tail: 0},
  {id: 's02', startSec: 9.533, durationSec: 8.367, lead: 0, tail: 0},
  {id: 's03', startSec: 17.9, durationSec: 6.54, lead: 0, tail: 0},
  {id: 's04', startSec: 24.44, durationSec: 8.96, lead: 0, tail: 0},
  // —— 第二段 ——
  {id: 's05', startSec: 33.4, durationSec: 20.567, lead: 0, tail: 0},
  {id: 's06', startSec: 53.967, durationSec: 8.033, lead: 0, tail: 0},
  {id: 's07', startSec: 62.0, durationSec: 2.5, lead: 0, tail: 0},
  // —— 第三段 ——
  {id: 's08', startSec: 64.5, durationSec: 1.8, lead: 0, tail: 0},
  {id: 's09', startSec: 66.3, durationSec: 6.3, lead: 0, tail: 0},
  {id: 's10', startSec: 72.6, durationSec: 7.4, lead: 0, tail: 0},
  {id: 's11', startSec: 80.0, durationSec: 6.4, lead: 0, tail: 0},
  {id: 's12', startSec: 86.4, durationSec: 13.867, lead: 0, tail: 0},
  // —— 第四段 ——
  {id: 's13', startSec: 100.267, durationSec: 3.0, lead: 0, tail: 0},
  {id: 's14', startSec: 103.267, durationSec: 3.266, lead: 0, tail: 0},
  {id: 's15', startSec: 106.533, durationSec: 7.467, lead: 0, tail: 0},
  {id: 's16', startSec: 114.0, durationSec: 10.2, lead: 0, tail: 0},
  {id: 's17', startSec: 124.2, durationSec: 6.3, lead: 0, tail: 0},
  {id: 's18', startSec: 130.5, durationSec: 7.0, lead: 0, tail: 0},
  {id: 's19', startSec: 137.5, durationSec: 7.7, lead: 0, tail: 0},
  {id: 's20', startSec: 145.2, durationSec: 5.533, lead: 0, tail: 0},
  // —— 第五段 ——
  {id: 's21', startSec: 150.733, durationSec: 2.6, lead: 0, tail: 0},
  {id: 's22', startSec: 153.333, durationSec: 4.134, lead: 0, tail: 0},
  {id: 's23', startSec: 157.467, durationSec: 10.033, lead: 0, tail: 0},
  {id: 's24', startSec: 167.5, durationSec: 5.75, lead: 0, tail: 0},
  {id: 's25', startSec: 173.25, durationSec: 4.8, lead: 0, tail: 0},
  // —— 第六段 ——
  {id: 's26', startSec: 178.05, durationSec: 9.95, lead: 0, tail: 0},
  {id: 's27', startSec: 188.0, durationSec: 4.767, lead: 0, tail: 0},
  {id: 's28', startSec: 192.767, durationSec: 7.233, lead: 0, tail: 0},
  {id: 's29', startSec: 200.0, durationSec: 6.35, lead: 0, tail: 0},
  {id: 's30', startSec: 206.35, durationSec: 6.25, lead: 0, tail: 0},
];

/** 已制作到的位置（第二段结尾）；BGM 在这里收 */
export const SAMPLE_END = 212.6;
/** 各段落的起止（用于分段渲染交付） */
export const SEGMENTS = [
  {id: 'seg1', from: 0, to: 33.4},
  {id: 'seg2', from: 31.6, to: 64.5},
  {id: 'seg3', from: 64.0, to: 100.3},
  {id: 'seg4', from: 99.8, to: 150.75},
  {id: 'seg5', from: 150.3, to: 178.05},
  {id: 'seg6', from: 177.6, to: 212.6},
];

export const shotSequence = (shot: Shot, fps: number) => {
  const from = Math.round(shot.startSec * fps) - shot.lead;
  const duration = Math.round((shot.startSec + shot.durationSec) * fps) - Math.round(shot.startSec * fps) + shot.lead + shot.tail;
  return {from, duration};
};
