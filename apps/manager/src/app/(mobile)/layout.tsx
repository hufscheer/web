import '~/styles/globals.css';
import type { Metadata } from 'next';
import type { PropsWithChildren } from 'react';

import { ThemeStyle, Toaster } from '@hcc/ui';
import { Analytics } from '@vercel/analytics/next';

import { Layout } from '~/components/layout';

import { Pretendard } from './_fonts';
import { Provider } from './provider';

export const metadata: Metadata = {
  title: '훕치치 매니저',
  description: '한국외대 스포츠 플랫폼 훕치치 매니저 페이지',
};

const RootLayout = ({ children }: PropsWithChildren) => {
  return (
    <html lang="ko">
      <body className={Pretendard.className}>
        <ThemeStyle />
        <Provider>
          <Layout>{children}</Layout>
        </Provider>
        <Analytics />
        <Toaster />
      </body>
    </html>
  );
};

export default RootLayout;
