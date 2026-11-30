import type React from 'react';
import type {Shot} from '../shots';
import type {ParamField} from '../params';
import {S01Hook, PARAMS as P1} from './S01Hook';
import {S02BadExamples, PARAMS as P2} from './S02BadExamples';
import {S03Stiff, PARAMS as P3} from './S03Stiff';
import {S04Alive, PARAMS as P4} from './S04Alive';
import {S05Workflow, PARAMS as P5} from './S05Workflow';
import {S06Four, PARAMS as P6} from './S06Four';
import {S07Skill, PARAMS as P7} from './S07Skill';
import {S08Chapter, PARAMS as P8} from './S08Chapter';
import {S09FindMedia, PARAMS as P9} from './S09FindMedia';
import {S10Repos, PARAMS as P10} from './S10Repos';
import {S11Match, PARAMS as P11} from './S11Match';
import {S12Website, PARAMS as P12} from './S12Website';
import {S13Chapter, S14Soul, S15Flat, S16Charts, S17Keyframes, S18Focus, S19Glass, S20Map, P13, P14, P15, P16, P17, P18, P19, P20} from './Seg4';
import {S21Chapter, S22Used, S23Transitions, S24Camera, S25Compare, P21, P22, P23, P24, P25} from './Seg5';
import {S26Trim, S27Subs, S28AllAI, S29Versions, S30End, P26, P27, P28, P29, P30} from './Seg6';

export const SCENES: Record<string, React.FC<{shot: Shot}>> = {
  s01: S01Hook,
  s02: S02BadExamples,
  s03: S03Stiff,
  s04: S04Alive,
  s05: S05Workflow,
  s06: S06Four,
  s07: S07Skill,
  s08: S08Chapter,
  s09: S09FindMedia,
  s10: S10Repos,
  s11: S11Match,
  s12: S12Website,
  s13: S13Chapter,
  s14: S14Soul,
  s15: S15Flat,
  s16: S16Charts,
  s17: S17Keyframes,
  s18: S18Focus,
  s19: S19Glass,
  s20: S20Map,
  s21: S21Chapter,
  s22: S22Used,
  s23: S23Transitions,
  s24: S24Camera,
  s25: S25Compare,
  s26: S26Trim,
  s27: S27Subs,
  s28: S28AllAI,
  s29: S29Versions,
  s30: S30End,
};

export const SCENE_PARAMS: Record<string, readonly ParamField[]> = {s01: P1, s02: P2, s03: P3, s04: P4, s05: P5, s06: P6, s07: P7, s08: P8, s09: P9, s10: P10, s11: P11, s12: P12, s13: P13, s14: P14, s15: P15, s16: P16, s17: P17, s18: P18, s19: P19, s20: P20, s21: P21, s22: P22, s23: P23, s24: P24, s25: P25, s26: P26, s27: P27, s28: P28, s29: P29, s30: P30};
