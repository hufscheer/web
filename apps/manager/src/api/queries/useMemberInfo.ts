import { useQuery } from '@hcc/api-base';

import { queryKeys } from '../queryKey';

export const useMemberInfo = () => useQuery(queryKeys.members.info);
