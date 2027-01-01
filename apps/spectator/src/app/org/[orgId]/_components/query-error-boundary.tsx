'use client';

import { HTTPError, NetworkError } from '@hcc/api-base';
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
        fallback={(props) => (
          <ErrorMessage error={props.error} message={message} onRetry={props.reset} />
        )}
      >
        {children}
      </ErrorBoundary>
    )}
  </QueryErrorResetBoundary>
);

interface ErrorMessageProps {
  error: Error;
  message?: string;
  onRetry: () => void;
}

const ErrorMessage = ({
  error,
  message = '정보를 불러오지 못했어요.',
  onRetry,
}: ErrorMessageProps) => {
  const [isPending, startTransition] = useTransition();
  // 없는 정보는 다시 받아도 없다
  const isNotFound = error instanceof HTTPError && error.response.status === 404;

  return (
    <div className="column items-center gap-3 p-5" role="alert">
      <Typography
        className="text-center text-balance break-keep"
        color={tokens.color.neutral[500]}
        fontSize={14}
        weight="medium"
      >
        {isNotFound ? '요청한 정보를 찾을 수 없어요.' : message}
        {error instanceof NetworkError && ' 인터넷 연결을 확인해 주세요.'}
      </Typography>
      {!isNotFound && (
        <Button
          size="sm"
          color="black"
          variant="subtle"
          loading={isPending}
          onClick={() => startTransition(onRetry)}
        >
          다시 시도
        </Button>
      )}
    </div>
  );
};
