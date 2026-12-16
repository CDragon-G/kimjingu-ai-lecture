'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Player() {
  const [h, setH] = useState(980);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type?: string; h?: number } | null;
      if (d && d.type === 'lecture-height' && typeof d.h === 'number') setH(Math.max(560, Math.ceil(d.h) + 4));
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  return (
    <div className="stack">
      <div className="row-between wrap">
        <div className="eyebrow">청소년상담사 3급 · 발달심리 · 시범 강의</div>
        <div className="row wrap" style={{ gap: 6 }}>
          <Link href="/lectures" className="btn sm ghost">← 강의 목록</Link>
          <Link href="/cards" className="btn sm">카드 복습</Link>
          <a href="/demo/lecture-dev-principles.html" target="_blank" rel="noreferrer" className="btn sm">새 창으로 크게 보기</a>
        </div>
      </div>
      <iframe
        src="/demo/lecture-dev-principles.html"
        title="발달의 원리 시범 강의"
        style={{ width: '100%', height: h, border: 0, borderRadius: 18, background: 'transparent' }}
        allow="autoplay"
      />
    </div>
  );
}
