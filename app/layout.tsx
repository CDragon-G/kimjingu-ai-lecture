import type { Metadata, Viewport } from 'next';
import './globals.css';
import AccountProvider from '@/components/AccountProvider';
import TopRibbon from '@/components/TopRibbon';
import NativeBridge from '@/components/NativeBridge';

export const metadata: Metadata = {
  title: '김진구 청소년상담사 3급 AI 강의',
  description: '김진구 선생님이 검수한 청소년상담사 3급 AI 요점 강의 · 퀴즈 · 간격 복습',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: '김진구 AI 강의', statusBarStyle: 'default' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f5f59',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <NativeBridge />
        <AccountProvider>
          <TopRibbon />
          {children}
        </AccountProvider>
      </body>
    </html>
  );
}
