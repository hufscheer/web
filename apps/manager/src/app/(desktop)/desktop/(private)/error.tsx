'use client';

import { useQueryErrorResetBoundary } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { ErrorState } from '~/app/(desktop)/_components/error-state';

type Props = {
  error: Error & { digest?: string };
  reset: () => void;
};

const ErrorPage = ({ error, reset }: Props) => {
  const router = useRouter();
  const { reset: resetQueries } = useQueryErrorResetBoundary();

  const handleRetry = () => {
    resetQueries();
    router.refresh();
    reset();
  };

  return <ErrorState error={error} onRetry={handleRetry} />;
};

export default ErrorPage;
