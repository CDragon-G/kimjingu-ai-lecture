import LegalPage from '@/components/LegalPage';
import { OPERATOR, TERMS_VERSION, blank } from '@/lib/legal';

export const metadata = { title: '계정 삭제 안내 · 계획된 우연 AI 강의' };

// 스토어(구글 플레이 데이터 보안)에 적는 '계정 삭제 요청' 주소예요.
export default function DeleteAccount() {
  return (
    <LegalPage
      title="계정 삭제 안내"
      version={TERMS_VERSION}
      sections={[
        { h: '앱이나 웹에서 바로 삭제하기', p: ['1. 계획된 우연 AI 강의 앱 또는 www.planned-happenstance.com 에 로그인해요.', '2. 아래 탭(웹은 왼쪽 메뉴)에서 "내 계정"을 열어요.', '3. 맨 아래 "회원 탈퇴"를 누르고 한 번 더 확인하면 바로 삭제돼요.'] },
        { h: '지워지는 정보', p: ['계정(이메일 주소), 강의 진도, 확인 문제 답, 복습 일정, 암기카드 표시, 노트, 오류 신고 내용이 모두 바로 지워져요. 지운 뒤에는 되돌릴 수 없어요.', '법령이 보관을 정한 기록(결제·분쟁 기록 등)이 있으면 그 기간 동안만 따로 보관하고 지워요. 1년 차에는 결제가 없어 해당하는 기록이 없어요.'] },
        { h: '로그인할 수 없을 때', p: ['가입한 이메일 주소로 ' + blank(OPERATOR.email) + ' 에 "계정 삭제 요청"이라고 보내 주세요. 본인 확인 뒤 7일 안에 지우고 알려 드려요.'] },
      ]}
    />
  );
}
