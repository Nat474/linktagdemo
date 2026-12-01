-- Apply migrations first. Run this file with psql and ON_ERROR_STOP=1.
begin;

insert into auth.users (id) values ('10101010-1010-4010-8010-101010101010'), ('20202020-2020-4020-8020-202020202020');
select set_config('request.jwt.claim.sub', '10101010-1010-4010-8010-101010101010', true);
set local role authenticated;

insert into public.profiles (id, owner_id, template_slug, name, draft_document)
values
  ('aaaaaaaa-0000-4000-8000-000000000001', auth.uid(), 'campus-notes', 'One', '{"version":2,"text":"saved"}'),
  ('aaaaaaaa-0000-4000-8000-000000000002', auth.uid(), 'aperture', 'Two', '{"version":2}');
insert into storage.objects (bucket_id, name)
values ('linktag-media', auth.uid()::text || '/aaaaaaaa-0000-4000-8000-000000000001/cccccccc-cccc-4ccc-8ccc-cccccccccccc');
do $$
begin
  assert (select count(*) = 2 from public.profiles), 'Owner can read two drafts';
  begin
    perform public.publish_linktag_profile('aaaaaaaa-0000-4000-8000-000000000001', auth.uid(), 1, 'qa-first-profile', '{}', false);
    raise exception 'Owner must publish through the server';
  exception when insufficient_privilege then null;
  end;
end
$$;

reset role;
select set_config('request.jwt.claim.sub', '20202020-2020-4020-8020-202020202020', true);
set local role authenticated;

insert into public.profiles (id, owner_id, template_slug, name, draft_document)
values ('bbbbbbbb-0000-4000-8000-000000000001', auth.uid(), 'campus-notes', 'Another owner', '{"version":2}');
do $$
declare changed int;
begin
  assert (select count(*) = 1 from public.profiles), 'Other users cannot read drafts';
  update public.profiles set name = 'Unauthorized' where id = 'aaaaaaaa-0000-4000-8000-000000000001';
  get diagnostics changed = row_count;
  assert changed = 0, 'Other users cannot update drafts';
  assert (select count(*) = 0 from storage.objects where bucket_id = 'linktag-media'), 'Other users cannot read images';
  begin
    insert into storage.objects (bucket_id, name)
    values ('linktag-media', auth.uid()::text || '/aaaaaaaa-0000-4000-8000-000000000001/dddddddd-dddd-4ddd-8ddd-dddddddddddd');
    raise exception 'Cross-owner upload should fail';
  exception when insufficient_privilege then null;
  end;
end
$$;

