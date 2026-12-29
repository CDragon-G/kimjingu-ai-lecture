'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ExamSettings, useExam } from '@/components/ExamChoice';
import { useAccount } from '@/components/AccountProvider';
import { isNativeApp, rpc } from '@/lib/backend';
import { clearLocalLearning, isSyncKey } from '@/lib/sync';

const PLAN_NAME: Record<string, string> = { free: '무료 체험', beta: '런칭 · 베타', standard: '표준', premium: '합격 보장형', 'imyong-cards': '임용 암기카드' };

function exportLocal() {
  const out: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && isSyncKey(k)) {
      try {
        out[k] = JSON.parse(localStorage.getItem(k) || 'null');
      } catch {
        /* 건너뜀 */
      }
    }
  }
  const text = JSON.stringify({ exportedAt: new Date().toISOString(), data: out }, null, 2);
  if (isNativeApp()) {
    // 앱 안에서는 파일 내려받기가 안 돼서 복사로 대신해요.
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
      () => window.alert('학습 기록을 복사했어요. 메모 앱이나 메일에 붙여 넣어 보관하세요.'),
      () => window.alert('복사하지 못했어요. 웹사이트에서 내려받아 주세요.'),
    );
    return;
  }
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '계획된우연AI강의-학습기록.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function Account() {
  const { on, ready, session, profile, sync, syncing, syncAgain, logout } = useAccount();
  const {goal}=useExam();
  const [confirm, setConfirm] = useState('');
  const [delOpen, setDelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function deleteAccount() {
    setErr('');
    setBusy(true);
    try {
      await rpc('delete_my_account');
      await logout();
      window.location.replace('/');
    } catch (e) {
      setErr(e instanceof Error ? e.message : '탈퇴하지 못했어요');
      setBusy(false);
    }
  }

  if (!ready) return null;

  if (!on || !session) {
    return (
      <div className="stack-lg" style={{ maxWidth: 640 }}>
        <div>
          <div className="eyebrow">내 계정</div>
          <h1 className="page-title">학습 기록</h1>
        </div>
        <ExamSettings/>
        <div className="card stack">
          <span className="bold">{on ? '로그인하면 어느 기기에서나 이어서 공부할 수 있어요' : '학습 기록은 이 기기에 저장돼요'}</span>
          <span className="small muted">
            {on
              ? '지금까지 이 기기에서 한 진도·복습·노트는 로그인하면 계정으로 옮겨져요.'
              : '다른 기기나 다른 브라우저에서는 보이지 않아요. 브라우저 기록을 지우면 함께 지워져요.'}
          </span>
          <div className="row wrap" style={{ gap: 8 }}>
            {on && <Link href="/login?next=/account/" className="btn primary">로그인 · 가입</Link>}
            <button className="btn" onClick={exportLocal}>학습 기록 <span className="web-only">내려받기</span><span className="app-only">복사</span></button>
            <button
              className="btn ghost"
              onClick={() => {
                if (window.confirm('이 기기의 진도·복습·노트를 모두 지울까요? 되돌릴 수 없어요.')) {
                  clearLocalLearning();
                  window.location.reload();
                }
              }}
            >
              이 기기 기록 지우기
            </button>
          </div>
        </div>
      </div>
    );
  }

  const until = profile?.plan_until ? new Date(profile.plan_until).toLocaleDateString('ko-KR') : null;
  return (
    <div className="stack-lg" style={{ maxWidth: 640 }}>
      <div>
        <div className="eyebrow">내 계정</div>
        <h1 className="page-title">{session.user.email}</h1>
      </div>

      <ExamSettings/>
      <div className="card stack">
        <div className="row-between"><span className="bold">이용권</span><Link href="/plans" className="btn sm web-only">이용권 보기</Link></div>
        <span className="small">
          {profile ? PLAN_NAME[profile.plan] || profile.plan : '불러오는 중…'}
          {until ? ' · ' + until + '까지' : ''}
        </span>
        {(goal==='imyong'||profile?.plan==='imyong-cards')&&<Link className="small bold" href="/cards/imyong/">임용 카드 이용권과 무료 복습 확인 →</Link>}
      </div>

      <div className="card stack">
        <div className="row-between">
          <span className="bold">학습 기록 저장</span>
          <button className="btn sm" disabled={syncing} onClick={syncAgain}>{syncing ? '저장 중…' : '지금 저장'}</button>
        </div>
        <span className="small muted">
          진도, 확인 문제 답, 복습 일정, 카드, 노트가 이 계정에 저장돼요. 휴대폰 앱과 웹에서 같은 기록을 써요.
        </span>
        {sync && (
          <span className={'small ' + (sync.ok ? '' : 'muted')}>
            {sync.ok
              ? '마지막 저장 ' + new Date(sync.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
              : '저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'}
          </span>
        )}
        <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={exportLocal}>학습 기록 <span className="web-only">내려받기</span><span className="app-only">복사</span></button>
      </div>

      <div className="card stack">
        <span className="bold">로그아웃</span>
        <span className="small muted">로그아웃하면 이 기기의 학습 기록을 지워요. 계정에는 그대로 남아 있어서 다시 로그인하면 돌아와요.</span>
        <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={async () => { await logout(); window.location.replace('/login/'); }}>로그아웃</button>
      </div>

      <div className="card stack" style={{ borderColor: 'var(--line)' }}>
        <span className="bold">회원 탈퇴</span>
        <span className="small muted">계정과 학습 기록, 오류 신고 내용이 모두 지워지고 되돌릴 수 없어요. 결제 기록은 법에서 정한 기간 동안 따로 보관해요.</span>
        {!delOpen ? (
          <button className="btn ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setDelOpen(true)}>탈퇴하기</button>
        ) : (
          <div className="stack">
            <span className="small">탈퇴하려면 아래 칸에 <b>탈퇴</b>라고 적어 주세요.</span>
            <input className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="탈퇴" />
            {err && <div className="notice red small">{err}</div>}
            <div className="row" style={{ gap: 8 }}>
              <button className="btn danger" disabled={confirm.trim() !== '탈퇴' || busy} onClick={deleteAccount}>{busy ? '지우는 중…' : '계정 지우기'}</button>
              <button className="btn ghost" onClick={() => { setDelOpen(false); setConfirm(''); }}>취소</button>
            </div>
          </div>
        )}
      </div>
      <div className="row xs muted" style={{ gap: 12 }}>
        <Link href="/terms">이용약관</Link>
        <Link href="/privacy">개인정보 처리방침</Link>
      </div>
    </div>
  );
}
