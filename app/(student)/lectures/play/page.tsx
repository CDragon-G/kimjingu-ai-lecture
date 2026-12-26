'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { isNativeApp } from '@/lib/backend';
import { type Lecture, loadCatalog } from '@/lib/srs';
import ReportBox from '@/components/ReportBox';
import { useAccount } from '@/components/AccountProvider';
import { type LectureFlag, lectureFlags, lectureOpen } from '@/lib/lectureFlags';

// /lectures/play?id=dev02 처럼 강의 id를 받아 public/lec/<id>.html 을 띄워요. id가 없으면 01강.
export default function Player() {
  const [h, setH] = useState(980);
  const [id, setId] = useState<string | null>(null);
  const [lec, setLec] = useState<Lecture | null>(null);
  const [jump, setJump] = useState<{scene:number; check:number} | null>(null);
  const [missing, setMissing] = useState(false);
  const [fs, setFs] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);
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
    const params = new URLSearchParams(window.location.search);
    const check = params.get('check');
    const scene = Number(params.get('scene'));
    if (check !== null && /^[0-3]$/.test(check) && ['dev02','dev01','dev03','dev04'][+check] === safe && scene === [2,3,3,2][+check]) {
      setJump({scene,check:+check});
    }
    setId(safe);
    loadCatalog()
      .then((all) => {
        const found = all.find((l) => l.id === safe) || null;
        setLec(found);
        if (!found) setMissing(true);
      })
      .catch(() => setLec(null));
    const onMsg = (e: MessageEvent) => {
      if (frame.current && e.source !== frame.current.contentWindow) return;
      const d = e.data as { type?: string; h?: number; on?: boolean } | null;
      if (d && d.type === 'lecture-height' && typeof d.h === 'number') setH(Math.max(560, Math.ceil(d.h) + 4));
      if (d && d.type === 'lecture-fs') setFs(!!d.on);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // 크게 보기: 강의 화면(iframe)을 화면 전체로 넓혀요. 웹에서는 브라우저 전체 화면도 함께 시도하고,
  // 앱(안드로이드 뒤로 가기)이나 브라우저에서 전체 화면을 나가면 강의 화면에도 알려요.
  useEffect(() => {
    const el = frame.current;
    const exit = () => {
      setFs(false);
      try { el?.contentWindow?.postMessage({ type: 'lecture-fs-exit' }, '*'); } catch {}
    };
    const w = window as unknown as { __lectureFsExit?: () => void };
    if (!fs) {
      delete w.__lectureFsExit;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      return;
    }
    w.__lectureFsExit = exit;
    document.documentElement.style.overflow = 'hidden';
    if (!isNativeApp() && el && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().catch(() => {});
    const onFsChange = () => { if (!document.fullscreenElement) exit(); };
    const t = setTimeout(() => document.addEventListener('fullscreenchange', onFsChange), 300);
    return () => {
      clearTimeout(t);
      document.removeEventListener('fullscreenchange', onFsChange);
      document.documentElement.style.overflow = '';
    };
  }, [fs]);

  const src = id ? '/lec/' + id + '.html' + (jump ? '?fromScene=' + jump.scene : '') : '';
  return (
    <div className="stack">
      <div className="row-between wrap">
        <div className="eyebrow">{lec ? lec.exam + ' · ' + lec.subject + ' · ' + lec.num + '강 · ' + lec.reviewLabel : '시범 강의'}</div>
        <div className="row wrap" style={{ gap: 6 }}>
          <Link href="/lectures" className="btn sm ghost">← 강의 목록</Link>
          <Link href="/review" className="btn sm">강의 복습</Link>
          {src && !closed && <a href={src} target="_blank" rel="noreferrer" className="btn sm web-only">새 창으로 크게 보기</a>}
        </div>
      </div>
      {jump && <a className="btn soft" href={'/study/confidence/?review='+jump.check}>← 점검 결과로 돌아가 다시 풀기</a>}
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
          ref={frame}
          style={
            fs
              ? {
                  position: 'fixed', zIndex: 1000, left: 0, top: 'env(safe-area-inset-top)', width: '100vw',
                  height: 'calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))',
                  border: 0, borderRadius: 0, background: '#000',
                }
              : { width: '100%', height: h, border: 0, borderRadius: 18, background: 'transparent' }
          }
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      ) : null}
      {fs && <div aria-hidden style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 999 }} />}
      {lec && !closed && <ReportBox lectureId={lec.id} scenes={lec.scenes} />}
    </div>
  );
}
