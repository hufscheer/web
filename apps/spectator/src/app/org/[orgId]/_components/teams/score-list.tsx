import { tokens, Typography } from '@hcc/ui';

import type { TopScorerType } from '~/api';

import { SPORT_UI } from '~/app/org/[orgId]/_components/sport-ui';
import { SPORTS } from '~/constants/sports';
import { useSport } from '~/hooks/useSport';

interface ScoreListProps {
  scorers: TopScorerType[];
  limit?: number;
}

export const ScoreList = ({ scorers, limit = 3 }: ScoreListProps) => {
  const sport = useSport();
  if (!scorers) return null;

  const { scoreUnit } = SPORTS[sport];
  const { BallIcon } = SPORT_UI[sport];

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
