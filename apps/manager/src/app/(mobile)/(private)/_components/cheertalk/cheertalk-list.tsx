'use client';

import { Button, Spinner, toast } from '@hcc/ui';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';

import { type CheerTalkType, cheerTalkMutations } from '~/api';
import { AlertDialog } from '~/components/ui';

import CheerTalkCard from './cheertalk-card';

type CheerTalkListProps = {
  cheerTalks: CheerTalkType[];
  status: 'all' | 'reported' | 'blocked';
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
};

export const CheerTalkList = ({
  cheerTalks,
  status,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: CheerTalkListProps) => {
  const { mutate: block } = useMutation(cheerTalkMutations.block());
  const { mutate: unblock } = useMutation(cheerTalkMutations.unblock());
  const [lastAccessedAt, setLastAccessedAt] = useState<string>(new Date(0).toISOString());
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    const storageKey = 'cheerTalkLastAccessedAt';
    const storedTime = localStorage.getItem(storageKey);
    if (storedTime) {
      setLastAccessedAt(storedTime);
    }
    return () => {
      localStorage.setItem(storageKey, new Date().toISOString());
    };
  }, []);

  useEffect(() => {
    if (!sentinelRef.current || !onLoadMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          onLoadMoreRef.current?.();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore]);

  const handleHide = (cheerTalk: CheerTalkType) => {
    block(
      {
        leagueId: cheerTalk.leagueId,
        cheerTalkId: cheerTalk.cheerTalkId,
        gameId: cheerTalk.gameId,
      },
      {
        onSuccess: () => {
          toast.success('응원톡을 가렸어요');
        },
        onError: () => {
          toast.error('오류가 발생했습니다. 다시 시도해주세요.');
        },
      },
    );
  };

  const handleUnhide = (cheerTalk: CheerTalkType) => {
    unblock(
      {
        leagueId: cheerTalk.leagueId,
        cheerTalkId: cheerTalk.cheerTalkId,
        gameId: cheerTalk.gameId,
      },
      {
        onSuccess: () => {
          toast.success('응원톡을 복구했어요');
        },
        onError: () => {
          toast.error('오류가 발생했어요 다시 시도해주세요');
        },
      },
    );
  };

  const renderActions = (cheerTalk: CheerTalkType) => {
    switch (status) {
      case 'all':
        return (
          <Button
            className="flex-1"
            color="danger"
            variant="subtle"
            size="sm"
            onClick={() => handleHide(cheerTalk)}
          >
            채팅 가리기
          </Button>
        );
      case 'reported':
        return (
          <>
            <Button
              className="flex-1"
              color="danger"
              variant="subtle"
              size="sm"
              onClick={() => handleHide(cheerTalk)}
            >
              채팅 가리기
            </Button>
            <Button
              className="flex-1"
              color="primary"
              variant="subtle"
              size="sm"
              onClick={() => handleUnhide(cheerTalk)}
            >
              신고 취소하기
            </Button>
          </>
        );
      case 'blocked':
        return (
          <div className="flex-1 [&_button]:w-full">
            <AlertDialog
              title="해당 채팅 가리기를 해제할게요"
              description="가리기 해제 시 채팅이 응원톡에 노출됩니다."
              primaryTitle="해제"
              secondaryTitle="취소"
              onPrimaryClick={() => handleUnhide(cheerTalk)}
            >
              <Button className="w-full" color="primary" variant="subtle" size="sm">
                가리기 해제
              </Button>
            </AlertDialog>
          </div>
        );
      default:
        return null;
    }
  };

  const visibleCheerTalks =
    status === 'blocked' ? cheerTalks : cheerTalks.filter((t) => !t.isBlocked);

  return (
    <div className="flex flex-col gap-2">
      {visibleCheerTalks.map((cheerTalk) => (
        <div key={cheerTalk.cheerTalkId} className="flex flex-col gap-2">
          <CheerTalkCard cheerTalk={cheerTalk} lastAccessedAt={lastAccessedAt} />
          <div className="flex w-full items-center gap-2">{renderActions(cheerTalk)}</div>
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
