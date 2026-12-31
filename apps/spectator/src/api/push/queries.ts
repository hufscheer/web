import { queryOptions, useQuery } from '@tanstack/react-query';

import type { PushFollowsPayload, PushFollowsType } from './types';

import { fetcher } from '../fetcher';

export const pushQueries = {
  follows: (payload: PushFollowsPayload) =>
    queryOptions({
      queryKey: ['push', 'follows', payload],
      queryFn: () => fetcher.get<PushFollowsType>(`push/devices/${payload.deviceKey}/follows`),
    }),
};

/** 등록된 기기가 없으면(`deviceKey` 가 null) 요청하지 않는다. */
export const usePushFollows = (deviceKey: string | null) =>
  useQuery({
    ...pushQueries.follows({ deviceKey: deviceKey ?? '' }),
    enabled: deviceKey !== null,
  });
