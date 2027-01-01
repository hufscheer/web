import { notFound } from 'next/navigation';

import { QueryBoundary } from '~/app/(desktop)/_components/query-boundary';
import { parseSport } from '~/utils/sport';

import { TeamEdit } from './_components/team-edit';

type Props = { params: Promise<{ sport: string; id: string }> };

const TeamEditPage = async ({ params }: Props) => {
  const { sport, id } = await params;
  const sportType = parseSport(sport);
  const teamId = Number(id);
  if (!Number.isFinite(teamId)) notFound();

  return (
    <QueryBoundary>
      <TeamEdit teamId={teamId} sportType={sportType} />
    </QueryBoundary>
  );
};

export default TeamEditPage;
