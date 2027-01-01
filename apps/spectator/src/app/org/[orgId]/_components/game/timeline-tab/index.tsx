'use client';

import { tokens, Typography } from '@hcc/ui';
import { useSuspenseQueries } from '@tanstack/react-query';
import { Fragment } from 'react';

import type { SportType } from '~/api';

import { gameQueries } from '~/api';
import { TextRecord } from '~/app/org/[orgId]/_components/game/timeline-tab/text-record';
import { WinnerRecord } from '~/app/org/[orgId]/_components/game/timeline-tab/winner-record';

import { getProgressSemantics } from './_utils';
import { EventRecord } from './event-record';

type Props = {
  gameId: number;
  sport: SportType;
};

export const TimelineTab = ({ gameId, sport }: Props) => {
  const [{ data: game }, { data }] = useSuspenseQueries({
    queries: [gameQueries.detail({ gameId }), gameQueries.timeline({ gameId })],
  });
  const { timelines, winner } = data;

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

  const homeTeamId: number = game.gameTeams[0].gameTeamId;

  return (
    <div className="bg-white py-5">
      {game.state === 'FINISHED' && (
        <Fragment>
          <TextRecord className="pt-0">
            경기 결과 - {game.gameTeams[0].score}:{game.gameTeams[1].score}
            {game.isPkTaken && ` (${game.gameTeams[0].pkScore}:${game.gameTeams[1].pkScore})`}
          </TextRecord>

          {winner && <WinnerRecord winner={winner} isHome={winner.gameTeamId === homeTeamId} />}
        </Fragment>
      )}

      {timelines.map((timeline) => (
        <div key={timeline.gameQuarter.key}>
          <Fragment key={timeline.gameQuarter.key}>
            {timeline.records.map((record) => {
              if (record.progressRecord?.gameProgressType) {
                if (timeline.gameQuarter.key === 'POST_GAME') return null;

                return (
                  <TextRecord key={record.recordId} showDividerLine>
                    {record.progressRecord.gameProgressType === 'GAME_END'
                      ? '경기가 종료되었습니다.'
                      : `${timeline.gameQuarter.label}이(가) ${getProgressSemantics(record.progressRecord.gameProgressType)}되었습니다.`}
                  </TextRecord>
                );
              }

              return (
                <EventRecord
                  key={record.recordId}
                  record={record}
                  homeTeamId={homeTeamId}
                  sport={sport}
                />
              );
            })}
          </Fragment>
        </div>
      ))}
    </div>
  );
};
