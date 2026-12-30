import { tokens, Typography } from '@hcc/ui';
import Link from 'next/link';

import { Header } from '~/components/layout';
import { routes } from '~/constants/routes';

import { CheerTalkTabs } from './_components/cheertalk-tab';

const BlockedTalkMenu = () => (
  <Typography color={tokens.color.neutral[500]} weight="semibold" asChild>
    <Link href={`/${routes.cheertalk_block}`}>가려진 목록</Link>
  </Typography>
);

const Page = () => {
  return (
    <>
      <Header title="응원톡 관리" menu={<BlockedTalkMenu />} arrow />

      <div className="column h-full gap-2 overflow-hidden bg-white px-5 py-4">
        <CheerTalkTabs />
      </div>
    </>
  );
};

export default Page;
