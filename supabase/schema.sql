create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text not null unique,
  graduation_year integer not null default 2028,
  target_industries text[] not null default '{}',
  target_roles text[] not null default '{}',
  career_axis text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  industry text,
  role text,
  intern_type text check (intern_type in ('summer', 'early_selection', 'autumn_winter', 'main_selection', 'briefing', 'ob_og_visit', 'event', 'other')),
  desire_rank text check (desire_rank in ('s', 'a', 'b', 'c', 'pending')),
  priority text check (priority in ('high', 'medium', 'low')),
  selection_status text not null default 'not_applied' check (
    selection_status in (
      'not_applied',
      'waiting_selection_start',
      'briefing_attended',
      'es_drafting',
      'es_submitted',
      'waiting_company_reply',
      'web_test',
      'group_discussion',
      'first_interview',
      'second_interview',
      'final_interview',
      'offer',
      'rejected_es',
      'rejected_web_test',
      'rejected_gd',
      'rejected_first_interview',
      'rejected_second_interview',
      'rejected_final_interview',
      'rejected_other',
      'rejected',
      'withdrawn'
    )
  ),
  deadline_at date,
  next_action_type text check (
    next_action_type in (
      'analyze_company',
      'check_es_questions',
      'draft_es',
      'revise_es',
      'submit_es',
      'check_web_test',
      'take_web_test',
      'prepare_web_test',
      'prepare_gd',
      'prepare_first_interview',
      'prepare_second_interview',
      'prepare_final_interview',
      'make_reverse_questions',
      'schedule_interview',
      'attend_interview',
      'send_thank_you_email',
      'waiting_result',
      'decline',
      'visit_ob_og',
      'attend_briefing',
      'check_mypage',
      'waiting_reminder',
      'check_acceptance_deadline',
      'compare_companies',
      'write_reflection',
      'organize_motivation',
      'record_withdrawal_reason',
      'done'
    )
  ),
  next_action_due_date date,
  next_action_priority text check (next_action_priority in ('high', 'medium', 'low')),
  next_action_status text not null default 'not_started' check (next_action_status in ('not_started', 'in_progress', 'done')),
  next_action_memo text,
  application_decision text not null default 'info_needed' check (application_decision in ('apply', 'hold', 'do_not_apply', 'info_needed')),
  selection_difficulty text not null default 'unknown' check (selection_difficulty in ('challenge', 'reasonable', 'safe', 'practice', 'unknown')),
  pass_probability text not null default 'unknown' check (pass_probability in ('high', 'medium', 'low', 'unknown')),
  one_line_summary text,
  last_touched_at timestamptz not null default now(),
  tags text[] not null default '{}',
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint companies_user_name_unique unique (user_id, name)
);

create table if not exists public.company_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null unique references public.companies(id) on delete cascade,
  company_url text,
  recruit_url text,
  summer_intern_url text,
  mypage_url text,
  mypage_login_id text,
  registered_email text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null unique references public.companies(id) on delete cascade,
  overview text,
  business_model text,
  main_services text,
  customers text,
  competitors text,
  strengths text,
  weaknesses text,
  growth_potential text,
  risks text,
  culture text,
  why_apply text,
  interview_tips text,
  reverse_questions text,
  source_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.strategy_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null unique references public.companies(id) on delete cascade,
  current_revenue_source text,
  future_growth_area text,
  market_tailwind text,
  market_headwind text,
  differentiation text,
  new_business_direction text,
  hiring_persona text,
  company_challenges text,
  interview_angle text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.win_strategy_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null unique references public.companies(id) on delete cascade,
  matching_strengths text,
  episodes_to_use text,
  episodes_to_avoid text,
  core_motivation text,
  why_this_company text,
  final_interview_key_message text,
  possible_concerns text,
  concern_responses text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  title text not null,
  due_date date,
  priority text check (priority in ('high', 'medium', 'low')),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'done', 'skipped')),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  title text not null,
  remind_type text not null check (
    remind_type in (
      'today_morning',
      'today',
      'tomorrow_morning',
      'by_tomorrow',
      'seven_days_before',
      'three_days_before',
      'one_day_before',
      'deadline_day',
      'interview_previous_day',
      'interview_day_morning',
      'custom'
    )
  ),
  remind_at timestamptz,
  status text not null default 'active' check (status in ('active', 'done', 'dismissed')),
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.selection_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  event_type text not null,
  event_date timestamptz,
  result text,
  questions text[],
  reflection text,
  next_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.es_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  question text not null,
  word_limit integer,
  deadline_at date,
  draft_text text,
  revised_text text,
  final_text text,
  used_episode text,
  completion_status text not null default 'not_started' check (
    completion_status in ('not_started', 'thirty', 'seventy', 'completed', 'submitted')
  ),
  submitted_at timestamptz,
  memo text,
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

