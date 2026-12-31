'use client';

import { tokens, Typography, Skeleton } from '@hcc/ui';
import { ErrorBoundary, Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';

import type { SportType } from '~/api';

import { leagueQueries } from '~/api';
import { EmptyLeague } from '~/app/org/[orgId]/_components/empty-league';
import * as LeagueCard from '~/app/org/[orgId]/_components/previous/league-card';
import { NearViewport } from '~/app/org/[orgId]/_components/previous/near-viewport';
import { SPORT_TYPE } from '~/app/org/[orgId]/basketball/_constants';
import { useOrganizationId } from '~/hooks/useOrganizationId';

interface Props {
  year: number;
}

export const LeagueCardList = ({ year }: Props) => {
  const sport: SportType = SPORT_TYPE;
  const { organizationId } = useOrganizationId();

  const { data } = useSuspenseQuery(
    leagueQueries.list({
      year,
      size: 50,
      sportType: sport,
      organizationId,
    }),
  );

  if (data.length === 0) return <EmptyLeague sport={sport} />;

  return (
    <div className="column gap-3 pb-5">
      {data.map((league) => (
        <LeagueCard.Root league={league} sportType={sport} key={league.leagueId}>
          <LeagueCard.Header />

          <LeagueCard.Divider />

          <NearViewport fallback={<StatisticsSkeleton />}>
            <ErrorBoundary fallback={() => <StatisticsErrorFallback />}>
              <Suspense fallback={<StatisticsSkeleton />} clientOnly>
                <LeagueCard.Teams />

                <div className="column w-full gap-4">
                  <LeagueCard.Scorers limit={3} />
                  <LeagueCard.Statistics />
                </div>
              </Suspense>
            </ErrorBoundary>
          </NearViewport>
        </LeagueCard.Root>
      ))}
    </div>
  );
};

const StatisticsSkeleton = () => {
  return (
    <div className="column w-full gap-4">
      <Skeleton className="h-10" />
      <Skeleton className="h-32" />
    </div>
  );
};

const StatisticsErrorFallback = () => {
  return (
    <div>
      <Typography
        className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
        fontSize={13}
        color={tokens.color.neutral[500]}
        weight="medium"
      >
        아직 경기 기록이 없어요
      </Typography>
    </div>
  );
};
