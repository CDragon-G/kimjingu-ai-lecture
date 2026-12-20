# 앱(안드로이드·iOS) 빌드와 스토어 준비

웹사이트와 같은 화면·같은 강의 파일을 Capacitor로 묶은 앱이에요. 로그인·진도·복습 기록은 웹과 같은 계정 저장소(Supabase)를 써서
웹에서 듣다가 앱에서 이어 들을 수 있어요.

## 지금 상태 (2026-12-19)

| 항목 | 상태 |
| --- | --- |
| 앱 이름 / 앱 ID | 계획된 우연 AI 강의 (2026-12-19 확정, 출시 뒤에도 바꿀 수 있어요) / `com.plannedhappenstance.app` (2026-12-19 확정, 출판사 '계획된 우연' 이름. 스토어에 올린 뒤에는 못 바꿔요) |
| 안드로이드 프로젝트 | `android/` (최소 Android 8.0, 대상 SDK 37) |
| iOS 프로젝트 | `ios/` (최소 iOS 16, Swift Package Manager) |
| 아이콘·첫 화면 | '우연' 글자 아이콘(2026-12-19, 머리글과 함께 '계획된 우연'으로 바꿈). `python3 store/make_icons.py <Pretendard 글꼴 폴더>` 한 번으로 웹·안드로이드·iOS 아이콘과 첫 화면 그림을 모두 다시 만들어요 |
| 앱 전용 처리 | '오늘의 학습'에서 시작(앱은 주소를 새로 불러오면 늘 소개 화면을 보내서, 소개 화면이 가려던 화면으로 넘겨 줘요: `components/NativeHubRedirect.tsx`), 상태 표시줄, 노치·홈 막대 여백, 안드로이드 뒤로 가기('오늘의 학습'에서는 앱을 내려 두고 다른 화면에서는 이전 화면으로), 앱 안에서 새 창 링크 열기 (`components/NativeBridge.tsx`), 노트·학습 기록은 파일 대신 복사, 웹 화면 프로세스가 죽어도 앱을 닫지 않고 다시 그리기 (`MainActivity.java`) |
| 화면 점검 결과 | 안드로이드 에뮬레이터(Android 14, 7c2ac02): '오늘의 학습'으로 시작, 강의 목록·강의 재생(칠판 판서)·복습·로그인·내 계정 정상, 주소 새로 불러오기 정상, 뒤로 가기 정상, 가로 넘침·화면 오류 없음. iOS 시뮬레이터(iPhone SE 3세대, e14af39): '오늘의 학습'으로 시작, 상단 여백·아래 탭 정상. GitHub 기본 맥 실행기가 밀리면 Actions → `app-build` → Run workflow에서 `ios_runner`에 `macos-15-intel`을 넣어 돌려요 |
| 출시용 안드로이드 파일 | Actions `app-release`를 손으로 실행하면 AAB(스토어용)와 APK를 만들어요. 서명 열쇠를 Secrets에 넣기 전에는 서명 없는 시험용이에요(최신 코드로 1.0.0 빌드 성공) |
| 자동 시험 빌드 | `main`에 올릴 때마다 GitHub Actions `app-build`가 안드로이드 APK와 iOS 시뮬레이터 앱을 만들고, 에뮬레이터에서 화면을 찍어 `ci-app-screens` 브랜치에 올려요 |

## 시험 파일 받기

1. GitHub 저장소 → **Actions** → `app-build` → 가장 최근 실행 → 아래 **Artifacts**.
2. `android-debug-apk`: 압축을 풀면 `app-debug.apk`. 안드로이드 휴대폰에 옮겨 설치해요(설치할 때 '출처를 알 수 없는 앱' 허용이 필요해요).
   시험용 서명이라 스토어에는 못 올려요.
3. `ios-simulator-app`: 맥의 Xcode 시뮬레이터에서만 열려요. 실제 아이폰 설치는 애플 개발자 계정이 있어야 해요.

## 출시용 안드로이드 파일(AAB) 만들기

