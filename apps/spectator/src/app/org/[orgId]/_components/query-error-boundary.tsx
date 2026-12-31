'use client';

import { Button, tokens, Typography } from '@hcc/ui';
import { ErrorBoundary } from '@suspensive/react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { type PropsWithChildren, useTransition } from 'react';

interface QueryErrorBoundaryProps extends PropsWithChildren {
  message?: string;
}

/** 조회가 실패하면 이 영역에만 안내와 재시도 버튼을 보여 준다. */
export const QueryErrorBoundary = ({ message, children }: QueryErrorBoundaryProps) => (
  <QueryErrorResetBoundary>
    {({ reset }) => (
      <ErrorBoundary
        onReset={reset}
        fallback={(props) => <ErrorMessage message={message} onRetry={props.reset} />}
      >
        {children}
      </ErrorBoundary>
    )}
  </QueryErrorResetBoundary>
);

interface ErrorMessageProps {
  message?: string;
  onRetry: () => void;
}

const ErrorMessage = ({
  message = '정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
  onRetry,
}: ErrorMessageProps) => {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="column items-center gap-3 p-5" role="alert">
      <Typography
        className="text-center text-balance break-keep"
        color={tokens.color.neutral[500]}
        fontSize={14}
        weight="medium"
      >
        {message}
      </Typography>
      <Button
        size="sm"
        color="black"
        variant="subtle"
        loading={isPending}
        onClick={() => startTransition(onRetry)}
      >
        다시 시도
      </Button>
    </div>
  );
};
