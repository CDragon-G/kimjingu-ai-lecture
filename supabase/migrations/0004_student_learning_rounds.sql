-- Account-scoped learning. Centralize entitlement decisions outside the API schema.
create schema learning_private;
revoke all on schema learning_private from public,anon,authenticated;
grant usage on schema learning_private to authenticated;
create table learning_private.imyong_progress (
  member uuid primary key references public.profiles(id) on delete cascade,
  revision bigint not null default 0,
  used boolean not null default false,
  basic jsonb not null default '{"records":{},"plan":null,"unit":0,"steps":{},"marks":[],"history":[],"talks":{},"amount":3,"cursor":null}',
  schedule jsonb not null default '{}',
  trial jsonb,
  paid_round jsonb,
  receipt jsonb,
  latest jsonb,
  updated timestamptz not null default now()
);
create table learning_private.imyong_pass_events (
  seq bigint generated always as identity primary key,
  member uuid not null references public.profiles(id) on delete cascade,
  actor uuid references public.profiles(id) on delete set null,
  verb text not null check(verb in ('grant','revoke')),
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  check((verb='grant')=(valid_until is not null))
);
create index imyong_event_actor on learning_private.imyong_pass_events(actor);
create index imyong_event_member on learning_private.imyong_pass_events(member,seq desc);
alter table learning_private.imyong_progress enable row level security;
alter table learning_private.imyong_pass_events enable row level security;
revoke all on table learning_private.imyong_progress,learning_private.imyong_pass_events from public,anon,authenticated;
revoke all on sequence learning_private.imyong_pass_events_seq_seq from public,anon,authenticated;

-- Helpers are not callable by PostgREST clients.
create function learning_private._imyong_status(who uuid) returns jsonb
language sql stable set search_path='' as $f$
 with info as (
   select p.plan::text='imyong-cards' and (p.plan_until is null or p.plan_until>now()) as direct,
     p.plan_until, p.plan::text as original, e.valid_until, e.verb,
     coalesce(g.used,false) as used, g.trial is not null as ongoing,coalesce(g.revision,0) as revision
   from public.profiles p
   left join learning_private.imyong_progress g on g.member=p.id
   left join lateral (select * from learning_private.imyong_pass_events
      where member=p.id order by seq desc limit 1) e on true where p.id=who
 )
 select jsonb_build_object(
   'paid',coalesce(direct,false) or coalesce(valid_until>now(),false),
   'source',case when direct then 'platform' when valid_until>now() then 'addon' else 'none' end,
   'until',case when direct and plan_until is null then null
                when direct then greatest(plan_until,valid_until)
                when valid_until>now() then valid_until else null end,
   'addonUntil',valid_until,'addonActive',coalesce(valid_until>now(),false),
   'original',original,'used',used,'remaining',case when used then 0 else 1 end,
   'trial',case when used then 'used' when ongoing then 'started' else 'available' end,
   'revision',revision
 ) from info
$f$;

