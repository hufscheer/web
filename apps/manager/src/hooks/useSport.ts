'use client';

import { useParams } from 'next/navigation';

import { parseSport } from '~/utils/sport';

/** URL 세그먼트 `[sport]`를 소스로 사용한다. `[sport]` 라우트 안에서만 쓴다 */
export const useSport = () => parseSport(useParams<{ sport: string }>().sport);
