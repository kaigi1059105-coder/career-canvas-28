-- Phase 13: allow briefing-attended selection status.
-- Run once in Supabase SQL Editor if "説明会参加" fails to save.

alter table public.companies
drop constraint if exists companies_selection_status_check;

alter table public.companies
add constraint companies_selection_status_check
check (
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
);
