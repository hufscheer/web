'use client';

import { CloseIcon } from '@hcc/icons';
import { BottomSheet, Button, LoadingRegion, Skeleton } from '@hcc/ui';
import { ErrorBoundary, Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { startTransition, useMemo, useState } from 'react';

import { organizationQueries } from '~/api';
import { LeagueStatusBadge } from '~/components/league-status-badge';
import { RadioCard } from '~/components/radio-card';
import { useOrganizationId } from '~/hooks/useOrganizationId';

export const OrgName = () => {
  const { data: organizations } = useSuspenseQuery(organizationQueries.list);
  const { organizationId } = useOrganizationId();

  const currentOrg = useMemo(
    () => organizations.find((o) => o.id === organizationId),
    [organizations, organizationId],
  );

  return <span>{currentOrg?.name ?? '—'}</span>;
};

export const OrgSwitcher = () => {
  const [selectedOrg, setSelectedOrg] = useState<number | null>(null);

  const { organizationId, setOrganizationId } = useOrganizationId();

  const handleConfirm = () => {
    if (selectedOrg === null) return;

    startTransition(() => {
      setOrganizationId(selectedOrg, { scroll: false, history: 'replace' });
    });
  };

  const handleClose = () => {
    setSelectedOrg(null);
  };

  return (
    <BottomSheet onClose={handleClose}>
      <BottomSheet.Trigger className="inline-flex cursor-pointer items-center truncate rounded-full border border-[#007AFF] px-3 py-1 text-xs leading-[1.5] font-medium tracking-[0%] text-[#007AFF] transition-colors hover:bg-(--color-primary-100)">
        학교 변경
      </BottomSheet.Trigger>

      <BottomSheet.Content>
        <BottomSheet.Header className="!flex flex-row items-start justify-between !px-5">
          <BottomSheet.Title>응원할 학교를 선택해주세요</BottomSheet.Title>

          <BottomSheet.Close>
            <CloseIcon width={24} height={24} />
          </BottomSheet.Close>
        </BottomSheet.Header>

        <ErrorBoundary fallback={null}>
          <Suspense fallback={<OrganizationListSkeleton />}>
            <OrganizationList
              currentId={organizationId}
              selectedOrg={selectedOrg}
              handleSelectedOrg={setSelectedOrg}
            />
          </Suspense>
        </ErrorBoundary>

        <BottomSheet.Footer>
          <BottomSheet.Close asChild>
            <Button type="button" disabled={selectedOrg === null} onClick={handleConfirm}>
              선택완료
            </Button>
          </BottomSheet.Close>
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet>
  );
};

interface OrganizationListProps {
  currentId: number;
  selectedOrg: number | null;
  handleSelectedOrg: (org: number) => void;
}

const OrganizationList = ({ currentId, selectedOrg, handleSelectedOrg }: OrganizationListProps) => {
  const { data: organizations } = useSuspenseQuery(organizationQueries.list);

  const alternatives = useMemo(
    () => organizations.filter((o) => o.id !== currentId),
    [organizations, currentId],
  );

  return (
    <RadioCard.Group value={selectedOrg} onValueChange={handleSelectedOrg} className="px-5">
      {alternatives.map(({ id, name, logoImageUrl, isLeagueOngoing }) => (
        <RadioCard.Root value={id} key={id}>
          <div className="flex w-full justify-between">
            <div className="flex items-center gap-3">
              <Image
                src={logoImageUrl ?? '/images/fallback-image.webp'}
                width={36}
                height={36}
                alt={`${name} 로고`}
                className="size-9 shrink-0 rounded-full object-contain"
              />

              <span className="truncate text-xs leading-[1.5] font-semibold tracking-[0%] text-neutral-400 in-data-checked:text-[var(--color-primary-600)]">
                {name}
              </span>
            </div>

            <LeagueStatusBadge isLeagueOngoing={isLeagueOngoing} />
          </div>
        </RadioCard.Root>
      ))}
    </RadioCard.Group>
  );
};

export const OrganizationListSkeleton = () => {
  return (
    <LoadingRegion className="flex flex-col gap-2.5 py-5">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-24 rounded-2xl" />
      ))}
    </LoadingRegion>
  );
};
