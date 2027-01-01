'use client';

import { useParams } from 'next/navigation';

import type { SportType } from '~/api';

import { toSportType } from '~/utils/sport';

/** URL 세그먼트 `/org/[orgId]/[sport]` 를 소스로 사용한다. 없는 종목은 `[sport]/layout.tsx` 가 404 로 막는다 */
export const useSport = (): SportType => {
  const { sport: slug } = useParams<{ sport?: string }>();
  const sport = slug && toSportType(slug);
  if (!sport) throw new Error('useSport는 [sport] 라우트 안에서만 쓸 수 있습니다.');

  return sport;
};