-- Students can see only their own status. Staff changes are an audited, separate add-on.
create function learning_private.imyong_membership(p_member uuid default null,p_action text default 'status',p_until timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $f$
declare
  actor_id uuid:=auth.uid();
  target uuid:=coalesce(p_member,actor_id);
  admin_ok boolean;
begin
 if actor_id is null then raise exception 'signed_out' using errcode='42501'; end if;
 select (role::text='admin') into admin_ok from public.profiles where id=actor_id;
 if (actor_id<>target or p_action is distinct from 'status') and admin_ok is not true then
    raise exception 'not_allowed' using errcode='42501';
 end if;
 if p_action='status' then return learning_private._imyong_status(target); end if;
 if actor_id=target or p_action is null or p_action not in ('grant','revoke') then raise exception 'not_allowed'; end if;
 if p_action='grant' and (p_until is null or not isfinite(p_until) or p_until<=now()) then raise exception 'invalid_expiry'; end if;
 if p_action='revoke' and p_until is not null then raise exception 'invalid_expiry'; end if;
 perform 1 from public.profiles where id=target for share;
 if not found then raise exception 'unknown_member'; end if;
 insert into learning_private.imyong_progress(member) values(target) on conflict do nothing;
 perform 1 from learning_private.imyong_progress where member=target for update;
 insert into learning_private.imyong_pass_events(member,actor,verb,valid_until) values(target,actor_id,p_action,p_until);
 update learning_private.imyong_progress set revision=revision+1,updated=clock_timestamp() where member=target;
 return learning_private._imyong_status(target);
end $f$;

create function learning_private._imyong_indices(items jsonb, lim int) returns boolean
language sql immutable set search_path='' as $f$
 select case when jsonb_typeof(items)='array' then
   (select count(*)=count(distinct x) and count(*)<=lim and
       coalesce(bool_and(x::text ~ '^[0-9]{1,2}$' and (x::text)::int<lim),true)
    from jsonb_array_elements(items) i(x)) else false end
$f$;

create function learning_private._imyong_validate(b jsonb) returns boolean
language plpgsql immutable set search_path='' as $f$
declare
  slots int[]:=array[3,2,1,2,3,1,1,2,1,1,1,2];
  k text; v jsonb; c jsonb:=b->'cursor'; slot int;
  fields text[]:=array['records','plan','unit','steps','marks','history','talks','amount','cursor'];
begin
 if (jsonb_typeof(b)='object' and b ?& fields and b-fields='{}'::jsonb
     and b->'plan' in ('null'::jsonb,'0'::jsonb)
     and (b->'unit')::text ~ '^[0-3]$' and (b->'amount')::text ~ '^(3|6|9|12)$'
     and learning_private._imyong_indices(b->'marks',12)
     and jsonb_typeof(b->'steps')='object' and jsonb_typeof(b->'talks')='object'
     and jsonb_typeof(b->'records')='object'
     and jsonb_typeof(b->'history')='array' and jsonb_array_length(b->'history')<=500 and octet_length(b::text)<150000) is not true then return false; end if;
 for k,v in select * from jsonb_each(b->'steps') loop
   if k !~ '^((read|map)[0-3]|flip([0-9]|1[01]))$' or v<>'true'::jsonb then return false; end if;
 end loop;
 for k,v in select * from jsonb_each(b->'talks') loop
   if (k ~ '^[0-3]$' and (v->'n')::text ~ '^[0-3]$' and v->>'date' ~ '^\d{4}-\d\d-\d\d$'
       and v-array['date','n']='{}'::jsonb) is not true then return false; end if;
 end loop;
 for k,v in select * from jsonb_each(b->'records') loop
   if (k ~ '^([0-9]|1[01])$' and (v->'level')::text ~ '^[0-4]$'
       and learning_private._imyong_indices(v->'missing',slots[k::int+1])
       and v->>'due' ~ '^\d{4}-\d\d-\d\d$' and jsonb_typeof(v->'sure')='boolean'
       and jsonb_typeof(coalesce(v->'fixed','false'))='boolean'
       and jsonb_typeof(coalesce(v->'skip','false'))='boolean'
       and v-array['level','due','sure','missing','fixed','skip']='{}'::jsonb) is not true then return false; end if;
 end loop;
 for v in select value from jsonb_array_elements(b->'history') loop
   slot:=(v->>'id')::int;
   if ((v->'id')::text ~ '^([0-9]|1[01])$' and (v->'level')::text ~ '^[0-4]$'
       and v->>'date' ~ '^\d{4}-\d\d-\d\d$' and learning_private._imyong_indices(v->'gaps',slots[slot+1])
       and jsonb_typeof(v->'again')='boolean' and jsonb_typeof(v->'manual')='boolean'
       and jsonb_typeof(v->'skip')='boolean' and jsonb_typeof(coalesce(v->'overridden','false'))='boolean'
       and v-array['id','level','date','gaps','again','manual','skip','overridden']='{}'::jsonb) is not true then return false; end if;
 end loop;
 if c<>'null'::jsonb and (learning_private._imyong_indices(c->'ids',12)
   and (c->'pos')::text ~ '^([0-9]|1[01])$' and (c->>'pos')::int<jsonb_array_length(c->'ids')
   and c-array['ids','pos']='{}'::jsonb and not exists(
    select 1 from jsonb_array_elements_text(c->'ids') with ordinality x(i,n)
    where n<=(c->>'pos')::int and not (b->'records' ? i))) is not true then return false; end if;
 return true;
exception when others then return false;
end $f$;

-- Choose the same repeated gaps as the free report, in the server's Korean calendar.
create function learning_private._imyong_build(b jsonb, sched jsonb, paid boolean) returns jsonb
language sql stable set search_path='' as $f$
with events as (
 select (e->>'id')::int as i, e,
 row_number() over(partition by e->>'id' order by pos desc) as recency
 from jsonb_array_elements(b->'history') with ordinality t(e,pos)
 where not ((e->>'again')::boolean or (e->>'manual')::boolean or (e->>'skip')::boolean or coalesce((e->>'overridden')::boolean,false))
), gaps as (
 select i,j::int as j,count(*) as misses,count(*) filter(where e->>'level'='0') as sure
 from events cross join lateral jsonb_array_elements_text(e->'gaps') ids(j)
 where recency<=5 group by i,j having count(*)>=2 and min(recency)<=2
), ordered as (
 select i,j,row_number() over(order by coalesce(sched->(i||'_'||j)->>'ok'='false',false) desc,misses desc,sure desc,i,j) as seq
 from gaps where coalesce((sched->(i||'_'||j)->>'due')::date, date '1970-01-01') <= (now() at time zone 'Asia/Seoul')::date
), picked as (
 select i,min(seq) as first_idx,jsonb_agg(j order by j) as ids from ordered group by i order by min(seq)
 limit case when paid then (b->>'amount')::int else 3 end
)
select case when count(*)>0 then jsonb_build_object(
 'kind',case when paid then 'paid' else 'trial' end,
 'cards',jsonb_agg(i order by first_idx),
 'targets',(select jsonb_agg(jsonb_build_object('i',o.i,'j',o.j) order by seq) from ordered o join picked p on o.i=p.i),
 'queue',jsonb_agg(jsonb_build_object('i',i,'ids',ids,'retry',false) order by first_idx),
 'answers','{}'::jsonb,'last',null) end from picked
$f$;

create function learning_private.imyong_cards(p_action text,p_revision bigint default null,p_payload jsonb default '{}',p_expected uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $f$
declare
 uid uuid:=auth.uid();
 g learning_private.imyong_progress%rowtype; status jsonb;
 r jsonb; q jsonb; queue jsonb; missing jsonb; ok boolean; item jsonb; idx int; j int; keyname text;
 compact boolean:=false; paid boolean; using_paid boolean; event jsonb; terms jsonb:='[]'; stamp date:=(now() at time zone 'Asia/Seoul')::date;
begin
 if uid is null then raise exception 'signed_out' using errcode='42501'; end if;
 if p_expected is distinct from uid then return jsonb_build_object('error','identity'); end if;
 if p_action is null or p_action not in ('read','save','erase','start','answer','next')
    or jsonb_typeof(p_payload) is distinct from 'object' or octet_length(p_payload::text)>160000 then
   return jsonb_build_object('error','invalid');
 end if;
 perform 1 from public.profiles where id=uid for share;
 if not found then return jsonb_build_object('error','profile'); end if;
 insert into learning_private.imyong_progress(member) values(uid) on conflict do nothing;
 select * into g from learning_private.imyong_progress where member=uid for update;
 status:=learning_private._imyong_status(uid);
 paid:=(status->>'paid')::boolean;
 -- An unfinished trial is always resumable. A paid round is suspended on expiry.
 using_paid:=paid and g.trial is null;
 r:=case when using_paid then g.paid_round else g.trial end;
 if p_action<>'read' then
   if p_revision is distinct from g.revision then return jsonb_build_object('error','stale'); end if;
   -- Only after a matching revision, the caller may reuse the basic data it just saved
   -- or already holds. A read, reset or conflict always uses the full-state path.
   if p_action in ('save','start','answer','next') and p_payload->'compact'='true'::jsonb then
     compact:=true;
     p_payload:=p_payload-'compact';
   end if;
   if p_action='save' then
     if p_payload-'basic'<>'{}'::jsonb or learning_private._imyong_validate(p_payload->'basic') is not true then
       return jsonb_build_object('error','invalid');
     end if;
     event:=p_payload->'basic'->'history'->-1;
     if event is not null and g.basic->'history'<>p_payload->'basic'->'history'
       and not (event->>'again')::boolean and not (event->>'skip')::boolean then
       for j in 0..2 loop g.schedule:=g.schedule-((event->>'id')||'_'||j); end loop;
     end if;
     g.basic:=p_payload->'basic';
   elsif p_action='erase' then
     if p_payload<>'{}'::jsonb then return jsonb_build_object('error','invalid'); end if;
     update learning_private.imyong_progress set basic=default where member=uid returning basic into g.basic;
     g.used:=g.used or g.trial is not null;
     g.trial:=null; g.paid_round:=null; g.schedule:='{}'; g.receipt:=null; g.latest:=null; r:=null;
   else
     if not paid and (g.used or (p_action<>'start' and g.trial is null and g.paid_round is not null)) then
        return jsonb_build_object('error','subscription');
     end if;
     if p_action='start' then
       if p_payload<>'{}'::jsonb then return jsonb_build_object('error','invalid'); end if;
       if r is null then r:=learning_private._imyong_build(g.basic,g.schedule,using_paid); end if;
       if r is null then return jsonb_build_object('error','empty'); end if;
     elsif p_action='answer' then
       q:=r->'queue'->0; missing:=p_payload->'failed';
       if q is null or r->'last'<>'null'::jsonb or p_payload-'failed'<>'{}'::jsonb
          or not learning_private._imyong_indices(missing,3) or not ((q->'ids') @> missing) then
          return jsonb_build_object('error','invalid');
       end if;
       queue:=(r->'queue')-0;
       for item in select value from jsonb_array_elements(q->'ids') loop
         keyname:=(q->>'i')||'_'||item::text;
         r:=jsonb_set(r,array['answers',keyname],to_jsonb(not (missing @> jsonb_build_array(item))));
       end loop;
       if jsonb_array_length(missing)>0 and q->>'retry'='false' then
         queue:=queue||jsonb_build_array(jsonb_build_object('i',q->'i','ids',missing,'retry',true));
       end if;
       r:=r||jsonb_build_object('last',q||jsonb_build_object('failed',missing),'queue',queue);
     else
       if r is null or r->'last'='null'::jsonb or p_payload<>'{}'::jsonb then
         return jsonb_build_object('error','invalid'); end if;
       if jsonb_array_length(r->'queue')>0 then
          r:=r||jsonb_build_object('last',null);
       else
          for item in select value from jsonb_array_elements(r->'targets') loop
            keyname:=(item->>'i')||'_'||(item->>'j');
            ok:=(r->'answers'->>keyname)::boolean;
            if ok is null then raise exception 'incomplete'; end if;
            terms:=terms||jsonb_build_array(item||jsonb_build_object('ok',ok));
            g.schedule:=g.schedule||jsonb_build_object(keyname,jsonb_build_object('ok',ok,'due',stamp+(case when ok then 1 else 0 end)));
          end loop;
          g.latest:=jsonb_build_object('date',stamp,'next',stamp+1,'terms',terms,'kind',r->>'kind');
          if not using_paid then g.used:=true; g.receipt:=g.latest; end if;
          r:=null;
       end if;
     end if;
     if using_paid then g.paid_round:=r; else g.trial:=r; end if;
   end if;
   update learning_private.imyong_progress set revision=g.revision+1,used=g.used,basic=g.basic,schedule=g.schedule,
     trial=g.trial,paid_round=g.paid_round,receipt=g.receipt,latest=g.latest,updated=clock_timestamp()
     where member=uid returning * into g;
   status:=learning_private._imyong_status(uid);
 end if;
 return status||jsonb_build_object('updated',floor(extract(epoch from g.updated))::bigint,
    'compact',compact,
    'state',(case when compact then '{}'::jsonb else g.basic end)
      ||jsonb_build_object('focus',g.schedule,'round',r,'firstResult',g.receipt,'lastResult',g.latest));
end $f$;

revoke all on function learning_private._imyong_status(uuid),learning_private._imyong_indices(jsonb,int),learning_private._imyong_validate(jsonb),
 learning_private._imyong_build(jsonb,jsonb,boolean),learning_private.imyong_membership(uuid,text,timestamptz),
 learning_private.imyong_cards(text,bigint,jsonb,uuid) from public,anon,authenticated;
grant execute on function learning_private.imyong_cards(text,bigint,jsonb,uuid),learning_private.imyong_membership(uuid,text,timestamptz) to authenticated;

-- A compact multiple choice and confidence record. Never store typed student text.
create table learning_private.confidence_progress(
 member uuid primary key references public.profiles(id) on delete cascade,
 revision bigint not null default 0,
 answers jsonb not null default '[]',
 retries jsonb not null default '[-1,-1,-1,-1]'
);
alter table learning_private.confidence_progress enable row level security;
revoke all on learning_private.confidence_progress from public,anon,authenticated;

create function learning_private.confidence_check(p_expected uuid,p_action text,p_revision bigint,p_idx int,p_pick int,p_sure boolean)
returns jsonb language plpgsql security definer set search_path='' as $f$
declare
 uid uuid:=auth.uid();
 g learning_private.confidence_progress%rowtype;
begin
 if uid is null or p_expected is distinct from uid then return jsonb_build_object('error','identity'); end if;
 if not exists(select from public.profiles where id=uid) then return jsonb_build_object('error','profile'); end if;
 insert into learning_private.confidence_progress(member) values(uid) on conflict do nothing;
 select * into g from learning_private.confidence_progress where member=uid for update;
 if p_action is distinct from 'read' then
   if p_revision is distinct from g.revision then return jsonb_build_object('error','stale'); end if;
   if p_action='reset' then
     g.answers:='[]'; g.retries:='[-1,-1,-1,-1]';
   elsif p_idx between 0 and 3 and p_pick between 0 and 3 then
     if p_action='submit' and p_idx=jsonb_array_length(g.answers) and p_sure is not null then
       g.answers:=g.answers||jsonb_build_array(jsonb_build_array(p_pick,p_sure));
     elsif p_action='retry' and jsonb_array_length(g.answers)=4 then
       g.retries:=jsonb_set(g.retries,array[p_idx::text],to_jsonb(p_pick));
     else return jsonb_build_object('error','invalid'); end if;
   else return jsonb_build_object('error','invalid'); end if;
   update learning_private.confidence_progress set revision=g.revision+1,answers=g.answers,retries=g.retries
     where member=uid returning * into g;
 end if;
 return jsonb_build_object('revision',g.revision,'answers',g.answers,'retries',g.retries);
end $f$;
revoke all on function learning_private.confidence_check(uuid,text,bigint,int,int,boolean) from public,anon,authenticated;
grant execute on function learning_private.confidence_check(uuid,text,bigint,int,int,boolean) to authenticated;

create function public.imyong_cards(p_action text,p_revision bigint default null,p_payload jsonb default '{}',p_expected uuid default null)
returns jsonb language sql security invoker set search_path='' as $f$
 select learning_private.imyong_cards(p_action,p_revision,p_payload,p_expected)
$f$;
revoke all on function public.imyong_cards(text,bigint,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.imyong_cards(text,bigint,jsonb,uuid) to authenticated;

create function public.imyong_membership(p_member uuid default null,p_action text default 'status',p_until timestamptz default null)
returns jsonb language sql security invoker set search_path='' as $f$
 select learning_private.imyong_membership(p_member,p_action,p_until)
$f$;
revoke all on function public.imyong_membership(uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.imyong_membership(uuid,text,timestamptz) to authenticated;

create function public.confidence_check(p_expected uuid,p_action text,p_revision bigint default null,p_idx int default null,p_pick int default null,p_sure boolean default null)
returns jsonb language sql security invoker set search_path='' as $f$
 select learning_private.confidence_check(p_expected,p_action,p_revision,p_idx,p_pick,p_sure)
$f$;
revoke all on function public.confidence_check(uuid,text,bigint,int,int,boolean) from public,anon,authenticated;
grant execute on function public.confidence_check(uuid,text,bigint,int,int,boolean) to authenticated;
