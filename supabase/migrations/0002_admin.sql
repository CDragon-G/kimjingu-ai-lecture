-- 김진구 AI 강의 · 관리자 웹 2단계
-- 0001_init.sql 다음에 같은 프로젝트에 한 번 적용해요.

-- 1) 이용권 지급·연장 기록(환불·정산 때 확인용)
create table if not exists public.plan_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null,
  plan_until timestamptz,
  memo text check (memo is null or char_length(memo) <= 500),
  by_user uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.plan_events enable row level security;
create policy "plan_events: 본인·관리자 읽기" on public.plan_events for select using (user_id = auth.uid() or public.is_staff());
-- 쓰기는 아래 grant_plan 함수로만 해요(직접 쓰기 정책 없음)

-- 2) 대시보드 숫자(검수자 이상)
create or replace function public.admin_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  r jsonb;
begin
  if not public.is_staff('reviewer') then
    raise exception 'staff only';
  end if;
  select jsonb_build_object(
    'members', (select count(*) from public.profiles where role = 'student'),
    'staff', (select count(*) from public.profiles where role <> 'student'),
    'paid', (select count(*) from public.profiles where plan <> 'free' and (plan_until is null or plan_until > now())),
    'new7', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'active7', (select count(distinct user_id) from public.user_state where updated_at > now() - interval '7 days'),
    'reports_open', (select count(*) from public.reports where status in ('open', 'fixing')),
    'lectures', (select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
        select review as k, count(*) as n from public.lectures group by review
        union all
        select 'published', count(*) from public.lectures where published
      ) t)
  ) into r;
  return r;
end;
$$;

-- 3) 회원 목록(관리자만): 최근 학습 시각과 들은 강의 수를 함께
create or replace function public.admin_members(q text default '', lim int default 200)
returns table (
  id uuid, email text, display_name text, role text, plan text, plan_until timestamptz,
  created_at timestamptz, last_active timestamptz, lectures int
) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then
    raise exception 'admin only';
  end if;
  return query
    select p.id, p.email, p.display_name, p.role, p.plan, p.plan_until, p.created_at,
      (select max(s.updated_at) from public.user_state s where s.user_id = p.id),
      (select count(*)::int from public.user_state s where s.user_id = p.id and s.key like 'kjg-ai-lecture:%')
    from public.profiles p
    where coalesce(q, '') = '' or p.email ilike '%' || q || '%' or coalesce(p.display_name, '') ilike '%' || q || '%'
    order by p.created_at desc
    limit greatest(1, least(lim, 1000));
end;
$$;

-- 4) 이용권 지급·연장·회수(관리자만, 기록이 남아요)
create or replace function public.grant_plan(target uuid, new_plan text, new_until timestamptz, memo text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    raise exception 'admin only';
  end if;
  if new_plan is null or char_length(new_plan) > 40 then
    raise exception 'bad plan';
  end if;
  update public.profiles set plan = new_plan, plan_until = new_until where id = target;
  if not found then
    raise exception 'no such member';
  end if;
  insert into public.plan_events (user_id, plan, plan_until, memo, by_user)
    values (target, new_plan, new_until, nullif(trim(memo), ''), auth.uid());
end;
$$;

-- 5) 역할 바꾸기(관리자만, 본인 역할은 못 바꿔요)
create or replace function public.set_role(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff() then
    raise exception 'admin only';
  end if;
  if target = auth.uid() then
    raise exception 'cannot change own role';
  end if;
  if new_role not in ('student', 'reviewer', 'admin') then
    raise exception 'bad role';
  end if;
  update public.profiles set role = new_role where id = target;
end;
$$;

revoke all on function public.admin_stats() from public, anon;
revoke all on function public.admin_members(text, int) from public, anon;
revoke all on function public.grant_plan(uuid, text, timestamptz, text) from public, anon;
revoke all on function public.set_role(uuid, text) from public, anon;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_members(text, int) to authenticated;
grant execute on function public.grant_plan(uuid, text, timestamptz, text) to authenticated;
grant execute on function public.set_role(uuid, text) to authenticated;

-- 6) 강의 수정 시각 자동 갱신
drop trigger if exists lectures_touch on public.lectures;
create trigger lectures_touch before insert or update on public.lectures
  for each row execute function public.touch_updated_at();
