import { tokens, Typography } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PageSpinner } from '~/app/(mobile)/(private)/_components/page-spinner';
import { Header } from '~/components/layout';
import { routes } from '~/constants/routes';

import { LeagueSections } from './_components/league-sections';

const CreateGameMenu = ({ id }: { id: number }) => (
  <Typography color={tokens.color.neutral[500]} weight="semibold" asChild>
    <Link href={`/${routes.game_create(id)}`}>경기 생성</Link>
  </Typography>
);

type Props = {
  params: Promise<{ id: number }>;
};

const Page = async ({ params }: Props) => {
  const { id: _id } = await params;

  if (!_id || Number.isNaN(Number(_id))) notFound();
  const id = Number(_id);

  return (
    <>
      <Header title="대회 내 경기 관리" menu={<CreateGameMenu id={id} />} arrow />

      <div className="column h-full overflow-y-auto">
        <Suspense clientOnly fallback={<PageSpinner />}>
          <LeagueSections id={id} />
        </Suspense>
      </div>
    </>
  );
};

export default Page;
