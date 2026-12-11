-- Weekly e-mail reminders to organisation owners: expiring documents, shipments waiting to be finished and
-- statements TRACES rejected. The scheduled job has no user session, so it reads through two token-protected
-- functions (the token's SHA-256 is stored here; the token itself lives only in the app's environment).

alter table public.organizations add column reminders_enabled boolean not null default true;
alter table public.organizations add column reminders_sent_at timestamptz;

create table private.app_tokens (
  name text primary key,
  token_hash bytea not null
);
revoke all on private.app_tokens from public, anon, authenticated;

create function private.app_token_ok(p_name text, p_token text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_token is not null and length(p_token) >= 32
     and exists (select 1 from private.app_tokens t where t.name = p_name and t.token_hash = extensions.digest(p_token, 'sha256'));
$$;

-- Organisations with something to report that have not had a reminder in the last 6 days.
create function public.reminder_digest(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.app_token_ok('reminders', p_token) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(d) from (
      select
        o.id as organization_id,
        o.name,
        o.country,
        (select coalesce(jsonb_agg(u.email order by u.email), '[]') from public.memberships m join auth.users u on u.id = m.user_id
          where m.organization_id = o.id and m.role = 'owner' and u.email is not null) as emails,
        (select coalesce(jsonb_agg(jsonb_build_object('title', doc.title, 'valid_to', doc.valid_to) order by doc.valid_to), '[]') from public.documents doc
          where doc.organization_id = o.id and doc.valid_to between current_date - 7 and current_date + 30) as documents,
        (select coalesce(jsonb_agg(jsonb_build_object('internal_ref', s.internal_ref, 'id', s.id, 'since', s.updated_at::date) order by s.updated_at), '[]') from public.shipments s
          where s.organization_id = o.id and s.status = 'ready' and s.updated_at < now() - interval '3 days') as waiting,
        (select coalesce(jsonb_agg(jsonb_build_object('internal_ref', s.internal_ref, 'id', s.id, 'traces_status', s.traces_status) order by s.internal_ref), '[]') from public.shipments s
          where s.organization_id = o.id and s.traces_environment = 'production' and s.traces_status in ('REJECTED', 'FAILED')
            and coalesce(s.traces_checked_at, s.updated_at) > now() - interval '8 days') as rejected
      from public.organizations o
      where o.reminders_enabled and (o.reminders_sent_at is null or o.reminders_sent_at < now() - interval '6 days')
    ) d
    where jsonb_array_length(d.emails) > 0
      and (jsonb_array_length(d.documents) + jsonb_array_length(d.waiting) + jsonb_array_length(d.rejected)) > 0
  ), '[]');
end;
$$;

create function public.reminder_sent(p_token text, p_organization uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.app_token_ok('reminders', p_token) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.organizations set reminders_sent_at = now() where id = p_organization;
end;
$$;

revoke all on function public.reminder_digest(text) from public;
revoke all on function public.reminder_sent(text, uuid) from public;
grant execute on function public.reminder_digest(text) to anon, authenticated;
grant execute on function public.reminder_sent(text, uuid) to anon, authenticated;
revoke all on function private.app_token_ok(text, text) from public, anon, authenticated;
