import type { ComponentProps } from 'react';

import { clsx } from 'clsx';

import * as styles from './skeleton.css';

export interface SkeletonProps extends ComponentProps<'div'> {}

export const Skeleton = ({ className, ...props }: SkeletonProps) => {
  return <div aria-hidden className={clsx(styles.skeleton, className)} {...props} />;
};
