'use client';

import Link from 'next/link';
import StudyToday from '@/components/StudyToday';
import { exams, useExam } from '@/components/ExamChoice';
import AccountStatusChip from '@/components/AccountStatusChip';
import GuideVideo from '@/components/GuideVideo';
import { StudyIcon } from '@/components/StudyArt';
import styles from '@/components/StudyToday.module.css';

export default function StudyHome() {
  const {goal}=useExam();
  if(!goal)return null;
  return (
    <div className={'learn-flow ' + styles.home}>
      <h1>{exams[goal].title}</h1>
      <StudyToday goal={goal} />
      <div className={styles.utilities} key={goal}>
        <GuideVideo topic={goal} />
        <details className={styles.more+(goal==='lecture'?' app-hide':'')}>
          <summary>{goal === 'lecture' ? '학습 도구와 계정' : '무료 복습과 계정'}</summary>
          {goal === 'lecture' ? (
            <div className={'app-hide ' + styles.otherLinks}>
              <Link href="/ask/"><StudyIcon name="chat" size={32} />교재 내용 AI에게 묻기</Link>
              <Link href="/counsel/"><StudyIcon name="book" size={32} />2차 면접 연습</Link>
            </div>
          ) : (
            <p>한 장씩 연습하는 건 계속 무료예요. 자주 틀린 용어를 모은 첫 묶음은 계정당 한 번 무료이고, 다음 묶음부터는 이용권이 필요해요.</p>
          )}
          <AccountStatusChip />
        </details>
      </div>
    </div>
  );
}
