'use client';

import { CloseIcon } from '@hcc/icons';
import { Modal } from '@hcc/ui';
import { ErrorBoundary, Suspense } from '@suspensive/react';

import type { SportType } from '~/api/types';

import { useSuspenseLeagueTopAssists, useSuspenseLeagueTopScorers } from '~/api';
import { Skeleton } from '~/components/skeleton';
import { cn } from '~/utils/cn';
import { getSportEmoji } from '~/utils/sport-route';

import { EMPTY_RECORD_MESSAGE, formatAdmissionYear, LOAD_ERROR_MESSAGE } from './utils';

const MAX_RANK_ROWS = 5;
const HIGHLIGHT_RANKING = 3;

interface LeagueRankModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leagueId: number;
  leagueName: string;
  sportType: SportType;
}

export const LeagueRankModal = ({
  open,
  onOpenChange,
  leagueId,
  leagueName,
  sportType,
}: LeagueRankModalProps) => {
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Content className="max-h-[calc(100dvh-64px)] w-[min(340px,calc(100vw-32px))] overflow-y-auto rounded-[20px] bg-white px-3.5 pt-11 pb-4">
        <Modal.Close asChild>
          <button
            type="button"
            aria-label="닫기"
            className="center absolute top-3 right-3 h-8 w-8 rounded-full text-greyscale-300 hover:bg-greyscale-25"
          >
            <CloseIcon size={12} />
          </button>
        </Modal.Close>
        <Modal.Title className="sr-only">{leagueName} 득점왕·도움왕 순위</Modal.Title>
        <Modal.Description className="sr-only">
          {leagueName}의 득점왕과 도움왕 순위입니다. 각 부문 최대 {MAX_RANK_ROWS}명까지 표시됩니다.
        </Modal.Description>

        <section className="column gap-3">
          <RankTitle title={`${leagueName} 득점왕`} emoji={getSportEmoji(sportType)} />
          <RankTableBoundary>
            <TopScorersTable leagueId={leagueId} />
          </RankTableBoundary>
        </section>

        <hr className="my-5 h-px w-full border-none bg-greyscale-50" />

        <section className="column gap-3">
          <RankTitle title={`${leagueName} 도움왕`} emoji="🤝" />
          <RankTableBoundary>
            <TopAssistsTable leagueId={leagueId} />
          </RankTableBoundary>
        </section>

        <div className="mt-4 text-center text-[9px] text-greyscale-300">
          <p>* 득점왕·도움왕 순위는 최대 {MAX_RANK_ROWS}명까지 표시됩니다.</p>
          <p>** 모든 통계 기록은 경기가 종료될 때마다 업데이트 됩니다.</p>
        </div>
      </Modal.Content>
    </Modal>
  );
};

/* -------------------------------------------------------------------------------------------------
 * Tables
 * -----------------------------------------------------------------------------------------------*/

const TopScorersTable = ({ leagueId }: { leagueId: number }) => {
  const { data } = useSuspenseLeagueTopScorers({ leagueId });

  return (
    <RankTable
      valueLabel="득점"
      rows={data.map((scorer) => ({
        playerId: scorer.playerId,
        ranking: scorer.ranking,
        admissionYear: scorer.admissionYear,
        playerName: scorer.playerName,
        value: scorer.goalCount,
      }))}
    />
  );
};

const TopAssistsTable = ({ leagueId }: { leagueId: number }) => {
  const { data } = useSuspenseLeagueTopAssists({ leagueId });

  return (
    <RankTable
      valueLabel="도움"
      rows={data.map((assister) => ({
        playerId: assister.playerId,
        ranking: assister.ranking,
        admissionYear: assister.admissionYear,
        playerName: assister.playerName,
        value: assister.assistCount,
      }))}
    />
  );
};

/* -------------------------------------------------------------------------------------------------
 * Presentational
 * -----------------------------------------------------------------------------------------------*/

const RankTitle = ({ title, emoji }: { title: string; emoji: string }) => (
  <h2 className="center h-10 gap-1 rounded-lg bg-greyscale-25 px-3 text-sm font-semibold text-greyscale-500">
    <span className="truncate">{title}</span>
    <span className="shrink-0 text-[15px]" aria-hidden>
      {emoji}
    </span>
  </h2>
);

interface RankRow {
  playerId: number;
  ranking: number;
  admissionYear: number | string | null;
  playerName: string;
  value: number;
}

const RankTable = ({ rows, valueLabel }: { rows: RankRow[]; valueLabel: string }) => {
  const visibleRows = rows.slice(0, MAX_RANK_ROWS);

  return (
    <div className="overflow-hidden rounded-2xl border border-greyscale-50">
      <table className="w-full table-fixed border-collapse text-center">
        <colgroup>
          <col className="w-[22%]" />
          <col className="w-[22%]" />
          <col className="w-[34%]" />
          <col className="w-[22%]" />
        </colgroup>
        <thead>
          <tr className="h-[26px] text-[10px] text-(--color-primary-600) [&>th]:font-semibold">
            <th scope="col">순위</th>
            <th scope="col">학번</th>
            <th scope="col">이름</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.length === 0 ? (
            <tr className="border-t border-greyscale-50">
              <td colSpan={4} className="py-8 text-xs text-greyscale-300">
                {EMPTY_RECORD_MESSAGE}
              </td>
            </tr>
          ) : (
            visibleRows.map((row) => {
              const isHighlighted = row.ranking <= HIGHLIGHT_RANKING;
              return (
                <tr
                  key={row.playerId}
                  className={cn(
                    'h-[30px] border-t border-greyscale-50 text-[11px] text-greyscale-500',
                    isHighlighted ? 'bg-greyscale-25 font-semibold' : 'font-normal',
                  )}
                >
                  <td className={cn(isHighlighted && 'text-xs')}>{row.ranking}</td>
                  <td>{formatAdmissionYear(row.admissionYear)}</td>
                  <td className="truncate px-1">{row.playerName}</td>
                  <td>{row.value}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

const RankTableBoundary = ({ children }: { children: React.ReactNode }) => (
  <ErrorBoundary
    fallback={() => (
      <p className="rounded-2xl border border-greyscale-50 py-8 text-center text-xs text-greyscale-300">
        {LOAD_ERROR_MESSAGE}
      </p>
    )}
  >
    <Suspense fallback={<Skeleton className="h-[176px] rounded-2xl" />} clientOnly>
      {children}
    </Suspense>
  </ErrorBoundary>
);
