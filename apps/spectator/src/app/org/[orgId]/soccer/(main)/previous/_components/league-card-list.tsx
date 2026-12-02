'use client';

import { ErrorBoundary, Suspense } from '@suspensive/react';

import type { SportType } from '~/api/types';

import { useSuspenseLeagues } from '~/api';
import { Skeleton } from '~/components/skeleton';
import { useOrganizationId } from '~/hooks/useOrganizationId';

import { EmptyLeague } from '../../../../_components/empty-league';
import * as LeagueCard from '../../../../_components/league-card/league-card';
import { SPORT_TYPE } from '../../../_constants';

interface Props {
  year: number;
}

export const LeagueCardList = ({ year }: Props) => {
  const sport: SportType = SPORT_TYPE;
  const { organizationId } = useOrganizationId();

  const { data } = useSuspenseLeagues({
    year,
    size: 50,
    sportType: sport,
    organizationId,
  });

  if (data.length === 0) return <EmptyLeague sport={sport} />;

  return (
    <div className="column gap-3 pb-5">
      {data.map((league) => (
        <LeagueCard.Root league={league} sportType={sport} key={league.leagueId}>
          <LeagueCard.Header />

          <LeagueCard.Divider />

          <LeagueCard.Body>
            <ErrorBoundary
              fallback={({ error }) => <LeagueCard.WinnersErrorFallback error={error} />}
            >
              <Suspense fallback={<Skeleton className="h-[41px] rounded-xl" />} clientOnly>
                <LeagueCard.Winners />
              </Suspense>
            </ErrorBoundary>

            <LeagueCard.Rank />

            <ErrorBoundary fallback={null}>
              <Suspense fallback={<Skeleton className="h-[67px] rounded-[10px]" />} clientOnly>
                <LeagueCard.Statistics />
              </Suspense>
            </ErrorBoundary>
          </LeagueCard.Body>
        </LeagueCard.Root>
      ))}
    </div>
  );
};