1. 서명 열쇠(keystore)를 한 번 만들어요. 이 열쇠는 창용 님(또는 운영자)이 보관하고, 잃어버리면 같은 앱을 업데이트하기 어려워요.
   Play 앱 서명을 쓰면 이 열쇠는 '업로드 키'가 되고, 잃어버려도 Google에 재설정을 요청할 수 있어요.
   ```
   keytool -genkeypair -v -keystore upload.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000
   base64 -i upload.keystore | pbcopy   # 맥
   ```
   윈도우 PowerShell에서는 `keytool`이 Android Studio 안에 있어요(`& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" ...`).
   글자로 바꿔 복사: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.keystore")) | Set-Clipboard`
   (`certutil -encode`는 앞뒤에 머리글 줄을 붙여서 그대로 넣으면 빌드가 실패해요.)
2. GitHub 저장소 → Settings → Secrets and variables → Actions 에 네 개를 넣어요:
   `ANDROID_KEYSTORE_BASE64`(위에서 복사한 글자), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`(예: upload), `ANDROID_KEY_PASSWORD`.
3. Actions → `app-release` → Run workflow → 버전(예: 1.0.0) 입력. 끝나면 Artifacts에 서명된 `.aab`가 생겨요.
   버전 번호(versionCode)는 실행 번호로 자동으로 올라가요.

## 직접 만들기 (맥·PC에서)

```
npm ci
npm run app:sync      # 웹을 정적 파일로 만들고 앱 두 개에 넣어요
npm run app:android   # Android Studio 열기
npm run app:ios       # Xcode 열기 (맥만)
```

Capacitor 명령은 Node 24 이상이 필요해요.

## 스토어에 올리려면 (창용 님·선생님 결정과 계정이 필요한 단계)

### 공통으로 먼저 정할 것
- **누구 이름으로 올릴지: 김진구 선생님 사업자로 정함 (2026-12-19 창용 님 결정)**. 스토어 판매자 이름·사업자 정보·개인정보 처리방침의 운영자가 같아야 해요.
  선생님께 받아야 할 것: 상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 사업장 주소, 고객 문의 이메일·전화, 개인정보 보호책임자.
  받으면 `lib/legal.ts`의 `OPERATOR`에 넣으면 약관·개인정보 처리방침·사이트 아래 정보에 같이 들어가요.
  스토어 계정은 선생님 이름으로 열고(본인 확인은 선생님이 직접), 창용 님은 그 계정에 관리자로 초대받는 방식을 추천해요.
- **앱 ID: `com.plannedhappenstance.app`로 확정 (2026-12-19)**. 교육학 등 다른 과목도 같은 앱에 넣을 수 있게 과목·사람 이름을 뺐어요.
- **약관·개인정보 처리방침 확정**: 지금은 초안이에요(`lib/legal.ts` 운영자 정보 비어 있음). 두 스토어 모두 개인정보 처리방침 주소가 필요해요.
- **서비스 주소: `planned-happenstance.com` (2026-12-19 창용 님이 Vercel에서 구입)**. `plannedhappenstance.com`은 이미 주인이 있어서 하이픈 넣은 주소로 했어요. 앱 ID는 그대로 `com.plannedhappenstance.app`이에요.
- **로그인 메일 발송(SMTP): Resend로 연결 완료 (2026-12-19, 창용 님 확인 — 팀원이 아닌 주소로도 로그인 메일 도착)**. Supabase 기본 메일은 팀원에게만, 시간당 2통이라 서비스에 못 써요. 추천은 Resend(무료: 월 3,000통·하루 100통, 다음 단계 월 20달러에 5만 통).
  1. resend.com 가입 → Domains → `planned-happenstance.com` 추가 → 나오는 DNS 기록을 Vercel → Domains → planned-happenstance.com → DNS Records에 그대로 넣고 Verify.
  2. Resend → API Keys → 'Sending access' 키 만들기(이 키는 비밀번호라 다른 곳에 붙여 넣지 말기).
  3. Supabase → Authentication → Emails → SMTP Settings: 켜기, Host `smtp.resend.com`, Port `465`, Username `resend`, Password = 위 키, Sender `noreply@planned-happenstance.com`.
  4. Supabase → Authentication → Rate Limits에서 시간당 메일 수를 필요한 만큼 올리기.

### Google Play
- 개발자 계정 등록비 25달러(한 번). 본인 확인이 필요해요.
- 2023년 11월 13일 이후 만든 **개인** 계정은, 정식 출시 전에 **테스터 12명 이상이 14일 연속** 참여한 비공개 테스트를 거쳐야 해요
  ([Google 안내](https://support.google.com/googleplay/android-developer/answer/14151465)). 조직(사업자) 계정은 이 조건이 없지만 D-U-N-S 번호 등 서류가 필요해요.
- 서명 키(업로드 키)는 창용 님이 만들고 보관해요. 잃어버리면 업데이트가 어려워져요. 출시용(AAB)은 Actions `app-release`가 만들어요.

### Apple App Store
- Apple Developer Program 연 99달러. 실제 아이폰 설치·TestFlight·심사 제출에 필요해요.
- 서명·업로드: GitHub Actions `ios-release`(손으로 실행)가 출시용으로 빌드해 TestFlight에 올려요. 맥이 없어도 돼요.
  1. developer.apple.com → Certificates, Identifiers & Profiles → Identifiers → + → App IDs → App → Bundle ID `com.plannedhappenstance.app`(Explicit) 등록.
  2. App Store Connect → 앱 → + 신규 앱: 플랫폼 iOS, 이름 '계획된 우연 AI 강의', 기본 언어 한국어, 번들 ID 위에서 등록한 것, SKU 예 `planned-ai-lecture`.
  3. App Store Connect → 사용자 및 액세스 → 통합 → App Store Connect API → 팀 키 만들기(권한 '관리자'). `.p8` 파일은 한 번만 받을 수 있어요.
  4. GitHub Secrets 4개: `APPSTORE_KEY_ID`(키 ID), `APPSTORE_ISSUER_ID`(발급자 ID), `APPSTORE_API_KEY_P8`(.p8 파일을 메모장으로 열어 전체 복사), `APPLE_TEAM_ID`(developer.apple.com → 멤버십 세부사항의 팀 ID).
  5. Actions → `ios-release` → Run workflow. 끝나고 10~30분 뒤 TestFlight에 보여요. (2026-12-20 1.0.0 업로드 성공. archive는 서명 없이 만들고 export 단계에서 배포용으로 자동 서명해요. 개발용 서명은 등록 기기가 없어 실패해요.) 암호화 질문은 Info.plist에 '해당 없음'(ITSAppUsesNonExemptEncryption=false)으로 넣어 두었어요.
- 심사에서 볼 것: 앱 안 회원 탈퇴(있음), 개인정보 처리방침, 웹사이트를 그냥 감싼 앱이 아닌지(강의 파일이 앱 안에 들어 있고 기록이 기기에 남는 점을 설명).

### 결제 (2026-12-19 창용 님 결정)
- **1년 차는 결제 없이** 열어요. 이용권은 관리자 화면 → 회원에서 넣어 줘요. 웹 '이용권' 화면은 안내와 예정 가격만 보여요.
- 나중에 결제를 붙여도 **웹에서만** 받아요. 앱에는 지금도 가격·이용권 메뉴를 두지 않아요(앱에서는 '내 계정'에서 내 이용권만 보여요).
- 주의: 애플은 웹에서 산 강의를 앱에서 열게 하려면 보통 같은 상품을 앱 안 결제로도 팔라고 해요(심사 지침 3.1.3(b)). 강의는 '리더 앱' 예외(잡지·책·음악·영상)에 딱 들어맞지 않아 회색 지대예요. 유료로 바꿀 때 iOS는 ① 앱 안 결제 추가 ② 한국 전용 외부 결제 허가 신청 ③ 심사 메모로 설명 중에서 정해야 해요. 안드로이드는 '앱에서는 보기만' 방식이 허용돼요.

### 결제를 붙일 때 (앱 스토어 규칙)
- 강의 이용권은 '디지털 콘텐츠'라서 앱 안에서 팔면 스토어 규칙을 따라야 해요.
- iOS: 기본은 애플 인앱 결제. 한국에서는 한국 전용 앱으로 따로 올리면 토스·KCP·이니시스·NICE 같은 외부 결제를 쓸 수 있고 수수료 26%예요
  ([Apple 안내](https://developer.apple.com/support/storekit-external-entitlement-kr)). 아직 스토어에 안 올린 앱 ID에만 신청할 수 있어서, 결제 방식을 첫 제출 전에 정하는 게 좋아요.
- Android: 한국 사용자에게는 구글 결제와 함께 다른 결제 수단을 고르게 하는 방식이 있어요
  ([Google 안내](https://support.google.com/googleplay/android-developer/answer/11222040)).
- 가장 단순한 출발: 앱에서는 결제 화면을 빼고 '웹에서 산 이용권으로 로그인해 듣기'만 하는 방식. 이것도 스토어별 조건이 있어 결제 붙일 때 다시 확인해요.
