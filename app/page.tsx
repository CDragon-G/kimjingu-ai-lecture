import Link from 'next/link';
import NativeHubRedirect from '@/components/NativeHubRedirect';
import styles from './welcome.module.css';

export default function Home(){
  return <main className={'hub-page '+styles.page}>
    <NativeHubRedirect/>
    <header className={styles.header}>
      <Link href="/study/" className="row bold"><span className="brand-mark">우연</span>계획된 우연 AI 강의</Link>
      <Link href="/account/" className="btn">내 계정</Link>
    </header>
    <section className={styles.intro}>
      <div className="eyebrow">청소년상담사 3급 · 전문상담교사 임용</div>
      <h1>오늘은 무엇을<br/>다시 익힐까요?</h1>
      <p>강의를 듣고 헷갈린 부분을 확인하거나, 임용 시험에 필요한 용어를 직접 써 보세요.</p>
      <Link className="btn primary" href="/study/">오늘의 학습으로 →</Link>
    </section>
    <div className={styles.paths}>
      <article>
        <span>청소년상담사 3급 · 발달심리</span>
        <h2>확신도 점검</h2>
        <p>네 문제를 풀고 답을 얼마나 확신했는지 표시하세요. 맞을 줄 알았는데 틀린 문제부터 강의 장면을 다시 볼 수 있어요.</p>
        <div className={styles.links}>
          <Link className="btn" href="/study/confidence/">4문제 풀고 약점 찾기</Link>
          <Link href="/lectures/play/?id=dev01">1강 먼저 듣기 →</Link>
        </div>
      </article>
      <article>
        <span>전문상담교사 임용 · 상담이론</span>
        <h2>임용 암기카드</h2>
        <p>한 장씩 답을 쓰는 건 언제나 무료예요. 자주 틀린 용어만 모은 첫 복습 묶음은 계정당 한 번 무료로 풀 수 있어요.</p>
        <div className={styles.links}>
          <Link className="btn" href="/cards/imyong/">임용 카드 보기</Link>
          <Link href="/cards/imyong/focus/">한 장씩 답 입력하기 →</Link>
        </div>
      </article>
    </div>
    <div className={styles.info}>
      <h2>처음이라면</h2>
      <p>시범 강의와 예시 카드는 바로 볼 수 있어요. 확신도 점검과 임용 카드 쓰기는 기존 강의 계정으로 로그인하면 다른 기기에서도 이어서 공부할 수 있어요.</p>
      <p>시범 강의는 검수 중인 초안입니다. 두 번째 집중 복습 묶음부터는 이용권이 필요하며 신규 구독은 준비 중입니다.</p>
    </div>
    <footer className={styles.footer}>
      <Link href="/lectures/">전체 강의</Link><Link href="/review/">강의 복습</Link><Link href="/plans/">내 이용권</Link>
      <Link href="/privacy/">개인정보 처리방침</Link><Link href="/terms/">이용약관</Link><Link href="/admin/">관리자</Link>
    </footer>
  </main>;
}
