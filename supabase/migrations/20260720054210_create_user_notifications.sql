create table if not exists public.user_notifications (
  id bigserial primary key,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  quiz_id bigint references public.quizzes(id) on delete set null,
  report_id bigint references public.quiz_reports(id) on delete set null,
  sent_by uuid references auth.users(id) on delete set null,
  read_at timestamptz,
  created_at timestamptz not null default now(),

  constraint user_notifications_kind_check check (
    kind in ('message', 'warning')
  ),
  constraint user_notifications_title_length_check check (
    char_length(btrim(title)) between 1 and 120
  ),
  constraint user_notifications_body_length_check check (
    char_length(btrim(body)) between 1 and 2000
  )
);

create index if not exists user_notifications_recipient_id_id_idx
on public.user_notifications (recipient_id, id desc);

create index if not exists user_notifications_unread_idx
on public.user_notifications (recipient_id, created_at desc)
where read_at is null;

alter table public.user_notifications enable row level security;

create policy "Users can read their own notifications"
on public.user_notifications
for select
to authenticated
using ((select auth.uid()) = recipient_id);

create policy "Users can mark their own notifications as read"
on public.user_notifications
for update
to authenticated
using ((select auth.uid()) = recipient_id)
with check ((select auth.uid()) = recipient_id);

revoke all on table public.user_notifications from anon;
revoke all on table public.user_notifications from authenticated;
grant select on table public.user_notifications to authenticated;
grant update (read_at) on table public.user_notifications to authenticated;
grant all on table public.user_notifications to service_role;

revoke all on sequence public.user_notifications_id_seq from anon;
revoke all on sequence public.user_notifications_id_seq from authenticated;
grant all on sequence public.user_notifications_id_seq to service_role;

alter table public.admin_actions
drop constraint if exists admin_actions_action_check;

alter table public.admin_actions
add constraint admin_actions_action_check check (
  action in (
    'quiz_visibility_updated',
    'report_status_updated',
    'creator_notification_sent'
  )
);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'user_notifications'
  ) then
    alter publication supabase_realtime add table public.user_notifications;
  end if;
end
$$;
