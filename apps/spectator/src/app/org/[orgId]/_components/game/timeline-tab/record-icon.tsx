import { FoulIcon, SportsAndOutdoorsIcon, TradeHorizontalIcon } from '@hcc/icons';

import type { TimelineRecordType, WarningCardRecordType } from '~/api';

import { BallIcon } from '~/app/org/[orgId]/_components/ball-icon';
import { cn } from '~/utils/cn';

interface Props {
  record: TimelineRecordType;
}

export const RecordIcon = ({ record }: Props) => {
  switch (record.type) {
    case 'SCORE':
      return <ScoreIcon isOwnGoal={Boolean(record.ownGoalRecord)} />;
    case 'OWN_GOAL':
      return <OwnGoalIcon />;
    case 'SOCCER_REPLACEMENT':
    case 'BASKETBALL_REPLACEMENT':
      return <TradeHorizontalIcon size={16} />;
    case 'WARNING_CARD':
      return <WarningCardIcon type={record.warningCardRecord?.warningCardType} />;
    case 'FOUL':
      return <FoulIcon size={16} />;
    case 'PK':
      return <PkIcon isSuccess={record.pkRecord.isSuccess} />;
    default:
      return null;
  }
};

/* ----- score ----- */

const ScoreIcon = ({ isOwnGoal }: { isOwnGoal: boolean }) => (
  <BallIcon size={16} className={isOwnGoal ? 'text-[var(--color-danger-600)]' : undefined} />
);

const OwnGoalIcon = () => (
  <SportsAndOutdoorsIcon size={16} className="text-[var(--color-danger-600)]" />
);

/* ----- warning card ----- */

interface WarningCardIconProps {
  type?: WarningCardRecordType['warningCardType'];
}

const WarningCardIcon = ({ type }: WarningCardIconProps) => (
  <div
    className={cn(
      'h-4 w-3 rounded-sm',
      type === 'YELLOW' ? 'bg-[var(--color-yellow-400)]' : 'bg-[var(--color-danger-600)]',
    )}
  />
);

/* ----- pk ----- */

const PkIcon = ({ isSuccess }: { isSuccess: boolean }) => (
  <SportsAndOutdoorsIcon
    size={16}
    className={isSuccess ? 'text-[var(--color-green-600)]' : 'text-[var(--color-danger-600)]'}
  />
);
