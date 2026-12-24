'use client';

import { ChevronForwardIcon, RewardedAdsIcon } from '@hcc/icons';
import { ErrorBoundary, Suspense } from '@suspensive/react';
import { HTTPError } from 'ky';
import Image from 'next/image';
import Link from 'next/link';
import { type ComponentProps, type ReactNode, createContext, useContext, useState } from 'react';

import type { SportType } from '~/api/types';

import {
  type LeagueType,
  useSuspenseLeagueStatistics,
  useSuspenseLeagueTopAssists,
  useSuspenseLeagueTopScorers,
} from '~/api';
import { Skeleton } from '~/components/skeleton';
import { routes } from '~/constants/routes';
import { useOrganizationId } from '~/hooks/useOrganizationId';
import { cn } from '~/utils/cn';
import { getSportScoreUnit } from '~/utils/sport-route';

import { LeagueRankModal } from './league-rank-modal';
import { EMPTY_RECORD_MESSAGE, getLogoSrc, getTopRankerLabel, LOAD_ERROR_MESSAGE } from './utils';

interface LeagueCardContextType extends LeagueType {
  sportType: SportType;
}

const LeagueCardContext = createContext<LeagueCardContextType | null>(null);

const useLeagueCardContext = () => {
  const context = useContext(LeagueCardContext);

  if (!context) {
    throw new Error('LeagueCard compound components must be used within <LeagueCard.Root>');
  }

  return context;
};

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Root
 * -----------------------------------------------------------------------------------------------*/

interface LeagueCardRootProps extends ComponentProps<'div'> {
  league: LeagueType;
  sportType: SportType;
}

export const Root = ({ league, sportType, className, children, ...props }: LeagueCardRootProps) => {
  return (
    <LeagueCardContext.Provider value={{ ...league, sportType }}>
      <div
        className={cn(
          'column overflow-hidden rounded-[14px] border border-greyscale-25 bg-white',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </LeagueCardContext.Provider>
  );
};

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Header
 * -----------------------------------------------------------------------------------------------*/

interface LeagueCardHeaderProps extends ComponentProps<'a'> {}

export const Header = ({ className, ...props }: LeagueCardHeaderProps) => {
  const { leagueId, name, sportType } = useLeagueCardContext();
  const { organizationId } = useOrganizationId();

  return (
    <Link
      href={routes.league({ orgId: organizationId, id: leagueId, sport: sportType })}
      className={cn('row-between h-[68px] gap-3 pr-4 pl-[26px]', className)}
      {...props}
    >
      <span className="truncate text-[15px] text-greyscale-900">{name}</span>
      <ChevronForwardIcon className="shrink-0 text-greyscale-300" size={18} />
    </Link>
  );
};

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Body
 * -----------------------------------------------------------------------------------------------*/

export const Body = ({ className, ...props }: ComponentProps<'div'>) => {
  return <div className={cn('column gap-3 p-4', className)} {...props} />;
};

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Winners
 * 결승전 종료 전에는 우승·준우승 팀이 null 로 내려오므로 공개 예정 안내를 노출한다.
 * -----------------------------------------------------------------------------------------------*/

export const WinnersPlaceholder = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'center-y gap-2 rounded-xl bg-greyscale-25 py-3 pr-4 pl-[17px] text-xs text-greyscale-300',
      className,
    )}
    {...props}
  >
    <RewardedAdsIcon className="shrink-0" size={11} />
    <p>우승 준우승 팀은 결승전 종료 후에 공개됩니다</p>
  </div>
);

export const WinnersErrorFallback = ({ error }: { error: unknown }) => {
  if (error instanceof HTTPError && error.response.status === 404) {
    return <WinnersPlaceholder />;
  }

  return (
    <p className="rounded-xl bg-greyscale-25 px-4 py-3 text-xs text-greyscale-300">
      {LOAD_ERROR_MESSAGE}
    </p>
  );
};

