import type { Metadata } from 'next';

import { getQueryClient } from '@hcc/api-base';
import { LoadingRegion } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { redirect } from 'next/navigation';

import type { LeagueDetailType, LeagueTeamType } from '~/api';

import { leagueQueries } from '~/api';
import { parseSport } from '~/app/org/[orgId]/[sport]/_utils';
import { GameCardsSkeleton } from '~/app/org/[orgId]/_components/card-list-skeleton';
import { GameList } from '~/app/org/[orgId]/_components/leagues/game-list';
import { RoundFilter } from '~/app/org/[orgId]/_components/leagues/round-filter';
import { TeamFilter } from '~/app/org/[orgId]/_components/leagues/team-filter';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { Header } from '~/components/layout';
import { routes } from '~/constants/routes';

// 라운드와 팀 필터를 서버에서 searchParams 로 읽으므로 캐시하지 않고 요청마다 그린다(상위 layout 의 ISR 에서 뺀다)
export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{ round: string; teams: string; third_place_match: string }>;
  params: Promise<{ orgId: string; sport: string; id: string }>;
};

const Page = async ({ searchParams, params }: Props) => {
  const { orgId: _orgId, sport: slug, id: _id } = await params;
  const sport = parseSport(slug);
  const orgId = Number(_orgId);
  const id = Number(_id);

  if (!_id || Number.isNaN(id) || id <= 0) {
    redirect(routes.home({ orgId, sport }));
  }

  const league: LeagueDetailType = await getQueryClient().query(
    leagueQueries.detail({ leagueId: id }),
  );

  const { round: _round, teams: _teams, third_place_match: _thirdPlaceMatch } = await searchParams;
  // const round = Number(_round) || league.inProgressRound;
  const round = Number(_round) || league.maxRound;
  const thirdPlaceMatch = _thirdPlaceMatch === 'true';
  const teams: LeagueTeamType[] = await getQueryClient().query(
    leagueQueries.teams({
      leagueId: id,
      round,
      thirdPlaceMatch,
    }),
  );
  const selectedTeams = _teams ? _teams.split(',').map(Number).filter(Boolean) : [];

  return (
    <>
      <Header.Root
        left={<Header.Arrow />}
        center={<Header.LinkLogo sport={sport} orgId={orgId} />}
      />
      {league && round && (
        <RoundFilter league={league} round={round} thirdPlaceMatch={thirdPlaceMatch} />
      )}
      {teams && <TeamFilter teams={teams} selectedTeams={selectedTeams} />}
      <QueryErrorBoundary message="경기 목록을 불러오지 못했어요.">
        <Suspense
          clientOnly
          fallback={
            <LoadingRegion className="p-5">
              <GameCardsSkeleton />
            </LoadingRegion>
          }
        >
          <GameList
            leagueId={id}
            round={round}
            thirdPlaceMatch={thirdPlaceMatch}
            selectedTeams={selectedTeams}
          />
        </Suspense>
      </QueryErrorBoundary>
    </>
  );
};

export default Page;

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { orgId: _orgId, sport: slug, id: _id } = await params;
  const sport = parseSport(slug);
  const orgId = Number(_orgId);
  const id = Number(_id);

  if (!_id || Number.isNaN(id) || id <= 0) return {};

  const league: LeagueDetailType = await getQueryClient().query(
    leagueQueries.detail({ leagueId: id }),
  );
  const title = league ? league.name : '';
  const url = routes.league({ orgId, id, sport });

  return {
    title,
    openGraph: { title, url },
    twitter: { title },
  };
};
