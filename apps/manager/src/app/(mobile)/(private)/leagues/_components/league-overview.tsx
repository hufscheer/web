'use client';

import { ChevronForwardIcon } from '@hcc/icons';
import { formatTime } from '@hcc/toolkit';
import { Badge, Button, Typography } from '@hcc/ui';
import { useSuspenseQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment } from 'react';

import { leagueQueries } from '~/api';
import { getRoundLabel } from '~/constants/leagues';
import { routes } from '~/constants/routes';
import { SportIcon } from '~/constants/sports';

export const LeagueOverview = () => {
  const { data } = useSuspenseQuery(leagueQueries.league);
  const router = useRouter();
  return (
    <Fragment>
      {data.map((league) => (
        <div key={league.id} className="w-full bg-white p-5">
          <Link href={`/${routes.league(league.id)}`} className="block">
            <div className="row-between w-full bg-white">
              <div className="center-y gap-1.5">
                <Badge
                  size="sm"
                  variant={league.leagueProgress === '진행 중' ? 'danger' : 'default'}
                >
                  {league.leagueProgress}
                </Badge>
                <SportIcon sportType={league.sportType} />
                <Typography weight="semibold">{league.name}</Typography>
              </div>
              <div className="center">
                <ChevronForwardIcon size={24} />
              </div>
            </div>

            <hr className="my-4 h-[1px] w-full border-none bg-neutral-100" />

            <div className="column w-full gap-2.5">
              <Typography
                color="var(--color-neutral-500)"
                fontSize={14}
                weight="medium"
                lineHeight="none"
              >
                <strong>참여</strong> {league.sizeOfLeagueTeams}개 팀
              </Typography>
              <Typography
                color="var(--color-neutral-500)"
                fontSize={14}
                weight="medium"
                lineHeight="none"
              >
                <strong>라운드</strong> {getRoundLabel(league.maxRound, league.sportType)}
              </Typography>
              <Typography
                color="var(--color-neutral-500)"
                fontSize={14}
                weight="medium"
                lineHeight="none"
              >
                <strong>기간</strong> {formatTime(league.startAt)} - {formatTime(league.endAt)}
              </Typography>
            </div>
          </Link>

          <div className="mt-4 row-between gap-2.5">
            {/* <Button
              className="flex-1"
              size="sm"
              color="black"
              variant="subtle"
              onClick={() => router.push(`/${routes.teams}`)}
            >
              참가 팀 관리
            </Button> */}
            <Button
              className="flex-1"
              size="sm"
              color="black"
              variant="subtle"
              onClick={() => router.push(`/${routes.league_cheertalks(league.id)}`)}
            >
              응원톡 관리
            </Button>
          </div>
        </div>
      ))}
    </Fragment>
  );
};
