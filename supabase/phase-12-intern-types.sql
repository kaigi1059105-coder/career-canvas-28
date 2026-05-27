alter table public.companies
drop constraint if exists companies_intern_type_check;

alter table public.companies
add constraint companies_intern_type_check
check (
  intern_type in (
    'summer',
    'early_selection',
    'autumn_winter',
    'main_selection',
    'briefing',
    'ob_og_visit',
    'event',
    'other'
  )
);
