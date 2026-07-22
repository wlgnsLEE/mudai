set lock_timeout = '5s';
set statement_timeout = '30s';

alter table public.quizzes
  add constraint quizzes_title_length_check
    check (char_length(btrim(title)) between 1 and 100),
  add constraint quizzes_description_length_check
    check (char_length(coalesce(description, '')) <= 1000),
  add constraint quizzes_type_check
    check (type in ('画像', '一部表示', '文字だけ', '動画')),
  add constraint quizzes_tags_count_check
    check (cardinality(coalesce(tags, '{}'::text[])) <= 2),
  add constraint quizzes_tags_allowed_check
    check (
      coalesce(tags, '{}'::text[]) <@ array[
        'ゲーム',
        '放送',
        '漫画',
        '常識',
        '人物',
        'スポーツ',
        'ネタ'
      ]::text[]
    ),
  add constraint quizzes_thumbnail_url_length_check
    check (char_length(coalesce(thumbnail_url, '')) <= 2048);

alter table public.questions
  add constraint questions_answer_length_check
    check (char_length(btrim(answer)) between 1 and 200),
  add constraint questions_image_text_length_check
    check (char_length(image_text) <= 2048),
  add constraint questions_alt_answers_length_check
    check (char_length(coalesce(alt_answers, '')) <= 1000),
  add constraint questions_hint_length_check
    check (char_length(coalesce(hint, '')) <= 300),
  add constraint questions_answer_image_length_check
    check (char_length(coalesce(answer_image, '')) <= 2048),
  add constraint questions_youtube_url_length_check
    check (char_length(coalesce(youtube_url, '')) <= 2048),
  add constraint questions_start_time_range_check
    check (start_time is null or start_time between 0 and 86400),
  add constraint questions_end_time_range_check
    check (end_time is null or end_time between 0 and 86400);

alter table public.quiz_play_results
  add constraint quiz_play_results_total_questions_limit_check
    check (total_questions <= 100);

create index if not exists questions_quiz_id_idx
  on public.questions (quiz_id);

create or replace function public.validate_quiz_question_input()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_quiz_type text;
begin
  if tg_op = 'INSERT'
     or new.quiz_id is distinct from old.quiz_id then
    if (
      select count(*)
      from public.questions
      where quiz_id = new.quiz_id
    ) >= 100 then
      raise exception using
        errcode = '23514',
        message = 'A quiz can contain at most 100 questions';
    end if;
  end if;

  select type
    into v_quiz_type
  from public.quizzes
  where id = new.quiz_id;

  if v_quiz_type = '動画' then
    if btrim(coalesce(new.youtube_url, '')) = '' then
      raise exception using
        errcode = '23514',
        message = 'A video question requires a YouTube URL';
    end if;
  elsif btrim(coalesce(new.image_text, '')) = '' then
    raise exception using
      errcode = '23514',
      message = 'A non-video question requires an image or text prompt';
  end if;

  if v_quiz_type = '文字だけ'
     and char_length(new.image_text) > 1000 then
    raise exception using
      errcode = '23514',
      message = 'A text question prompt can contain at most 1000 characters';
  end if;

  return new;
end;
$$;

revoke all on function public.validate_quiz_question_input()
  from public, anon, authenticated;

drop trigger if exists validate_quiz_question_input_trigger
  on public.questions;

create trigger validate_quiz_question_input_trigger
before insert or update on public.questions
for each row
execute function public.validate_quiz_question_input();
