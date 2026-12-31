import type { ReactNode } from 'react';

import { LoadingRegion, Skeleton } from '@hcc/ui';

import { StatisticsSkeleton } from './previous/statistics-skeleton';

// 카드 높이는 실제 카드와 같게 둔다. 다르면 응답이 왔을 때 아래 내용이 밀린다

const CARDS = [1, 2, 3, 4];

const Divider = () => <hr className="h-px w-full border-none bg-neutral-100" />;

export const FilterSkeleton = () => (
  <div className="flex gap-2 overflow-hidden px-5 py-3">
    <Skeleton className="h-8 w-14 shrink-0" />
    <Skeleton className="h-8 w-28 shrink-0" />
    <Skeleton className="h-8 w-20 shrink-0" />
    <Skeleton className="h-8 w-24 shrink-0" />
  </div>
);

/* ----- 경기 ----- */

const GameTeamSkeleton = () => (
  <div className="center-y flex-1 justify-between">
    <div className="center-y gap-2">
      <Skeleton className="h-7 w-7 rounded-full p-0" />
      <Skeleton className="h-5 w-28 p-0" />
    </div>
    <Skeleton className="h-5 w-5 p-0" />
  </div>
);

export const GameCardSkeleton = () => (
  <div className="column gap-4 p-2">
    <div className="row-between">
      <Skeleton className="h-4 w-28 p-0" />
      <Skeleton className="h-6 w-16 p-0" />
    </div>

    <div className="flex gap-4">
      <div className="column flex-1 gap-2">
        <GameTeamSkeleton />
        <GameTeamSkeleton />
      </div>

      <div className="w-px bg-neutral-100" />

      <div className="column center-y gap-2 self-center pt-2">
        <Skeleton className="h-7 w-12 p-0" />
        <Skeleton className="h-7 w-12 p-0" />
      </div>
    </div>
  </div>
);

export const GameCardsSkeleton = () => (
  <div className="column gap-3">
    {CARDS.map((i) => (
      <GameCardSkeleton key={i} />
    ))}
  </div>
);

/* ----- 팀, 지난 대회 ----- */

const CardFrame = ({ header, children }: { header: ReactNode; children: ReactNode }) => (
  <div className="column gap-3 rounded-lg border border-gray-100 p-4">
    {header}
    <Divider />
    {children}
  </div>
);

const TeamRecordSkeleton = () => (
  <div className="column h-[101px] justify-between py-0.5">
    <Skeleton className="h-4 w-16 p-0" />
    <Skeleton className="h-4 p-0" />
    <Skeleton className="h-4 p-0" />
    <Skeleton className="h-4 p-0" />
  </div>
);

export const TeamListSkeleton = () => (
  <LoadingRegion>
    <FilterSkeleton />
    <div className="column gap-3 px-5">
      {CARDS.map((i) => (
        <CardFrame
          key={i}
          header={
            <div className="center-y gap-2">
              <Skeleton className="size-8 rounded-full p-0" />
              <Skeleton className="h-5 w-32 p-0" />
            </div>
          }
        >
          <div className="grid grid-cols-2 gap-5">
            <TeamRecordSkeleton />
            <TeamRecordSkeleton />
          </div>
        </CardFrame>
      ))}
    </div>
  </LoadingRegion>
);

export const LeagueListSkeleton = () => (
  <LoadingRegion className="column gap-3">
    {CARDS.map((i) => (
      <CardFrame
        key={i}
        header={
          <div className="center-y h-6">
            <Skeleton className="h-5 w-40 p-0" />
          </div>
        }
      >
        <StatisticsSkeleton />
      </CardFrame>
    ))}
  </LoadingRegion>
);
