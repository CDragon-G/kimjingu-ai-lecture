import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: '김진구 청소년상담사 3급 AI 강의 · 프로토타입',
  description: '청소년상담사 3급 AI 강의 사이트 프로토타입 (모든 데이터는 예시)',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f5f59',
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
        <div className="demo-ribbon">
          <span>프로토타입 · 모든 숫자와 회원 정보는 예시이고, AI·결제·로그인은 실제로 동작하지 않아요</span>
          <Link href="/">시연 순서 보기</Link>
        </div>
        {children}
      </body>
    </html>
  );
}
