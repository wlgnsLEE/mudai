


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE SCHEMA IF NOT EXISTS "public";


ALTER SCHEMA "public" OWNER TO "pg_database_owner";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE OR REPLACE FUNCTION "public"."check_nickname_exists"("checking_nickname" "text") RETURNS boolean
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles WHERE nickname = checking_nickname
  );
END;
$$;


ALTER FUNCTION "public"."check_nickname_exists"("checking_nickname" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."create_quiz_with_questions"("p_title" "text", "p_type" "text", "p_author" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") RETURNS bigint
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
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
    author,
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
    p_author,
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


ALTER FUNCTION "public"."create_quiz_with_questions"("p_title" "text", "p_type" "text", "p_author" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."delete_quiz_with_questions"("p_quiz_id" bigint) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
declare
  v_user_id uuid := auth.uid();
  v_owner_id uuid;
  v_thumbnail_url text;
  v_urls_to_delete text[];
begin
  if v_user_id is null then
    raise exception 'Login required';
  end if;

  select user_id, thumbnail_url
  into v_owner_id, v_thumbnail_url
  from public.quizzes
  where id = p_quiz_id
  for update;

  if v_owner_id is null then
    raise exception 'Quiz not found';
  end if;

  if v_owner_id <> v_user_id then
    raise exception 'You are not the owner of this quiz';
  end if;

  select coalesce(array_agg(distinct url), '{}'::text[])
  into v_urls_to_delete
  from (
    select v_thumbnail_url as url

    union all

    select image_text as url
    from public.questions
    where quiz_id = p_quiz_id

    union all

    select answer_image as url
    from public.questions
    where quiz_id = p_quiz_id
  ) s
  where url is not null
    and url <> '';

  delete from public.questions
  where quiz_id = p_quiz_id;

  delete from public.quizzes
  where id = p_quiz_id
    and user_id = v_user_id;

  return jsonb_build_object(
    'id', p_quiz_id,
    'urls_to_delete', to_jsonb(v_urls_to_delete)
  );
end;
$$;


ALTER FUNCTION "public"."delete_quiz_with_questions"("p_quiz_id" bigint) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
begin
  insert into public.profiles (id, nickname, avatar_url, is_initial_setup)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', ''),
    false -- 처음 가입 시에는 설정을 완료하지 않은 상태로 저장
  );
  return new;
end;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."increment_quiz_play"("p_quiz_id" bigint) RETURNS integer
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
declare
  v_new_plays integer;
begin
  update public.quizzes
  set plays = coalesce(plays, 0) + 1
  where id = p_quiz_id
    and is_public = true
  returning plays into v_new_plays;

  if v_new_plays is null then
    raise exception 'Quiz not found';
  end if;

  return v_new_plays;
end;
$$;


ALTER FUNCTION "public"."increment_quiz_play"("p_quiz_id" bigint) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_quiz_with_questions"("p_quiz_id" bigint, "p_title" "text", "p_type" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
declare
  v_user_id uuid := auth.uid();
  v_owner_id uuid;
  v_inserted_count integer;
  v_old_urls text[];
  v_new_urls text[];
  v_urls_to_delete text[];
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

  select user_id
  into v_owner_id
  from public.quizzes
  where id = p_quiz_id
  for update;

  if v_owner_id is null then
    raise exception 'Quiz not found';
  end if;

  if v_owner_id <> v_user_id then
    raise exception 'You are not the owner of this quiz';
  end if;

  -- 기존 URL 수집
  select coalesce(array_agg(distinct url), '{}'::text[])
  into v_old_urls
  from (
    select thumbnail_url as url
    from public.quizzes
    where id = p_quiz_id

    union all

    select image_text as url
    from public.questions
    where quiz_id = p_quiz_id

    union all

    select answer_image as url
    from public.questions
    where quiz_id = p_quiz_id
  ) s
  where url is not null
    and url <> '';

  -- 새 URL 수집
  select coalesce(array_agg(distinct url), '{}'::text[])
  into v_new_urls
  from (
    select p_thumbnail_url as url

    union all

    select q.image_text as url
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

    union all

    select q.answer_image as url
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
  ) s
  where url is not null
    and url <> '';

  -- 기존에는 있었지만 새 데이터에는 없는 URL
  select coalesce(array_agg(url), '{}'::text[])
  into v_urls_to_delete
  from (
    select unnest(coalesce(v_old_urls, '{}'::text[])) as url
    except
    select unnest(coalesce(v_new_urls, '{}'::text[])) as url
  ) diff
  where url is not null
    and url <> '';

  update public.quizzes
  set
    title = p_title,
    type = p_type,
    tags = coalesce(p_tags, '{}'::text[]),
    description = p_description,
    thumbnail_url = p_thumbnail_url,
    is_public = coalesce(p_is_public, true)
  where id = p_quiz_id
    and user_id = v_user_id;

  delete from public.questions
  where quiz_id = p_quiz_id;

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
    p_quiz_id,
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

  return jsonb_build_object(
    'id', p_quiz_id,
    'urls_to_delete', to_jsonb(v_urls_to_delete)
  );
end;
$$;


ALTER FUNCTION "public"."update_quiz_with_questions"("p_quiz_id" bigint, "p_title" "text", "p_type" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";








CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "nickname" "text",
    "avatar_url" "text",
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "is_initial_setup" boolean DEFAULT false
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."questions" (
    "id" integer NOT NULL,
    "quiz_id" integer,
    "answer" "text" NOT NULL,
    "image_text" "text" NOT NULL,
    "hint" "text",
    "alt_answers" "text",
    "youtube_url" "text",
    "start_time" integer,
    "end_time" integer,
    "answer_image" "text"
);


ALTER TABLE "public"."questions" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."questions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."questions_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."questions_id_seq" OWNED BY "public"."questions"."id";












CREATE TABLE IF NOT EXISTS "public"."quizzes" (
    "id" integer NOT NULL,
    "title" "text" NOT NULL,
    "type" "text" NOT NULL,
    "author" "text" NOT NULL,
    "plays" integer DEFAULT 0,
    "user_id" "uuid",
    "tags" "text"[] DEFAULT '{}'::"text"[],
    "description" "text",
    "thumbnail_url" "text",
    "is_public" boolean DEFAULT true NOT NULL
);


ALTER TABLE "public"."quizzes" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."quizzes_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."quizzes_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."quizzes_id_seq" OWNED BY "public"."quizzes"."id";





ALTER TABLE ONLY "public"."questions" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."questions_id_seq"'::"regclass");






ALTER TABLE ONLY "public"."quizzes" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."quizzes_id_seq"'::"regclass");





ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_nickname_key" UNIQUE ("nickname");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."questions"
    ADD CONSTRAINT "questions_pkey" PRIMARY KEY ("id");





ALTER TABLE ONLY "public"."quizzes"
    ADD CONSTRAINT "quizzes_pkey" PRIMARY KEY ("id");






CREATE INDEX "quizzes_author_trgm_idx" ON "public"."quizzes" USING "gin" ("author" "public"."gin_trgm_ops") WHERE ("is_public" = true);



CREATE INDEX "quizzes_public_id_desc_idx" ON "public"."quizzes" USING "btree" ("is_public", "id" DESC);



CREATE INDEX "quizzes_public_type_id_desc_idx" ON "public"."quizzes" USING "btree" ("is_public", "type", "id" DESC);



CREATE INDEX "quizzes_tags_gin_idx" ON "public"."quizzes" USING "gin" ("tags");



CREATE INDEX "quizzes_title_trgm_idx" ON "public"."quizzes" USING "gin" ("title" "public"."gin_trgm_ops") WHERE ("is_public" = true);




ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."questions"
    ADD CONSTRAINT "questions_quiz_id_fkey" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id");





ALTER TABLE ONLY "public"."quizzes"
    ADD CONSTRAINT "quizzes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id");



CREATE POLICY "Public profiles are viewable by everyone." ON "public"."profiles" FOR SELECT USING (true);



CREATE POLICY "Public quizzes are readable, owners can read own quizzes" ON "public"."quizzes" FOR SELECT USING ((("is_public" = true) OR ("auth"."uid"() = "user_id")));



CREATE POLICY "Questions are readable for public quizzes or owners" ON "public"."questions" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."quizzes" "q"
  WHERE (("q"."id" = "questions"."quiz_id") AND (("q"."is_public" = true) OR ("q"."user_id" = "auth"."uid"()))))));



