import type { ReplacementRecordType, ScoreRecordType, TimelineRecordTypeBySport } from '~/api';

type BasketballRecord = TimelineRecordTypeBySport<'BASKETBALL'>;

export const getRecordTitle = (record: BasketballRecord) => {
  switch (record.type) {
    case 'BASKETBALL_REPLACEMENT':
      return `${record.replacementRecord.replacedPlayerName} IN`;
    default:
      return record.playerName;
  }
};

export const getRecordSubtitle = (record: BasketballRecord) => {
  switch (record.type) {
    case 'SCORE':
      return getScoreText(record.scoreRecord);
    case 'BASKETBALL_REPLACEMENT':
      return getReplacementText(record.playerName, record.replacementRecord);
    case 'FOUL':
      return '파울';
    default:
      return '';
  }
};

const getScoreText = ({ score, assistPlayerName }: ScoreRecordType) => {
  if (score === 1) return '자유투';

  const shot = `${score}점슛`;
  return assistPlayerName ? `${shot} ${assistPlayerName} 도움` : shot;
};

const getReplacementText = (playerName: string, { isFoulOut }: ReplacementRecordType) =>
  isFoulOut ? `${playerName} 파울아웃` : `${playerName} OUT`;
