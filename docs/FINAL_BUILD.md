# 최종 빌드 계획과 설정 안내

시범 강의(1~4강)까지 만든 지금 버전을 바탕으로, 같은 강의 데이터로 돌아가는 세 가지를 차례로 만들어요.

| 단계 | 무엇 | 상태 |
| --- | --- | --- |
| 1 | 사용자 웹: 이메일 코드 로그인, 학습 기록 계정 저장, 내 계정·탈퇴, 오류 신고, 약관·개인정보 초안, 홈 화면에 추가(PWA) | 코드 완료, 계정 저장소 연결 대기 |
| 2 | 관리자 웹: 관리자 권한, 실제 회원·이용권, 오류 신고 처리, 강의 검수 상태·공개 관리 | 다음 |
| 3 | 앱: 웹을 정적 빌드로 묶어 Capacitor로 안드로이드·iOS 앱 포장, 클라우드 빌드 | 그다음 |
| 출시 전 | 결제(토스페이먼츠 등), 로그인 메일 발송(SMTP), 운영 사업자 정보, 법률 검토, 강의 자산(음성·그림·영상)을 Higgsfield CDN에서 옮기기, 스토어 제출 | 창용 님·선생님 결정 |

## 구조

- 강의 엔진·데이터는 그대로예요(`lectures/`, `public/lec/`). 강의 화면은 지금처럼 브라우저 저장소에 기록을 쓰고,
  `lib/sync.ts` 가 로그인한 계정(`user_state` 표)과 그 기록을 주고받아요. 그래서 웹과 앱이 같은 기록을 써요.
- 로그인·데이터 호출은 `lib/backend.ts` (Supabase REST를 fetch로 직접 부름, 추가 라이브러리 없음).
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` 가 없으면 로컬 모드(지금과 같음)로 돌아가요.
- DB 구성: `supabase/migrations/0001_init.sql` (회원, 학습 기록, 오류 신고, 강의 검수 상태, 탈퇴 함수, 행 단위 보안).

## 계정 저장소 연결 순서 (창용 님 확인 뒤)

1. 이 서비스 전용 Supabase 프로젝트 만들기(서울 지역). 자람·클뮤 프로젝트와 섞지 않아요.
2. `supabase/migrations/0001_init.sql` 적용.
3. Authentication → Email: 로그인 메일 템플릿(Magic Link)에 6자리 코드 `{{ .Token }}` 넣기. 앱에서는 링크보다 코드가 편해요.
4. Authentication → URL Configuration: Site URL과 Redirect URL에 사이트 주소(`https://…/login/`) 넣기.
5. 기본 메일 발송은 시간당 몇 통으로 제한돼 있어서, 출시 전에는 메일 발송 업체(SMTP)를 연결해요.
6. Vercel 환경 변수 두 개 넣고 다시 배포.
7. 창용 님 계정으로 로그인한 뒤 SQL 편집기에서 `update public.profiles set role = 'admin' where email = '…';`

## 확인할 것

- 이용약관·개인정보 처리방침은 초안이에요. 운영 사업자 정보(`lib/legal.ts`)를 채우고 법률 검토를 받아요.
- 강의 파일(`public/lec/*.html`)은 아직 누구나 열 수 있어요. 유료 이용권을 열 때 강의 파일 접근을 로그인·이용권으로 막는 작업을 함께 해요.
