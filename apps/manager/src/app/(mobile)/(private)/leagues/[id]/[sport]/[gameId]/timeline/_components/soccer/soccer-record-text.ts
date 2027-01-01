import type {
  PkRecordType,
  TimelineRecordByType,
  TimelineRecordTypeBySport,
  WarningCardRecordType,
} from '~/api';

type SoccerRecord = TimelineRecordTypeBySport<'SOCCER'>;

export const getRecordTitle = (record: SoccerRecord) => {
  switch (record.type) {
    case 'SOCCER_REPLACEMENT':
      return `${record.replacementRecord.replacedPlayerName} IN`;
    default:
      return record.playerName;
  }
};

export const getRecordSubtitle = (record: SoccerRecord) => {
  switch (record.type) {
    case 'SCORE':
      return getScoreText(record);
    case 'OWN_GOAL':
      return getOwnGoalText();
    case 'SOCCER_REPLACEMENT':
      return `${record.playerName} OUT`;
    case 'PK':
      return getPkText(record.pkRecord);
    case 'WARNING_CARD':
      return getWarningCardText(record.warningCardRecord);
    default:
      return '';
  }
};

const getOwnGoalText = () => '자책골';

const getScoreText = ({ ownGoalRecord, scoreRecord }: TimelineRecordByType<'SCORE'>) => {
  if (ownGoalRecord) return getOwnGoalText();
  return scoreRecord.assistPlayerName ? `${scoreRecord.assistPlayerName} 도움` : '득점';
};

const getPkText = ({ isSuccess }: PkRecordType) => (isSuccess ? '성공' : '실축');

// 서버 타입이 string 이라 모르는 카드가 올 수 있다
const WARNING_CARD_TEXT: Record<string, string | undefined> = {
  YELLOW: '경고',
  RED: '퇴장',
};

const getWarningCardText = (card: WarningCardRecordType | null) =>
  (card && WARNING_CARD_TEXT[card.warningCardType]) ?? '';
