import Link from 'next/link';
import { StudyIcon } from '@/components/StudyArt';
import ui from '@/components/Practice.module.css';
import ReviewToday from '@/components/ReviewToday';

export default function Review() {
  return (
    <div className={'stack-lg learn-flow '+ui.center}>
      <header className={ui.heading}>
        <StudyIcon name="review" size={54}/>
        <div><h1 className="page-title">강의 복습</h1><p>오늘 다시 볼 문제와 카드</p></div>
      </header>
      <ReviewToday />
      <details className={ui.fold}>
        <summary>다른 복습 찾기</summary>
        <div className="stack">
          <Link className="btn soft" href="/study/confidence/">발달심리 4문제 풀기</Link>
          <Link className="btn" href="/cards/imyong/focus/">임용 · 자주 틀린 용어 보기</Link>
        </div>
      </details>
    </div>
  );
}
