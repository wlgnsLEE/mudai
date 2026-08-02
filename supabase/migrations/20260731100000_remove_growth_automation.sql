drop function if exists public.claim_due_social_posts(integer);
drop function if exists public.approve_automation_draft(bigint, uuid, timestamptz, text, text);

delete from public.admin_actions
where action in ('automation_draft_approved', 'automation_post_published');

delete from public.questions
where quiz_id in (
  select published_quiz_id
  from public.content_drafts
  where published_quiz_id is not null
);

delete from public.quizzes
where id in (
  select published_quiz_id
  from public.content_drafts
  where published_quiz_id is not null
);

drop table if exists public.growth_daily_metrics;
drop table if exists public.social_posts;
drop table if exists public.campaigns;
drop table if exists public.automation_runs;
drop table if exists public.content_drafts;
drop table if exists public.growth_topics;

alter table public.admin_actions
  drop constraint if exists admin_actions_action_check,
  add constraint admin_actions_action_check check (
    action in (
      'quiz_visibility_updated',
      'report_status_updated',
      'creator_notification_sent'
    )
  ),
  drop constraint if exists admin_actions_target_type_check,
  add constraint admin_actions_target_type_check check (
    target_type in ('quiz', 'quiz_report')
  );
