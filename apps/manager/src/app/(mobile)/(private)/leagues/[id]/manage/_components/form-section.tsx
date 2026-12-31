'use client';

import { toast } from '@hcc/ui';
import { useMutation, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { type LeagueFormType, leagueQueries, leagueMutations } from '~/api';
import { LeagueForm } from '~/app/(mobile)/(private)/leagues/[id]/_components/league-form';

export const LeagueEditContainer = ({ leagueId }: { leagueId: number }) => {
  const router = useRouter();

  const { data: league } = useSuspenseQuery(leagueQueries.detail({ leagueId }));
  const { data: teams } = useQuery(leagueQueries.teams({ leagueId }));
  const { mutateAsync: saveLeague } = useMutation(leagueMutations.batch());
  const { mutateAsync: updateLeague } = useMutation(leagueMutations.update());
  const { mutateAsync: updateLeagueTeams } = useMutation(leagueMutations.addTeams());
  const { mutateAsync: deleteLeagueTeams } = useMutation(leagueMutations.deleteTeams());

  const handleUpdate = async (data: LeagueFormType) => {
    if (!teams) return;

    try {
      const existingTeams = teams;
      const existingTeamIds = new Set(existingTeams.map((t) => t.teamId));
      const submittedTeamIds = new Set(data.teamIds);
      const newTeamIds = data.teamIds.filter((id) => !existingTeamIds.has(id));
      const removedTeamIds = existingTeams
        .map((t) => t.teamId)
        .filter((id) => !submittedTeamIds.has(id));

      await saveLeague(async () => {
        await Promise.all([
          updateLeague({ leagueId, ...data }),
          ...(newTeamIds.length > 0 ? [updateLeagueTeams({ leagueId, teamIds: newTeamIds })] : []),
          ...(removedTeamIds.length > 0
            ? [deleteLeagueTeams({ leagueId, teamIds: removedTeamIds })]
            : []),
        ]);
      });
      toast.success('대회 정보가 수정되었어요');
      router.push(`/leagues/${leagueId}`);
    } catch (_error) {
      toast.error('대회 수정에 실패했어요');
    }
  };

  return (
    <LeagueForm
      initialData={league}
      initialTeams={teams?.map((t) => ({
        teamId: t.teamId,
        teamName: t.teamName,
        affiliationName: '',
      }))}
      onSubmit={handleUpdate}
    />
  );
};
