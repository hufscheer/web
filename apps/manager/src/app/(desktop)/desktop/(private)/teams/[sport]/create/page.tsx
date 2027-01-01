import { QueryBoundary } from '~/app/(desktop)/_components/query-boundary';
import { parseSport } from '~/utils/sport';

import { TeamCreate } from './_components/team-create';

type Props = { params: Promise<{ sport: string }> };

const TeamCreatePage = async ({ params }: Props) => {
  const { sport } = await params;
  const sportType = parseSport(sport);

  return (
    <QueryBoundary>
      <TeamCreate sportType={sportType} />
    </QueryBoundary>
  );
};

export default TeamCreatePage;
