'use client';

import { SportsAndOutdoorsIcon, TradeIcon } from '@hcc/icons';
import { tokens, Typography } from '@hcc/ui';
import { useSuspenseQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { Fragment } from 'react';
import { twMerge } from 'tailwind-merge';

import { type TimelineRecordType, gameQueries } from '~/api';
import { SPORT_UI } from '~/app/org/[orgId]/_components/sport-ui';
import { useSuspenseGameTeamInfo } from '~/app/org/[orgId]/_hooks/useGameTeamInfo';
import { useSport } from '~/hooks/useSport';

type Props = {
  gameId: number;
};

type ScoreRecord = Extract<TimelineRecordType, { type: 'SCORE' }>;
type AnyReplacementRecord = Extract<
  TimelineRecordType,
  { type: 'SOCCER_REPLACEMENT' | 'BASKETBALL_REPLACEMENT' }
>;
type OwnGoalRecord = Extract<TimelineRecordType, { type: 'OWN_GOAL' }>;

export const CheerTalkTimeline = ({ gameId }: Props) => {
  const { data } = useSuspenseQuery(gameQueries.timeline({ gameId }));
  const { getTeamInfo } = useSuspenseGameTeamInfo(gameId);

  if (data.timelines.length === 0) return null;

  const lastRecord = data.timelines[0].records[0];
  if (!lastRecord) return null;

  const content = renderRecord(lastRecord);
  if (!content) return null;

  const direction = getTeamInfo(lastRecord.gameTeamId).direction;

  return (
    <div className="w-full p-4">
      <div
        className={twMerge(
          'relative row-between h-11 w-full rounded-lg px-3 py-1',
          direction === 'HOME' ? 'bg-[#002843]' : 'bg-[#9C1714]',
        )}
      >
        {content}
      </div>
    </div>
  );
};

const renderRecord = (record: TimelineRecordType) => {
  switch (record.type) {
    case 'SCORE':
      return <Score record={record} />;
    case 'OWN_GOAL':
      return <OwnGoal record={record} />;
    case 'SOCCER_REPLACEMENT':
    case 'BASKETBALL_REPLACEMENT':
      return <Replacement record={record} />;
    default:
      return null;
  }
};

const Score = ({ record }: { record: ScoreRecord }) => {
  const { BallIcon } = SPORT_UI[useSport()];
  const { recordedAt, teamImageUrl, teamName, playerName } = record;

  return (
    <Fragment>
      <Typography
        className="rounded-sm bg-white px-1 py-0.5"
        fontSize={12}
        weight="semibold"
        lineHeight="none"
      >
        {recordedAt}'
      </Typography>

      <div className="absolute top-1/2 left-1/2 center-y -translate-x-1/2 -translate-y-1/2 gap-2">
        <BallIcon className="text-white" size={18} />
        <div className="column-center-x">
          <Typography color={tokens.color.white} fontSize={12} weight="medium">
            {playerName} 선수 득점
          </Typography>
        </div>
        <Image
          className="overflow-hidden rounded-full object-contain"
          src={teamImageUrl}
          alt={`${teamName} 로고`}
          width={18}
          height={18}
        />
      </div>
    </Fragment>
  );
};

const OwnGoal = ({ record }: { record: OwnGoalRecord }) => {
  const { recordedAt, teamImageUrl, teamName, playerName } = record;

  return (
    <Fragment>
      <Typography
        className="rounded-sm bg-white px-1 py-0.5"
        fontSize={12}
        weight="semibold"
        lineHeight="none"
      >
        {recordedAt}'
      </Typography>

      <div className="absolute top-1/2 left-1/2 center-y -translate-x-1/2 -translate-y-1/2 gap-2">
        <SportsAndOutdoorsIcon className="text-[var(--color-danger-600)]" size={18} />
        <div className="column-center-x">
          <Typography color={tokens.color.white} fontSize={12} weight="medium">
            {playerName} 선수 자책골
          </Typography>
        </div>
        <Image
          className="overflow-hidden rounded-full object-contain"
          src={teamImageUrl}
          alt={`${teamName} 로고`}
          width={18}
          height={18}
        />
      </div>
    </Fragment>
  );
};

const Replacement = ({ record }: { record: AnyReplacementRecord }) => {
  const { recordedAt, playerName, teamImageUrl, teamName, replacementRecord } = record;

  return (
    <Fragment>
      <Typography
        className="rounded-sm bg-white px-1 py-0.5"
        fontSize={12}
        weight="semibold"
        lineHeight="none"
      >
        {recordedAt}'
      </Typography>

      <div className="absolute top-1/2 left-1/2 center-y -translate-x-1/2 -translate-y-1/2 gap-2">
        <TradeIcon size={18} />
        <div className="column-center-x">
          <Typography color={tokens.color.white} fontSize={12} weight="medium">
            {replacementRecord.replacedPlayerName} 선수 투입
          </Typography>
          <Typography color={tokens.color.white} fontSize={10} weight="medium">
            {playerName} 선수 교체
          </Typography>
        </div>
        <Image
          className="overflow-hidden rounded-full object-contain"
          src={teamImageUrl}
          alt={`${teamName} 로고`}
          width={18}
          height={18}
        />
      </div>
    </Fragment>
  );
};
