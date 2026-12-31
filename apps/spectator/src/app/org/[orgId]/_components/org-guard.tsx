'use client';

import { useSuspenseQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { organizationQueries } from '~/api';
import { useOrganizationId } from '~/hooks/useOrganizationId';
import { abandonOrgSession } from '~/utils/org-session';

export const OrgGuard = () => {
  const router = useRouter();
  const { organizationId } = useOrganizationId();
  const { data: organizations } = useSuspenseQuery(organizationQueries.list);

  useEffect(() => {
    const exists = organizations.some((org) => org.id === organizationId);

    if (exists) return;
    abandonOrgSession(router);
  }, [organizationId, organizations, router]);

  return null;
};
