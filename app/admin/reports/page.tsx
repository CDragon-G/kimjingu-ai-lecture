'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import ReportsDemo from '@/components/admin/ReportsDemo';
import {
  errText, fmtDateTime, lectureIndex, listReports, reportKindLabel, reportStatusLabel, updateReport,
  type LecIndex, type ReportRow, type ReportStatus,
} from '@/lib/admin';

export default function Reports() {
  const { on } = useAccount();
  return on ? <ReportsLive /> : <ReportsDemo />;
}

const tabs: { id: 'todo' | 'done' | 'all'; label: string }[] = [
  { id: 'todo', label: '처리할 신고' },
  { id: 'done', label: '끝난 신고' },
  { id: 'all', label: '전체' },
];

function ReportsLive() {
  const [rows, setRows] = useState<ReportRow[] | null>(null);
  const [lecs, setLecs] = useState<Record<string, LecIndex>>({});
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'todo' | 'done' | 'all'>('todo');
  const [sel, setSel] = useState<number | null>(null);

  const load = useCallback(() => {
    setErr('');
    listReports().then(setRows).catch((e) => setErr(errText(e)));
  }, []);
  useEffect(() => {
    load();
    lectureIndex().then((l) => {
      const m: Record<string, LecIndex> = {};
      l.forEach((x) => (m[x.id] = x));
      setLecs(m);
    });
  }, [load]);

  const shown = (rows || []).filter((r) =>
    tab === 'all' ? true : tab === 'todo' ? r.status === 'open' || r.status === 'fixing' : r.status === 'fixed' || r.status === 'rejected');
  const r = rows?.find((x) => x.id === sel) || null;
  const where = (x: ReportRow) => {
    const l = lecs[x.lecture_id];
    const scene = l && x.scene != null ? l.scenes[x.scene] : null;
    return (l ? l.num + '강 ' + l.title : x.lecture_id) + (x.scene != null ? ' · 장면 ' + (x.scene + 1) + (scene ? ' ' + scene : '') : '');
  };
  const todo = (rows || []).filter((x) => x.status === 'open' || x.status === 'fixing').length;

  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">선생님 검수 화면</div>
          <h1 className="page-title">오류 신고 처리</h1>
        </div>
        <span className={'chip ' + (todo ? 'red' : 'gray')}>처리할 신고 {todo}건</span>
      </div>
      {err && <div className="notice red small">{err}</div>}
      <div className="row wrap" style={{ gap: 8 }}>
        {tabs.map((t) => <button key={t.id} className={'btn sm ' + (tab === t.id ? 'primary' : '')} onClick={() => setTab(t.id)}>{t.label}</button>)}
        <button className="btn sm ghost" onClick={load}>새로고침</button>
      </div>
      <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.1fr)', alignItems: 'start' }}>
        <div className="card stack" style={{ gap: 0, padding: 8 }}>
          {!rows && !err && <span className="small muted" style={{ padding: 12 }}>불러오고 있어요…</span>}
          {rows && shown.length === 0 && <span className="small muted" style={{ padding: 12 }}>여기에 해당하는 신고가 없어요.</span>}
          {shown.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} style={{ textAlign: 'left', border: 0, borderRadius: 12, padding: '12px 12px', background: sel === x.id ? 'var(--brand-soft)' : 'transparent' }}>
              <div className="row-between"><span className="bold small">{where(x)}</span><span className={'chip ' + reportStatusLabel[x.status].cls}>{reportStatusLabel[x.status].label}</span></div>
              <div className="xs muted">{reportKindLabel[x.kind] || x.kind} · {fmtDateTime(x.created_at)}</div>
              <div className="small" style={{ marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.body}</div>
            </button>
          ))}
        </div>
        {r ? (
          <ReportPanel key={r.id + ':' + r.status} r={r} where={where(r)} lec={lecs[r.lecture_id]} onSaved={load} />
        ) : (
          <div className="card small muted">신고를 누르면 내용과 처리 버튼이 여기 나와요.</div>
        )}
      </div>
    </div>
  );
}

function ReportPanel({ r, where, lec, onSaved }: { r: ReportRow; where: string; lec?: LecIndex; onSaved: () => void }) {
  const [note, setNote] = useState(r.admin_note || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const set = async (s: ReportStatus) => {
    setBusy(true);
    setMsg('');
    try {
      await updateReport(r.id, s, note);
      setMsg(reportStatusLabel[s].label + '(으)로 바꿨어요.');
      onSaved();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card stack fade-in">
      <div className="row-between wrap"><span className="section-title">{where}</span><span className={'chip ' + reportStatusLabel[r.status].cls}>{reportStatusLabel[r.status].label}</span></div>
      <div className="xs muted">{reportKindLabel[r.kind] || r.kind} · {fmtDateTime(r.created_at)} · 신고자 {r.user_id ? '회원 ' + r.user_id.slice(0, 6) : '탈퇴한 회원'}</div>
      <div className="notice gray small" style={{ whiteSpace: 'pre-wrap' }}>{r.body}</div>
      {lec && (
        <div className="row wrap" style={{ gap: 6 }}>
          <Link className="btn sm" href={'/lectures/play?id=' + lec.id} target="_blank">강의 열기</Link>
          <a className="btn sm" href={lec.script} target="_blank" rel="noreferrer">검수용 대본 열기</a>
        </div>
      )}
      <span className="xs muted bold">처리 메모 (관리자·검수자만 봐요)</span>
      <textarea className="textarea" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="무엇을 어떻게 고쳤는지, 또는 문제없다고 본 이유" maxLength={2000} />
      <div className="row wrap">
        <button className="btn" disabled={busy} onClick={() => set('fixing')}>고치는 중</button>
        <button className="btn primary" disabled={busy} onClick={() => set('fixed')}>처리 완료</button>
        <button className="btn danger" disabled={busy} onClick={() => set('rejected')}>문제없음</button>
        {r.status !== 'open' && <button className="btn ghost" disabled={busy} onClick={() => set('open')}>새 신고로 되돌리기</button>}
      </div>
      {msg && <div className="notice small">{msg}</div>}
      <span className="xs muted">강의 내용 수정은 강의 데이터 파일을 고친 뒤 다시 배포해야 반영돼요. 신고한 수험생에게 알림 보내기는 아직 없어요.</span>
    </div>
  );
}
