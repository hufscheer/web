import type { ComponentProps } from 'react';

import { clsx } from 'clsx';

import * as styles from './loading-region.css';

export interface LoadingRegionProps extends ComponentProps<'div'> {
  /** 스크린 리더가 읽는 문구 */
  label?: string;
}

/** 로딩 영역 하나를 감싼다. 안의 Skeleton 은 읽히지 않고 이 영역이 한 번만 알린다. */
export const LoadingRegion = ({
  label = '불러오는 중',
  className,
  children,
  ...props
}: LoadingRegionProps) => {
  return (
    <div role="status" className={clsx(styles.loadingRegion, className)} {...props}>
      <span className={styles.label}>{label}</span>
      {children}
    </div>
  );
};
