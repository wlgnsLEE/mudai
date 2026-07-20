create index if not exists user_notifications_quiz_id_idx
on public.user_notifications (quiz_id)
where quiz_id is not null;

create index if not exists user_notifications_report_id_idx
on public.user_notifications (report_id)
where report_id is not null;

create index if not exists user_notifications_sent_by_idx
on public.user_notifications (sent_by)
where sent_by is not null;
