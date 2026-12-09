-- Early-access list: people who want to hear first when IZVOR opens. Nobody can read it through the API;
-- rows are added only through join_early_access (which never reveals whether an address was already listed).
create table private.early_access (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  country text,
  locale text not null,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint early_access_email_len check (length(email) between 3 and 254 and position('@' in email) > 1),
  constraint early_access_company_len check (company is null or length(company) <= 120),
  constraint early_access_country check (country is null or country ~ '^[A-Z]{2}$'),
  constraint early_access_locale check (locale in ('sl', 'hr', 'sr-Latn', 'bs', 'en'))
);
create unique index early_access_email_key on private.early_access (lower(email));

create or replace function public.join_early_access(p_email text, p_company text, p_country text, p_locale text) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into private.early_access (email, company, country, locale)
  values (lower(trim(p_email)), nullif(trim(p_company), ''), nullif(upper(trim(p_country)), ''), p_locale)
  on conflict (lower(email)) do nothing;
end;
$$;
revoke all on function public.join_early_access(text, text, text, text) from public;
grant execute on function public.join_early_access(text, text, text, text) to anon, authenticated;
