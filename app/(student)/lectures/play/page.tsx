'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type Lecture, loadCatalog } from '@/lib/srs';
import ReportBox from '@/components/ReportBox';
import { useAccount } from '@/components/AccountProvider';
import { type LectureFlag, lectureFlags, lectureOpen } from '@/lib/lectureFlags';

// /lectures/play?id=dev02 처럼 강의 id를 받아 public/lec/<id>.html 을 띄워요. id가 없으면 01강.
export default function Player() {
  const [h, setH] = useState(980);
  const [id, setId] = useState<string | null>(null);
  const [lec, setLec] = useState<Lecture | null>(null);
  const [missing, setMissing] = useState(false);
  const { profile } = useAccount();
  const staff = profile?.role === 'admin' || profile?.role === 'reviewer';
  const [flags, setFlags] = useState<Record<string, LectureFlag> | null | undefined>(undefined);
  useEffect(() => {
    lectureFlags().then(setFlags);
  }, []);
  const closed = !!id && !lectureOpen(flags ?? null, id, staff);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('id') || 'dev01';
    const safe = /^[a-z0-9-]+$/.test(q) ? q : 'dev01';
    setId(safe);
    loadCatalog()
      .then((all) => {
        const found = all.find((l) => l.id === safe) || null;
        setLec(found);
        if (!found) setMissing(true);
      })
      .catch(() => setLec(null));
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type?: string; h?: number } | null;
      if (d && d.type === 'lecture-height' && typeof d.h === 'number') setH(Math.max(560, Math.ceil(d.h) + 4));
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const src = id ? '/lec/' + id + '.html' : '';
  return (
    <div className="stack">
      <div className="row-between wrap">
        <div className="eyebrow">{lec ? lec.exam + ' · ' + lec.subject + ' · ' + lec.num + '강 · ' + lec.reviewLabel : '시범 강의'}</div>
        <div className="row wrap" style={{ gap: 6 }}>
          <Link href="/lectures" className="btn sm ghost">← 강의 목록</Link>
          <Link href="/review" className="btn sm">오늘 복습</Link>
          {src && !closed && <a href={src} target="_blank" rel="noreferrer" className="btn sm web-only">새 창으로 크게 보기</a>}
        </div>
      </div>
      {missing ? (
        <div className="card stack">
          <span className="bold">이 강의는 아직 없어요</span>
          <Link href="/lectures" className="btn primary" style={{ alignSelf: 'flex-start' }}>강의 목록으로</Link>
        </div>
      ) : closed ? (
        <div className="card stack">
          <span className="bold">이 강의는 선생님 검수가 끝나면 열려요</span>
          <Link href="/lectures" className="btn primary" style={{ alignSelf: 'flex-start' }}>강의 목록으로</Link>
        </div>
      ) : src && flags !== undefined ? (
        <iframe
          key={src}
          src={src}
          title={lec ? lec.title : '시범 강의'}
          style={{ width: '100%', height: h, border: 0, borderRadius: 18, background: 'transparent' }}
          allow="autoplay"
        />
      ) : null}
      {lec && !closed && <ReportBox lectureId={lec.id} scenes={lec.scenes} />}
    </div>
  );
}
