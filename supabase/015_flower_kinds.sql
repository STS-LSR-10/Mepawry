-- supabase/015_flower_kinds.sql — Flowers come in kinds (lib/flowers.ts), kept on the tribute, and like candles a
-- visitor leaves one a day per pet, new after their local midnight. Safe to run again.

alter table tributes add column if not exists item text check (item is null or item ~ '^[a-z]{2,24}$');
create index if not exists tributes_pet_type_idx on tributes (pet_id, type, created_at desc);

create or replace function leave_flower(p_pet uuid, p_visitor text, p_name text, p_tz text, p_item text)
returns json language plpgsql as $$
declare midnight timestamptz; left_today boolean; p pets;
begin
  begin
    midnight := date_trunc('day', now() at time zone p_tz) at time zone p_tz;
  exception when others then
    p_tz := 'UTC';
    midnight := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  end;
  perform pg_advisory_xact_lock(hashtext('flower' || p_visitor || p_pet::text));
  select exists (select 1 from tributes where pet_id = p_pet and visitor_id = p_visitor and type = 'flower' and created_at >= midnight) into left_today;
  if not left_today then
    insert into tributes (pet_id, visitor_id, visitor_name, type, item) values (p_pet, p_visitor, p_name, 'flower', p_item);
    update pets set flower_count = flower_count + 1 where id = p_pet;
  end if;
  select * into p from pets where id = p_pet;
  return json_build_object('ok', not left_today, 'candle_count', p.candle_count, 'flower_count', p.flower_count,
    'next_at', midnight + interval '1 day');
end $$;
revoke execute on function leave_flower(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function leave_flower(uuid, text, text, text, text) to service_role;

notify pgrst, 'reload schema';
