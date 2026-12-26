import Link from 'next/link';
import StudyToday from '@/components/StudyToday';
import AccountStatusChip from '@/components/AccountStatusChip';
import GuideVideo from '@/components/GuideVideo';

export default function StudyHome() {
  return (
    <div className="stack-lg learn-flow">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">계획된 우연 · 학습 홈</div>
          <h1 className="page-title">오늘의 학습</h1>
        </div>
        <AccountStatusChip />
      </div>
      <section className="stack" aria-labelledby="paths-heading">
        <h2 id="paths-heading" className="section-title">어떻게 공부할까요?</h2>
        <div className="grid-2 learn-paths">
          <article className="card stack">
            <span className="eyebrow">청소년상담사 3급 · 발달심리 1~4강</span>
            <h3>확신도 점검</h3>
            <p>답을 얼마나 확신했는지 표시해 보세요. 맞다고 믿었지만 틀린 문제부터 강의로 돌아가 볼 수 있어요.</p>
            <div className="stack learn-actions">
              <Link className="btn primary" href="/study/confidence/">4문제 풀고 약점 찾기</Link>
              <GuideVideo topic="lecture" />
            </div>
          </article>
          <article className="card stack">
            <span className="eyebrow">전문상담교사 임용 · 상담이론 12장</span>
            <h3>임용 암기카드</h3>
            <p>한 장씩 답을 써 보세요. 자주 틀리는 용어만 모아서 다시 풀 수 있어요. 첫 묶음은 계정당 한 번 무료예요.</p>
            <div className="stack learn-actions">
              <Link className="btn primary" href="/cards/imyong/focus/">답 입력과 집중 복습</Link>
              <Link className="btn ghost" href="/cards/imyong/">예시 카드와 사용법 보기</Link>
            </div>
          </article>
        </div>
      </section>
      <section className="stack">
        <div className="row-between wrap">
          <h2 className="section-title">청소년상담사 강의</h2>
          <Link className="btn ghost small" href="/lectures/">전체 강의 보기 →</Link>
        </div>
        <StudyToday />
      </section>
      <div className="card stack app-hide">
        <h2 className="section-title">다른 학습 도구</h2>
        <div className="row wrap">
          <Link href="/ask/" className="btn">교재 내용 AI에게 묻기</Link>
          <Link href="/counsel/" className="btn">2차 면접 연습</Link>
        </div>
      </div>
    </div>
  );
}
