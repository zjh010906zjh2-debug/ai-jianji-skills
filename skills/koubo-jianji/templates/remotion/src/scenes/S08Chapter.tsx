import React from 'react';
import type {Shot} from '../shots';
import type {ParamField} from '../params';
import {useAbsT} from './common';
import {ChapterStrip} from './ChapterStrip';

/**
 * s08 「首先我们来看素材方面」——章节导航 timeline-photo-strip：停在第一站「01 素材」并点亮
 * （用户反馈：章节顺序按片内实际顺序，素材是第一章；样式用时间线照片带，后面每章横移到下一站）
 */
export const PARAMS = [] as const satisfies readonly ParamField[];

export const S08Chapter: React.FC<{shot: Shot}> = ({shot}) => {
  const t = useAbsT(shot);
  return <ChapterStrip t={t} tIn={64.42} tOut={66.05} stops={[[64.42, 0]]} />;
};
