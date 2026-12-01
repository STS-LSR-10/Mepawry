-- supabase/012_special_days.sql — A pet's birthday and the day they passed, as month-day ('MM-DD'), both optional,
-- so the hall can remember them on the day (the years stay in birth_year / death_year). Safe to run again.

alter table pets add column if not exists birth_md text check (birth_md is null or birth_md ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$');
alter table pets add column if not exists death_md text check (death_md is null or death_md ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$');

notify pgrst, 'reload schema';
