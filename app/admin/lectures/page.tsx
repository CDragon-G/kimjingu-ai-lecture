'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import { errText, fmtDateTime, lectureIndex, listLectureRows, saveLecture, type LecIndex, type LectureRow } from '@/lib/admin';
import { clearLectureFlags } from '@/lib/lectureFlags';

const reviewLabel: Record<LectureRow['review'], { label: string; cls: string }> = {
  draft: { label: '검수 전 초안', cls: 'gray' },
  checking: { label: '선생님 검수 중', cls: 'amber' },
  approved: { label: '검수 완료', cls: 'green' },
};

const fromFile = (l: LecIndex): LectureRow => ({
  id: l.id, title: l.title, subject: l.subject, num: l.num,
  review: l.review === 'approved' ? 'approved' : l.review === 'checking' ? 'checking' : 'draft',
  published: false, free_preview: false, reviewer_note: null,
});

export default function AdminLectures() {
  const { on } = useAccount();
  const [files, setFiles] = useState<LecIndex[] | null>(null);
  const [rows, setRows] = useState<Record<string, LectureRow>>({});
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setErr('');
    lectureIndex().then(setFiles);
    if (on)
      listLectureRows()
        .then((r) => {
          const m: Record<string, LectureRow> = {};
          r.forEach((x) => (m[x.id] = x));
          setRows(m);
        })
        .catch((e) => setErr(errText(e)));
  }, [on]);
  useEffect(load, [load]);

  const registered = Object.keys(rows).length;
  return (
    <div className="stack-lg">
      <div className="row-between wrap">
        <div>
          <div className="eyebrow">선생님 검수 화면</div>
          <h1 className="page-title">강의 검수 · 공개</h1>
        </div>
        {files && <span className="chip gray">강의 파일 {files.length}편 · 등록 {registered}편</span>}
      </div>
      {err && <div className="notice red small">{err}</div>}
      <div className="notice small">
        순서: 선생님이 검수용 대본에서 장면별로 확인 → 고칠 곳은 강의 데이터에 반영해 다시 배포 → 여기서 &lsquo;검수 완료&rsquo;로 바꾸고 &lsquo;수강생에게 공개&rsquo;를 켜요.
        {on ? ' 한 편이라도 등록하면, 그때부터 수강생에게는 공개로 켠 강의만 열려요.' : ' 저장소를 연결하면 이 화면에서 바로 검수 상태와 공개 여부를 바꿀 수 있어요.'}
      </div>
      {!files && <div className="card small muted">강의 목록을 불러오고 있어요…</div>}
      {files && files.map((f) => (
        <LectureCard key={f.id + ':' + (rows[f.id]?.updated_at || '')} file={f} row={rows[f.id]} editable={on} onSaved={(r) => { clearLectureFlags(); setRows((m) => ({ ...m, [r.id]: r })); }} />
      ))}
    </div>
  );
}

function LectureCard({ file, row, editable, onSaved }: { file: LecIndex; row?: LectureRow; editable: boolean; onSaved: (r: LectureRow) => void }) {
  const base = row || fromFile(file);
  const [v, setV] = useState<LectureRow>({ ...base, title: file.title, subject: file.subject, num: file.num });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const dirty = !row || v.review !== row.review || v.published !== row.published || v.free_preview !== row.free_preview || (v.reviewer_note || '') !== (row.reviewer_note || '') || v.title !== row.title;

  const save = async () => {
    if (v.published && v.review !== 'approved' && !confirm('검수 완료 전인 강의를 수강생에게 공개할까요?')) return;
    setBusy(true);
    setMsg('');
    try {
      const out = await saveLecture(v);
      setBusy(false);
      onSaved(out?.[0] || v);
    } catch (e) {
      setMsg(errText(e));
      setBusy(false);
    }
  };

  return (
    <div className="card stack">
      <div className="row-between wrap">
        <div>
          <div className="xs muted">{file.subject} · {file.unit}</div>
          <div className="section-title">{file.num}강 · {file.title}</div>
        </div>
        <div className="row wrap" style={{ gap: 6 }}>
          <span className={'chip ' + reviewLabel[base.review].cls}>{reviewLabel[base.review].label}</span>
          {editable && (row ? (base.published ? <span className="chip green">공개 중</span> : <span className="chip gray">비공개</span>) : <span className="chip amber">아직 등록 안 함</span>)}
        </div>
      </div>
      <div className="xs muted">장면 {file.scenes.length}개{file.minutes ? ' · ' + file.minutes + '분' : ''}{row?.updated_at ? ' · 마지막 변경 ' + fmtDateTime(row.updated_at) : ''}</div>
      <div className="row wrap" style={{ gap: 6 }}>
        <Link className="btn sm" href={'/lectures/play?id=' + file.id}>강의 보기</Link>
        <a className="btn sm" href={file.script} target="_blank" rel="noreferrer">검수용 대본</a>
      </div>
      {editable && (
        <>
          <div className="row wrap" style={{ gap: 6 }}>
            {(Object.keys(reviewLabel) as LectureRow['review'][]).map((k) => (
              <button key={k} className={'btn sm ' + (v.review === k ? 'soft' : 'ghost')} onClick={() => setV({ ...v, review: k })}>{reviewLabel[k].label}</button>
            ))}
          </div>
          <label className="row small"><input type="checkbox" checked={v.published} onChange={(e) => setV({ ...v, published: e.target.checked })} /> 수강생에게 공개</label>
          <label className="row small"><input type="checkbox" checked={v.free_preview} onChange={(e) => setV({ ...v, free_preview: e.target.checked })} /> 이용권 없이 맛보기로 열기 <span className="xs muted">(결제를 붙인 뒤 적용)</span></label>
          <textarea className="textarea" rows={2} value={v.reviewer_note || ''} onChange={(e) => setV({ ...v, reviewer_note: e.target.value })} placeholder="검수 메모 (예: 3장면 예시 바꿔 주세요)" maxLength={2000} />
          <div className="row wrap">
            <button className="btn primary" disabled={busy || !dirty} onClick={save}>{row ? '저장' : '등록하고 저장'}</button>
            {msg && <span className="small" style={{ color: 'var(--red)' }}>{msg}</span>}
          </div>
        </>
      )}
    </div>
  );
}
