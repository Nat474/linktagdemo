create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  template_slug text not null check (template_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  draft_document jsonb not null check (jsonb_typeof(draft_document) = 'object' and octet_length(draft_document::text) <= 400000),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  import_pending boolean not null default false,
  import_key text check (char_length(import_key) between 1 and 120),
  check (not import_pending or import_key is not null),
  unique (id, owner_id),
  unique (owner_id, import_key)
);
create index profiles_owner_recent_idx on public.profiles (owner_id, updated_at desc);

create table public.published_profiles (
  profile_id uuid primary key,
  owner_id uuid not null,
  slug text not null unique check (
    char_length(slug) between 3 and 48 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and slug not in ('jamie-park', 'jamie-after-dark', 'noah-chen', 'elena-rossi', 'sunday-cafe', 'jordan-brooks', 'luna-vale', 'mara-ellis', 'alex-morgan', 'goodkind-studio')
  ),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 400000),
  active boolean not null default true,
  listed boolean not null default false,
  published_at timestamptz not null default now(),
  foreign key (profile_id, owner_id) references public.profiles(id, owner_id) on delete cascade
);
create index published_profiles_owner_idx on public.published_profiles (owner_id);
create index published_profiles_explore_idx on public.published_profiles (published_at desc) where active and listed;

create table public.profile_media (
  id uuid primary key,
  owner_id uuid not null,
  profile_id uuid not null,
  object_path text not null unique check (object_path = owner_id::text || '/' || profile_id::text || '/' || id::text),
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  foreign key (profile_id, owner_id) references public.profiles(id, owner_id) on delete cascade
);
create index profile_media_owner_profile_idx on public.profile_media (owner_id, profile_id);
create index profile_media_profile_idx on public.profile_media (profile_id);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  profile_id uuid not null,
  label text not null check (char_length(label) between 1 and 60),
  code text not null unique default translate(rtrim(encode(uuid_send(gen_random_uuid()), 'base64'), '='), '+/', '-_')
    check (code ~ '^[A-Za-z0-9_-]{22}$'),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  foreign key (profile_id, owner_id) references public.profiles(id, owner_id) on delete cascade
);
create index tags_owner_idx on public.tags (owner_id, created_at desc);
create index tags_profile_idx on public.tags (profile_id);

alter table public.profiles enable row level security;
alter table public.published_profiles enable row level security;
alter table public.profile_media enable row level security;
alter table public.tags enable row level security;

revoke all on public.profiles, public.published_profiles, public.profile_media, public.tags from public, anon, authenticated;
grant all on public.profiles, public.published_profiles, public.profile_media, public.tags to service_role;
grant select on public.profiles, public.published_profiles, public.profile_media, public.tags to authenticated;
grant insert (id, owner_id, name, template_slug, draft_document, import_key, import_pending) on public.profiles to authenticated;
grant update (name, draft_document) on public.profiles to authenticated;
grant insert (id, owner_id, profile_id, label) on public.tags to authenticated;
grant update (profile_id, label, enabled) on public.tags to authenticated;

create policy profiles_read on public.profiles for select to authenticated using (owner_id = (select auth.uid()));
create policy profiles_create on public.profiles for insert to authenticated with check (owner_id = (select auth.uid()));
create policy profiles_write on public.profiles for update to authenticated
using (owner_id = (select auth.uid()) and deleted_at is null)
with check (owner_id = (select auth.uid()) and deleted_at is null);

create policy publications_read on public.published_profiles for select to authenticated using (owner_id = (select auth.uid()));
create policy media_read on public.profile_media for select to authenticated using (owner_id = (select auth.uid()));
create policy tags_read on public.tags for select to authenticated using (owner_id = (select auth.uid()));
create policy tags_create on public.tags for insert to authenticated with check (
  owner_id = (select auth.uid()) and exists (
    select 1 from public.published_profiles p where p.profile_id = tags.profile_id and p.owner_id = tags.owner_id and p.active
  )
);
create policy tags_write on public.tags for update to authenticated
using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create function public.check_linktag_tag_destination()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.profile_id is distinct from old.profile_id and not exists (
    select 1 from public.published_profiles p
    where p.profile_id = new.profile_id and p.owner_id = new.owner_id and p.active
  ) then
    raise exception 'Choose an active published profile' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.check_linktag_tag_destination() from public, anon, authenticated;
