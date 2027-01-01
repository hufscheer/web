'use client';

import { LoadingRegion, Skeleton } from '@hcc/ui';

import {
  FilterSkeleton,
  GameCardsSkeleton,
} from '~/app/org/[orgId]/_components/card-list-skeleton';
import { Header } from '~/components/layout';
import { useOrganizationId } from '~/hooks/useOrganizationId';
import { useSport } from '~/hooks/useSport';

/** 서버가 라운드와 팀을 조회하는 동안 보인다 */
export const LeagueLoading = () => {
  const sport = useSport();
  const { organizationId } = useOrganizationId();

  return (
    <>
      <Header.Root
        left={<Header.Arrow />}
        center={<Header.LinkLogo sport={sport} orgId={organizationId} />}
      />
      <LoadingRegion>
        <div className="center h-12 gap-10 border-b border-neutral-100">
          <Skeleton className="h-4 w-10 p-0" />
          <Skeleton className="h-4 w-10 p-0" />
          <Skeleton className="h-4 w-10 p-0" />
        </div>
        <FilterSkeleton />
        <div className="p-5">
          <GameCardsSkeleton />
        </div>
      </LoadingRegion>
    </>
  );
};
