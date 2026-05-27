alter table public.companies
add column if not exists application_decision text not null default 'info_needed',
add column if not exists selection_difficulty text not null default 'unknown',
add column if not exists pass_probability text not null default 'unknown',
add column if not exists one_line_summary text;

alter table public.companies
drop constraint if exists companies_application_decision_check;
alter table public.companies
add constraint companies_application_decision_check
check (application_decision in ('apply', 'hold', 'do_not_apply', 'info_needed'));

alter table public.companies
drop constraint if exists companies_selection_difficulty_check;
alter table public.companies
add constraint companies_selection_difficulty_check
check (selection_difficulty in ('challenge', 'reasonable', 'safe', 'practice', 'unknown'));

alter table public.companies
drop constraint if exists companies_pass_probability_check;
alter table public.companies
add constraint companies_pass_probability_check
check (pass_probability in ('high', 'medium', 'low', 'unknown'));

create table if not exists public.selection_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  review_type text not null check (review_type in ('interview', 'group_discussion', 'web_test', 'briefing', 'other')),
  event_date date,
  feeling text check (feeling in ('good', 'normal', 'subtle', 'bad')),
  asked_questions text,
  answered_well text,
  stumbled_questions text,
  interviewer_reaction text,
  good_points text,
  improvement_points text,
  next_improvement text,
  result text not null default 'unknown' check (result in ('waiting', 'passed', 'rejected', 'withdrawn', 'unknown')),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_checklists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null unique references public.companies(id) on delete cascade,
  understand_business boolean not null default false,
  can_explain_why_company boolean not null default false,
  can_explain_why_industry boolean not null default false,
  connected_with_experience boolean not null default false,
  prepared_reverse_questions boolean not null default false,
  can_explain_after_joining boolean not null default false,
  can_compare_competitors boolean not null default false,
  prepared_final_message boolean not null default false,
  prepared_concern_responses boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.es_library_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  category text not null check (
    category in (
      'gakuchika_400',
      'gakuchika_300',
      'self_pr_400',
      'self_pr_300',
      'failure',
      'leadership',
      'values',
      'motivation_template',
      'long_internship',
      'part_time_job',
      'other'
    )
  ),
  word_count integer,
  body text not null,
  fit_company_types text[] not null default '{}',
  fit_question_types text[] not null default '{}',
  tags text[] not null default '{}',
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists selection_reviews_user_id_idx on public.selection_reviews(user_id);
create index if not exists selection_reviews_company_id_idx on public.selection_reviews(company_id);
create index if not exists interview_checklists_user_id_idx on public.interview_checklists(user_id);
create index if not exists interview_checklists_company_id_idx on public.interview_checklists(company_id);
create index if not exists es_library_items_user_id_idx on public.es_library_items(user_id);
create index if not exists es_library_items_category_idx on public.es_library_items(category);
create index if not exists es_library_items_tags_idx on public.es_library_items using gin(tags);

drop trigger if exists set_selection_reviews_updated_at on public.selection_reviews;
create trigger set_selection_reviews_updated_at before update on public.selection_reviews for each row execute function public.set_updated_at();

drop trigger if exists set_interview_checklists_updated_at on public.interview_checklists;
create trigger set_interview_checklists_updated_at before update on public.interview_checklists for each row execute function public.set_updated_at();

drop trigger if exists set_es_library_items_updated_at on public.es_library_items;
create trigger set_es_library_items_updated_at before update on public.es_library_items for each row execute function public.set_updated_at();

alter table public.selection_reviews enable row level security;
alter table public.interview_checklists enable row level security;
alter table public.es_library_items enable row level security;

drop policy if exists "Users can manage own selection reviews" on public.selection_reviews;
create policy "Users can manage own selection reviews"
on public.selection_reviews for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own interview checklists" on public.interview_checklists;
create policy "Users can manage own interview checklists"
on public.interview_checklists for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own es library items" on public.es_library_items;
create policy "Users can manage own es library items"
on public.es_library_items for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
