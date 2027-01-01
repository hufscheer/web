import { FoulIcon, SportsAndOutdoorsIcon, TradeHorizontalIcon } from '@hcc/icons';

import type { TimelineRecordType } from '~/api';

import { BallIcon } from '~/app/org/[orgId]/_components/ball-icon';
import { cn } from '~/utils/cn';

interface Props {
  record: TimelineRecordType;
}

export const RecordIcon = ({ record }: Props) => {
  switch (record.type) {
    case 'SCORE':
      return (
        <BallIcon
          size={16}
          className={record.ownGoalRecord ? 'text-[var(--color-danger-600)]' : undefined}
        />
      );
    case 'OWN_GOAL':
      return <SportsAndOutdoorsIcon size={16} className="text-[var(--color-danger-600)]" />;
    case 'SOCCER_REPLACEMENT':
    case 'BASKETBALL_REPLACEMENT':
      return <TradeHorizontalIcon size={16} />;
    case 'WARNING_CARD':
      return (
        <div
          className={cn(
            'h-4 w-3 rounded-sm',
            record.warningCardRecord?.warningCardType === 'YELLOW'
              ? 'bg-[var(--color-yellow-400)]'
              : 'bg-[var(--color-danger-600)]',
          )}
        />
      );
    case 'FOUL':
      return <FoulIcon size={16} />;
    case 'PK':
      return (
        <SportsAndOutdoorsIcon
          size={16}
          className={
            record.pkRecord.isSuccess
              ? 'text-[var(--color-green-600)]'
              : 'text-[var(--color-danger-600)]'
          }
        />
      );
    default:
      return null;
  }
};
