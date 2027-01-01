import type { Metadata } from 'next';

import { getQueryClient } from '@hcc/api-base';
import * as Tabs from '@radix-ui/react-tabs';
import { Suspense } from '@suspensive/react';
import { redirect } from 'next/navigation';

import type { GameType } from '~/api';

import { gameQueries } from '~/api';
import { parseSport } from '~/app/org/[orgId]/[sport]/_utils';
import { GameLiveSync } from '~/app/org/[orgId]/_components/game-live-sync';
import { GameTabsRoot } from '~/app/org/[orgId]/_components/game-tabs-root';
import { Banner } from '~/app/org/[orgId]/_components/game/banner';
import { BannerSkeleton } from '~/app/org/[orgId]/_components/game/banner/banner-skeleton';
import { CheerTalk } from '~/app/org/[orgId]/_components/game/cheer-talk';
import { CheerVS, CheerVSSkeleton } from '~/app/org/[orgId]/_components/game/cheer-vs';
import { LineupTab } from '~/app/org/[orgId]/_components/game/lineup-tab';
import { RequireGame } from '~/app/org/[orgId]/_components/game/require-game';
import { TabSpinner } from '~/app/org/[orgId]/_components/game/tab-spinner';
import { TimelineTab } from '~/app/org/[orgId]/_components/game/timeline-tab';
import { VideoTab } from '~/app/org/[orgId]/_components/game/video-tab';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { Header } from '~/components/layout';
import { TabTrigger } from '~/components/ui';
import { routes } from '~/constants/routes';

type Props = {
  params: Promise<{ orgId: string; sport: string; id: string }>;
};

const Page = async ({ params }: Props) => {
  const { orgId: _orgId, sport: slug, id: _id } = await params;
  const sport = parseSport(slug);
  const orgId = Number(_orgId);
  const id = Number(_id);

  if (Number.isNaN(id) || id <= 0) {
    redirect(routes.home({ orgId, sport }));
  }

  return (
    <div className="flex h-dvh flex-col bg-white">
      <GameLiveSync gameId={id} />

      <Header.Root
        left={<Header.Arrow />}
        center={<Header.LinkLogo sport={sport} orgId={orgId} />}
      />

      <QueryErrorBoundary message="경기 정보를 불러오지 못했어요.">
        <Suspense clientOnly fallback={null}>
          <RequireGame gameId={id} />
        </Suspense>

        <Suspense clientOnly fallback={<BannerSkeleton />}>
          <Banner gameId={id} />
        </Suspense>

        <QueryErrorBoundary message="응원 수를 불러오지 못했어요.">
          <Suspense clientOnly fallback={<CheerVSSkeleton />}>
            <CheerVS gameId={id} />
          </Suspense>
        </QueryErrorBoundary>

        <hr className="h-2 w-full border-none bg-neutral-50" />

        <GameTabsRoot className="flex min-h-0 flex-1 flex-col">
          <Tabs.List className="sticky top-0 z-10 flex h-12 flex-shrink-0 gap-5 border-b border-neutral-100 bg-white px-5">
            <TabTrigger className="size-full" value="cheer">
              응원
            </TabTrigger>
            <TabTrigger className="size-full" value="lineup">
              라인업
            </TabTrigger>
            <TabTrigger className="size-full" value="timeline">
              타임라인
            </TabTrigger>
            <TabTrigger className="size-full" value="video">
              영상
            </TabTrigger>
          </Tabs.List>

          <Tabs.Content
            value="cheer"
            className="flex min-h-0 flex-1 flex-col bg-[#EBEBEB] outline-none"
          >
            <QueryErrorBoundary message="응원톡을 불러오지 못했어요.">
              <Suspense clientOnly fallback={<TabSpinner />}>
                <CheerTalk gameId={id} />
              </Suspense>
            </QueryErrorBoundary>
          </Tabs.Content>

          <Tabs.Content value="lineup" className="overflow-y-auto outline-none">
            <QueryErrorBoundary message="라인업을 불러오지 못했어요.">
              <Suspense clientOnly fallback={<TabSpinner />}>
                <LineupTab gameId={id} />
              </Suspense>
            </QueryErrorBoundary>
          </Tabs.Content>

          <Tabs.Content value="timeline" className="overflow-y-auto outline-none">
            <QueryErrorBoundary message="타임라인을 불러오지 못했어요.">
              <Suspense clientOnly fallback={<TabSpinner />}>
                <TimelineTab gameId={id} />
              </Suspense>
            </QueryErrorBoundary>
          </Tabs.Content>

          <Tabs.Content value="video" className="overflow-y-auto outline-none">
            <QueryErrorBoundary message="영상을 불러오지 못했어요.">
              <Suspense clientOnly fallback={<TabSpinner />}>
                <VideoTab gameId={id} />
              </Suspense>
            </QueryErrorBoundary>
          </Tabs.Content>
        </GameTabsRoot>
      </QueryErrorBoundary>
    </div>
  );
};

export default Page;

// 빌드 때는 미리 그리지 않고 처음 요청 때 그려 캐시한다(주기는 상위 layout 의 revalidate)
export const generateStaticParams = async () => [];

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { id: _id } = await params;
  const id = Number(_id);

  if (!_id || Number.isNaN(id) || id <= 0) return {};

  // 캐시(ISR)되는 페이지는 메타데이터 오류가 곧 페이지 오류(500)가 된다. 전처럼 제목 없이 그리고 본문은 클라이언트가 가져온다
  const game: GameType | null = await getQueryClient()
    .query(gameQueries.detail({ gameId: id }))
    .catch(() => null);
  if (!game) return {};

  const teamNames = game.gameTeams.map((t) => t.gameTeamName);
  const title =
    teamNames.length === 2 ? `${game.gameName} - ${teamNames[0]} : ${teamNames[1]}` : game.gameName;

  return {
    title,
    openGraph: { title },
    twitter: { title },
  };
};
