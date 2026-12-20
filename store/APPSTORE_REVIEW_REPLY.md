# App Store 심사 2.1 정보 요청 답변 (2026-12-20, 1.0.2)

App Store Connect 앱 심사 답장과 '앱 심사 정보 → 메모'에 같이 넣어요. 1번 화면 녹화는 답장에 파일로 붙여요.

```
1. Screen recording
Attached: a recording on a physical iPhone running the latest iOS. It starts at app launch and shows a lecture with in-lecture check questions, flashcards, spaced review, optional sign-in with an email code, and account deletion.

2. Purpose and audience
계획된 우연 AI 강의 is a study app for adults in Korea preparing for the written exam of the national Youth Counselor certificate, Level 3 (청소년상담사 3급). It offers short (about 6 minutes) lectures in which key concepts are written on a chalkboard while a pre-recorded AI-generated voice explains them, check questions inside each lecture, and spaced-repetition flashcards. It helps candidates who study on their own cover the exam scope in small, structured steps over 2-3 months.

3. How to use the main features
No login is required. Launch the app, open the 강의 (Lectures) tab, choose a lecture and press play. Answer the check questions that appear during the lecture. The ⛶ button shows the lecture full screen. The 카드 (Cards) tab shows flashcards and the 복습 (Review) tab shows cards due for review. Study progress is saved on the device.
Optional sign-in: 내 계정 (My account) > 로그인 > enter any email address > enter the 6-digit code sent to that email. A new account is created on first sign-in; signing in only syncs progress between the website and the app. No demo account is needed because any email address works.
Account deletion: 내 계정 > 회원 탈퇴 > type 탈퇴 > tap 계정 지우기. The account and its study records are deleted immediately.

4. External services
- Supabase: email one-time-code authentication and the database for study progress (hosted in Seoul).
- Resend: sends the sign-in code emails.
- Vercel: hosts the companion website, privacy policy and terms.
- jsDelivr: serves the Pretendard font.
- AI: lecture narration audio and some illustrations were generated in advance with Higgsfield's AI voice and image tools and are bundled in the app as static files. The app does not call any AI service at runtime.
There is no payment processor and no advertising or analytics SDK.

5. Regional differences
The app is in Korean and is offered in Korea only. It works the same in every region.

6. Regulated industry or third-party material
The app is not in a regulated industry. The lecture content is original material written for this app by the publisher, 계획된 우연, and is being reviewed by the instructor. It does not reproduce third-party textbooks or exam papers.

7. In-App Purchase
None. All content is free, and the app has no paid features, purchase screens or external payment links.
```
