import type { ComponentType } from 'react';

import {
  AddCircleIcon,
  ErrorIcon,
  FoulMonoIcon,
  SettingsIcon,
  SportsAndOutdoorsIcon,
  TradeMonoIcon,
} from '@hcc/icons';

import type { SportType } from '~/api';

import type { RecordFormProps } from './types';

import { FoulForm } from './foul-form';
import { PkForm } from './pk-form';
import { ProgressForm } from './progress-form';
import { BasketballScoreForm } from './score/basketball-score-form';
import { SoccerScoreForm } from './score/soccer-score-form';
import { BasketballSubstituteForm } from './substitute/basketball-substitute-form';
import { SoccerSubstituteForm } from './substitute/soccer-substitute-form';
import { WarningForm } from './warning-form';

export type RecordTabKey = 'score' | 'progress' | 'sub' | 'warning' | 'foul' | 'pk';

export type RecordTab = {
  key: RecordTabKey;
  label: string;
  accent: string;
  Icon: typeof AddCircleIcon;
  Form: ComponentType<RecordFormProps>;
};

// 탭 색은 기록 목록이 쓰는 --color-rec-* 변수와 따로 둔다.
// 득점·상태 변경은 파랑, 교체·승부차기는 회색, 경고·파울은 빨강
const BLUE = 'var(--color-primary-600)';
const GREY = 'var(--color-neutral-600)';
const RED = 'var(--color-danger-600)';

const scoreTab = (Form: RecordTab['Form']): RecordTab => ({
  key: 'score',
  label: '득점',
  accent: BLUE,
  Icon: AddCircleIcon,
  Form,
});

const substituteTab = (Form: RecordTab['Form']): RecordTab => ({
  key: 'sub',
  label: '교체',
  accent: GREY,
  Icon: TradeMonoIcon,
  Form,
});

const PROGRESS_TAB: RecordTab = {
  key: 'progress',
  label: '상태 변경',
  accent: BLUE,
  Icon: SettingsIcon,
  Form: ProgressForm,
};

const WARNING_TAB: RecordTab = {
  key: 'warning',
  label: '경고',
  accent: RED,
  Icon: ErrorIcon,
  Form: WarningForm,
};

const FOUL_TAB: RecordTab = {
  key: 'foul',
  label: '파울',
  accent: RED,
  Icon: FoulMonoIcon,
  Form: FoulForm,
};

const PK_TAB: RecordTab = {
  key: 'pk',
  label: '승부차기',
  accent: GREY,
  // 전용 아이콘이 없어 가장 가까운 스포츠 아이콘을 쓴다
  Icon: SportsAndOutdoorsIcon,
  Form: PkForm,
};

/** 모바일처럼 가장 자주 쓰는 득점과 상태 변경을 첫 줄(primary)에 크게 둔다 */
export const RECORD_TABS_BY_SPORT = {
  SOCCER: {
    primary: [scoreTab(SoccerScoreForm), PROGRESS_TAB],
    secondary: [substituteTab(SoccerSubstituteForm), WARNING_TAB, PK_TAB],
  },
  BASKETBALL: {
    primary: [scoreTab(BasketballScoreForm), PROGRESS_TAB],
    secondary: [substituteTab(BasketballSubstituteForm), FOUL_TAB],
  },
} satisfies Record<SportType, { primary: RecordTab[]; secondary: RecordTab[] }>;