CREATE POLICY "Users can update own profile." ON "public"."profiles" FOR UPDATE USING (("auth"."uid"() = "id"));




ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."questions" ENABLE ROW LEVEL SECURITY;



ALTER TABLE "public"."quizzes" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "내 퀴즈만 삭제 가능" ON "public"."quizzes" FOR DELETE TO "authenticated" USING (("auth"."uid"() = "user_id"));



CREATE POLICY "내 퀴즈만 수정/삭제 가능" ON "public"."quizzes" FOR UPDATE TO "authenticated" USING (("auth"."uid"() = "user_id"));



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";



GRANT ALL ON FUNCTION "public"."check_nickname_exists"("checking_nickname" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."check_nickname_exists"("checking_nickname" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."check_nickname_exists"("checking_nickname" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."create_quiz_with_questions"("p_title" "text", "p_type" "text", "p_author" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."create_quiz_with_questions"("p_title" "text", "p_type" "text", "p_author" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") TO "service_role";
GRANT ALL ON FUNCTION "public"."create_quiz_with_questions"("p_title" "text", "p_type" "text", "p_author" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") TO "authenticated";



REVOKE ALL ON FUNCTION "public"."delete_quiz_with_questions"("p_quiz_id" bigint) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."delete_quiz_with_questions"("p_quiz_id" bigint) TO "service_role";
GRANT ALL ON FUNCTION "public"."delete_quiz_with_questions"("p_quiz_id" bigint) TO "authenticated";



GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."increment_quiz_play"("p_quiz_id" bigint) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."increment_quiz_play"("p_quiz_id" bigint) TO "service_role";



REVOKE ALL ON FUNCTION "public"."update_quiz_with_questions"("p_quiz_id" bigint, "p_title" "text", "p_type" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."update_quiz_with_questions"("p_quiz_id" bigint, "p_title" "text", "p_type" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") TO "service_role";
GRANT ALL ON FUNCTION "public"."update_quiz_with_questions"("p_quiz_id" bigint, "p_title" "text", "p_type" "text", "p_tags" "text"[], "p_description" "text", "p_thumbnail_url" "text", "p_is_public" boolean, "p_questions" "jsonb") TO "authenticated";




GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."questions" TO "anon";
GRANT ALL ON TABLE "public"."questions" TO "authenticated";
GRANT ALL ON TABLE "public"."questions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."questions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."questions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."questions_id_seq" TO "service_role";





GRANT ALL ON TABLE "public"."quizzes" TO "anon";
GRANT ALL ON TABLE "public"."quizzes" TO "authenticated";
GRANT ALL ON TABLE "public"."quizzes" TO "service_role";



GRANT ALL ON SEQUENCE "public"."quizzes_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."quizzes_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."quizzes_id_seq" TO "service_role";



ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";







