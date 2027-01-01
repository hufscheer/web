import type { ComponentProps, PropsWithChildren } from 'react';

import '@hcc/ui/styles.css';
import '~/styles/globals.css';
import { Skeleton } from '@hcc/ui';
import { ErrorBoundary, Suspense } from '@suspensive/react';

import { NavigationBar } from '~/app/org/[orgId]/_components/navigation-bar';
import { OrgName, OrgSwitcher } from '~/app/org/[orgId]/_components/org-switcher';
import { SportTab } from '~/app/org/[orgId]/_components/sport-tab';
import { Header } from '~/components/layout';

import { parseSport } from '../_utils';

interface MainLayoutProps extends PropsWithChildren {
  params: Promise<{ orgId: string; sport: string }>;
}

const MainLayout = async ({ params, children }: MainLayoutProps) => {
  const { orgId, sport: slug } = await params;
  const sport = parseSport(slug);

  return (
    <div className="relative flex min-h-dvh flex-col">
      <Header.Root
        left={<LeftSlot sport={sport} orgId={Number(orgId)} />}
        right={<OrgSwitcher />}
      />
      <SportTab />
      <div className="flex flex-1 flex-col pb-navbar-height">{children}</div>
      <NavigationBar />
    </div>
  );
};

export default MainLayout;

/* ----- presets ----- */

interface LeftSlotProps extends ComponentProps<typeof Header.LinkLogo> {}

const LeftSlot = ({ sport, orgId }: LeftSlotProps) => {
  return (
    <div className="flex items-center gap-3">
      <Header.LinkLogo sport={sport} orgId={orgId} />

      <ErrorBoundary fallback={null}>
        <Suspense clientOnly fallback={<Skeleton className="w-14" />}>
          <OrgName />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
};
