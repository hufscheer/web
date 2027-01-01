'use client';

import { tokens, Typography } from '@hcc/ui';
import { useSuspenseQueries } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { gameQueries } from '~/api';
import { getProgressSemantics } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/_utils';
import { TextRecord } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/text-record';
import { useTimelineDeleteMode } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/timeline-delete-context';

import { BasketballEventRecord } from './basketball-event-record';

type Props = {
  gameId: number;
};

export const BasketballTimeline = ({ gameId }: Props) => {
  const { isDeleteMode } = useTimelineDeleteMode();
  const [{ data: game }, { data }] = useSuspenseQueries({
    queries: [gameQueries.detail({ gameId }), gameQueries.timeline({ gameId })],
  });
  const { timelines } = data;

  const visibleQuarters = timelines.filter((t) => t.gameQuarter.key !== 'PRE_GAME');
  const [activeQuarterKey, setActiveQuarterKey] = useState<string>(
    visibleQuarters[0]?.gameQuarter.key ?? '',
  );

  if (timelines.length === 0) {
    return (
      <Typography
        className="p-5 text-center"
        color={tokens.color.neutral[500]}
        fontSize={14}
        weight="medium"
      >
        경기가 시작한 뒤 시간 순으로 타임라인이 업데이트됩니다.
      </Typography>
    );
  }

  const homeTeamId = game.gameTeams?.[0]?.gameTeamId;
  const activeTimeline = visibleQuarters.find((t) => t.gameQuarter.key === activeQuarterKey);

  // 쿼터별 점수 계산 (가장 최신 득점 이벤트의 snapshot 사용)
  const getQuarterScores = (quarterKey: string): [number, number] | null => {
    const quarter = timelines.find((t) => t.gameQuarter.key === quarterKey);
    if (!quarter) return null;

    let latestScoreRecord: (typeof quarter.records)[number] | undefined;
    for (const record of quarter.records) {
      if (record.type !== 'SCORE') continue;

      if (
        !latestScoreRecord ||
        record.recordedAt > latestScoreRecord.recordedAt ||
        (record.recordedAt === latestScoreRecord.recordedAt &&
          record.recordId > latestScoreRecord.recordId)
      ) {
        latestScoreRecord = record;
      }
    }

    const snapshot = latestScoreRecord?.scoreRecord?.snapshot;
    if (!snapshot || snapshot.length < 2) return [0, 0];

    return [snapshot[0]?.score ?? 0, snapshot[1]?.score ?? 0];
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* 쿼터 탭 */}
      <div className="flex border-b border-neutral-100">
        {visibleQuarters.map((timeline) => {
          const isActive = timeline.gameQuarter.key === activeQuarterKey;
          const scores = getQuarterScores(timeline.gameQuarter.key);
          return (
            <button
              key={timeline.gameQuarter.key}
              type="button"
              className={twMerge(
                'flex flex-1 flex-col items-center gap-0.5 px-2 py-3 text-sm font-medium transition-colors',
                isActive
                  ? 'border-b-2 border-black text-black'
                  : 'border-b-2 border-transparent text-neutral-400',
              )}
              onClick={() => setActiveQuarterKey(timeline.gameQuarter.key)}
            >
              <span>{timeline.gameQuarter.label}</span>
              {scores && (
                <span className="text-xs text-neutral-400">
                  {scores[0]}-{scores[1]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 선택된 쿼터 이벤트 */}
      <div className={twMerge('flex-1 overflow-y-auto bg-white py-5', isDeleteMode && 'px-5')}>
        {game.state === 'FINISHED' &&
          activeTimeline?.gameQuarter.key === visibleQuarters.at(-1)?.gameQuarter.key && (
            <Fragment>
              <TextRecord className="pt-0">
                경기 결과 - {game.gameTeams[0].score}:{game.gameTeams[1].score}
              </TextRecord>
            </Fragment>
          )}

        {!activeTimeline || activeTimeline.records.length === 0 ? (
          <Typography
            className="p-5 text-center"
            color={tokens.color.neutral[500]}
            fontSize={14}
            weight="medium"
          >
            이 쿼터에 기록된 이벤트가 없습니다.
          </Typography>
        ) : (
          activeTimeline.records.map((record) => {
            if (record.type === 'GAME_PROGRESS') {
              if (activeTimeline.gameQuarter.key === 'POST_GAME') return null;
              return (
                <TextRecord key={record.recordId} showDividerLine>
                  {record.progressRecord.gameProgressType === 'GAME_END'
                    ? '경기가 종료되었습니다.'
                    : `${activeTimeline.gameQuarter.label}이(가) ${getProgressSemantics(record.progressRecord.gameProgressType)}되었습니다.`}
                </TextRecord>
              );
            }
            if (
              record.type === 'SCORE' ||
              record.type === 'BASKETBALL_REPLACEMENT' ||
              record.type === 'WARNING_CARD' ||
              record.type === 'FOUL'
            ) {
              return (
                <BasketballEventRecord
                  key={record.recordId}
                  record={record}
                  homeTeamId={homeTeamId}
                  gameId={gameId}
                />
              );
            }
          })
        )}
      </div>
    </div>
  );
};
