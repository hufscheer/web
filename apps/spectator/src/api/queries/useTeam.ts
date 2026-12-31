import { getQueryClient, useQuery, useQueryClient } from '@hcc/api-base';

import type { TeamDetailPayload, TeamSummaryType } from '../types';

import { queryKeys } from '../queryKey';

export const useTeamWithSummaryPlaceholder = (payload: TeamDetailPayload) => {
  const queryClient = useQueryClient();

  return useQuery({
    ...queryKeys.teams.detail(payload),
    placeholderData: () =>
      queryClient
        .getQueriesData<TeamSummaryType[]>({ queryKey: queryKeys.teams.allSummary })
        .flatMap(([, summaries]) => summaries ?? [])
        .find((summary) => summary.teamDetail.teamId === payload.id)?.teamDetail,
    throwOnError: true,
  });
};

export const fetchTeam = (payload: TeamDetailPayload) =>
  getQueryClient().query(queryKeys.teams.detail(payload));
