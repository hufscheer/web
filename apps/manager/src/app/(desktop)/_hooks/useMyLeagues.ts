import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { leagueQueries } from '~/api';
import { toManagerLeague } from '~/app/(desktop)/_utils/convert';

export const useMyLeagues = () => {
  const { data } = useQuery(leagueQueries.league);
  return useMemo(() => (data ?? []).map(toManagerLeague), [data]);
};

export const useSuspenseMyLeagues = () => {
  const { data } = useSuspenseQuery(leagueQueries.league);
  return useMemo(() => data.map(toManagerLeague), [data]);
};
