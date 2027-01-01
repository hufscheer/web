'use client';

import { useSuspenseQuery } from '@tanstack/react-query';

import { teamQueries } from '~/api';
import { PageHeader } from '~/app/(desktop)/_components/layout/page-header';
import { routes } from '~/app/(desktop)/_constants/routes';
import { TeamForm } from '~/app/(desktop)/desktop/(private)/teams/_components/team-form';
import { SPORTS } from '~/constants/sports';
import { useSport } from '~/hooks/useSport';

export const TeamCreate = () => {
  const sport = useSport();
  const { data: units } = useSuspenseQuery(teamQueries.units({ sportType: sport }));

  return (
    <div className="flex flex-col">
      <PageHeader
        title="팀 생성"
        breadcrumb={[
          '팀 관리',
          { label: SPORTS[sport].label, href: routes.teams(sport) },
          '팀 생성',
        ]}
        description="선수 관리에 등록된 선수만 검색돼요."
      />
      <div className="p-6">
        <TeamForm sport={sport} units={units} />
      </div>
    </div>
  );
};
