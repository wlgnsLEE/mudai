create or replace function public.enforce_quiz_minimum_question_count()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_quiz_id bigint;
  v_question_count integer;
begin
  if tg_table_name = 'quizzes' then
    v_quiz_id := new.id;
  elsif tg_op = 'DELETE' then
    v_quiz_id := old.quiz_id;
  else
    v_quiz_id := new.quiz_id;
  end if;

  -- Cascading question deletes should not block deletion of the parent quiz.
  if not exists (
    select 1
    from public.quizzes
    where id = v_quiz_id
  ) then
    return null;
  end if;

  select count(*)
  into v_question_count
  from public.questions
  where quiz_id = v_quiz_id;

  if v_question_count < 10 then
    raise exception 'A quiz must contain at least 10 questions'
      using errcode = '23514';
  end if;

  return null;
end;
$$;

drop trigger if exists enforce_minimum_questions_on_quiz_insert
on public.quizzes;

create constraint trigger enforce_minimum_questions_on_quiz_insert
after insert on public.quizzes
deferrable initially deferred
for each row
execute function public.enforce_quiz_minimum_question_count();

drop trigger if exists enforce_minimum_questions_on_question_change
on public.questions;

create constraint trigger enforce_minimum_questions_on_question_change
after insert or update or delete on public.questions
deferrable initially deferred
for each row
execute function public.enforce_quiz_minimum_question_count();

revoke all
on function public.enforce_quiz_minimum_question_count()
from public, anon, authenticated;
