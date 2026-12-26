import Link from 'next/link';
import ReviewToday from '@/components/ReviewToday';

export default function Review() {
  return (
    <div className="stack-lg learn-flow">
      <header className="stack">
        <div className="eyebrow">청소년상담사 3급</div>
        <h1 className="page-title">강의 복습</h1>
        <p className="learn-note">강의에서 푼 문제와 카드 중 오늘 다시 볼 내용을 모았어요.</p>
      </header>
      <ReviewToday />
      <section className="card stack">
        <h2 className="section-title">다른 복습을 찾고 있나요?</h2>
        <Link className="btn soft" href="/study/confidence/">발달심리 4문제 · 확신도 점검</Link>
        <Link className="btn" href="/cards/imyong/focus/">임용 암기카드 · 자주 틀린 용어 복습</Link>
      </section>
    </div>
  );
}
