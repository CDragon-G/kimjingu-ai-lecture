'use client';
import Link from 'next/link';
import { useAccount } from '@/components/AccountProvider';

// 로그인 상태와 계정 저장 상태를 한 줄로 보여 줘요.
export default function AccountChip({ compact = false }: { compact?: boolean }) {
  const { on, ready, session, sync, syncing } = useAccount();
  if (!on) {
    if (compact) return null;
    return (
      <div className="xs muted" style={{ padding: '6px 10px', lineHeight: 1.5 }}>
        학습 기록은 이 브라우저에 저장돼요.
      </div>
    );
  }
  if (!ready) return null;
  if (!session) {
    return (
      <Link href="/login" className={compact ? 'btn sm primary' : 'btn primary block'}>
        로그인
      </Link>
    );
  }
  const state = syncing ? '저장 중' : sync && !sync.ok ? '저장 다시 시도' : '계정에 저장됨';
  if (compact) {
    return (
      <Link href="/account" className="btn sm ghost" title={session.user.email}>
        ◍ 내 계정
      </Link>
    );
  }
  return (
    <Link href="/account" className="nav-link" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
      <span className="small bold" style={{ wordBreak: 'break-all' }}>{session.user.email}</span>
      <span className="xs muted">{state}</span>
    </Link>
  );
}
