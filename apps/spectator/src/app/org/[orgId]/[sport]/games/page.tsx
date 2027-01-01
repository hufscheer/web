import { redirect } from 'next/navigation';

import { routes } from '~/constants/routes';

import { parseSport } from '../_utils';

type Props = {
  params: Promise<{ orgId: string; sport: string }>;
};

const Page = async ({ params }: Props) => {
  const { orgId, sport } = await params;

  redirect(routes.home({ orgId: Number(orgId), sport: parseSport(sport) }));
};

export default Page;
