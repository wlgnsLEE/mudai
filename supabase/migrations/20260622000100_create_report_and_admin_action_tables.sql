create table if not exists public.quiz_reports (
  id bigserial primary key,
  quiz_id bigint not null references public.quizzes(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null,
  message text not null default '',
  status text not null default 'open',
  admin_note text not null default '',
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint quiz_reports_reason_check check (
    reason in (
      'copyright',
      'inappropriate',
      'spam',
      'wrong_content',
      'other'
    )
  ),

  constraint quiz_reports_status_check check (
    status in (
      'open',
      'reviewing',
      'resolved',
      'dismissed'
    )
  ),

  constraint quiz_reports_message_length_check check (
    char_length(message) <= 1000
  ),

  constraint quiz_reports_admin_note_length_check check (
    char_length(admin_note) <= 1000
  )
);

create unique index if not exists quiz_reports_quiz_id_reporter_id_key
on public.quiz_reports (quiz_id, reporter_id);

create index if not exists quiz_reports_status_created_at_idx
on public.quiz_reports (status, created_at desc);

create index if not exists quiz_reports_quiz_id_idx
on public.quiz_reports (quiz_id);

create table if not exists public.admin_actions (
  id bigserial primary key,
  admin_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null,
  target_type text not null,
  target_id bigint not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),

  constraint admin_actions_action_check check (
    action in (
      'quiz_visibility_updated',
      'report_status_updated'
    )
  ),

  constraint admin_actions_target_type_check check (
    target_type in (
      'quiz',
      'quiz_report'
    )
  )
);

create index if not exists admin_actions_target_idx
on public.admin_actions (target_type, target_id, created_at desc);

create index if not exists admin_actions_admin_user_id_created_at_idx
on public.admin_actions (admin_user_id, created_at desc);

alter table public.quiz_reports enable row level security;
alter table public.admin_actions enable row level security;

create policy "Users can insert their own quiz reports"
on public.quiz_reports
for insert
to authenticated
with check (auth.uid() = reporter_id);

create policy "Users can read their own quiz reports"
on public.quiz_reports
for select
to authenticated
using (auth.uid() = reporter_id);

-- admin_actions는 service role을 사용하는 백엔드 관리자 API에서만 접근한다.
-- 일반 authenticated/anon 사용자는 직접 읽거나 쓸 수 있는 policy를 만들지 않는다.