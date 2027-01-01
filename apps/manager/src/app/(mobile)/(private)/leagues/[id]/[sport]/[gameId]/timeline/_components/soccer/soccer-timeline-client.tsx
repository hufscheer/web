'use client';

import { lazy } from 'react';

import { TimelineSheetContainer } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/timeline-sheet-container';
import {
  type TimelineSheetRegistry,
  useTimelineSheet,
} from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/use-timeline-sheet';

import { SoccerBottomButton } from './soccer-bottom-button';
import { SoccerTimeline } from './soccer-timeline';

const SOCCER_SHEETS = {
  addScore: {
    title: '득점 추가',
    Component: lazy(() => import('./sheets/add-score/AddScoreSheet')),
  },
  changeStatus: {
    title: '상태 변경',
    Component: lazy(
      () =>
        import('~/app/(mobile)/(private)/leagues/[id]/_components/timeline/sheets/status-change/StatusChangeSheet'),
    ),
  },
  substitute: {
    title: '교체 추가',
    Component: lazy(() => import('./sheets/substitute/SubstituteSheet')),
  },
  warning: {
    title: '경고 추가',
    Component: lazy(() => import('./sheets/warning/WarningSheet')),
  },
} satisfies TimelineSheetRegistry<'addScore' | 'changeStatus' | 'substitute' | 'warning'>;

export function SoccerTimelineClient({ leagueId, gameId }: { leagueId: number; gameId: number }) {
  const sheet = useTimelineSheet(SOCCER_SHEETS);
  const ActiveSheet = sheet.active?.Component;

  return (
    <>
      <div className="flex h-full flex-col justify-between bg-white">
        <SoccerTimeline gameId={gameId} />
        <SoccerBottomButton leagueId={leagueId} gameId={gameId} onOpen={sheet.open} />
      </div>
      <TimelineSheetContainer
        open={sheet.isOpen}
        onOpenChange={sheet.close}
        title={sheet.active?.title}
      >
        {ActiveSheet && <ActiveSheet leagueId={leagueId} gameId={gameId} onClose={sheet.close} />}
      </TimelineSheetContainer>
    </>
  );
}
