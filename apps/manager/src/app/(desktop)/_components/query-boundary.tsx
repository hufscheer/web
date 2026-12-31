'use client';

import type { ReactNode } from 'react';

import { ErrorBoundary, Suspense } from '@suspensive/react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';

import { ErrorState } from './error-state';
import { PageSkeleton } from './skeleton';

type Props = {
  children: ReactNode;
  fallback?: ReactNode;
  resetKeys?: unknown[];
};

export const QueryBoundary = ({ children, fallback = <PageSkeleton />, resetKeys }: Props) => (
  <QueryErrorResetBoundary>
    {({ reset }) => (
      <ErrorBoundary
        onReset={reset}
        resetKeys={resetKeys}
        fallback={(props) => <ErrorState error={props.error} onRetry={props.reset} />}
      >
        <Suspense clientOnly fallback={fallback}>
          {children}
        </Suspense>
      </ErrorBoundary>
    )}
  </QueryErrorResetBoundary>
);
