import type { SportType } from '~/api';

type SportMeta = {
  /** URL 세그먼트 */
  slug: string;
  label: string;
  emoji: string;
  scoreUnit: string;
};

/** 종목의 기본 정보와 여러 폴더가 쓰는 값. 컴포넌트나 아이콘은 `_components/sport-ui.ts`에 둔다(.claude/rules/sport.md) */
export const SPORTS = {
  SOCCER: { slug: 'soccer', label: '축구', emoji: '⚽', scoreUnit: '골' },
  BASKETBALL: { slug: 'basketball', label: '농구', emoji: '🏀', scoreUnit: '점' },
} satisfies Record<SportType, SportMeta>;

export const SPORT_TYPES = Object.keys(SPORTS) as SportType[];

export const DEFAULT_SPORT: SportType = 'SOCCER';
