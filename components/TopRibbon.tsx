'use client';
import Link from 'next/link';
import { backendOn } from '@/lib/backend';

// 계정 저장소가 연결되기 전(시범 버전)에만 위에 안내 띠를 보여 줘요.
export default function TopRibbon() {
  if (backendOn()) return null;
  return (
    <div className="demo-ribbon">
      <span>시범 버전 · 로그인 없이 이 브라우저에만 학습 기록이 저장돼요. 결제와 AI 질문은 아직 시연용이에요</span>
      <Link href="/">둘러보기</Link>
    </div>
  );
}
