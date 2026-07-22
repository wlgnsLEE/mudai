-- Keep owner/report lookups and RLS checks indexed as these tables grow.
create index if not exists quizzes_user_id_id_desc_idx
on public.quizzes (user_id, id desc);

create index if not exists quiz_reports_reporter_id_id_desc_idx
on public.quiz_reports (reporter_id, id desc);

create index if not exists quiz_reports_resolved_by_idx
on public.quiz_reports (resolved_by)
where resolved_by is not null;

alter policy "Public quizzes are readable, owners can read own quizzes"
on public.quizzes
using (
  is_public = true
  or (select auth.uid()) = user_id
);

alter policy "내 퀴즈만 수정/삭제 가능"
on public.quizzes
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

alter policy "내 퀴즈만 삭제 가능"
on public.quizzes
using ((select auth.uid()) = user_id);

alter policy "Questions are readable for public quizzes or owners"
on public.questions
using (
  exists (
    select 1
    from public.quizzes as quiz
    where quiz.id = questions.quiz_id
      and (
        quiz.is_public = true
        or quiz.user_id = (select auth.uid())
      )
  )
);

alter policy "Users can insert their own quiz reports"
on public.quiz_reports
with check ((select auth.uid()) = reporter_id);

alter policy "Users can read their own quiz reports"
on public.quiz_reports
using ((select auth.uid()) = reporter_id);
