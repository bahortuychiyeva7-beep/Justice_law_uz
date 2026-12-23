-- Justice_law_uz: Supabase SQL Editor’da to‘liq ishga tushiring.
-- To‘g‘ri javoblar private schema’da saqlanadi; brauzer ularni o‘qiy olmaydi.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Foydalanuvchi',
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.answer_keys (
  question_id uuid primary key references public.quiz_questions(id) on delete cascade,
  correct_option integer not null check (correct_option >= 0)
);
revoke all on private.answer_keys from public, anon, authenticated;

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null,
  total integer not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
for select to authenticated using (id = auth.uid());

drop policy if exists "Published questions are readable" on public.quiz_questions;
create policy "Published questions are readable" on public.quiz_questions
for select to authenticated using (is_published = true);

drop policy if exists "Users can read own attempts" on public.quiz_attempts;
create policy "Users can read own attempts" on public.quiz_attempts
for select to authenticated using (user_id = auth.uid());

create or replace function public.submit_quiz_attempt(p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_total integer;
  v_score integer;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Kirish talab qilinadi';
  end if;
  if jsonb_typeof(p_answers) <> 'object' then
    raise exception 'Javoblar formati noto‘g‘ri';
  end if;

  select count(*) into v_total
  from public.quiz_questions q
  where q.is_published = true;

  select count(*) into v_score
  from public.quiz_questions q
  join private.answer_keys a on a.question_id = q.id
  where q.is_published = true
    and p_answers ? q.id::text
    and (p_answers ->> q.id::text) ~ '^[0-9]+$'
    and (p_answers ->> q.id::text)::integer = a.correct_option
    and a.correct_option < jsonb_array_length(q.options);

  insert into public.quiz_attempts(user_id,score,total)
  values(v_user,v_score,v_total) returning id into v_id;

  return jsonb_build_object('attempt_id',v_id,'score',v_score,'total',v_total,
    'percent',case when v_total=0 then 0 else round(100.0*v_score/v_total)::integer end);
end;
$$;

revoke all on function public.submit_quiz_attempt(jsonb) from public, anon;
grant execute on function public.submit_quiz_attempt(jsonb) to authenticated;

create or replace view public.public_ranking
with (security_invoker = true) as
select coalesce(p.display_name,'Foydalanuvchi') as display_name,
       a.score,a.total,a.created_at
from public.quiz_attempts a
left join public.profiles p on p.id=a.user_id;

grant select on public.public_ranking to authenticated;
grant select on public.quiz_questions to authenticated;
grant select on public.profiles to authenticated;
grant select on public.quiz_attempts to authenticated;

-- Dastlabki sinov savoli (xohlasangiz keyin SQL Editor orqali qo‘shasiz):
-- with q as (
--   insert into public.quiz_questions(question, options, is_published)
--   values ('O‘zbekiston Respublikasi Konstitutsiyasi qaysi kuni qabul qilingan?',
--   '["8-dekabr 1992-yil","1-sentabr 1991-yil","31-avgust 1991-yil","9-may 1992-yil"]'::jsonb,true)
--   returning id
-- )
-- insert into private.answer_keys(question_id,correct_option)
-- select id,0 from q;
