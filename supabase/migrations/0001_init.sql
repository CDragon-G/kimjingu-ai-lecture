-- 김진구 AI 강의 · 계정 저장소 첫 구성 (사용자 웹 1단계)
-- 새 Supabase 프로젝트에 한 번 적용해요. 다른 서비스(자람·클뮤) 프로젝트에는 적용하지 않아요.

-- 1) 회원 정보: 로그인 계정(auth.users)마다 한 줄
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'student' check (role in ('student', 'reviewer', 'admin')),
  plan text not null default 'free',
  plan_until timestamptz,
  marketing_consent boolean not null default false,
  terms_agreed_at timestamptz,
  terms_version text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

-- 관리자 여부(정책 안에서 쓰려고 security definer 로 만들어요)
create or replace function public.is_staff(min_role text default 'admin')
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (p.role = 'admin' or (min_role = 'reviewer' and p.role = 'reviewer'))
  );
$$;

-- 가입하면 회원 정보 줄을 자동으로 만들어요
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
create policy "profiles: 본인 읽기" on public.profiles for select using (id = auth.uid() or public.is_staff('reviewer'));
-- 본인은 이름·약관 동의·마케팅 동의만 바꿀 수 있어요(역할·이용권은 아래 트리거가 막아요)
create policy "profiles: 본인 수정" on public.profiles for update using (id = auth.uid() or public.is_staff()) with check (id = auth.uid() or public.is_staff());

create or replace function public.guard_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- SQL 편집기(로그인 사용자 없음)나 관리자는 바꿀 수 있어요
  if auth.uid() is not null and not public.is_staff() then
    new.role := old.role;
    new.plan := old.plan;
    new.plan_until := old.plan_until;
    new.email := old.email;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

-- 2) 학습 기록: 브라우저 저장소의 기록을 열쇠(key)별로 그대로 저장
--    'kjg-ai:srs:v1' (사이트 전체 복습), 'kjg-ai-lecture:<강의>:v1' (강의별 진도·답·노트)
create table if not exists public.user_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null check (char_length(key) <= 80),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists user_state_touch on public.user_state;
create trigger user_state_touch before insert or update on public.user_state
  for each row execute function public.touch_updated_at();

alter table public.user_state enable row level security;
create policy "user_state: 본인만" on public.user_state for all
  using (user_id = auth.uid()) with check (user_id = auth.uid() and pg_column_size(data) < 400000);
create policy "user_state: 관리자 읽기" on public.user_state for select using (public.is_staff());

-- 3) 강의 오류 신고
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  lecture_id text not null check (char_length(lecture_id) <= 40),
  scene int,
  kind text not null default 'content' check (kind in ('content', 'audio', 'screen', 'question', 'other')),
  body text not null check (char_length(body) between 2 and 2000),
  status text not null default 'open' check (status in ('open', 'fixing', 'fixed', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
alter table public.reports enable row level security;
create policy "reports: 본인 쓰기" on public.reports for insert with check (user_id = auth.uid() and status = 'open' and admin_note is null);
create policy "reports: 본인 읽기" on public.reports for select using (user_id = auth.uid() or public.is_staff('reviewer'));
create policy "reports: 관리자 처리" on public.reports for update using (public.is_staff('reviewer'));

-- 4) 강의 목록과 검수 상태(관리자 웹 2단계에서 씀). 강의 내용 파일은 저장소(public/lec)에 있어요.
create table if not exists public.lectures (
  id text primary key,
  title text not null,
  subject text,
  num text,
  review text not null default 'draft' check (review in ('draft', 'checking', 'approved')),
  published boolean not null default false,
  free_preview boolean not null default false,
  reviewer_note text,
  updated_at timestamptz not null default now()
);
alter table public.lectures enable row level security;
create policy "lectures: 모두 읽기" on public.lectures for select using (true);
create policy "lectures: 관리자 쓰기" on public.lectures for all using (public.is_staff('reviewer')) with check (public.is_staff('reviewer'));

-- 5) 회원 탈퇴: 본인 계정을 지워요(학습 기록·신고 연결도 함께 정리돼요)
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- 6) 첫 관리자 지정(창용 님 계정으로 로그인한 뒤, SQL 편집기에서 이메일을 넣어 한 번 실행)
-- update public.profiles set role = 'admin' where email = '관리자 이메일';
