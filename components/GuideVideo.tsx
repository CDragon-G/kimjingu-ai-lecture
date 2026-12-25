'use client';

import { useState } from 'react';

const guides = {
  lecture: { title: '확신도 점검', seconds: 36, src: '/course-preview/check.mp4' },
  imyong: { title: '집중 복습', seconds: 43, src: '/imyong-study/focus.mp4' },
};

export default function GuideVideo({ topic }: { topic: keyof typeof guides }) {
  const [open, setOpen] = useState(false);
  const { title, seconds, src } = guides[topic];
  return (
    <div className="stack" style={{ maxWidth: 760 }}>
      <button type="button" className="btn soft" style={{ alignSelf: 'flex-start' }}
        aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '−' : '▶'}</span>
        {title} 사용법 영상 {open ? '닫기' : '보기'} · {seconds}초
      </button>
      {open && (
        <>
          <p className="small" style={{ color: 'var(--ink-2)' }}>
            준비 중인 기능의 미리보기입니다. 실제 학습 화면과 다를 수 있어요.
          </p>
          <video key={src} src={src} aria-label={title + ' 사용법'} playsInline controls autoPlay
            style={{ width: '100%', aspectRatio: '16 / 9', background: '#101816', borderRadius: 12 }} />
          <a className="small bold" href={src} style={{ color: 'var(--brand)', alignSelf: 'flex-start' }}>
            영상이 재생되지 않으면 직접 열기 ↗
          </a>
        </>
      )}
    </div>
  );
}
