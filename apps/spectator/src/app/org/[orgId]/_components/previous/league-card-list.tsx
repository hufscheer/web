'use client';

import { Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';

import { leagueQueries } from '~/api';
import { EmptyLeague } from '~/app/org/[orgId]/_components/empty-league';
import * as LeagueCard from '~/app/org/[orgId]/_components/previous/league-card';
import { NearViewport } from '~/app/org/[orgId]/_components/previous/near-viewport';
import { StatisticsSkeleton } from '~/app/org/[orgId]/_components/previous/statistics-skeleton';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { useOrganizationId } from '~/hooks/useOrganizationId';
import { useSport } from '~/hooks/useSport';

interface Props {
  year: number;
}

export const LeagueCardList = ({ year }: Props) => {
  const sport = useSport();
  const { organizationId } = useOrganizationId();

  const { data } = useSuspenseQuery(
    leagueQueries.list({
      year,
      size: 50,
      sportType: sport,
      organizationId,
    }),
  );

  if (data.length === 0) return <EmptyLeague />;

  return (
    <div className="column gap-3 pb-5">
      {data.map((league) => (
        <LeagueCard.Root league={league} key={league.leagueId}>
          <LeagueCard.Header />

          <LeagueCard.Divider />

          <NearViewport fallback={<StatisticsSkeleton />}>
            <QueryErrorBoundary>
              <Suspense fallback={<StatisticsSkeleton />} clientOnly>
                <LeagueCard.Teams />

                <div className="column w-full gap-4">
                  <LeagueCard.Scorers limit={3} />
                  <LeagueCard.Statistics />
                </div>
              </Suspense>
            </QueryErrorBoundary>
          </NearViewport>
        </LeagueCard.Root>
      ))}
    </div>
  );
};
