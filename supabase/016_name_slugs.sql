-- supabase/016_name_slugs.sql — Shrine addresses now come from the pet's name (mepawry.com/bella, mepawry.com/ขาขาว).
-- old_slug keeps the address a shrine had before (pet-1-0 style), so links already shared still open it. Safe to run again.

alter table pets add column if not exists old_slug text unique;

notify pgrst, 'reload schema';
