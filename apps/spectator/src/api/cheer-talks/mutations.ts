import { mutationOptions } from '@tanstack/react-query';

import type { CheerTalkType } from './types';

import { fetcher } from '../fetcher';

type CreateCheerTalkPayload = Pick<CheerTalkType, 'gameTeamId' | 'content'>;

const postCreateCheerTalk = (request: CreateCheerTalkPayload) => {
  return fetcher.post('cheer-talks', { json: request });
};

type CreateCheerTalkReportPayload = {
  cheerTalkId: number;
};

const postCreateCheerTalkReport = (request: CreateCheerTalkReportPayload) => {
  return fetcher.post('reports', { json: request });
};

export const cheerTalkMutations = {
  create: () => mutationOptions({ mutationFn: postCreateCheerTalk }),
  report: () => mutationOptions({ mutationFn: postCreateCheerTalkReport }),
};
