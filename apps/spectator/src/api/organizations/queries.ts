import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';

import type { OrganizationType } from './types';

import { fetcher } from '../fetcher';

export const organizationQueries = {
  list: queryOptions({
    queryKey: ['organizations', 'list'],
    queryFn: () => fetcher.get<OrganizationType[]>('organizations'),
  }),
};

export const useSuspenseOrganizations = () => useSuspenseQuery(organizationQueries.list);
