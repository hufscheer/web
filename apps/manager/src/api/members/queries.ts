import { queryOptions, useQuery } from '@hcc/api-base';

import type { MemberInfoType } from './types';

import { fetcher } from '../fetcher';

export const memberQueries = {
  info: queryOptions({
    queryKey: ['members', 'info'],
    queryFn: () => fetcher.get<MemberInfoType>('members/info'),
  }),
};

export const useMemberInfo = () => useQuery(memberQueries.info);
