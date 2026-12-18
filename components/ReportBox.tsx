'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAccount } from '@/components/AccountProvider';
import { db } from '@/lib/backend';

const KINDS: [string, string][] = [
  ['content', '내용이 틀렸어요'],
  ['question', '문제·정답이 이상해요'],
  ['audio', '음성이 이상해요'],
  ['screen', '화면·판서가 이상해요'],
  ['other', '그 밖의 것'],
];

// 강의 아래 '오류 신고'. 신고는 관리자 웹의 오류 신고 검수로 가요.
export default function ReportBox({ lectureId, scenes }: { lectureId: string; scenes: string[] }) {
  const { on, session } = useAccount();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('content');
  const [scene, setScene] = useState(0);
  const [body, setBody] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'err'>('idle');

  async function send() {
    if (!session) return;
    setState('busy');
    try {
      await db('reports', {
        method: 'POST',
        body: { user_id: session.user.id, lecture_id: lectureId, scene: scene || null, kind, body: body.trim() },
        prefer: 'return=minimal',
      });
      setState('done');
      setBody('');
    } catch {
      setState('err');
    }
  }

  if (!open) {
    return (
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setOpen(true)}>
        ! 강의 오류 신고
      </button>
    );
  }
  return (
    <div className="card stack" style={{ maxWidth: 640 }}>
      <div className="row-between">
        <span className="bold">강의 오류 신고</span>
        <button className="btn sm ghost" onClick={() => { setOpen(false); setState('idle'); }}>닫기</button>
      </div>
      {!on ? (
        <span className="small muted">신고 접수는 정식 서비스에서 열려요. 지금은 김진구 선생님 검수 페이지로 의견을 모으고 있어요.</span>
      ) : !session ? (
        <span className="small">신고하려면 <Link href="/login?next=/lectures/" style={{ textDecoration: 'underline' }}>로그인</Link>해 주세요.</span>
      ) : state === 'done' ? (
        <span className="small">신고가 접수됐어요. 검토해서 고칠게요. 고맙습니다.</span>
      ) : (
        <>
          <div className="row wrap" style={{ gap: 6 }}>
            {KINDS.map(([k, label]) => (
              <button key={k} className={'btn sm ' + (kind === k ? 'primary' : '')} onClick={() => setKind(k)}>{label}</button>
            ))}
          </div>
          <select className="input" value={scene} onChange={(e) => setScene(Number(e.target.value))}>
            <option value={0}>장면 고르기 (모르면 그대로)</option>
            {scenes.map((s, i) => (
              <option key={i} value={i + 1}>{i + 1}장면 · {s}</option>
            ))}
          </select>
          <textarea className="textarea" rows={4} maxLength={2000} placeholder="어디가 어떻게 이상한지 적어 주세요" value={body} onChange={(e) => setBody(e.target.value)} />
          {state === 'err' && <div className="notice red small">보내지 못했어요. 잠시 뒤 다시 눌러 주세요.</div>}
          <button className="btn primary" style={{ alignSelf: 'flex-start' }} disabled={body.trim().length < 2 || state === 'busy'} onClick={send}>
            {state === 'busy' ? '보내는 중…' : '신고 보내기'}
          </button>
        </>
      )}
    </div>
  );
}
