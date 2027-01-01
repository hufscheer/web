import type { SportType } from '~/api';

type SportMeta = {
  /** URL 세그먼트 */
  slug: string;
  label: string;
  emoji: string;
  scoreUnit: string;
  starterLimit: number;
};

/** 종목의 기본 정보와 여러 폴더가 쓰는 값. 컴포넌트는 넣지 않는다(.claude/rules/sport.md) */
export const SPORTS = {
  SOCCER: { slug: 'soccer', label: '축구', emoji: '⚽', scoreUnit: '골', starterLimit: 11 },
  BASKETBALL: { slug: 'basketball', label: '농구', emoji: '🏀', scoreUnit: '점', starterLimit: 5 },
} satisfies Record<SportType, SportMeta>;

export const SPORT_TYPES = Object.keys(SPORTS) as SportType[];

export const DEFAULT_SPORT: SportType = 'SOCCER';
