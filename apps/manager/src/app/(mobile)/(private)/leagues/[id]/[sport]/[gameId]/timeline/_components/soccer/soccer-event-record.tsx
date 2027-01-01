import { tokens, Typography } from '@hcc/ui';
import { twMerge } from 'tailwind-merge';

import type { TimelineRecordTypeBySport } from '~/api';

import { TimelineRecordDeleteButton } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/timeline-delete';

import { SoccerRecordIcon } from './soccer-record-icon';
import { getRecordSubtitle, getRecordTitle } from './soccer-record-text';

type Props = {
  record: TimelineRecordTypeBySport<'SOCCER'>;
  homeTeamId: number;
  gameId?: number;
};

export const SoccerEventRecord = ({ record, homeTeamId, gameId }: Props) => {
  const isAway = record.gameTeamId !== homeTeamId;

  return (
    <div className="flex w-full items-center">
      <div
        className={twMerge(
          'relative flex min-w-0 flex-1 items-center gap-4 py-2',
          isAway && 'flex-row-reverse',
        )}
      >
        <div className="h-full w-[3px] bg-neutral-950" aria-hidden />
        <Typography
          className="center size-10 rounded-full border border-neutral-50"
          fontSize={14}
          color={tokens.color.neutral[500]}
          weight="medium"
          lineHeight="none"
        >
          {record.type === 'PK' ? 'P.S' : `${record.recordedAt}'`}
        </Typography>
        <SoccerRecordIcon record={record} />
        <div className="column gap-1">
          <Typography
            color={tokens.color.neutral[900]}
            fontSize={14}
            weight="medium"
            lineHeight="none"
          >
            {getRecordTitle(record)}
          </Typography>
          <Typography
            color={tokens.color.neutral[500]}
            fontSize={12}
            weight="medium"
            lineHeight="none"
          >
            {getRecordSubtitle(record)}
          </Typography>
        </div>
        <div
          className={twMerge(
            isAway && 'absolute top-0 right-0 h-full w-[3px] bg-neutral-950',
            !isAway && 'absolute top-0 left-0 h-full w-[3px] bg-neutral-950',
          )}
          aria-hidden
        />
      </div>
      {gameId !== undefined && <TimelineRecordDeleteButton gameId={gameId} record={record} />}
    </div>
  );
};