export const Winners = ({ className, ...props }: ComponentProps<'div'>) => {
  const { leagueId } = useLeagueCardContext();
  const { data } = useSuspenseLeagueStatistics({ leagueId });
  const { firstWinnerTeam, secondWinnerTeam } = data;

  if (!firstWinnerTeam) {
    return <WinnersPlaceholder className={className} {...props} />;
  }

  return (
    <div className={cn('rounded-xl bg-(--color-primary-600)/10 px-[3px]', className)} {...props}>
      <div className="column items-start gap-[9px] px-[11px] pt-[13px] pb-2.5">
        <span className="center-y gap-1 rounded-lg bg-(--color-primary-600) px-[9px] py-0.5 text-[11px] text-white">
          <RewardedAdsIcon size={12} />
          우승
        </span>
        <div className="center-y w-full min-w-0 gap-[7px] pl-1.5">
          <TeamLogo src={firstWinnerTeam.logoImageUrl} name={firstWinnerTeam.teamName} size={18} />
          <WinnerTeamName teamName={firstWinnerTeam.teamName} />
        </div>
      </div>

      {secondWinnerTeam && (
        <>
          <hr className="h-px w-full border-none bg-(--color-primary-600)/10" />
          <div className="center-y min-w-0 px-[17px] pt-2 pb-[13px] text-xs">
            <span className="w-[42px] shrink-0 text-(--color-primary-600)">준우승</span>
            <TeamLogo
              src={secondWinnerTeam.logoImageUrl}
              name={secondWinnerTeam.teamName}
              size={13}
            />
            <span className="ml-[3px] min-w-0 wrap-break-word break-keep text-greyscale-900">
              {secondWinnerTeam.teamName}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

const WinnerTeamName = ({ teamName }: { teamName: string }) => {
  const separatorIndex = teamName.indexOf(' ');
  const affiliation = separatorIndex === -1 ? teamName : teamName.slice(0, separatorIndex);
  const nickname = separatorIndex === -1 ? '' : teamName.slice(separatorIndex);

  return (
    <span className="min-w-0 text-sm font-medium wrap-break-word break-keep text-greyscale-900">
      {affiliation}
      {nickname && <span className="text-(--color-primary-600)">{nickname}</span>}
    </span>
  );
};

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Rank
 * 득점왕·도움왕 1위를 노출하고, 클릭 시 상위 5명 상세 순위 팝업을 연다.
 * -----------------------------------------------------------------------------------------------*/

export const Rank = ({ className, ...props }: ComponentProps<'button'>) => {
  const { leagueId, name, sportType } = useLeagueCardContext();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);

  return (
    <>
      <button
        type="button"
        onClick={handleOpenModal}
        aria-haspopup="dialog"
        className={cn(
          'column w-full rounded-[10px] border border-greyscale-50 px-3.5 pt-3 pb-2.5 text-left',
          className,
        )}
        {...props}
      >
        <span className="row-between w-full">
          <span className="center-y gap-1.5 text-xs font-medium text-(--color-primary-600)">
            <span aria-hidden>👑</span>
            RANK
          </span>
          <ChevronForwardIcon className="text-greyscale-300" size={12} />
        </span>

        <span className="mt-3 w-full">
          <RankRowBoundary label="득점왕">
            <TopScorerRow leagueId={leagueId} unit={getSportScoreUnit(sportType)} />
          </RankRowBoundary>
        </span>
        {/* button 안에는 인라인 요소만 둘 수 있어 hr 대신 span 으로 구분선을 그린다 */}
        <span className="my-2 block h-px w-full bg-greyscale-50" aria-hidden />
        <span className="w-full">
          <RankRowBoundary label="도움왕">
            <TopAssistRow leagueId={leagueId} />
          </RankRowBoundary>
        </span>
      </button>

      <LeagueRankModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        leagueId={leagueId}
        leagueName={name}
        sportType={sportType}
      />
    </>
  );
};

const TopScorerRow = ({ leagueId, unit }: { leagueId: number; unit: string }) => {
  const { data } = useSuspenseLeagueTopScorers({ leagueId });
  const [first] = data;

  if (!first) return <RecordMessageRow label="득점왕" message={EMPTY_RECORD_MESSAGE} />;

  return (
    <RecordRow
      label="득점왕"
      name={getTopRankerLabel(first, data)}
      value={`${first.goalCount}${unit}`}
    />
  );
};

const TopAssistRow = ({ leagueId }: { leagueId: number }) => {
  const { data } = useSuspenseLeagueTopAssists({ leagueId });
  const [first] = data;

  if (!first) return <RecordMessageRow label="도움왕" message={EMPTY_RECORD_MESSAGE} />;

  return (
    <RecordRow
      label="도움왕"
      name={getTopRankerLabel(first, data)}
      value={`${first.assistCount}회`}
    />
  );
};

const RankRowBoundary = ({ label, children }: { label: string; children: ReactNode }) => (
  <ErrorBoundary fallback={() => <RecordMessageRow label={label} message={LOAD_ERROR_MESSAGE} />}>
    <Suspense fallback={<Skeleton render={<span />} className="block h-[19.5px] p-0" />} clientOnly>
      {children}
    </Suspense>
  </ErrorBoundary>
);

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Statistics (응원왕·댓글왕)
 * -----------------------------------------------------------------------------------------------*/

export const Statistics = ({ className, ...props }: ComponentProps<'div'>) => {
  const { leagueId } = useLeagueCardContext();
  const { data } = useSuspenseLeagueStatistics({ leagueId });
  const { mostCheeredTeam, mostCheerTalksTeam } = data;

  if (!mostCheeredTeam && !mostCheerTalksTeam) return null;

  return (
    <div
      className={cn(
        'column gap-1.5 rounded-[10px] border border-greyscale-50 pt-[11px] pr-[13px] pb-[9px] pl-[15px]',
        className,
      )}
      {...props}
    >
      {mostCheeredTeam && (
        <RecordRow
          label="응원왕"
          name={mostCheeredTeam.teamName}
          value={`${mostCheeredTeam.cheerCount ?? 0}회`}
        />
      )}
      {mostCheerTalksTeam && (
        <RecordRow
          label="댓글왕"
          name={mostCheerTalksTeam.teamName}
          value={`${mostCheerTalksTeam.cheerTalksCount ?? 0}회`}
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------------------------------
 * LeagueCard.Divider
 * -----------------------------------------------------------------------------------------------*/

export const Divider = ({ className, ...props }: ComponentProps<'hr'>) => {
  return <hr className={cn('h-px w-full border-none bg-greyscale-50', className)} {...props} />;
};

/* -------------------------------------------------------------------------------------------------
 * Shared
 * -----------------------------------------------------------------------------------------------*/

const RecordLabel = ({ children }: { children: ReactNode }) => (
  <span className="w-14 shrink-0 text-greyscale-300">{children}</span>
);

interface RecordRowProps {
  label: string;
  name: string;
  value: string;
}

/** 기록이 있을 때: 라벨 · 이름 · 값 */
const RecordRow = ({ label, name, value }: RecordRowProps) => (
  <span className="center-y min-h-[19.5px] w-full text-xs">
    <RecordLabel>{label}</RecordLabel>
    <span className="min-w-0 flex-1 truncate font-medium text-greyscale-900">{name}</span>
    <span className="shrink-0 pl-2 font-medium text-(--color-primary-600)">{value}</span>
  </span>
);

interface RecordMessageRowProps {
  label: string;
  message: string;
}

/** 기록이 없거나 불러오지 못했을 때: 라벨 · 안내 문구 */
const RecordMessageRow = ({ label, message }: RecordMessageRowProps) => (
  <span className="center-y min-h-[19.5px] w-full text-xs">
    <RecordLabel>{label}</RecordLabel>
    <span className="flex-1 text-greyscale-300">{message}</span>
  </span>
);

const TeamLogo = ({
  src,
  name,
  size,
}: {
  src: string | null | undefined;
  name: string;
  size: number;
}) => (
  <Image
    className="shrink-0 rounded-full object-contain"
    src={getLogoSrc(src)}
    alt={`${name} 로고`}
    width={size}
    height={size}
  />
);
