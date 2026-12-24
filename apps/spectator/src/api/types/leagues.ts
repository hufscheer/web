import type { TeamUnitType, TopScorerType } from './teams';

export type SportType = 'SOCCER' | 'BASKETBALL';

export type LeagueType = {
  leagueId: number;
  name: string;
  inProgressRound: number;
  leagueProgress: string;
  winnerTeamName: string | null;
};

export type LeagueListPayload = {
  year?: number;
  leagueProgress?: 'BEFORE_START' | 'IN_PROGRESS' | 'FINISHED';
  cursor?: number;
  size?: number;
  sportType?: SportType;
  organizationId?: number;
};

export type LeagueDetailPayload = {
  leagueId: number;
};

export type LeagueRecentGamesPayload = {
  sportType?: SportType;
  organizationId?: number;
};

export type LeagueDetailType = {
  name: string;
  startAt: string;
  endAt: string;
  maxRound: number;
  inProgressRound: number;
  leagueProgress: string;
  leagueTeamCount: number;
  bracketEnabled: boolean;
  thirdPlaceMatchEnabled: boolean;
};

export type LeagueRecentSummaryPayload = {
  year?: number;
  recordLimit?: number;
  topScorerLimit?: number;
};

export type LeagueRecentSummaryType = {
  records: LeagueType[];
  topScorers: (TopScorerType & { unit: TeamUnitType })[];
};

export type LeagueCheerCountPayload = {
  leagueId: number;
};

export type LeagueCheerCountType = {
  cheerTalkCount: number;
};

export type StatisticTeamType = {
  teamId: number;
  leagueTeamId: number;
  teamName: string;
  logoImageUrl?: string | null;
  sizeOfTeamPlayers: number;
};

/** 우승·준우승 팀은 결승전 종료 전까지 null 이다. */
export type LeagueStatisticsType = {
  firstWinnerTeam: StatisticTeamType | null;
  secondWinnerTeam: StatisticTeamType | null;
  mostCheeredTeam: (StatisticTeamType & { cheerCount: number }) | null;
  mostCheerTalksTeam: (StatisticTeamType & { cheerTalksCount: number }) | null;
};

export type LeagueStatisticsPayload = {
  leagueId: number;
};

/** 팀이 없거나 삭제됐으면 팀 필드 셋 다 null, 로고가 없으면 logoImageUrl 은 null 또는 빈 문자열 */
type LeagueRankerTeamType = {
  teamId: number | null;
  teamName: string | null;
  logoImageUrl: string | null;
};

type LeagueRankerType = LeagueRankerTeamType & {
  playerId: number;
  playerName: string;
  /** 학번 두 자리. 서버가 문자열("23")로 내려준다. */
  admissionYear: number | string | null;
  ranking: number;
};

/** 농구는 goalCount 가 득점 합(점수)이다. */
export type LeagueTopScorersType = LeagueRankerType & {
  goalCount: number;
};

export type LeagueTopScorersPayload = {
  leagueId: number;
};

export type LeagueTopAssistsType = LeagueRankerType & {
  assistCount: number;
};

export type LeagueTopAssistsPayload = {
  leagueId: number;
};

export type LeagueTeamsPayload = {
  leagueId: number;
  round: number;
  thirdPlaceMatch?: boolean;
};

export type LeagueTeamType = {
  teamId: number;
  leagueTeamId: number;
  teamName: string;
  logoImageUrl: string;
  sizeOfTeamPlayers: number;
  cheerCount: number;
  cheerTalkCount: number;
};
