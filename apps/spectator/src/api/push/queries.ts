import { queryOptions } from '@tanstack/react-query';

import type { PushFollowsPayload, PushFollowsType } from './types';

import { fetcher } from '../fetcher';

export const pushQueries = {
  follows: (payload: PushFollowsPayload) =>
    queryOptions({
      queryKey: ['push', 'follows', payload],
      queryFn: () => fetcher.get<PushFollowsType>(`push/devices/${payload.deviceKey}/follows`),
    }),
};
