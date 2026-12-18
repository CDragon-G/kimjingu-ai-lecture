'use client';
import Link from 'next/link';
import { useAccount } from '@/components/AccountProvider';

// 오늘의 학습 위쪽 칩: 로그인 여부와 기록 저장 위치를 짧게 알려 줘요.
export default function AccountStatusChip() {
  const { on, ready, session, syncing, sync } = useAccount();
  if (!on) return <span className="chip">기록은 이 브라우저에 저장</span>;
  if (!ready) return null;
  if (!session) return <Link href="/login" className="chip">로그인하면 어느 기기에서나 이어져요</Link>;
  const t = syncing ? '계정에 저장 중' : sync && !sync.ok ? '저장을 다시 시도해요' : '계정에 저장됨';
  return <Link href="/account" className="chip">{t}</Link>;
}
