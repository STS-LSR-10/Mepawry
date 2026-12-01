-- supabase/013_media.sql — Paid shrine media: the memory corner (gallery_urls, up to 10 photos, plus one clip of up
-- to 20 seconds) and up to 3 photos in the frame (primary_photo_url + portrait_urls). Clips live in their own
-- bucket, pet-media (15 MB, video only). Safe to run again.

alter table pets add column if not exists portrait_urls text[] not null default '{}';
alter table pets add column if not exists clip_url text;
alter table pets add column if not exists clip_seconds real;
alter table pets add column if not exists album_paid boolean not null default false;
alter table pets add column if not exists portraits_paid boolean not null default false;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-media', 'pet-media', true, 15000000, array['video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

notify pgrst, 'reload schema';
