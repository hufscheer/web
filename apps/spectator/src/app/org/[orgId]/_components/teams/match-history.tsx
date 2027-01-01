'use client';

import { tokens, Typography } from '@hcc/ui';
import Image from 'next/image';
import Link from 'next/link';

import type { GameType } from '~/api';

import { routes } from '~/constants/routes';
import { useOrganizationId } from '~/hooks/useOrganizationId';
import { useSport } from '~/hooks/useSport';

interface MatchHistoryProps {
  games: GameType[];
  teamName: string;
  limit?: number;
}

export const MatchHistory = ({ games, teamName, limit = 3 }: MatchHistoryProps) => {
  const sport = useSport();
  const { organizationId } = useOrganizationId();
  return (
    <div className="mt-2 column gap-1.5">
      {games.slice(0, limit).map((game) => {
        if (game.gameTeams.length < 2) return null;

        const [home, away] =
          game.gameTeams[0].gameTeamName === teamName
            ? [game.gameTeams[0], game.gameTeams[1]]
            : [game.gameTeams[1], game.gameTeams[0]];

        return (
          <Link
            key={game.gameId}
            href={routes.game({ orgId: organizationId, id: game.gameId, sport })}
            className="center-y gap-1.5 rounded-sm transition-colors duration-150 hover:bg-neutral-100"
          >
            <div className="center-y gap-0.5 overflow-hidden">
              <div className="h-5 w-5 rounded-full border border-neutral-200">
                <Image
                  className="aspect-square h-full rounded-full object-contain select-none"
                  src={home.logoImageUrl ?? '/images/fallback-image.webp'}
                  alt={`${home.gameTeamName} 팀 로고`}
                  width={20}
                  height={20}
                  draggable={false}
                />
              </div>

              <Typography
                className="min-w-9 text-center"
                color={
                  home.score > away.score
                    ? tokens.color.primary[600]
                    : home.score < away.score
                      ? tokens.color.danger[600]
                      : tokens.color.neutral[500]
                }
                fontSize={13}
                weight="medium"
              >
                {home.score} : {away.score}
              </Typography>

              <div className="h-5 w-5 rounded-full border border-neutral-200">
                <Image
                  className="aspect-square h-full rounded-full object-contain select-none"
                  src={away.logoImageUrl ?? '/images/fallback-image.webp'}
                  alt={`${away.gameTeamName} 팀 로고`}
                  width={20}
                  height={20}
                  draggable={false}
                />
              </div>
            </div>

            <Typography
              className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap"
              color={tokens.color.neutral[500]}
              fontSize={13}
              weight="medium"
            >
              {away.gameTeamName}
            </Typography>
          </Link>
        );
      })}

      {games.length === 0 && (
        <Typography color={tokens.color.neutral[500]} fontSize={13} weight="medium">
          아직 경기 기록이 없어요
        </Typography>
      )}
    </div>
  );
};
