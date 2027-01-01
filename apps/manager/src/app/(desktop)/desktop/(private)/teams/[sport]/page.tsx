import { QueryBoundary } from '~/app/(desktop)/_components/query-boundary';
import { parseSport } from '~/utils/sport';

import TeamsClient from './_components/teams-client';

type Props = { params: Promise<{ sport: string }> };

const TeamsPage = async ({ params }: Props) => {
  const { sport } = await params;
  parseSport(sport);

  return (
    <QueryBoundary>
      <TeamsClient />
    </QueryBoundary>
  );
};

export default TeamsPage;
