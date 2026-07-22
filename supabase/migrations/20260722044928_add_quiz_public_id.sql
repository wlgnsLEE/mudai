alter table public.quizzes
  add column if not exists public_id text;

alter table public.quizzes
  alter column public_id set default
    substr(replace(gen_random_uuid()::text, '-', ''), 1, 16);

update public.quizzes
set public_id = substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)
where public_id is null;

alter table public.quizzes
  alter column public_id set not null;

alter table public.quizzes
  drop constraint if exists quizzes_public_id_format_check;

alter table public.quizzes
  add constraint quizzes_public_id_format_check
  check (public_id ~ '^[0-9a-f]{16}$');

create unique index if not exists quizzes_public_id_key
  on public.quizzes (public_id);
