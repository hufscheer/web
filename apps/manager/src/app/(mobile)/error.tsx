'use client';

import { NetworkError } from '@hcc/api-base';
import { Button, tokens, Typography } from '@hcc/ui';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

type Props = {
  error: Error;
  reset: () => void;
};

/** 영역별 QueryErrorBoundary 가 잡지 못한 오류의 마지막 화면이다 */
const ErrorPage = ({ error, reset }: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    // useQueryErrorResetBoundary 의 초기화 표시는 다른 컴포넌트가 먼저 지울 수 있어, 실패한 조회를 직접 초기화한다
    void queryClient.resetQueries({
      predicate: ({ state }) => state.status === 'error' && state.data === undefined,
    });
    startTransition(() => {
      // 서버에서 난 오류는 서버에서 다시 그려야 풀린다
      router.refresh();
      reset();
    });
  };

  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center"
      role="alert"
    >
      <div className="column gap-2">
        <Typography fontSize={18} weight="semibold">
          화면을 불러오지 못했어요
        </Typography>
        <Typography className="break-keep" color={tokens.color.neutral[500]} fontSize={14}>
          {error instanceof NetworkError
            ? '인터넷 연결을 확인하고 다시 시도해 주세요.'
            : '잠시 후 다시 시도해 주세요.'}
        </Typography>
      </div>

      <div className="flex gap-2">
        <Button render={<Link href="/" />} size="md" color="black" variant="subtle">
          홈으로 이동
        </Button>
        <Button size="md" color="primary" loading={isPending} onClick={handleRetry}>
          다시 시도
        </Button>
      </div>
    </div>
  );
};

export default ErrorPage;
