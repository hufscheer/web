import type { Metadata } from 'next';

import { getQueryClient } from '@hcc/api-base';
import { Suspense } from '@suspensive/react';
import { redirect } from 'next/navigation';

import type { TeamDetailType } from '~/api';

import { teamQueries } from '~/api';
import { parseSport } from '~/app/org/[orgId]/[sport]/_utils';
import { QueryErrorBoundary } from '~/app/org/[orgId]/_components/query-error-boundary';
import { TeamInfo, TeamInfoSkeleton } from '~/app/org/[orgId]/_components/team-detail/team-info';
import { Header } from '~/components/layout';
import { routes } from '~/constants/routes';

interface Props {
  params: Promise<{ orgId: string; sport: string; id: string }>;
}

const Page = async ({ params }: Props) => {
  const { orgId: _orgId, sport: slug, id: _id } = await params;
  const sport = parseSport(slug);
  const orgId = Number(_orgId);
  const id = Number(_id);

  if (Number.isNaN(id) || id <= 0) {
    redirect(routes.home({ orgId, sport }));
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Header.Root
        left={<Header.Arrow />}
        center={<Header.LinkLogo sport={sport} orgId={orgId} />}
      />
      <div className="flex flex-1 flex-col">
        <QueryErrorBoundary message="팀 정보를 불러오지 못했어요.">
          <Suspense clientOnly fallback={<TeamInfoSkeleton />}>
            <TeamInfo id={id} />
          </Suspense>
        </QueryErrorBoundary>
      </div>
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
  const team: TeamDetailType | null = await getQueryClient()
    .query(teamQueries.detail({ id }))
    .catch(() => null);
  if (!team) return {};

  const title = team.name;

  return {
    title,
    openGraph: { title },
    twitter: { title },
  };
};
