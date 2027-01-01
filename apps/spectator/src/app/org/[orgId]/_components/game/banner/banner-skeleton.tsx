'use client';

import { LoadingRegion, Skeleton } from '@hcc/ui';

import type { SportType } from '~/api';

import { useSport } from '~/hooks/useSport';
import { cn } from '~/utils/cn';

const SKELETON_HEIGHT_BY_SPORT = {
  SOCCER: 'h-[84px]',
  BASKETBALL: 'h-[120px]',
} satisfies Record<SportType, string>;

export const BannerSkeleton = () => {
  const height = SKELETON_HEIGHT_BY_SPORT[useSport()];

  return (
    <LoadingRegion className="animate-none" label="경기 정보 불러오는 중">
      <Skeleton className={cn('rounded-none bg-(--color-primary-100)', height)} />
    </LoadingRegion>
  );
};
