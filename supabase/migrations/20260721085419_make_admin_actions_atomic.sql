create or replace function public.admin_update_quiz_visibility(
  p_admin_user_id uuid,
  p_quiz_id bigint,
  p_is_public boolean
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_quiz public.quizzes%rowtype;
begin
  update public.quizzes
  set is_public = p_is_public
  where id = p_quiz_id
  returning * into v_quiz;

  if not found then
    return jsonb_build_object('error', 'quiz_not_found');
  end if;

  insert into public.admin_actions (
    admin_user_id,
    action,
    target_type,
    target_id,
    metadata
  )
  values (
    p_admin_user_id,
    'quiz_visibility_updated',
    'quiz',
    p_quiz_id,
    jsonb_build_object('is_public', p_is_public)
  );

  return jsonb_build_object('quiz', to_jsonb(v_quiz));
end;
$$;

create or replace function public.admin_update_report_status(
  p_admin_user_id uuid,
  p_report_id bigint,
  p_status text,
  p_admin_note text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_report public.quiz_reports%rowtype;
  v_is_resolved boolean := p_status in ('resolved', 'dismissed');
begin
  update public.quiz_reports
  set
    status = p_status,
    admin_note = p_admin_note,
    resolved_by = case when v_is_resolved then p_admin_user_id else null end,
    resolved_at = case when v_is_resolved then now() else null end,
    updated_at = now()
  where id = p_report_id
  returning * into v_report;

  if not found then
    return jsonb_build_object('error', 'report_not_found');
  end if;

  insert into public.admin_actions (
    admin_user_id,
    action,
    target_type,
    target_id,
    metadata
  )
  values (
    p_admin_user_id,
    'report_status_updated',
    'quiz_report',
    p_report_id,
    jsonb_build_object(
      'status', p_status,
      'has_admin_note', p_admin_note <> '',
      'quiz_id', v_report.quiz_id
    )
  );

  return jsonb_build_object('report', to_jsonb(v_report));
end;
$$;

create or replace function public.admin_send_creator_notification(
  p_admin_user_id uuid,
  p_report_id bigint,
  p_kind text,
  p_title text,
  p_body text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_quiz_id bigint;
  v_recipient_id uuid;
  v_notification public.user_notifications%rowtype;
begin
  select report.quiz_id, quiz.user_id
  into v_quiz_id, v_recipient_id
  from public.quiz_reports as report
  left join public.quizzes as quiz on quiz.id = report.quiz_id
  where report.id = p_report_id;

  if not found then
    return jsonb_build_object('error', 'report_not_found');
  end if;

  if v_recipient_id is null then
    return jsonb_build_object('error', 'quiz_creator_not_found');
  end if;

  insert into public.user_notifications (
    recipient_id,
    kind,
    title,
    body,
    quiz_id,
    report_id,
    sent_by
  )
  values (
    v_recipient_id,
    p_kind,
    p_title,
    p_body,
    v_quiz_id,
    p_report_id,
    p_admin_user_id
  )
  returning * into v_notification;

  insert into public.admin_actions (
    admin_user_id,
    action,
    target_type,
    target_id,
    metadata
  )
  values (
    p_admin_user_id,
    'creator_notification_sent',
    'quiz_report',
    p_report_id,
    jsonb_build_object(
      'quiz_id', v_quiz_id,
      'recipient_id', v_recipient_id,
      'notification_id', v_notification.id,
      'kind', p_kind
    )
  );

  return jsonb_build_object('notification', to_jsonb(v_notification));
end;
$$;

revoke all on function public.admin_update_quiz_visibility(uuid, bigint, boolean)
from public, anon, authenticated;
grant execute on function public.admin_update_quiz_visibility(uuid, bigint, boolean)
to service_role;

revoke all on function public.admin_update_report_status(uuid, bigint, text, text)
from public, anon, authenticated;
grant execute on function public.admin_update_report_status(uuid, bigint, text, text)
to service_role;

revoke all on function public.admin_send_creator_notification(uuid, bigint, text, text, text)
from public, anon, authenticated;
grant execute on function public.admin_send_creator_notification(uuid, bigint, text, text, text)
to service_role;
