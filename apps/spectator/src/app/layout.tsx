import '@hcc/ui/styles.css';
import '~/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import type { PropsWithChildren } from 'react';

import { Toaster } from '@hcc/ui';

import { AnalyticsProvider } from '~/app/analytics';
import { Layout } from '~/components/layout';

import { Provider } from './provider';
import { ServiceWorkerRegister } from './service-worker';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.hufscheer.com'),
  title: { default: '훕치치', template: '%s | 훕치치' },
  description: '한국외대 스포츠 플랫폼 훕치치',
  openGraph: {
    title: { default: '훕치치', template: '%s | 훕치치' },
  },
  twitter: {
    title: { default: '훕치치', template: '%s | 훕치치' },
  },
  appleWebApp: {
    capable: true,
    title: '훕치치',
    statusBarStyle: 'default',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  // iOS는 cover일 때만 env(safe-area-inset-*)에 실제 값을 준다.
  viewportFit: 'cover',
};

const RootLayout = ({ children }: PropsWithChildren) => {
  return (
    <html dir="ltr" lang="ko">
      <head>
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>

      <body>
        <Provider>
          <Layout>{children}</Layout>
        </Provider>

        <AnalyticsProvider />
        <ServiceWorkerRegister />
        <Toaster />
      </body>
    </html>
  );
};

export default RootLayout;
