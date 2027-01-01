'use client';

import { ChevronForwardIcon, DeleteForeverIcon } from '@hcc/icons';
import { Spinner, Typography } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Fragment, useCallback, useDeferredValue, useState } from 'react';

import { playerQueries } from '~/api';
import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { routes } from '~/constants/routes';
import { useDebounce, useIntersectionObserver } from '~/hooks';

import { PlayerDeleteDialog } from './player-delete-dialog';

type Props = {
  edit: boolean;
};

const STUDENT_NUMBER_QUERY_REGEX = /^\d+$/;

export const PlayerList = ({ edit }: Props) => {
  const [query, setQuery] = useState<string>('');
  const debouncedQuery = useDebounce(query, 300);
  const searchQuery = debouncedQuery.trim();
  // 검색어가 바뀌어도 새 목록이 올 때까지 이전 목록을 둔다
  const deferredQuery = useDeferredValue(searchQuery);

  return (
    <Fragment>
      <Typography asChild>
        <input
          className="my-4 w-full rounded-lg border border-neutral-100 px-3 py-2.5"
          placeholder="선수 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="text"
        />
      </Typography>

      <QueryErrorBoundary message="선수 목록을 불러오지 못했어요.">
        <Suspense
          fallback={
            <div className="center p-5">
              <Spinner size="lg" color="neutral" />
            </div>
          }
          clientOnly
        >
          <PlayerItems
            searchQuery={deferredQuery}
            isStale={deferredQuery !== searchQuery}
            edit={edit}
          />
        </Suspense>
      </QueryErrorBoundary>
    </Fragment>
  );
};

interface PlayerItemsProps {
  searchQuery: string;
  isStale: boolean;
  edit: boolean;
}

const PlayerItems = ({ searchQuery, isStale, edit }: PlayerItemsProps) => {
  const isStudentNumberQuery = STUDENT_NUMBER_QUERY_REGEX.test(searchQuery);

  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(
    playerQueries.infinite({
      cursor: 0,
      size: 20,
      name: isStudentNumberQuery ? '' : searchQuery,
      studentNumber: isStudentNumberQuery ? searchQuery : '',
    }),
  );

  const handleIntersect = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const { ref: sentinelRef } = useIntersectionObserver<HTMLDivElement>(handleIntersect, {
    threshold: 0.1,
  });

  return (
    <div
      className={`column h-full gap-3 overflow-y-auto pb-[92px] transition-opacity delay-150 ${isStale ? 'opacity-50' : ''}`}
      aria-busy={isStale}
    >
      {data.map((player) => (
        <div
          key={player.playerId}
          className="row-between rounded-lg border border-neutral-100 px-4 py-3"
        >
          <div className="column gap-1.5">
            <Typography weight="medium" lineHeight="none">
              {player.name} ({player.studentNumber})
            </Typography>
            {player.teams && player.teams.length > 0 && (
              <Typography
                color="var(--color-neutral-500)"
                fontSize={12}
                weight="medium"
                lineHeight="none"
              >
                {player.teams.map((team) => team.name).join(', ')}
              </Typography>
            )}
          </div>

          {edit ? (
            <PlayerDeleteDialog id={player.playerId}>
              <span className="cursor-pointer text-[var(--color-danger-600)]">
                <DeleteForeverIcon size={24} />
              </span>
            </PlayerDeleteDialog>
          ) : (
            <Link className="center" href={`/${routes.players}/${player.playerId}`}>
              <ChevronForwardIcon size={24} />
            </Link>
          )}
        </div>
      ))}

      {(hasNextPage || isFetchingNextPage) && (
        <div ref={sentinelRef} className="flex justify-center py-2">
          {isFetchingNextPage && <Spinner size="sm" color="neutral" />}
        </div>
      )}
    </div>
  );
};
