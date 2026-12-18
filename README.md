# 김진구 청소년상담사 3급 AI 강의

최종 빌드 진행 상황과 계정 저장소 연결 방법은 `docs/FINAL_BUILD.md` 에 있어요.

2026-12-16 1차 회의 결과에 맞춰 청소년상담사 3급 요점 정리 과정 중심으로 바꾼 웹 프로토타입이에요. 임용 암기카드는 보조 메뉴(`/cards/imyong`)로 남겼어요. 모든 데이터는 예시이고, AI·결제·로그인은 연결되어 있지 않아요.

## 시범 강의: 발달의 원리

- `/lectures/play` 또는 `/demo/lecture-dev-principles.html`
- 목소리만 나오는 강의예요. 슬라이드가 넘어가고, 지금 말하는 문장의 핵심어에 밑줄이 그어져요. 중간 퀴즈 2번, 마무리 퀴즈 3문제, 암기카드 8장이 붙어 있어요.
- 시연용이라 브라우저에 들어 있는 음성(Web Speech API)을 써요. 실제 서비스에서는 ElevenLabs 같은 음성 생성 서비스나 선생님 목소리 복제로 바꿔요.
- 내용은 일반적인 발달심리 지식으로 만든 틀 시연용 초안이에요. 선생님 기본서와 기출 5년 치를 받으면 요점 정리 교재부터 만들고 강의를 다시 만들어요.

- 계정: `/login` `/account` `/terms` `/privacy`
- 수험생: `/study` `/lectures` `/lectures/play` `/cards` `/review` `/ask` `/counsel` `/plans`
- 임용 보조: `/cards/imyong` `/essay`
- 관리자: `/admin` `/admin/pipeline` `/admin/reports` `/admin/members`
- 시연 순서: `/`

## 실행

```
npm install
npm run dev
```

## Vercel

저장소를 Vercel에 가져오면 설정을 바꾸지 않아도 Next.js로 인식해 배포돼요.

## 한 파일 미리 보기

`node artifact/build.mjs` 를 실행하면 같은 화면을 한 파일(`artifact/dist/index.html`)로 묶어요. 주소창의 `#study` 같은 해시로 화면을 바꿔요.