create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  category text check (category in ('gakuchika', 'self_pr', 'leadership', 'failure', 'teamwork', 'career_axis')),
  summary text,
  strength_tags text[] not null default '{}',
  detail_text text,
  best_question_types text[] not null default '{}',
  avoid_company_types text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_episode_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  episode_id uuid not null references public.episodes(id) on delete cascade,
  fit_reason text,
  usage_type text check (usage_type in ('es', 'interview', 'motivation', 'reverse_question')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, episode_id, usage_type)
);

create table if not exists public.deadlines (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  event_name text not null,
  graduation_year integer not null,
  deadline_at timestamptz not null,
  url text,
  memo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  base_company_id uuid references public.companies(id) on delete set null,
  recommended_company_name text not null,
  reason text,
  deadline_at date,
  url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists companies_user_id_idx on public.companies(user_id);
create index if not exists companies_deadline_at_idx on public.companies(deadline_at);
create index if not exists companies_selection_status_idx on public.companies(selection_status);
create index if not exists companies_tags_idx on public.companies using gin(tags);
create index if not exists company_links_user_id_idx on public.company_links(user_id);
create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_company_id_idx on public.tasks(company_id);
create index if not exists tasks_due_date_idx on public.tasks(due_date);
create index if not exists reminders_user_id_idx on public.reminders(user_id);
create index if not exists reminders_remind_at_idx on public.reminders(remind_at);
create index if not exists es_questions_user_id_idx on public.es_questions(user_id);
create index if not exists es_questions_company_id_idx on public.es_questions(company_id);
create index if not exists selection_events_user_id_idx on public.selection_events(user_id);
create index if not exists selection_events_company_id_idx on public.selection_events(company_id);
create index if not exists selection_reviews_user_id_idx on public.selection_reviews(user_id);
create index if not exists selection_reviews_company_id_idx on public.selection_reviews(company_id);
create index if not exists interview_checklists_user_id_idx on public.interview_checklists(user_id);
create index if not exists interview_checklists_company_id_idx on public.interview_checklists(company_id);
create index if not exists es_library_items_user_id_idx on public.es_library_items(user_id);
create index if not exists es_library_items_category_idx on public.es_library_items(category);
create index if not exists es_library_items_tags_idx on public.es_library_items using gin(tags);
create index if not exists episodes_user_id_idx on public.episodes(user_id);
create index if not exists recommendations_user_id_idx on public.recommendations(user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  graduation_year_value integer;
begin
  graduation_year_value :=
    case
      when new.raw_user_meta_data ->> 'graduation_year' ~ '^[0-9]+$'
        then (new.raw_user_meta_data ->> 'graduation_year')::integer
      else 2028
    end;

  insert into public.users (id, email, name, graduation_year)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(new.raw_user_meta_data ->> 'name', ''),
    graduation_year_value
  )
  on conflict (id) do update set
    email = excluded.email,
    name = coalesce(excluded.name, public.users.name),
    graduation_year = excluded.graduation_year,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.owns_company(target_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.companies
    where id = target_company_id
      and user_id = (select auth.uid())
  );
$$;

create or replace function public.owns_episode(target_episode_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.episodes
    where id = target_episode_id
      and user_id = (select auth.uid())
  );
$$;

create or replace function public.owns_task(target_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tasks
    where id = target_task_id
      and user_id = (select auth.uid())
  );
$$;

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at before update on public.users for each row execute function public.set_updated_at();

drop trigger if exists set_companies_updated_at on public.companies;
create trigger set_companies_updated_at before update on public.companies for each row execute function public.set_updated_at();

drop trigger if exists set_company_links_updated_at on public.company_links;
create trigger set_company_links_updated_at before update on public.company_links for each row execute function public.set_updated_at();

drop trigger if exists set_company_analyses_updated_at on public.company_analyses;
create trigger set_company_analyses_updated_at before update on public.company_analyses for each row execute function public.set_updated_at();

drop trigger if exists set_strategy_notes_updated_at on public.strategy_notes;
create trigger set_strategy_notes_updated_at before update on public.strategy_notes for each row execute function public.set_updated_at();

drop trigger if exists set_win_strategy_notes_updated_at on public.win_strategy_notes;
create trigger set_win_strategy_notes_updated_at before update on public.win_strategy_notes for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at before update on public.tasks for each row execute function public.set_updated_at();

drop trigger if exists set_reminders_updated_at on public.reminders;
create trigger set_reminders_updated_at before update on public.reminders for each row execute function public.set_updated_at();

drop trigger if exists set_selection_events_updated_at on public.selection_events;
create trigger set_selection_events_updated_at before update on public.selection_events for each row execute function public.set_updated_at();

drop trigger if exists set_selection_reviews_updated_at on public.selection_reviews;
create trigger set_selection_reviews_updated_at before update on public.selection_reviews for each row execute function public.set_updated_at();

drop trigger if exists set_interview_checklists_updated_at on public.interview_checklists;
create trigger set_interview_checklists_updated_at before update on public.interview_checklists for each row execute function public.set_updated_at();

drop trigger if exists set_es_questions_updated_at on public.es_questions;
create trigger set_es_questions_updated_at before update on public.es_questions for each row execute function public.set_updated_at();

drop trigger if exists set_es_library_items_updated_at on public.es_library_items;
create trigger set_es_library_items_updated_at before update on public.es_library_items for each row execute function public.set_updated_at();

drop trigger if exists set_episodes_updated_at on public.episodes;
create trigger set_episodes_updated_at before update on public.episodes for each row execute function public.set_updated_at();

drop trigger if exists set_company_episode_links_updated_at on public.company_episode_links;
create trigger set_company_episode_links_updated_at before update on public.company_episode_links for each row execute function public.set_updated_at();

drop trigger if exists set_deadlines_updated_at on public.deadlines;
create trigger set_deadlines_updated_at before update on public.deadlines for each row execute function public.set_updated_at();

drop trigger if exists set_recommendations_updated_at on public.recommendations;
create trigger set_recommendations_updated_at before update on public.recommendations for each row execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.companies enable row level security;
alter table public.company_links enable row level security;
alter table public.company_analyses enable row level security;
alter table public.strategy_notes enable row level security;
alter table public.win_strategy_notes enable row level security;
alter table public.tasks enable row level security;
alter table public.reminders enable row level security;
alter table public.selection_events enable row level security;
alter table public.selection_reviews enable row level security;
alter table public.interview_checklists enable row level security;
alter table public.es_questions enable row level security;
alter table public.es_library_items enable row level security;
alter table public.episodes enable row level security;
alter table public.company_episode_links enable row level security;
alter table public.deadlines enable row level security;
alter table public.recommendations enable row level security;

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
on public.users for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
on public.users for insert
to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
on public.users for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Users can delete own profile" on public.users;
create policy "Users can delete own profile"
on public.users for delete
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users can manage own companies" on public.companies;
create policy "Users can manage own companies"
on public.companies for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage own company links" on public.company_links;
create policy "Users can manage own company links"
on public.company_links for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own company analyses" on public.company_analyses;
create policy "Users can manage own company analyses"
on public.company_analyses for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own strategy notes" on public.strategy_notes;
create policy "Users can manage own strategy notes"
on public.strategy_notes for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own win strategy notes" on public.win_strategy_notes;
create policy "Users can manage own win strategy notes"
on public.win_strategy_notes for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own tasks" on public.tasks;
create policy "Users can manage own tasks"
on public.tasks for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id and (company_id is null or public.owns_company(company_id)));

