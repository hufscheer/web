import type { Meta } from '@storybook/react-vite';

import { Skeleton } from '../skeleton';
import { LoadingRegion } from './loading-region';

export default {
  title: 'LoadingRegion',
  component: LoadingRegion,
} satisfies Meta<typeof LoadingRegion>;

export const Default: Meta<typeof LoadingRegion> = {
  render: () => (
    <LoadingRegion style={{ display: 'grid', gap: 12 }}>
      <Skeleton style={{ height: 24 }} />
      <Skeleton style={{ height: 96 }} />
    </LoadingRegion>
  ),
};
