import { notFound } from 'next/navigation';

import { toSportType } from '~/utils/sport';

/** `params.sport`를 `SportType`으로 바꾼다. 없는 종목이면 404 */
export const parseSport = (slug: string) => toSportType(slug) ?? notFound();
