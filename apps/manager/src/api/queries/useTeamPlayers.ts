import { useQuery } from '@hcc/api-base';

import { queryKeys } from '../queryKey';

/** 고른 팀이 없으면(`teamId` 가 null) 요청하지 않는다. */
export const useTeamPlayers = (teamId: number | null) =>
  useQuery({ ...queryKeys.teams.teamplayers({ id: teamId ?? 0 }), enabled: teamId !== null });
