import Link from 'next/link';

export type Section = { h: string; p: string[] };

// 약관·개인정보 처리방침 화면 틀
export default function LegalPage({ title, version, sections }: { title: string; version: string; sections: Section[] }) {
  return (
    <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 20px 80px' }} className="stack-lg">
      <Link href="/" className="small muted">← 계획된 우연 AI 강의</Link>
      <div>
        <h1 className="page-title">{title}</h1>
        <div className="xs muted">판: {version}</div>
      </div>
      <div className="notice amber small">
        출시 전 초안이에요. 운영 사업자 정보를 채우고 법률 검토를 받은 뒤 확정해요.
      </div>
      {sections.map((s) => (
        <section key={s.h} className="stack" style={{ gap: 6 }}>
          <h2 className="section-title">{s.h}</h2>
          {s.p.map((t, i) => (
            <p key={i} className="small" style={{ lineHeight: 1.75 }}>{t}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
