'use client';

import { useSuspenseQueries } from '@tanstack/react-query';

import { teamQueries } from '~/api';
import { PageHeader } from '~/app/(desktop)/_components/layout/page-header';
import { routes } from '~/app/(desktop)/_constants/routes';
import { TeamForm } from '~/app/(desktop)/desktop/(private)/teams/_components/team-form';
import { SPORTS } from '~/constants/sports';
import { useSport } from '~/hooks/useSport';

import { TeamDeleteButton } from './team-delete-button';

export const TeamEdit = ({ teamId }: { teamId: number }) => {
  const sport = useSport();
  const [{ data: team }, { data: units }] = useSuspenseQueries({
    queries: [teamQueries.detail({ id: teamId }), teamQueries.units({ sportType: sport })],
  });

  return (
    <div className="flex flex-col">
      <PageHeader
        title={team.name}
        breadcrumb={['팀 관리', { label: SPORTS[sport].label, href: routes.teams(sport) }]}
        description={`${team.winCount}승 ${team.drawCount}무 ${team.loseCount}패`}
        actions={
          <TeamDeleteButton teamId={team.teamId} teamName={team.name} sport={team.sportType} />
        }
      />
      <div className="p-6">
        <TeamForm
          sport={team.sportType}
          units={units}
          teamId={team.teamId}
          initial={{
            name: team.name,
            unit: team.unit,
            teamColor: team.teamColor ?? '',
            logoImageUrl: team.logoImageUrl ?? '',
            teamPlayers: (team.teamPlayers ?? []).map((player) => ({
              teamPlayerId: player.teamPlayerId,
              playerId: player.playerId,
              name: player.name ?? '',
              studentNumber: player.studentNumber ?? '',
              jerseyNumber: player.jerseyNumber ?? 0,
            })),
          }}
        />
      </div>
    </div>
  );
};
