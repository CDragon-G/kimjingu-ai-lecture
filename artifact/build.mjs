import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const res = await esbuild.build({
  entryPoints: [path.join(root, 'artifact/entry.tsx')],
  bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic', target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' },
  alias: {
    'next/link': path.join(root, 'artifact/shims/link.tsx'),
    'next/navigation': path.join(root, 'artifact/shims/navigation.ts'),
    '@': root,
  },
  logLevel: 'warning',
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8');
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>김진구 전문상담 AI 복습 강의 프로토타입</title>
<meta name="claude:search" content="교재 기반 AI 복습 강의 사이트의 미팅용 프로토타입이에요. 수험생 화면에서 강의 재생과 중간 퀴즈, AI 질문, 답안 첨삭, 가상 내담자 상담 연습, 암기카드를 눌러 보고, 관리자 화면에서 강의 자동 제작 7단계와 오류 신고 검수를 넘겨 볼 수 있어요. 이러닝 플랫폼, 온라인 강의 사이트 시안과 비슷해요.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>${css}
:root{color-scheme:light}
</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`;
mkdirSync(path.join(root, 'artifact/dist'), { recursive: true });
writeFileSync(path.join(root, 'artifact/dist/index.html'), html);
console.log('wrote', html.length, 'bytes');
