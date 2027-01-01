import { notFound } from 'next/navigation';

import type { SportType } from '~/api';

import { SPORT_TYPES, SPORTS } from '~/constants/sports';

export const isSportType = (value: string): value is SportType => value in SPORTS;

/** URL 세그먼트(`params.sport`)를 `SportType`으로 바꾼다. 없는 종목이면 404 */
export const parseSport = (slug: string): SportType =>
  SPORT_TYPES.find((sport) => SPORTS[sport].slug === slug) ?? notFound();
