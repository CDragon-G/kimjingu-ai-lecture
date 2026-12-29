'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StudyToday, { type Goal } from '@/components/StudyToday';
import AccountStatusChip from '@/components/AccountStatusChip';
import GuideVideo from '@/components/GuideVideo';
import { StudyIcon } from '@/components/StudyArt';
import styles from '@/components/StudyToday.module.css';

const preference = 'study-home-goal:v1';
let lastGoal: Goal = 'lecture';
const goals = [
  { key: 'lecture', title: '청소년상담사', subtitle: '3급' },
  { key: 'imyong', title: '전문상담교사', subtitle: '임용' },
] as const;

export default function StudyHome() {
  // 이 기기에서 고른 학습 화면만 기억합니다. 진도와 이용권은 기존 저장소에서 읽습니다.
  const [goal, setGoal] = useState<Goal | null>(null);
  useEffect(() => {
    try { lastGoal = localStorage.getItem(preference) === 'imyong' ? 'imyong' : 'lecture'; } catch { /* 화면 선택을 메모리에 유지 */ }
    setGoal(lastGoal);
  }, []);

  function switchGoal(next: Goal) {
    lastGoal = next;
    setGoal(next);
    try { localStorage.setItem(preference, next); } catch { /* 이 화면에서는 계속 전환할 수 있어요. */ }
    window.dispatchEvent(new Event('study-goal-change'));
  }

  return (
    <div className={'learn-flow ' + styles.home}>
      <h1>오늘의 학습</h1>
      <div role="group" aria-label="준비하는 시험" className={styles.switcher}>
        {goals.map(({ key, title, subtitle }) => (
          <button key={key} type="button" aria-pressed={goal === key} onClick={() => switchGoal(key)}>
            <span>{title}</span> <span>{subtitle}</span>
          </button>
        ))}
      </div>
      <StudyToday goal={goal} />
      {goal && <div className={styles.utilities} key={goal}>
        <GuideVideo topic={goal} />
        <details className={styles.more}>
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
      </div>}
    </div>
  );
}
