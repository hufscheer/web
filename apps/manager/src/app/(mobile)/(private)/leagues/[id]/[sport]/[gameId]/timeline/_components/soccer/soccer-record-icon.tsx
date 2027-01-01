import { SportsAndOutdoorsIcon, TradeHorizontalIcon } from '@hcc/icons';
import { twMerge } from 'tailwind-merge';

import type { TimelineRecordTypeBySport, WarningCardRecordType } from '~/api';

interface Props {
  record: TimelineRecordTypeBySport<'SOCCER'>;
}

export const SoccerRecordIcon = ({ record }: Props) => {
  switch (record.type) {
    case 'SCORE':
      return <ScoreIcon isOwnGoal={Boolean(record.ownGoalRecord)} />;
    case 'OWN_GOAL':
      return <ScoreIcon isOwnGoal />;
    case 'SOCCER_REPLACEMENT':
      return <TradeHorizontalIcon size={16} />;
    case 'PK':
      return <PkIcon isSuccess={record.pkRecord.isSuccess} />;
    case 'WARNING_CARD':
      return <WarningCardIcon card={record.warningCardRecord} />;
    default:
      return null;
  }
};

const ScoreIcon = ({ isOwnGoal }: { isOwnGoal: boolean }) => (
  <SportsAndOutdoorsIcon
    size={16}
    className={isOwnGoal ? 'text-[var(--color-danger-600)]' : undefined}
  />
);

const PkIcon = ({ isSuccess }: { isSuccess: boolean }) => (
  <SportsAndOutdoorsIcon
    size={16}
    className={isSuccess ? 'text-[var(--color-green-600)]' : 'text-[var(--color-danger-600)]'}
  />
);

// 서버 타입이 string 이라 모르는 카드가 올 수 있다
const CARD_CLASS: Record<string, string | undefined> = {
  YELLOW: 'bg-[var(--color-yellow-500)]',
  RED: 'bg-[var(--color-danger-600)]',
};

const WarningCardIcon = ({ card }: { card: WarningCardRecordType | null }) => {
  const colorClass = card && CARD_CLASS[card.warningCardType];
  if (!colorClass) return null;

  return (
    <div
      className={twMerge(
        'inline-flex h-5 w-3.5 items-center justify-center rounded-sm px-1 py-0.5',
        colorClass,
      )}
    />
  );
};
