# 최종 빌드 계획과 설정 안내

시범 강의(1~4강)까지 만든 지금 버전을 바탕으로, 같은 강의 데이터로 돌아가는 세 가지를 차례로 만들어요.

| 단계 | 무엇 | 상태 |
| --- | --- | --- |
| 1 | 사용자 웹: 이메일 코드 로그인, 학습 기록 계정 저장, 내 계정·탈퇴, 오류 신고, 약관·개인정보 초안, 홈 화면에 추가(PWA) | 저장소 연결됨(2026-12-19) |
| 2 | 관리자 웹: 관리자·검수자 로그인, 대시보드, 회원 찾기·이용권 지급과 기록·역할, 오류 신고 처리, 강의 검수 상태·공개 관리(공개 안 한 강의는 수강생에게 잠김) | 저장소 연결됨(2026-12-19) |
| 3 | 앱: 웹을 정적 빌드로 묶어 Capacitor로 안드로이드·iOS 앱 포장, 클라우드 빌드 | 진행 중 (자세히: [APP_BUILD.md](APP_BUILD.md)) |
| 출시 전 | 결제(토스페이먼츠 등), 로그인 메일 발송(SMTP), 운영 사업자 정보, 법률 검토, 강의 자산(음성·그림·영상)을 Higgsfield CDN에서 옮기기, 스토어 제출 | 창용 님·선생님 결정 |

## 구조

- 강의 엔진·데이터는 그대로예요(`lectures/`, `public/lec/`). 강의 화면은 지금처럼 브라우저 저장소에 기록을 쓰고,
  `lib/sync.ts` 가 로그인한 계정(`user_state` 표)과 그 기록을 주고받아요. 그래서 웹과 앱이 같은 기록을 써요.
- 로그인·데이터 호출은 `lib/backend.ts` (Supabase REST를 fetch로 직접 부름, 추가 라이브러리 없음).
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` 가 없으면 로컬 모드(지금과 같음)로 돌아가요.
- DB 구성: `supabase/migrations/0001_init.sql` (회원, 학습 기록, 오류 신고, 강의 검수 상태, 탈퇴 함수, 행 단위 보안),
  `0002_admin.sql` (이용권 기록, 대시보드 숫자, 회원 목록, 이용권 지급·역할 변경 함수. 모두 함수 안에서 관리자 여부를 다시 확인해요).
- 관리자 웹(`/admin`)은 저장소 연결 전에는 예시 숫자로, 연결 뒤에는 관리자·검수자 로그인을 거쳐 실제 데이터로 보여요.
  검수자는 강의 검수·오류 신고만, 관리자는 회원·이용권까지 다뤄요.

## 계정 저장소 연결 순서

지금 연결된 곳: Supabase 조직 '청상 AI 강의'(Pro) → 프로젝트 `chungsang-ai-lecture`(서울, `ncizljrgzzufqielwomu`).
접속 정보는 `.env.production` 에 있어요(공개 키라 저장소에 둬도 괜찮아요). 1·2·6번은 2026-12-19에 끝났고, `0003_hardening.sql` 도 적용했어요.

1. 이 서비스 전용 Supabase 프로젝트 만들기(서울 지역). 자람·클뮤 프로젝트와 섞지 않아요.
2. `supabase/migrations/0001_init.sql`, `0002_admin.sql` 차례로 적용.
3. Authentication → Email: 로그인 메일 템플릿(Magic Link)에 6자리 코드 `{{ .Token }}` 넣기. 앱에서는 링크보다 코드가 편해요.
4. Authentication → URL Configuration: Site URL은 `https://www.planned-happenstance.com`, Redirect URLs에 `https://www.planned-happenstance.com/**`, `https://planned-happenstance.com/**`, `https://kimjingu-ai-lecture.vercel.app/**` 넣기(2026-12-19 도메인 구입).
5. 기본 메일 발송은 시간당 몇 통으로 제한돼 있어서, 출시 전에는 메일 발송 업체(SMTP)를 연결해요.
6. Vercel 환경 변수 두 개 넣고 다시 배포.
7. 창용 님 계정으로 로그인한 뒤 SQL 편집기에서 `update public.profiles set role = 'admin' where email = '…';`
8. 관리자 웹 → 강의 검수·공개에서 강의를 등록해요. 한 편이라도 등록하면 그때부터 수강생에게는 공개로 켠 강의만 열려요.

## 확인할 것

- 이용약관·개인정보 처리방침은 초안이에요. 운영 사업자 정보(`lib/legal.ts`)를 채우고 법률 검토를 받아요.
- 강의 파일(`public/lec/*.html`)은 아직 누구나 열 수 있어요. 유료 이용권을 열 때 강의 파일 접근을 로그인·이용권으로 막는 작업을 함께 해요.
