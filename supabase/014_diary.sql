-- supabase/014_diary.sql — The owner's diary for their pet (letters, newest first; anyone can read them) and a
-- thank-you the owner can give each guestbook message. Read and written only by the server. Safe to run again.

create table if not exists diary_entries (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references pets on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists diary_pet_idx on diary_entries (pet_id, created_at desc);
alter table diary_entries enable row level security;
revoke all on diary_entries from anon, authenticated;
grant all on diary_entries to service_role;

alter table guestbook add column if not exists thanked boolean not null default false;

notify pgrst, 'reload schema';
