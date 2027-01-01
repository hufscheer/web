import type { SportType } from '~/api';

export const DEFAULT_SPORT: SportType = 'SOCCER';

export const SPORT_META = {
  SOCCER: { scoreUnit: '골', emoji: '⚽' },
  BASKETBALL: { scoreUnit: '점', emoji: '🏀' },
} satisfies Record<SportType, { scoreUnit: string; emoji: string }>;

export const sportToPathSegment = (sport: SportType) => sport.toLocaleLowerCase();

/**
 * `/org/[orgId]/{sport}/...` 형태 URL 에서 sport 세그먼트만 교체한다.
 * org 세그먼트가 없는 경로(e.g. `/welcome`)는 그대로 반환한다.
 */
export const replaceSportInPathname = (pathname: string, sport: SportType) =>
  pathname.replace(
    /^(\/org\/[^/]+\/)(basketball|soccer)(?=\/|$)/,
    `$1${sportToPathSegment(sport)}`,
  );
