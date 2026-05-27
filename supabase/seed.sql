do $$
declare
  seed_user_id uuid;
begin
  select id
  into seed_user_id
  from auth.users
  order by created_at asc
  limit 1;

  if seed_user_id is null then
    raise notice 'No auth.users row found. Create a user from the app first, then run seed.sql again.';
    return;
  end if;

  insert into public.users (
    id,
    name,
    email,
    graduation_year,
    target_industries,
    target_roles,
    career_axis
  )
  select
    au.id,
    coalesce(nullif(au.raw_user_meta_data ->> 'name', ''), '28卒テストユーザー'),
    coalesce(au.email, 'student@example.com'),
    2028,
    array['SaaS', '人材', '広告', 'IT'],
    array['事業開発', '企画', '営業', 'マーケティング'],
    '成長市場で、事業づくりと顧客課題解決に関われる環境を重視する。'
  from auth.users au
  where au.id = seed_user_id
  on conflict (id) do update set
    name = excluded.name,
    email = excluded.email,
    graduation_year = excluded.graduation_year,
    target_industries = excluded.target_industries,
    target_roles = excluded.target_roles,
    career_axis = excluded.career_axis;

  insert into public.companies (
    user_id,
    name,
    industry,
    role,
    intern_type,
    desire_rank,
    priority,
    selection_status,
    deadline_at,
    next_action_type,
    next_action_due_date,
    next_action_priority,
    next_action_status,
    next_action_memo,
    last_touched_at,
    tags,
    memo
  ) values
  (
    seed_user_id,
    'ビズリーチ',
    'HR Tech',
    '事業開発',
    'summer',
    's',
    'high',
    'es_drafting',
    current_date + interval '21 days',
    'draft_es',
    current_date + interval '1 day',
    'high',
    'not_started',
    '事業開発視点で志望理由を整理する',
    now() - interval '2 days',
    array['HR Tech', '本命', '早期選考あり'],
    '事業成長と採用課題の接続を深掘りしたい。'
  ),
  (
    seed_user_id,
    'リクルート',
    '人材・販促',
    '企画',
    'summer',
    's',
    'high',
    'not_applied',
    current_date + interval '28 days',
    'analyze_company',
    current_date + interval '2 days',
    'medium',
    'in_progress',
    'プロダクト横断で事業モデルを確認',
    now() - interval '3 days',
    array['メガベンチャー', '企画', '本命'],
    null
  ),
  (
    seed_user_id,
    'レバレジーズ',
    '人材',
    '営業',
    'summer',
    'a',
    'medium',
    'es_submitted',
    current_date + interval '9 days',
    'waiting_result',
    current_date + interval '5 days',
    'medium',
    'not_started',
    '結果待ち。マイページも確認する。',
    now() - interval '12 days',
    array['人材', '営業職', 'GDあり'],
    null
  ),
  (
    seed_user_id,
    'サイバーエージェント',
    '広告・メディア',
    'ビジネス',
    'summer',
    'a',
    'high',
    'web_test',
    current_date + interval '5 days',
    'prepare_web_test',
    current_date,
    'high',
    'in_progress',
    'Webテストの形式確認',
    now() - interval '1 day',
    array['広告', 'メガベンチャー', 'Webテスト重い'],
    null
  ),
  (
    seed_user_id,
    'DeNA',
    'IT・ゲーム',
    'ビジネス',
    'summer',
    'a',
    'medium',
    'first_interview',
    current_date + interval '18 days',
    'prepare_first_interview',
    current_date + interval '3 days',
    'high',
    'not_started',
    '逆質問を3つ作る',
    now() - interval '4 days',
    array['IT', '事業開発', 'チャレンジ枠'],
    null
  ),
  (
    seed_user_id,
    'Sansan',
    'SaaS',
    'マーケティング',
    'summer',
    'b',
    'medium',
    'not_applied',
    current_date + interval '34 days',
    null,
    null,
    null,
    'not_started',
    null,
    now() - interval '14 days',
    array['SaaS', '営業職', 'BtoB'],
    null
  ),
  (
    seed_user_id,
    'マネーフォワード',
    'FinTech',
    'ビジネス',
    'summer',
    'b',
    'low',
    'not_applied',
    current_date + interval '41 days',
    'check_es_questions',
    current_date + interval '6 days',
    'low',
    'not_started',
    null,
    now() - interval '7 days',
    array['FinTech', 'SaaS', '滑り止め'],
    null
  ),
  (
    seed_user_id,
    'Asahi',
    'メーカー',
    'マーケティング',
    'summer',
    'c',
    'low',
    'not_applied',
    current_date + interval '47 days',
    'attend_briefing',
    current_date + interval '8 days',
    'low',
    'not_started',
    '説明会で事業理解を深める',
    now() - interval '10 days',
    array['メーカー', 'マーケティング'],
    null
  )
  on conflict (user_id, name) do update set
    industry = excluded.industry,
    role = excluded.role,
    intern_type = excluded.intern_type,
    desire_rank = excluded.desire_rank,
    priority = excluded.priority,
    selection_status = excluded.selection_status,
    deadline_at = excluded.deadline_at,
    next_action_type = excluded.next_action_type,
    next_action_due_date = excluded.next_action_due_date,
    next_action_priority = excluded.next_action_priority,
    next_action_status = excluded.next_action_status,
    next_action_memo = excluded.next_action_memo,
    last_touched_at = excluded.last_touched_at,
    tags = excluded.tags,
    memo = excluded.memo;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://www.bizreach.co.jp/', 'https://www.bizreach.co.jp/recruit/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'ビズリーチ'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://www.recruit.co.jp/', 'https://www.recruit.co.jp/employment/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'リクルート'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://leverages.jp/', 'https://recruit.leverages.jp/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'レバレジーズ'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://www.cyberagent.co.jp/', 'https://www.cyberagent.co.jp/careers/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'サイバーエージェント'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://dena.com/jp/', 'https://dena.com/jp/recruit/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'DeNA'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://jp.corp-sansan.com/', 'https://jp.corp-sansan.com/recruit/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'Sansan'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://corp.moneyforward.com/', 'https://corp.moneyforward.com/recruit/', null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'マネーフォワード'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  insert into public.company_links (
    user_id,
    company_id,
    company_url,
    recruit_url,
    summer_intern_url,
    registered_email
  )
  select seed_user_id, id, 'https://www.asahigroup-holdings.com/', null, null, 'student@example.com'
  from public.companies
  where user_id = seed_user_id and name = 'Asahi'
  on conflict (company_id) do update set
    company_url = excluded.company_url,
    recruit_url = excluded.recruit_url,
    summer_intern_url = excluded.summer_intern_url,
    registered_email = excluded.registered_email;

  delete from public.reminders
  where user_id = seed_user_id
    and title in ('朝にES下書きを確認する', 'Webテスト締切前に受験する');

  delete from public.tasks
  where user_id = seed_user_id
    and title in ('ES下書きを作る', 'Webテスト対策をする', '逆質問を3つ作る');

  insert into public.tasks (
    user_id,
    company_id,
    title,
    due_date,
    priority,
    status,
    memo
  )
  select
    seed_user_id,
    id,
    'ES下書きを作る',
    current_date,
    'high',
    'not_started',
    '志望理由と事業開発の接続を整理する'
  from public.companies
  where user_id = seed_user_id and name = 'ビズリーチ';

  insert into public.tasks (
    user_id,
    company_id,
    title,
    due_date,
    priority,
    status,
    memo
  )
  select
    seed_user_id,
    id,
    'Webテスト対策をする',
    current_date + interval '1 day',
    'high',
    'in_progress',
    '形式確認と時間配分を決める'
  from public.companies
  where user_id = seed_user_id and name = 'サイバーエージェント';

  insert into public.tasks (
    user_id,
    company_id,
    title,
    due_date,
    priority,
    status,
    memo
  )
  select
    seed_user_id,
    id,
    '逆質問を3つ作る',
    current_date + interval '2 days',
    'medium',
    'not_started',
    '面接で事業理解が伝わる質問にする'
  from public.companies
  where user_id = seed_user_id and name = 'DeNA';

  insert into public.reminders (
    user_id,
    company_id,
    task_id,
    title,
    remind_type,
    remind_at,
    status,
    memo
  )
  select
    seed_user_id,
    c.id,
    t.id,
    '朝にES下書きを確認する',
    'today_morning',
    current_date + time '08:00',
    'active',
    '提出前に設問意図をもう一度確認する'
  from public.companies c
  left join public.tasks t
    on t.user_id = seed_user_id
    and t.company_id = c.id
    and t.title = 'ES下書きを作る'
  where c.user_id = seed_user_id and c.name = 'ビズリーチ';

  insert into public.reminders (
    user_id,
    company_id,
    task_id,
    title,
    remind_type,
    remind_at,
    status,
    memo
  )
  select
    seed_user_id,
    c.id,
    t.id,
    'Webテスト締切前に受験する',
    'by_tomorrow',
    (current_date + time '19:00') + interval '1 day',
    'active',
    '夜に余裕を残して受験する'
  from public.companies c
  left join public.tasks t
    on t.user_id = seed_user_id
    and t.company_id = c.id
    and t.title = 'Webテスト対策をする'
  where c.user_id = seed_user_id and c.name = 'サイバーエージェント';
end $$;
