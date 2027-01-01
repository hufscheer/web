import type {
  PkRecordType,
  ScoreRecordType,
  SportType,
  TimelineRecordType,
  WarningCardRecordType,
} from '~/api';

type RecordOf<T extends TimelineRecordType['type']> = Extract<TimelineRecordType, { type: T }>;
type ScoreRecord = RecordOf<'SCORE'>;
type ReplacementRecord = RecordOf<'SOCCER_REPLACEMENT' | 'BASKETBALL_REPLACEMENT'>;

export const getRecordTitle = (record: TimelineRecordType) => {
  switch (record.type) {
    case 'SOCCER_REPLACEMENT':
    case 'BASKETBALL_REPLACEMENT':
      return `${record.replacementRecord.replacedPlayerName} IN`;
    default:
      return record.playerName;
  }
};

export const getRecordSubtitle = (record: TimelineRecordType, sport: SportType) => {
  switch (record.type) {
    case 'SCORE':
      return getScoreText(record, sport);
    case 'OWN_GOAL':
      return getOwnGoalText();
    case 'SOCCER_REPLACEMENT':
    case 'BASKETBALL_REPLACEMENT':
      return getReplacementText(record);
    case 'WARNING_CARD':
      return getWarningCardText(record.warningCardRecord);
    case 'FOUL':
      return getFoulText(sport);
    case 'PK':
      return getPkText(record.pkRecord);
    default:
      return '';
  }
};

/* ----- score ----- */

const getOwnGoalText = () => '자책골';

const getSoccerScoreText = ({ assistPlayerName }: ScoreRecordType) =>
  assistPlayerName ? `${assistPlayerName} 도움` : '득점';

const getBasketballScoreText = ({ score, assistPlayerName }: ScoreRecordType) => {
  if (score === 1) return '자유투';

  const shot = `${score}점슛`;
  return assistPlayerName ? `${shot} ${assistPlayerName} 도움` : shot;
};

const SCORE_TEXT_BY_SPORT = {
  SOCCER: getSoccerScoreText,
  BASKETBALL: getBasketballScoreText,
} satisfies Record<SportType, (record: ScoreRecordType) => string>;

const getScoreText = ({ ownGoalRecord, scoreRecord }: ScoreRecord, sport: SportType) =>
  ownGoalRecord ? getOwnGoalText() : SCORE_TEXT_BY_SPORT[sport](scoreRecord);

/* ----- replacement ----- */

const getReplacementText = ({ playerName, replacementRecord }: ReplacementRecord) =>
  replacementRecord.isFoulOut ? `${playerName} 파울아웃` : `${playerName} OUT`;

/* ----- foul ----- */

const FOUL_TEXT_BY_SPORT = {
  SOCCER: '',
  BASKETBALL: '파울',
} satisfies Record<SportType, string>;

const getFoulText = (sport: SportType) => FOUL_TEXT_BY_SPORT[sport];

/* ----- warning card ----- */

const WARNING_CARD_TEXT = {
  YELLOW: '경고',
  RED: '퇴장',
} satisfies Record<WarningCardRecordType['warningCardType'], string>;

// 서버가 카드 정보를 빠뜨려도 타임라인은 보여 준다
const getWarningCardText = (card: WarningCardRecordType | null) =>
  card ? WARNING_CARD_TEXT[card.warningCardType] : '';

/* ----- pk ----- */

const getPkText = ({ isSuccess }: PkRecordType) => (isSuccess ? '성공' : '실축');
