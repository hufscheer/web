'use client';

import { QueryClientProvider as BaseQueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { type PropsWithChildren } from 'react';

import { getQueryClient } from './queryClient';

export const QueryClientProvider = ({ children }: PropsWithChildren) => (
  // useState 로 만들면 첫 렌더링이 중단될 때 클라이언트를 버리고 새로 만든다
  <BaseQueryClientProvider client={getQueryClient()}>
    {children}
    <ReactQueryDevtools initialIsOpen={false} />
  </BaseQueryClientProvider>
);
