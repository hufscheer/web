import type { SportType } from '~/api';

import { SPORTS } from './sports';

export const routes = {
  home: '',
  login: 'auth/login',

  league: (id: number) => `leagues/${id}`,
  league_manage: (id: number) => `leagues/${id}/manage`,
  leagues: 'leagues',
  leagues_create: 'leagues/create',

  player: (id: number) => `players/${id}`,
  players: 'players',
  players_create: 'players/create',

  teams: 'teams',
  teams_sport: (sport: SportType) => `teams/${SPORTS[sport].slug}`,
  teams_create: (sport: SportType) => `teams/${SPORTS[sport].slug}/create`,

  game: (leagueId: number, id: number, sportType: SportType) =>
    `leagues/${leagueId}/${SPORTS[sportType].slug}/${id}`,
  game_timeline: (leagueId: number, gameId: number, sportType: SportType) =>
    `leagues/${leagueId}/${SPORTS[sportType].slug}/${gameId}/timeline`,
  game_create: (leagueId: number) => `leagues/${leagueId}/create-game`,

  cheertalks: 'cheertalks',
  cheertalk_block: 'cheertalks/blocked',

  league_cheertalks: (id: number) => `leagues/${id}/cheertalks`,
  league_cheertalk_block: (id: number) => `leagues/${id}/cheertalks/blocked`,

  game_cheertalks: (leagueId: number, gameId: number, sportType: SportType) =>
    `leagues/${leagueId}/${SPORTS[sportType].slug}/${gameId}/cheertalks`,
  game_cheertalk_block: (leagueId: number, gameId: number, sportType: SportType) =>
    `leagues/${leagueId}/${SPORTS[sportType].slug}/${gameId}/cheertalks/blocked`,
} as const;