create trigger linktag_tag_destination before update of profile_id on public.tags
for each row execute function public.check_linktag_tag_destination();

create function public.bump_linktag_profile_revision()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.draft_document is distinct from old.draft_document or new.name is distinct from old.name
    or new.deleted_at is distinct from old.deleted_at then
    new.revision := old.revision + 1;
    new.updated_at := now();
  end if;
  return new;
end;
$$;
revoke all on function public.bump_linktag_profile_revision() from public, anon, authenticated;
create trigger linktag_profile_revision before update on public.profiles
for each row execute function public.bump_linktag_profile_revision();

-- Called only by the server after verifying the session and validating the snapshot.
create function public.publish_linktag_profile(
  requested_id uuid, requested_owner uuid, expected_revision integer,
  requested_slug text, requested_snapshot jsonb, requested_listing boolean
)
returns public.published_profiles language plpgsql set search_path = '' as $$
declare
  existing public.profiles;
  publication public.published_profiles;
begin
  select * into existing from public.profiles where id = requested_id and owner_id = requested_owner for update;
  if not found or existing.deleted_at is not null or existing.import_pending then
    raise exception 'Profile unavailable' using errcode = 'P0002';
  end if;
  if existing.revision <> expected_revision then
    raise exception 'Draft revision changed' using errcode = '40001';
  end if;
  select * into publication from public.published_profiles where profile_id = requested_id;
  if found and publication.slug <> requested_slug then
    raise exception 'The public URL is already reserved' using errcode = '22023';
  end if;
  insert into public.published_profiles (profile_id, owner_id, slug, snapshot, active, listed)
  values (requested_id, requested_owner, requested_slug, requested_snapshot, true, requested_listing)
  on conflict (profile_id) do update
  set snapshot = excluded.snapshot, active = true,
      listed = case when published_profiles.active then published_profiles.listed else excluded.listed end,
      published_at = now()
  returning * into publication;
  return publication;
end;
$$;
revoke all on function public.publish_linktag_profile(uuid, uuid, integer, text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.publish_linktag_profile(uuid, uuid, integer, text, jsonb, boolean) to service_role;

create function public.change_linktag_profile_state(requested_id uuid, requested_owner uuid, operation text, requested_listing boolean)
returns boolean language plpgsql set search_path = '' as $$
declare
  existing public.profiles;
begin
  select * into existing from public.profiles where id = requested_id and owner_id = requested_owner for update;
  if not found then return false; end if;
  if operation = 'restore' then
    if existing.deleted_at is null then return false; end if;
    update public.profiles set deleted_at = null where id = requested_id;
  elsif existing.deleted_at is not null then
    return false;
  elsif operation = 'delete' then
    update public.published_profiles set active = false, listed = false where profile_id = requested_id;
    update public.profiles set deleted_at = now() where id = requested_id;
  elsif operation = 'unpublish' then
    update public.published_profiles set active = false, listed = false where profile_id = requested_id and active;
    return found;
  elsif operation = 'listing' then
    update public.published_profiles set listed = requested_listing where profile_id = requested_id and active;
    return found;
  else
    return false;
  end if;
  return true;
end;
$$;
revoke all on function public.change_linktag_profile_state(uuid, uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.change_linktag_profile_state(uuid, uuid, text, boolean) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('linktag-media', 'linktag-media', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy linktag_media_owner_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'linktag-media' and (storage.foldername(name))[1] = (select auth.uid())::text
  and cardinality(storage.foldername(name)) = 2
  and storage.filename(name) ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
  and exists (select 1 from public.profiles p where p.id::text = (storage.foldername(storage.objects.name))[2]
    and p.owner_id = (select auth.uid()) and p.deleted_at is null)
);
create policy linktag_media_owner_download on storage.objects for select to authenticated using (
  bucket_id = 'linktag-media' and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Resolve a tag and its currently published destination in the same read.
create function public.resolve_linktag_tag(requested_code text)
returns text language sql stable set search_path = '' as $$
  select p.slug
  from public.tags t
  join public.published_profiles p on p.profile_id = t.profile_id and p.owner_id = t.owner_id
  where t.code = requested_code and t.enabled and p.active
$$;
revoke all on function public.resolve_linktag_tag(text) from public, anon, authenticated;
grant execute on function public.resolve_linktag_tag(text) to service_role;
