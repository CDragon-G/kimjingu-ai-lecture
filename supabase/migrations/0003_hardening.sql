-- 보안 점검(advisor) 반영: 트리거 함수는 직접 부를 수 없게 하고, search_path 고정.
-- is_staff는 RLS 정책 안에서 쓰여서 anon·authenticated 실행 권한을 그대로 둬요(로그인 안 한 사람은 false).
alter function public.touch_updated_at() set search_path = public;
revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.guard_profile() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
