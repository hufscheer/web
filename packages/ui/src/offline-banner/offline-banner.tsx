'use client';

import { type ReactNode, useSyncExternalStore } from 'react';

import * as styles from './offline-banner.css';

const subscribe = (onChange: () => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);

  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

const getSnapshot = () => navigator.onLine;
const getServerSnapshot = () => true;

export interface OfflineBannerProps {
  children: ReactNode;
}

/** 기기가 오프라인인 동안 안내를 띄운다. 스크린 리더가 읽도록 영역은 항상 두고 내용만 바꾼다. */
export const OfflineBanner = ({ children }: OfflineBannerProps) => {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div role="status" className={styles.region}>
      {!isOnline && <div className={styles.banner}>{children}</div>}
    </div>
  );
};
