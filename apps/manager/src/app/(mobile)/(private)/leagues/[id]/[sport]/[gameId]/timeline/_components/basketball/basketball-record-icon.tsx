import { BasketballIcon, FoulIcon, TradeHorizontalIcon } from '@hcc/icons';

import type { TimelineRecordTypeBySport } from '~/api';

interface Props {
  record: TimelineRecordTypeBySport<'BASKETBALL'>;
}

export const BasketballRecordIcon = ({ record }: Props) => {
  switch (record.type) {
    case 'SCORE':
      return <BasketballIcon size={16} />;
    case 'BASKETBALL_REPLACEMENT':
      return <TradeHorizontalIcon size={16} />;
    case 'FOUL':
      return <FoulIcon size={16} />;
    default:
      return null;
  }
};
