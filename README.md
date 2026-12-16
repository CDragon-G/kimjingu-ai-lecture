# 김진구 전문상담 · AI 복습 강의 프로토타입

미팅에서 흐름을 보여 드리기 위한 웹 프로토타입이에요. 모든 데이터는 예시이고, AI·결제·로그인은 연결되어 있지 않아요.

- 수험생: `/study` `/lectures` `/lectures/play` `/ask` `/essay` `/counsel` `/cards` `/review` `/plans`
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
