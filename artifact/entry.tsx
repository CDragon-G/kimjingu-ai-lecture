import React from 'react';
import { createRoot } from 'react-dom/client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import StudentShell from '@/components/StudentShell';
import AdminShell from '@/components/AdminShell';
import Tour from '@/app/page';
import Study from '@/app/(student)/study/page';
import Lectures from '@/app/(student)/lectures/page';
import Play from '@/app/(student)/lectures/play/page';
import Ask from '@/app/(student)/ask/page';
import Essay from '@/app/(student)/essay/page';
import Counsel from '@/app/(student)/counsel/page';
import Cards from '@/app/(student)/cards/page';
import Review from '@/app/(student)/review/page';
import Plans from '@/app/(student)/plans/page';
import Admin from '@/app/admin/page';
import Pipeline from '@/app/admin/pipeline/page';
import Reports from '@/app/admin/reports/page';
import Members from '@/app/admin/members/page';

const student: Record<string, React.ComponentType> = {
  '/study': Study, '/lectures': Lectures, '/lectures/play': Play, '/ask': Ask, '/essay': Essay,
  '/counsel': Counsel, '/cards': Cards, '/review': Review, '/plans': Plans,
};
const admin: Record<string, React.ComponentType> = {
  '/admin': Admin, '/admin/pipeline': Pipeline, '/admin/reports': Reports, '/admin/members': Members,
};

function App() {
  const p = usePathname();
  let body: React.ReactNode;
  if (student[p]) { const C = student[p]; body = <StudentShell><C /></StudentShell>; }
  else if (admin[p]) { const C = admin[p]; body = <AdminShell><C /></AdminShell>; }
  else body = <Tour />;
  return (
    <>
      <div className="demo-ribbon">
        <span>프로토타입 · 모든 숫자와 회원 정보는 예시이고, AI·결제·로그인은 실제로 동작하지 않아요</span>
        <Link href="/">시연 순서 보기</Link>
      </div>
      {body}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