reset role;
set local role service_role;
select public.publish_linktag_profile('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 1, 'qa-first-profile', '{"version":2,"text":"saved"}', false);
select public.publish_linktag_profile('aaaaaaaa-0000-4000-8000-000000000002', '10101010-1010-4010-8010-101010101010', 1, 'qa-second-profile', '{"version":2}', true);
select public.publish_linktag_profile('bbbbbbbb-0000-4000-8000-000000000001', '20202020-2020-4020-8020-202020202020', 1, 'qa-other-profile', '{"version":2}', false);

reset role;
select set_config('request.jwt.claim.sub', '10101010-1010-4010-8010-101010101010', true);
set local role authenticated;
update public.profiles set draft_document = '{"version":2,"text":"unsaved-publicly"}'
where owner_id = auth.uid() and id = 'aaaaaaaa-0000-4000-8000-000000000001' and revision = 1;
insert into public.tags (owner_id, profile_id, label)
values (auth.uid(), 'aaaaaaaa-0000-4000-8000-000000000001', 'QA tag'), (auth.uid(), 'aaaaaaaa-0000-4000-8000-000000000001', 'Spare');
select set_config('linktag.test.tag', (select code from public.tags where label = 'QA tag'), true);
do $$
declare changed int;
begin
  assert (select revision = 2 from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001'), 'Writes increment the revision';
  update public.profiles set name = 'Stale' where id = 'aaaaaaaa-0000-4000-8000-000000000001' and revision = 1;
  get diagnostics changed = row_count;
  assert changed = 0, 'A stale write cannot overwrite the new draft';
  assert (select snapshot->>'text' = 'saved' and not listed from public.published_profiles where slug = 'qa-first-profile'), 'Draft edits leave the unlisted publication intact';
  assert (select count(distinct code) = 2 and bool_and(code ~ '^[A-Za-z0-9_-]{22}$') from public.tags), 'Each tag has a unique printable code';
  begin
    update public.tags set profile_id = 'bbbbbbbb-0000-4000-8000-000000000001' where label = 'QA tag';
    raise exception 'Cross-owner assignment should fail';
  exception when foreign_key_violation or check_violation then null;
  end;
  begin
    update public.tags set code = 'abcdefghijklmnopqrstuv' where label = 'QA tag';
    raise exception 'Printed code must be immutable';
  exception when insufficient_privilege then null;
  end;
end
$$;

reset role;
set local role service_role;
do $$
declare code text := current_setting('linktag.test.tag');
begin
  assert public.resolve_linktag_tag(code) = 'qa-first-profile', 'Tag resolves to an unlisted published profile';
  begin
    perform public.publish_linktag_profile('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 1, 'qa-first-profile', '{}', false);
    raise exception 'Publishing a stale draft should fail';
  exception when serialization_failure then null;
  end;
  begin
    perform public.publish_linktag_profile('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 2, 'qa-second-profile', '{}', false);
    raise exception 'Republishing cannot change the permanent URL';
  exception when invalid_parameter_value then null;
  end;
  assert public.change_linktag_profile_state('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 'listing', true);
  assert public.change_linktag_profile_state('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 'listing', false);
  perform public.publish_linktag_profile('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 2, 'qa-first-profile', '{"version":2,"text":"republished"}', true);
  assert (select not listed from public.published_profiles where slug = 'qa-first-profile'), 'Republishing keeps the current Explore setting';

  assert public.change_linktag_profile_state('aaaaaaaa-0000-4000-8000-000000000001', '10101010-1010-4010-8010-101010101010', 'unpublish', false);
  assert public.resolve_linktag_tag(code) is null, 'Unpublish disables the destination';
  assert (select exists (select 1 from public.published_profiles where slug = 'qa-first-profile' and not active)), 'Unpublish reserves the slug';
end
$$;

reset role;
set local role authenticated;
update public.tags set profile_id = 'aaaaaaaa-0000-4000-8000-000000000002' where code = current_setting('linktag.test.tag');
reset role;
set local role service_role;
do $$
declare code text := current_setting('linktag.test.tag');
begin
  assert public.resolve_linktag_tag(code) = 'qa-second-profile', 'The same printed code opens the new destination';
  update public.tags set enabled = false where tags.code = current_setting('linktag.test.tag');
  assert public.resolve_linktag_tag(code) is null, 'Disabled tags do not resolve';
  update public.tags set enabled = true where tags.code = current_setting('linktag.test.tag');
  assert public.change_linktag_profile_state('aaaaaaaa-0000-4000-8000-000000000002', '10101010-1010-4010-8010-101010101010', 'delete', false);
  assert public.resolve_linktag_tag(code) is null, 'Removing the profile disables assigned tags';
  assert public.change_linktag_profile_state('aaaaaaaa-0000-4000-8000-000000000002', '10101010-1010-4010-8010-101010101010', 'restore', false);
  assert public.resolve_linktag_tag(code) is null, 'Undo restores the draft privately';
end
$$;

reset role;
set local role anon;
do $$
begin
  begin
    perform 1 from public.published_profiles;
    raise exception 'Public reads must go through the application';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.resolve_linktag_tag(current_setting('linktag.test.tag'));
    raise exception 'Public requests must resolve tags through the application';
  exception when insufficient_privilege then null;
  end;
end
$$;
rollback;
