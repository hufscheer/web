import { environmentManager, QueryClient } from '@tanstack/react-query';
import { cache } from 'react';

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        refetchInterval: false,
        staleTime: 1000 * 60,
        retry: 0,
      },
    },
  });

const getServerQueryClient = cache(makeQueryClient);

let browserQueryClient: QueryClient | undefined;

/** 서버에서는 요청마다 하나, 브라우저에서는 탭 전체에서 하나를 쓴다. */
export const getQueryClient = () => {
  if (environmentManager.isServer()) return getServerQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
};
