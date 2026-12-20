// 약관·개인정보 처리방침 판(버전). 내용을 바꾸면 이 값을 바꾸고, 가입자에게 다시 동의를 받아요.
export const TERMS_VERSION = '2026-12-draft';

// 운영 사업자 정보: 김진구 선생님 사업자로 정함(2026-12-19). 선생님께 받은 값을 채워 주세요. 비어 있으면 '정해지면 채워요'로 보여요.
export const OPERATOR = {
  name: '',
  ceo: '',
  bizNo: '',
  mailOrderNo: '',
  address: '',
  email: 'plannedhappenstance.ai@gmail.com', // 문의용(2026-12-20 창용 님이 만든 주소)
  phone: '',
  privacyOfficer: '',
};
export const blank = (v: string) => v || '(운영 사업자가 정해지면 채워요)';
