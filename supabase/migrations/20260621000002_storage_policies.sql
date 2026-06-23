drop policy if exists "Users can upload own quiz images"
on storage.objects;

create policy "Users can upload own quiz images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'quiz-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users can upload own quiz thumbnails"
on storage.objects;

create policy "Users can upload own quiz thumbnails"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'quiz-thumbnails'
  and (storage.foldername(name))[1] = auth.uid()::text
);