drop policy if exists "Users can manage own reminders" on public.reminders;
create policy "Users can manage own reminders"
on public.reminders for all
to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (company_id is null or public.owns_company(company_id))
  and (task_id is null or public.owns_task(task_id))
);

drop policy if exists "Users can manage own selection events" on public.selection_events;
create policy "Users can manage own selection events"
on public.selection_events for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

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

drop policy if exists "Users can manage own es questions" on public.es_questions;
create policy "Users can manage own es questions"
on public.es_questions for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id));

drop policy if exists "Users can manage own es library items" on public.es_library_items;
create policy "Users can manage own es library items"
on public.es_library_items for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage own episodes" on public.episodes;
create policy "Users can manage own episodes"
on public.episodes for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage own company episode links" on public.company_episode_links;
create policy "Users can manage own company episode links"
on public.company_episode_links for all
to authenticated
using ((select auth.uid()) = user_id and public.owns_company(company_id) and public.owns_episode(episode_id))
with check ((select auth.uid()) = user_id and public.owns_company(company_id) and public.owns_episode(episode_id));

drop policy if exists "Authenticated users can read deadlines" on public.deadlines;
create policy "Authenticated users can read deadlines"
on public.deadlines for select
to authenticated
using (true);

drop policy if exists "Users can manage own recommendations" on public.recommendations;
create policy "Users can manage own recommendations"
on public.recommendations for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id and (base_company_id is null or public.owns_company(base_company_id)));
