-- Private Christmas letters. Paste all of this into Supabase > SQL Editor and run it once.
-- FIRST change the email below to the one you will use to open your mailbox.

create table letters (
  id bigint generated always as identity primary key,
  key_hash text not null,
  opens_at timestamptz not null,
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 30),
  message text not null check (char_length(message) between 1 and 2000),
  font text not null check (char_length(font) < 30),
  gift text not null check (char_length(gift) < 20),
  unique (key_hash, opens_at)
);
-- Nobody can touch the table directly. Everything goes through the functions below.
alter table letters enable row level security;
revoke all on letters from anon, authenticated;

create function next_christmas() returns timestamptz language sql stable as $$
  select case when now() < d then d else d + interval '1 year' end
  from (select make_timestamptz(extract(year from now() at time zone 'Asia/Tehran')::int, 12, 25, 0, 0, 0, 'Asia/Tehran') as d) x
$$;

create function hash_key(k text) returns text language sql immutable as $$
  select encode(sha256(convert_to(k, 'UTF8')), 'hex')
$$;

-- Writer: create or change your own letter, only before it is opened.
create function save_letter(p_key text, p_name text, p_message text, p_font text, p_gift text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if char_length(p_key) < 32 then raise exception 'bad key'; end if;
  -- After this year's Christmas, letters stay closed until December.
  if extract(month from now() at time zone 'Asia/Tehran') = 12
     and extract(day from now() at time zone 'Asia/Tehran') >= 25 then raise exception 'closed'; end if;
  insert into letters (key_hash, opens_at, name, message, font, gift)
  values (hash_key(p_key), next_christmas(), p_name, p_message, p_font, p_gift)
  on conflict (key_hash, opens_at) do update
    set name = excluded.name, message = excluded.message, font = excluded.font, gift = excluded.gift, updated_at = now();
end $$;

-- Writer: read your own letter, only until Christmas.
create function my_letter(p_key text)
returns table (name text, message text, font text, gift text) language sql security definer set search_path = public as $$
  select l.name, l.message, l.font, l.gift from letters l
  where l.key_hash = hash_key(p_key) order by l.opens_at desc limit 1
$$;

-- Everyone: only how many letters are on the tree.
create function letter_count() returns bigint language sql security definer set search_path = public as $$
  select count(*) from letters where opens_at > now() - interval '30 days'
$$;

-- Owner: signed in with the owner email, and only from Christmas on.
create function mailbox()
returns table (name text, message text, font text, gift text, opens_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() ->> 'email', '') <> 'CHANGE-ME@example.com' then raise exception 'not the owner'; end if;
  return query select l.name, l.message, l.font, l.gift, l.opens_at from letters l
    where now() >= l.opens_at order by l.updated_at desc;
end $$;

revoke all on function save_letter(text, text, text, text, text), my_letter(text), letter_count(), mailbox() from public;
grant execute on function save_letter(text, text, text, text, text), my_letter(text), letter_count() to anon, authenticated;
grant execute on function mailbox() to authenticated;
