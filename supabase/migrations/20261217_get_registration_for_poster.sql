create index if not exists farmer_registrations_email_lower_idx
on public.farmer_registrations (lower(trim(email)))
where email is not null;

create or replace function public.get_registration_for_poster(p_identifier text)
returns table (
  full_name text,
  district text,
  village text,
  member_number bigint,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_clean text := trim(coalesce(p_identifier, ''));
  v_digits text;
  v_email text;
  v_reg record;
  v_member_number bigint;
begin
  if char_length(v_clean) < 5 or char_length(v_clean) > 254 then
    return;
  end if;

  if position('@' in v_clean) > 0 then
    v_email := lower(v_clean);
    if v_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' then
      return;
    end if;

    select f.id, f.full_name, f.district, f.village, f.created_at
    into v_reg
    from public.farmer_registrations f
    where f.email is not null
      and lower(trim(f.email)) = v_email
    order by f.created_at desc
    limit 1;
  else
    v_digits := regexp_replace(v_clean, '\D', '', 'g');
    if char_length(v_digits) = 12 and left(v_digits, 2) = '91' then
      v_digits := substring(v_digits from 3);
    elsif char_length(v_digits) = 11 and left(v_digits, 1) = '0' then
      v_digits := substring(v_digits from 2);
    end if;

    if v_digits !~ '^[6-9][0-9]{9}$' then
      return;
    end if;

    select f.id, f.full_name, f.district, f.village, f.created_at
    into v_reg
    from public.farmer_registrations f
    where f.mobile_number = v_digits
    limit 1;
  end if;

  if v_reg.id is null then
    return;
  end if;

  select count(*)::bigint
  into v_member_number
  from public.farmer_registrations f
  where f.created_at < v_reg.created_at
     or (f.created_at = v_reg.created_at and f.id <= v_reg.id);

  return query
  select v_reg.full_name, v_reg.district, v_reg.village, v_member_number, v_reg.created_at;
end;
$$;

revoke all on function public.get_registration_for_poster(text) from public;
grant execute on function public.get_registration_for_poster(text) to anon, authenticated;
