import '@hcc/ui/styles.css';
import '~/app/(desktop)/globals.css';
import type { Metadata } from 'next';
import type { PropsWithChildren } from 'react';

import { OfflineBanner } from '@hcc/ui';

import { Provider } from './provider';

export const metadata: Metadata = {
  title: '훕치치 매니저',
  description: '대회 운영자를 위한 데스크탑 대시보드',
};

const RootLayout = ({ children }: PropsWithChildren) => {
  return (
    <html lang="ko">
      <body>
        <Provider>{children}</Provider>
        <OfflineBanner>인터넷 연결이 끊겼어요. 연결되면 이어서 불러올게요.</OfflineBanner>
      </body>
    </html>
  );
};

export default RootLayout;
