-- SIBSA CONNECT schema. Run in Supabase SQL editor.
create table roles(name text primary key);
create table departments(name text primary key);
create table permissions(id serial primary key, role text references roles(name), permission text not null, unique(role,permission));
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text not null, email text unique not null, prn text unique, member_id text, role text not null references roles(name), department text references departments(name), phone text, bio text, skills text[], social_links jsonb default '{}', photo_url text, active boolean default true, created_at timestamptz default now());
create view members as select * from profiles;
create table tasks(id uuid primary key default gen_random_uuid(), title text not null, description text, priority text default 'Medium', status text default 'Assigned' check (status in ('Assigned','Not Started','In Progress','Submitted','Under Review','Approved','Rejected','Completed')), deadline date, department text references departments(name), created_by uuid references profiles(id), created_at timestamptz default now());
create table task_assignments(task_id uuid references tasks on delete cascade, user_id uuid references profiles on delete cascade, primary key(task_id,user_id));
create table task_submissions(id uuid primary key default gen_random_uuid(), task_id uuid references tasks on delete cascade, user_id uuid references profiles, comment text, file_path text, feedback text, created_at timestamptz default now());
create table events(id uuid primary key default gen_random_uuid(), title text not null, description text, starts_at timestamptz, venue text, status text default 'Planned', poster_path text, report text, created_by uuid references profiles);
create table event_registrations(event_id uuid references events on delete cascade, user_id uuid references profiles, volunteer boolean default false, primary key(event_id,user_id));
create table announcements(id uuid primary key default gen_random_uuid(), title text not null, body text, kind text default 'Notice', created_by uuid references profiles, created_at timestamptz default now());
create table notifications(id uuid primary key default gen_random_uuid(), user_id uuid references profiles on delete cascade, message text, read boolean default false, created_at timestamptz default now());
create table files(id uuid primary key default gen_random_uuid(), name text, category text, path text, department text, uploaded_by uuid references profiles, created_at timestamptz default now());
create table meetings(id uuid primary key default gen_random_uuid(), title text, agenda text, starts_at timestamptz, created_by uuid references profiles);
create table meeting_minutes(meeting_id uuid primary key references meetings on delete cascade, minutes text);
create table attendance(meeting_id uuid references meetings on delete cascade, user_id uuid references profiles, present boolean default false, primary key(meeting_id,user_id));
create table budgets(id uuid primary key default gen_random_uuid(), title text, amount numeric(12,2), event_id uuid references events);
create table transactions(id uuid primary key default gen_random_uuid(), kind text check (kind in ('income','expense')), amount numeric(12,2) not null, note text, event_id uuid references events, created_by uuid references profiles, created_at timestamptz default now());
create table activity_logs(id uuid primary key default gen_random_uuid(), actor_id uuid references profiles, action text, detail text, created_at timestamptz default now());
create index on profiles(role); create index on profiles(department); create index on tasks(status); create index on task_assignments(user_id); create index on notifications(user_id,read); create index on transactions(created_at);

create function my_role() returns text language sql stable security definer set search_path=public as $$ select role from profiles where id=auth.uid() and active $$;
create function is_admin() returns boolean language sql stable as $$ select coalesce(my_role() in ('President','Vice President'),false) $$;
create function is_head() returns boolean language sql stable as $$ select coalesce(my_role() like '%Head' or is_admin(),false) $$;
create function email_for_login(identifier text) returns text language sql stable security definer set search_path=public as $$ select email from profiles where email=identifier or prn=identifier limit 1 $$;
grant execute on function email_for_login to authenticated;

do $$ declare t text; begin
 foreach t in array array['roles','departments','permissions','profiles','tasks','task_assignments','task_submissions','events','event_registrations','announcements','notifications','files','meetings','meeting_minutes','attendance','budgets','transactions','activity_logs'] loop
  execute format('alter table %I enable row level security',t); end loop; end $$;
