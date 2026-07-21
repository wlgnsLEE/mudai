create or replace function public.record_quiz_result(
  p_quiz_id integer,
  p_attempt_id uuid,
  p_correct_answers integer,
  p_total_questions integer,
  p_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_minimum_attempts constant integer := 100;
  v_is_public boolean;
  v_owner_id uuid;
  v_question_count integer;
  v_inserted_id bigint;
  v_existing_score integer;
  v_existing_total integer;
  v_plays integer;
  v_total_attempts integer;
  v_rank integer;
  v_top_percent integer;
  v_is_ranking_available boolean;
begin
  select quizzes.is_public, quizzes.user_id
    into v_is_public, v_owner_id
  from public.quizzes
  where quizzes.id = p_quiz_id;

  if not found then
    raise exception 'Quiz not found';
  end if;

  if v_is_public is not true and p_user_id is distinct from v_owner_id then
    raise exception 'Quiz not found';
  end if;

  select count(*)::integer
    into v_question_count
  from public.questions
  where questions.quiz_id = p_quiz_id;

  if p_total_questions <= 0
     or p_total_questions > v_question_count
     or p_correct_answers < 0
     or p_correct_answers > p_total_questions then
    raise exception 'Invalid quiz result';
  end if;

  insert into public.quiz_play_results (
    quiz_id,
    attempt_id,
    correct_answers,
    total_questions
  )
  values (
    p_quiz_id,
    p_attempt_id,
    p_correct_answers,
    p_total_questions
  )
  on conflict (quiz_id, attempt_id) do nothing
  returning id into v_inserted_id;

  if v_inserted_id is null then
    select correct_answers, total_questions
      into v_existing_score, v_existing_total
    from public.quiz_play_results
    where quiz_id = p_quiz_id
      and attempt_id = p_attempt_id;

    if v_existing_score <> p_correct_answers
       or v_existing_total <> p_total_questions then
      raise exception 'Attempt payload mismatch';
    end if;

    select coalesce(plays, 0)
      into v_plays
    from public.quizzes
    where id = p_quiz_id;
  else
    update public.quizzes
    set plays = coalesce(plays, 0) + 1
    where id = p_quiz_id
    returning plays into v_plays;
  end if;

  select count(*)::integer
    into v_total_attempts
  from public.quiz_play_results
  where quiz_id = p_quiz_id;

  v_is_ranking_available := v_total_attempts >= v_minimum_attempts;

  if v_is_ranking_available then
    select (count(*) filter (
      where correct_answers > p_correct_answers
    ) + 1)::integer
      into v_rank
    from public.quiz_play_results
    where quiz_id = p_quiz_id;

    v_top_percent := ceil(
      (v_rank::numeric * 100) / v_total_attempts
    )::integer;
  end if;

  return jsonb_build_object(
    'plays', v_plays,
    'ranking', jsonb_build_object(
      'is_available', v_is_ranking_available,
      'rank', v_rank,
      'total_attempts', v_total_attempts,
      'top_percent', v_top_percent
    )
  );
end;
$$;

revoke all on function public.record_quiz_result(integer, uuid, integer, integer, uuid)
  from public, anon, authenticated;
grant execute on function public.record_quiz_result(integer, uuid, integer, integer, uuid)
  to service_role;
