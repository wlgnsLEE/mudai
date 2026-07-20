drop trigger if exists on_auth_user_created on auth.users;

drop function if exists public.handle_new_user();
drop function if exists public.check_nickname_exists(text);
drop function if exists public.create_quiz_with_questions(
  text,
  text,
  text,
  text[],
  text,
  text,
  boolean,
  jsonb
);

drop table if exists public.profiles;

drop index if exists public.quizzes_author_trgm_idx;
alter table public.quizzes drop column if exists author;

create or replace function public.create_quiz_with_questions(
  p_title text,
  p_type text,
  p_tags text[],
  p_description text,
  p_thumbnail_url text,
  p_is_public boolean,
  p_questions jsonb
) returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_quiz_id bigint;
  v_user_id uuid := auth.uid();
  v_inserted_count integer;
begin
  if v_user_id is null then
    raise exception 'Login required';
  end if;

  if p_title is null or btrim(p_title) = '' then
    raise exception 'Title is required';
  end if;

  if coalesce(array_length(p_tags, 1), 0) > 2 then
    raise exception 'Tags can contain at most 2 items';
  end if;

  if p_questions is null
     or jsonb_typeof(p_questions) <> 'array'
     or jsonb_array_length(p_questions) = 0 then
    raise exception 'At least one question is required';
  end if;

  insert into public.quizzes (
    title,
    type,
    user_id,
    tags,
    description,
    thumbnail_url,
    is_public,
    plays
  )
  values (
    p_title,
    p_type,
    v_user_id,
    coalesce(p_tags, '{}'::text[]),
    p_description,
    p_thumbnail_url,
    coalesce(p_is_public, true),
    0
  )
  returning id into v_quiz_id;

  insert into public.questions (
    quiz_id,
    image_text,
    answer,
    alt_answers,
    hint,
    answer_image,
    youtube_url,
    start_time,
    end_time
  )
  select
    v_quiz_id,
    q.image_text,
    q.answer,
    q.alt_answers,
    q.hint,
    q.answer_image,
    q.youtube_url,
    q.start_time,
    q.end_time
  from jsonb_to_recordset(p_questions) as q(
    image_text text,
    answer text,
    alt_answers text,
    hint text,
    answer_image text,
    youtube_url text,
    start_time integer,
    end_time integer
  )
  where q.answer is not null
    and btrim(q.answer) <> '';

  get diagnostics v_inserted_count = row_count;

  if v_inserted_count <> jsonb_array_length(p_questions) then
    raise exception 'Invalid question data';
  end if;

  return v_quiz_id;
end;
$$;

alter function public.create_quiz_with_questions(
  text,
  text,
  text[],
  text,
  text,
  boolean,
  jsonb
) owner to postgres;

revoke all on function public.create_quiz_with_questions(
  text,
  text,
  text[],
  text,
  text,
  boolean,
  jsonb
) from public;

grant all on function public.create_quiz_with_questions(
  text,
  text,
  text[],
  text,
  text,
  boolean,
  jsonb
) to authenticated;

grant all on function public.create_quiz_with_questions(
  text,
  text,
  text[],
  text,
  text,
  boolean,
  jsonb
) to service_role;
