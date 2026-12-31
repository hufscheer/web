'use client';

import { ErrorBoundary, Suspense } from '@suspensive/react';
import { usePrefetchQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { SportType, TeamUnitType } from '~/api';

import { teamQueries } from '~/api';
import { MatchHistory } from '~/app/org/[orgId]/_components/teams/match-history';
import { ScorersModal } from '~/app/org/[orgId]/_components/teams/score-modal';
import { TeamCard } from '~/app/org/[orgId]/_components/teams/team-card';
import { TeamFilter, useTeamUnits } from '~/app/org/[orgId]/_components/teams/team-filter';
import { SPORT_TYPE } from '~/app/org/[orgId]/basketball/_constants';
import { useOrganizationId } from '~/hooks/useOrganizationId';

import { EmptyTeam } from './empty-team';
import { ScoreList } from './score-list';

type ModalPayload = {
  teamName: string;
  teamId: number;
} | null;

export const TeamTab = () => {
  const { selected } = useTeamUnits();
  const { organizationId } = useOrganizationId();
  const [modal, setModal] = useState<ModalPayload>(null);

  const sport: SportType = SPORT_TYPE;

  // TeamFilter 가 쓸 소속 목록을 팀 목록과 함께 받는다
  usePrefetchQuery(teamQueries.units({ sportType: sport, organizationId }));
  const { data } = useSuspenseQuery(
    teamQueries.summary({
      units: selected as TeamUnitType[],
      sportType: sport,
      organizationId,
    }),
  );

  const filteredData = data.filter((team) => team.teamDetail.sportType === sport);

  const open = modal !== null;
  return (
    <>
      <div className="column flex-1">
        <TeamFilter sport={sport} />

        <div
          className={
            filteredData.length === 0 ? 'flex flex-1 flex-col px-5' : 'mb-5 column gap-3 px-5'
          }
        >
          {filteredData.length === 0 && <EmptyTeam />}
          {filteredData.map((team) => (
            <TeamCard key={team.teamDetail.teamId}>
              <TeamCard.Header team={team.teamDetail} />
              <TeamCard.Divider />

              <TeamCard.Content>
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() =>
                    setModal({
                      teamId: team.teamDetail.teamId,
                      teamName: team.teamDetail.name,
                    })
                  }
                >
                  <TeamCard.Section title="득점왕" icon="🙋‍♂️">
                    <ErrorBoundary fallback={null}>
                      <Suspense clientOnly>
                        <ScoreList scorers={team.teamDetail.topScorers} sport={sport} />
                      </Suspense>
                    </ErrorBoundary>
                  </TeamCard.Section>
                </button>
                <TeamCard.Section title="최근 경기" icon="💥">
                  <ErrorBoundary fallback={null}>
                    <Suspense clientOnly>
                      <MatchHistory
                        games={team.recentGames}
                        teamName={team.teamDetail.name}
                        sport={sport}
                      />
                    </Suspense>
                  </ErrorBoundary>
                </TeamCard.Section>
              </TeamCard.Content>
            </TeamCard>
          ))}
        </div>
      </div>

      {modal && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <ScorersModal
              open={open}
              onOpenChange={(next) => {
                if (!next) setModal(null);
              }}
              teamId={modal.teamId}
              teamName={modal.teamName}
              sport={sport}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
};
