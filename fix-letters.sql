-- Run once in the Supabase SQL editor: a writer can always reread their own letter.
create or replace function my_letter(p_key text)
returns table (name text, message text, font text, gift text) language sql security definer set search_path = public as $$
  select l.name, l.message, l.font, l.gift from letters l
  where l.key_hash = hash_key(p_key) order by l.opens_at desc limit 1
$$;
