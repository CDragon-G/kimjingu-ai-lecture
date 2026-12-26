'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import { db, sendCode, verifyCode } from '@/lib/backend';
import { TERMS_VERSION } from '@/lib/legal';

// 인증번호 길이는 메일 발송 설정에 따라 달라질 수 있어요.
export default function Login() {
  const { on, ready, session } = useAccount();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (ready && session) {
      const next = new URLSearchParams(window.location.search).get('next');
      window.location.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/study/');
    }
  }, [ready, session]);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function ask() {
    setErr('');
    setBusy(true);
    try {
      await sendCode(email.trim());
      setStep('code');
      setWait(60);
    } catch (e) {
      setErr(e instanceof Error ? e.message : '다시 시도해 주세요');
    } finally {
      setBusy(false);
    }
  }

  async function check() {
    setErr('');
    setBusy(true);
    try {
      const s = await verifyCode(email.trim(), code);
      await db('profiles?id=eq.' + s.user.id, {
        method: 'PATCH',
        body: { terms_agreed_at: new Date().toISOString(), terms_version: TERMS_VERSION },
      }).catch(() => null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : '다시 시도해 주세요');
      setBusy(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '0 auto', padding: '56px 20px 80px' }} className="stack-lg">
      <Link href="/" className="row" style={{ gap: 10 }}>
        <span className="brand-mark" style={{ width: 40, height: 40, fontSize: 14 }}>우연</span>
        <span>
          <div className="bold">계획된 우연 AI 강의</div>
          <div className="xs muted">청소년상담사 3급 · 요점 정리</div>
        </span>
      </Link>

      {!on ? (
        <div className="card stack">
          <span className="bold">지금은 로그인 없이 쓸 수 있어요</span>
          <span className="small muted">계정 저장소가 아직 연결되지 않아 학습 기록은 이 브라우저에만 저장돼요.</span>
          <Link href="/study" className="btn primary">학습 시작하기</Link>
        </div>
      ) : step === 'email' ? (
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (okEmail && agree && !busy) ask(); }}>
          <h1 className="page-title" style={{ fontSize: 22 }}>로그인 · 가입</h1>
          <span className="small muted">이메일로 로그인 인증번호를 보내 드려요. 처음이면 계정이 만들어지고, 다른 기기에서도 진도와 복습 기록이 이어져요.</span>
          <input className="input" type="email" inputMode="email" autoComplete="email" aria-label="이메일 주소" placeholder="이메일 주소" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="row small" style={{ gap: 8, alignItems: 'flex-start' }}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 3 }} />
            <span>
              <Link href="/terms" style={{ textDecoration: 'underline' }}>이용약관</Link>과{' '}
              <Link href="/privacy" style={{ textDecoration: 'underline' }}>개인정보 처리방침</Link>을 읽었고 동의해요. (필수)
            </span>
          </label>
          {err && <div className="notice red small">{err}</div>}
          <button className="btn primary block" disabled={!okEmail || !agree || busy}>{busy ? '보내는 중…' : '인증번호 받기'}</button>
        </form>
      ) : (
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (code.trim().length >= 6 && !busy) check(); }}>
          <h1 className="page-title" style={{ fontSize: 22 }}>로그인 인증번호 입력</h1>
          <span className="small muted" role="status" style={{ overflowWrap: 'anywhere' }}><b>{email}</b> 주소로 메일을 보냈어요.</span>
          <span id="otp-help" className="small muted">이 화면에서 로그인하려면 메일에 있는 인증번호를 모두 입력해 주세요. 메일의 로그인 링크는 웹에서 열려요.</span>
          <input
            className="input"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label="로그인 인증번호"
            aria-describedby="otp-help"
            placeholder="인증번호"
            maxLength={10}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            style={{ fontSize: 21, letterSpacing: code ? 3 : 0, textAlign: 'center' }}
          />
          {err && <div className="notice red small">{err}</div>}
          <button className="btn primary block" disabled={code.trim().length < 6 || busy}>{busy ? '확인 중…' : '로그인'}</button>
          <span className="small muted">메일이 보이지 않으면 스팸함도 확인해 주세요.</span>
          <div className="row-between small" style={{ flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className="btn sm ghost" onClick={() => { setStep('email'); setCode(''); setErr(''); }}>이메일 바꾸기</button>
            <button type="button" className="btn sm ghost" disabled={wait > 0 || busy} onClick={ask}>{wait > 0 ? wait + '초 뒤 다시 받기' : '인증번호 다시 받기'}</button>
          </div>
        </form>
      )}
      <span className="xs muted">로그인하지 않아도 무료 체험 강의는 들을 수 있어요. 그때 기록은 이 기기에만 남고, 나중에 로그인하면 계정으로 옮겨져요.</span>
    </div>
  );
}
