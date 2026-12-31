import { queryOptions, useQuery } from '@tanstack/react-query';

import type { MemberInfoType } from './types';

import { fetcher } from '../fetcher';

export const memberQueries = {
  info: queryOptions({
    queryKey: ['members', 'info'],
    queryFn: () => fetcher.get<MemberInfoType>('members/info'),
  }),
};

export const useMemberInfo = () => useQuery(memberQueries.info);