-- Read for any signed-in active member
create policy r on roles for select to authenticated using (my_role() is not null);
create policy r on departments for select to authenticated using (my_role() is not null);
create policy r on profiles for select to authenticated using (my_role() is not null);
create policy r on events for select to authenticated using (my_role() is not null);
create policy r on announcements for select to authenticated using (my_role() is not null);
create policy r on meetings for select to authenticated using (my_role() is not null);
create policy r on files for select to authenticated using (my_role() is not null);
-- Writes
create policy w on profiles for update to authenticated using (id=auth.uid() or is_admin()) with check (id=auth.uid() or is_admin());
create policy w on events for all to authenticated using (is_head()) with check (is_head());
create policy w on announcements for all to authenticated using (is_admin()) with check (is_admin());
create policy w on meetings for all to authenticated using (is_head()) with check (is_head());
create policy w on files for insert to authenticated with check (uploaded_by=auth.uid());
create policy t_r on tasks for select to authenticated using (is_head() or exists(select 1 from task_assignments a where a.task_id=id and a.user_id=auth.uid()));
create policy t_w on tasks for insert to authenticated with check (is_head());
drop policy if exists t_u on tasks;
create policy t_u on tasks for update to authenticated
 using (is_head() or exists(select 1 from task_assignments a where a.task_id=id and a.user_id=auth.uid()))
 with check (is_head() or (status in ('In Progress','Submitted') and exists(select 1 from task_assignments a where a.task_id=id and a.user_id=auth.uid())));
create policy ta_r on task_assignments for select to authenticated using (is_head() or user_id=auth.uid());
create policy ta_w on task_assignments for insert to authenticated with check (is_head());
create policy ts on task_submissions for all to authenticated using (user_id=auth.uid() or is_head()) with check (user_id=auth.uid());
create policy er on event_registrations for all to authenticated using (user_id=auth.uid() or is_head()) with check (user_id=auth.uid());
create policy n on notifications for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy att on attendance for all to authenticated using (user_id=auth.uid() or is_head()) with check (is_head());
create policy mm on meeting_minutes for all to authenticated using (is_head()) with check (is_head());
-- Finance: Treasurer + admins only
create policy fin on budgets for all to authenticated using (my_role() in ('Treasurer','President','Vice President')) with check (my_role() in ('Treasurer','President','Vice President'));
create policy fin on transactions for all to authenticated using (my_role() in ('Treasurer','President','Vice President')) with check (my_role() in ('Treasurer','President','Vice President'));
create policy al_r on activity_logs for select to authenticated using (is_admin());

insert into roles values ('President'),('Vice President'),('Treasurer'),('Technical Head'),('Technical Executive'),('Event Management Head'),('Event Executive'),('Cultural Head'),('Sports Head'),('Social Media Head'),('Social Media Executive'),('Videographer'),('Photographer'),('Editor'),('Documentation Head'),('Documentation Executive'),('Discipline Committee Head'),('Discipline Committee Executive'),('Anchor'),('Ladies Representative'),('Volunteer');
insert into departments values ('Technical Department'),('Event Management Department'),('Cultural Department'),('Sports Department'),('Social Media Department'),('Media and Photography Department'),('Documentation Department'),('Discipline Committee'),('Anchoring Team'),('Ladies Representatives'),('Volunteers');
-- Private storage bucket for files; add storage policies for authenticated users.
insert into storage.buckets(id,name,public) values ('sibsa-files','sibsa-files',false) on conflict do nothing;
-- FIRST ADMIN: create a user in Supabase Auth, then:
-- insert into profiles(id,full_name,email,role) values ('<auth-user-uuid>','<Name>','<email>','President');
-- Add official leadership names via the Admin Panel; the Leadership Board document was not attached, so none are invented.


-- Restrict browser-side updates to safe profile fields. Role, active status,
-- email, PRN and member_id must only be changed by trusted administrators.
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, bio, skills, social_links, photo_url)
  on public.profiles to authenticated;

-- Members can update only task status; task content and ownership stay protected.
revoke update on public.tasks from anon, authenticated;
grant update (status) on public.tasks to authenticated;

-- Do not expose account email addresses through an unauthenticated PRN lookup.
revoke execute on function public.email_for_login(text) from anon, public;
grant execute on function public.email_for_login(text) to authenticated;
