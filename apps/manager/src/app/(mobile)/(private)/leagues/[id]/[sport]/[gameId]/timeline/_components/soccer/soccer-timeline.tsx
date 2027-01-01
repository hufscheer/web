'use client';

import { tokens, Typography } from '@hcc/ui';
import { useSuspenseQueries } from '@tanstack/react-query';
import { Fragment } from 'react';

import { gameQueries } from '~/api';
import { PROGRESS_LABEL } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/progress-label';
import { TextRecord } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/text-record';
import { useTimelineDeleteMode } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/timeline-delete-context';

import { SoccerEventRecord } from './soccer-event-record';

type Props = {
  gameId: number;
};

export const SoccerTimeline = ({ gameId }: Props) => {
  const { isDeleteMode } = useTimelineDeleteMode();
  const [{ data: game }, { data }] = useSuspenseQueries({
    queries: [gameQueries.detail({ gameId }), gameQueries.timeline({ gameId })],
  });
  const { timelines } = data;
  if (timelines.length === 0)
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

  const homeTeamId: number = game.gameTeams?.[0]?.gameTeamId;

  return (
    <div className={isDeleteMode ? 'bg-white px-5 py-5' : 'bg-white py-5'}>
      {game.state === 'FINISHED' && (
        <Fragment>
          <TextRecord className="pt-0">
            경기 결과 - {game.gameTeams[0].score}:{game.gameTeams[1].score}
            {game.isPkTaken && ` (${game.gameTeams[0].pkScore}:${game.gameTeams[1].pkScore})`}
          </TextRecord>
        </Fragment>
      )}

      {timelines.map((timeline) => (
        <div key={timeline.gameQuarter.key}>
          <Fragment key={timeline.gameQuarter.key}>
            {timeline.records.map((record) => {
              if (record.progressRecord?.gameProgressType) {
                if (timeline.gameQuarter.key === 'POST_GAME') return null;

                return (
                  <TextRecord
                    key={record.recordId}
                    showDividerLine
                    deleteRecord={{ gameId, record }}
                  >
                    {record.progressRecord.gameProgressType === 'GAME_END'
                      ? '경기가 종료되었습니다.'
                      : `${timeline.gameQuarter.label}이(가) ${PROGRESS_LABEL[record.progressRecord.gameProgressType]}되었습니다.`}
                  </TextRecord>
                );
              }

              if (
                record.type !== 'SCORE' &&
                record.type !== 'SOCCER_REPLACEMENT' &&
                record.type !== 'PK' &&
                record.type !== 'WARNING_CARD' &&
                record.type !== 'OWN_GOAL'
              ) {
                return null;
              }

              return (
                <SoccerEventRecord
                  key={record.recordId}
                  record={record}
                  homeTeamId={homeTeamId}
                  gameId={gameId}
                />
              );
            })}
          </Fragment>
        </div>
      ))}
    </div>
  );
};
