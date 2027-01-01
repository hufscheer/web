import type { SportType } from '~/api';

export type PositionGroup = {
  code: string;
  subs: string[];
};

export const POSITION_GROUPS_BY_SPORT = {
  SOCCER: [
    { code: 'FW', subs: ['LW', 'ST', 'RW'] },
    { code: 'MF', subs: ['LM', 'CM', 'RM'] },
    { code: 'DF', subs: ['LB', 'CB', 'RB'] },
    { code: 'GK', subs: ['GK'] },
  ],
  BASKETBALL: [
    { code: 'G', subs: ['PG', 'SG'] },
    { code: 'F', subs: ['PF', 'SF'] },
    { code: 'C', subs: ['C'] },
  ],
} satisfies Record<SportType, PositionGroup[]>;

export const findGroupBySub = (
  sportType: SportType,
  value: string | null,
): PositionGroup | undefined => {
  if (!value) return undefined;
  return POSITION_GROUPS_BY_SPORT[sportType].find(
    (g) => g.code === value || g.subs.includes(value),
  );
};
