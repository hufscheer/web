import { tokens, Typography } from '@hcc/ui';
import { twMerge } from 'tailwind-merge';

import type { TimelineRecordType } from '~/api';

import { useSport } from '~/hooks/useSport';

import { RecordIcon } from './record-icon';
import { getRecordSubtitle, getRecordTitle } from './record-text';

type Props = {
  record: TimelineRecordType;
  homeTeamId: number;
};

export const EventRecord = ({ record, homeTeamId }: Props) => {
  const sport = useSport();
  const isAway = record.gameTeamId !== homeTeamId;

  return (
    <div className={twMerge('center-y relative gap-4 py-2', isAway && 'flex-row-reverse')}>
      <div className="h-full w-[3px] bg-neutral-950" aria-hidden />
      <Typography
        className="center h-10 w-0 rounded-full border border-neutral-50"
        fontSize={14}
        color={tokens.color.neutral[500]}
        weight="medium"
        lineHeight="none"
      />
      <RecordIcon record={record} />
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
          {getRecordSubtitle(record, sport)}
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
  );
};
