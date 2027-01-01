import type { GameTeamType } from '../teams/types';

export type GameStateType = 'SCHEDULED' | 'PLAYING' | 'FINISHED';

const quarters = [
  { key: 'PRE_GAME', label: '경기전' },
  { key: 'FIRST_HALF', label: '전반전' },
  { key: 'SECOND_HALF', label: '후반전' },
  { key: 'EXTRA_TIME', label: '연장전' },
  { key: 'PENALTY_SHOOTOUT', label: '승부차기' },
  { key: 'POST_GAME', label: '경기후' },
  { key: 'FIRST_QUARTER', label: '1쿼터' },
  { key: 'SECOND_QUARTER', label: '2쿼터' },
  { key: 'THIRD_QUARTER', label: '3쿼터' },
  { key: 'FOURTH_QUARTER', label: '4쿼터' },
  { key: 'OVERTIME', label: '연장전' },
] as const;

export type GameQuarterType = (typeof quarters)[number];

export type GameType = {
  id: number;
  isPkTaken: boolean;
  startTime: string;
  state: GameStateType;
  gameName: string;
  gameQuarter: GameQuarterType;
  round: number;
  thirdPlaceMatch: boolean;
  videoId: string;
  gameTeams: GameTeamType[];
};

export type GameData = {
  startTime: string;
  gameQuarter: GameQuarterType;
  gameName: string;
  round: number;
  thirdPlaceMatch: boolean;
  videoId: string;
  gameTeams: GameTeamType[];
  isPkTaken: boolean;
  leagueId: number;
  leagueName: string;
  state: GameStateType;
};

export type GameListPayload = {
  league_id?: number;
  state?: GameStateType;
  cursor?: number;
  size?: number;
  league_team_id?: string;
  round?: number;
};

export type GameListType = {
  id: number;
} & GameData;

export type GameListResponse = {
  leagueId: number;
  leagueName: string;
  games: GameListType[];
};
export type GamesListPageResponse = {
  content: GameListResponse[];
  nextCursor: number | null;
  hasNext: boolean;
};

export type GameDetailTeamType = GameTeamType & {
  teamColor: string | null;
};

export type GameDetailType = Omit<GameType, 'id' | 'gameTeams'> & {
  gameId: number;
  leagueId: number;
  leagueName: string;
  gameTeams: GameDetailTeamType[];
};

export type GameDetailPayload = { gameId: number };

export type QuarterScoreType = {
  quarter: string;
  displayName: string;
  scores: { gameTeamId: number; score: number }[];
};

export type GameLineupPayload = { gameId: number };

export type ReplacedPlayerType = {
  id: number;
  number: number;
  playerName: string;
};

export type GameTeamPlayerType = {
  lineupPlayerId: number;
  playerId: number;
  playerName: string;
  description?: string;
  jerseyNumber: number;
  isCaptain: boolean;
  isReplaced: boolean;
  replacedPlayer: ReplacedPlayerType | null;
  state: 'STARTER' | 'CANDIDATE';
  position?: string | null;
};

export type GameLineupType = {
  gameTeamId: number;
  teamName: string;
  starterPlayers: GameTeamPlayerType[];
  candidatePlayers: GameTeamPlayerType[];
};

export type GameLineupPlayingType = {
  gameTeamId: number;
  teamName: string;
  gameTeamPlayers: GameTeamPlayerType[];
};
export type GameTeamLineupCreateRequest = {
  teamPlayerId: number;
  state: 'STARTER' | 'CANDIDATE';
  isCaptain: boolean;
  gameTeamId: number;
  position?: string | null;
};
