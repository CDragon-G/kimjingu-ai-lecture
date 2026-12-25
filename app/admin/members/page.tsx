'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import ImyongMemberAccess from '@/components/ImyongMemberAccess';
import MembersDemo from '@/components/admin/MembersDemo';
import {
  PLANS, adminMembers, errText, fmtDate, fmtDateTime, grantPlan, planEvents, planLabel, roleLabel, setRole,
  type MemberRow, type PlanEvent, type Role,
} from '@/lib/admin';

export default function Members() {
  const { on } = useAccount();
  return on ? <MembersLive /> : <MembersDemo />;
}

const active = (m: MemberRow) => m.plan !== 'free' && (!m.plan_until || new Date(m.plan_until) > new Date());

function MembersLive() {
  const { session } = useAccount();
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<MemberRow[] | null>(null);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState<string | null>(null);

  const load = useCallback((query: string) => {
    setErr('');
    adminMembers(query).then(setRows).catch((e) => setErr(errText(e)));
  }, []);
  useEffect(() => load(''), [load]);

  const m = rows?.find((x) => x.id === sel) || null;
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">운영자 화면 · 관리자만</div>
          <h1 className="page-title">수강생 · 이용권</h1>
        </div>
        {rows && <span className="chip gray">{rows.length}명{rows.length >= 200 ? ' (최근 200명)' : ''}</span>}
      </div>
      {err && <div className="notice red small">{err}</div>}
      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 0.9fr)', alignItems: 'start' }}>
        <div className="card stack">
          <form className="row" onSubmit={(e) => { e.preventDefault(); load(q.trim()); }}>
            <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="이메일이나 이름으로 찾기" style={{ padding: '8px 12px' }} />
            <button className="btn sm">찾기</button>
          </form>
          {!rows && !err && <span className="small muted">불러오고 있어요…</span>}
          {rows && rows.length === 0 && <span className="small muted">맞는 회원이 없어요.</span>}
          {rows && rows.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <table className="tbl" style={{ minWidth: 560 }}>
                <thead><tr><th>회원</th><th>이용권</th><th>가입</th><th>최근 학습</th><th>강의</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} onClick={() => setSel(r.id)} style={{ cursor: 'pointer', background: sel === r.id ? 'var(--brand-soft)' : undefined }}>
                      <td><div className="bold" style={{ wordBreak: 'break-all' }}>{r.email || '(이메일 없음)'}</div>{r.role !== 'student' && <span className="chip blue">{roleLabel[r.role]}</span>}</td>
                      <td>{planLabel(r.plan)}{r.plan !== 'free' && <div className={'xs ' + (active(r) ? 'muted' : '')} style={active(r) ? undefined : { color: 'var(--red)' }}>{r.plan_until ? '~' + fmtDate(r.plan_until) : '기간 없음'}{active(r) ? '' : ' 만료'}</div>}</td>
                      <td className="muted">{fmtDate(r.created_at)}</td>
                      <td className="muted">{r.last_active ? fmtDateTime(r.last_active) : '-'}</td>
                      <td>{r.lectures}편</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {m ? (
          <MemberPanel key={m.id} m={m} self={m.id === session?.user.id} onChanged={() => load(q.trim())} />
        ) : (
          <div className="card small muted">회원을 누르면 이용권 지급·연장과 기록이 여기 나와요.</div>
        )}
      </div>
    </div>
  );
}

function plusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function MemberPanel({ m, self, onChanged }: { m: MemberRow; self: boolean; onChanged: () => void }) {
  const [plan, setPlan] = useState(m.plan === 'free' ? 'standard' : m.plan);
  const [until, setUntil] = useState(m.plan_until ? m.plan_until.slice(0, 10) : plusDays(90));
  const [memo, setMemo] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [hist, setHist] = useState<PlanEvent[] | null>(null);
  const [role, setR] = useState<Role>(m.role);

  const loadHist = useCallback(() => { planEvents(m.id).then(setHist).catch(() => setHist([])); }, [m.id]);
  useEffect(loadHist, [loadHist]);

  const save = async (p: string, u: string | null) => {
    if (p !== m.plan && (p === 'imyong-cards' || m.plan === 'imyong-cards') && p !== 'free' && m.plan !== 'free') {
      if (!confirm(planLabel(m.plan)+' 기본 이용권을 '+planLabel(p)+' 이용권으로 교체할까요? 둘 다 유지하려면 취소 후 카드 추가 이용권을 사용하세요.')) return;
    }
    setBusy(true);
    setMsg('');
    try {
      // 날짜는 그날 끝(한국 시간 23:59)까지로 저장해요
      await grantPlan(m.id, p, u ? new Date(u + 'T23:59:59+09:00').toISOString() : null, memo);
      setMsg(p === 'free' ? '기본 이용권을 회수했어요.' : planLabel(p) + ' 이용권을 ' + (u ? u + '까지' : '기간 없이') + ' 지급했어요.');
      setMemo('');
      loadHist();
      onChanged();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const changeRole = async (r: Role) => {
    if (!confirm(m.email + ' 계정의 역할을 ' + roleLabel[r] + '(으)로 바꿀까요?')) return;
    setBusy(true);
    setMsg('');
    try {
      await setRole(m.id, r);
      setR(r);
      setMsg('역할을 ' + roleLabel[r] + '(으)로 바꿨어요.');
      onChanged();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card stack fade-in">
      <div className="section-title" style={{ wordBreak: 'break-all' }}>{m.email}</div>
      <div className="xs muted">가입 {fmtDate(m.created_at)} · 최근 학습 {m.last_active ? fmtDateTime(m.last_active) : '없음'} · 강의 {m.lectures}편</div>
      <ImyongMemberAccess key={m.id+':'+m.plan+':'+m.plan_until} target={m.id} />
      <div className="notice gray small">현재 기본 이용권　<b>{planLabel(m.plan)}</b>{m.plan !== 'free' && (m.plan_until ? ' · ' + fmtDate(m.plan_until) + '까지' : ' · 기간 없음')}</div>

      <span className="xs muted bold">기본 이용권 교체 · 연장</span>
      <div className="row wrap">
        <select className="input" value={plan} onChange={(e) => setPlan(e.target.value)} style={{ width: 'auto', padding: '8px 10px' }}>
          {PLANS.filter((p) => p.id !== 'free').map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <input className="input" type="date" value={until} onChange={(e) => setUntil(e.target.value)} style={{ width: 'auto', padding: '8px 10px' }} />
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        {[30, 90, 180, 365].map((d) => <button key={d} className="btn sm ghost" onClick={() => setUntil(plusDays(d))}>오늘부터 {d}일</button>)}
      </div>
      <input className="input" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="메모 (예: 블로그 후기 쿠폰, 계좌이체 확인)" maxLength={500} />
      <div className="row wrap">
        <button className="btn primary" disabled={busy || !until} onClick={() => save(plan, until)}>지급하기</button>
        {m.plan !== 'free' && <button className="btn danger" disabled={busy} onClick={() => confirm('기본 이용권을 회수할까요? 별도로 추가한 카드 이용권은 유지됩니다.') && save('free', null)}>기본 이용권 회수</button>}
      </div>
      {msg && <div className="notice small">{msg}</div>}

      <span className="xs muted bold">역할</span>
      {self ? (
        <span className="small muted">내 역할은 다른 관리자만 바꿀 수 있어요.</span>
      ) : (
        <div className="row wrap" style={{ gap: 6 }}>
          {(['student', 'reviewer', 'admin'] as Role[]).map((r) => (
            <button key={r} className={'btn sm ' + (role === r ? 'soft' : 'ghost')} disabled={busy || role === r} onClick={() => changeRole(r)}>{roleLabel[r]}</button>
          ))}
        </div>
      )}
      <span className="xs muted">검수자는 강의 검수와 오류 신고만, 관리자는 회원과 이용권까지 다룰 수 있어요.</span>

      <span className="xs muted bold">이용권 기록</span>
      {!hist && <span className="small muted">불러오고 있어요…</span>}
      {hist && hist.length === 0 && <span className="small muted">아직 기록이 없어요.</span>}
      {hist && hist.map((h) => (
        <div key={h.id} className="small" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 6 }}>
          <b>{planLabel(h.plan)}</b>{h.plan !== 'free' && (h.plan_until ? ' ~' + fmtDate(h.plan_until) : ' 기간 없음')} <span className="xs muted">· {fmtDateTime(h.created_at)}</span>
          {h.memo && <div className="xs muted">{h.memo}</div>}
        </div>
      ))}
    </div>
  );
}
