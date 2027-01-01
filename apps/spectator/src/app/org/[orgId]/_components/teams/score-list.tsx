import { tokens, Typography } from '@hcc/ui';

import type { TopScorerType, SportType } from '~/api';

import { BALL_ICON } from '~/app/org/[orgId]/_components/ball-icon';
import { SPORT_META } from '~/utils/sport-route';

interface ScoreListProps {
  scorers: TopScorerType[];
  sport: SportType;
  limit?: number;
}

export const ScoreList = ({ scorers, sport, limit = 3 }: ScoreListProps) => {
  if (!scorers) return null;

  const { scoreUnit } = SPORT_META[sport];
  const BallIcon = BALL_ICON[sport];

  return (
    <div className="mt-2 column gap-1">
      {scorers.length === 0 && (
        <Typography color={tokens.color.neutral[500]} fontSize={13} weight="medium">
          아직 득점 기록이 없어요
        </Typography>
      )}
      {scorers.slice(0, limit).map((player) => (
        <div key={player.playerId} className="row-between">
          <div className="flex items-center gap-1">
            <BallIcon size={14} />
            <Typography color={tokens.color.neutral[700]} fontSize={13} weight="medium">
              {player.playerName}
            </Typography>
          </div>
          <Typography color={tokens.color.neutral[500]} fontSize={13} weight="medium">
            {player.totalGoals}
            {scoreUnit}
          </Typography>
        </div>
      ))}
    </div>
  );
};
