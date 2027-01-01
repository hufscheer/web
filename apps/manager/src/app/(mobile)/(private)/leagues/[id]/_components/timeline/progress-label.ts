import type { ProgressType } from '~/api';

export const PROGRESS_LABEL = {
  GAME_START: '시작',
  QUARTER_START: '시작',
  QUARTER_END: '종료',
  GAME_END: '종료',
} satisfies Record<ProgressType, string>;
