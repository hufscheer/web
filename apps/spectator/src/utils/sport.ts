import type { SportType } from '~/api';

import { SPORT_TYPES, SPORTS } from '~/constants/sports';

/** URL 세그먼트를 `SportType`으로 바꾼다. 없는 종목이면 undefined */
export const toSportType = (slug: string): SportType | undefined =>
  SPORT_TYPES.find((sport) => SPORTS[sport].slug === slug);

export const getNextSport = (sport: SportType): SportType =>
  SPORT_TYPES[(SPORT_TYPES.indexOf(sport) + 1) % SPORT_TYPES.length];

/** `/org/[orgId]/[sport]/...` URL 에서 종목 세그먼트만 교체한다 */
export const replaceSportInPathname = (pathname: string, sport: SportType) =>
  pathname.replace(/^(\/org\/[^/]+)\/[^/]+/, `$1/${SPORTS[sport].slug}`);
