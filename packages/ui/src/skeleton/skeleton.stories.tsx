import type { Meta } from '@storybook/react-vite';

import { Skeleton } from './skeleton';

export default {
  title: 'Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;

export const Default: Meta<typeof Skeleton> = {
  render: () => <Skeleton style={{ height: 96 }} />,
};
