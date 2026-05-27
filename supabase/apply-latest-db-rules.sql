-- Career Canvas 28: latest non-destructive DB rules.
-- Run this once in the Supabase SQL Editor when select values fail to save.
-- This does not delete data. It only updates allowed values and adds missing safe columns.

alter table public.companies
add column if not exists intern_type text,
add column if not exists desire_rank text,
add column if not exists priority text,
add column if not exists selection_status text not null default 'not_applied',
add column if not exists next_action_type text,
add column if not exists next_action_due_date date,
add column if not exists next_action_priority text,
add column if not exists next_action_status text not null default 'not_started',
add column if not exists application_decision text not null default 'info_needed',
add column if not exists selection_difficulty text not null default 'unknown',
add column if not exists pass_probability text not null default 'unknown',
add column if not exists one_line_summary text;

alter table public.companies
drop constraint if exists companies_intern_type_check,
drop constraint if exists companies_desire_rank_check,
drop constraint if exists companies_priority_check,
drop constraint if exists companies_selection_status_check,
drop constraint if exists companies_next_action_type_check,
drop constraint if exists companies_next_action_priority_check,
drop constraint if exists companies_next_action_status_check,
drop constraint if exists companies_application_decision_check,
drop constraint if exists companies_selection_difficulty_check,
drop constraint if exists companies_pass_probability_check;

alter table public.companies
add constraint companies_intern_type_check
check (intern_type in ('summer', 'early_selection', 'autumn_winter', 'main_selection', 'briefing', 'ob_og_visit', 'event', 'other')),
add constraint companies_desire_rank_check
check (desire_rank in ('s', 'a', 'b', 'c', 'pending')),
add constraint companies_priority_check
check (priority in ('high', 'medium', 'low')),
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
),
add constraint companies_next_action_type_check
check (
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
add constraint companies_next_action_priority_check
check (next_action_priority in ('high', 'medium', 'low')),
add constraint companies_next_action_status_check
check (next_action_status in ('not_started', 'in_progress', 'done')),
add constraint companies_application_decision_check
check (application_decision in ('apply', 'hold', 'do_not_apply', 'info_needed')),
add constraint companies_selection_difficulty_check
check (selection_difficulty in ('challenge', 'reasonable', 'safe', 'practice', 'unknown')),
add constraint companies_pass_probability_check
check (pass_probability in ('high', 'medium', 'low', 'unknown'));
