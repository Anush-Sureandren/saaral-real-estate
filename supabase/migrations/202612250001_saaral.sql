begin;
create table public.profiles(id uuid primary key references auth.users on delete cascade, role text not null check(role in ('admin','staff')));
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
create policy own on public.profiles for select to authenticated using(id=(select auth.uid()));
create table public.properties(
 id uuid primary key default gen_random_uuid(),slug text unique not null check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(length(trim(title))>0),kind text not null check(kind in ('lands','villas')),
 description text not null,location text not null,address text,price numeric not null check(price>0),rate numeric check(rate>0),
 land_area numeric not null check(land_area>0),built_area numeric check(built_area>0),bedrooms int check(bedrooms>0),bathrooms int check(bathrooms>0),
 approval text,documents text,landmarks text,latitude numeric check(latitude between -90 and 90),longitude numeric check(longitude between -180 and 180),
 featured boolean not null default false,published boolean not null default false,status text not null check(status in ('available','reserved','sold','archived')),
 created_at timestamptz default now(),updated_at timestamptz default now(),
 check(kind='lands' or (built_area is not null and bedrooms is not null and bathrooms is not null)),check(not published or status!='archived'));
create index catalogue on public.properties(kind,price,location) where published;
create table public.images(path text primary key, property_id uuid not null references public.properties on delete cascade, position integer not null check(position>=0),plan boolean default false);
create index gallery on public.images(property_id,position);
create table public.amenities(property_id uuid references public.properties on delete cascade,name text,primary key(property_id,name));
create table public.settings(id int primary key check(id=1),phone text,email text,address text,whatsapp text);
create table public.testimonials(id uuid primary key default gen_random_uuid(),author text not null,quote text not null,published boolean default false);
create table public.visits(id uuid primary key default gen_random_uuid(),created_at timestamptz default now(),property_id uuid references public.properties on delete set null,
 name text not null check(length(trim(name)) between 2 and 100),phone text not null check(phone ~ '^[+]?[0-9]{7,15}$'),email varchar(200),message varchar(1500),preferred date not null,
 status text not null default 'new' check(status in ('new','contacted','scheduled','closed')));
create index visits_queue on public.visits(status,created_at);
create index visits_listing on public.visits(property_id);
revoke all on public.visits from anon;
grant insert(name,phone,email,message,property_id,preferred) on public.visits to anon;
create policy request on public.visits for insert to anon with check(status='new' and (property_id is null or exists(select 1 from public.properties p where p.id=property_id and published)) and preferred >= (now() at time zone 'Asia/Kolkata')::date);
create table public.enquiries(id uuid primary key default gen_random_uuid(),created_at timestamptz default now(),property_id uuid references public.properties on delete set null,
 name text not null check(length(trim(name)) between 2 and 100),phone text not null check(phone ~ '^[+]?[0-9]{7,15}$'),email varchar(200),message varchar(1500),
 status text not null default 'new' check(status in ('new','contacted','scheduled','closed')));
create index enquiries_queue on public.enquiries(status,created_at);
create index enquiries_listing on public.enquiries(property_id);
revoke all on public.enquiries from anon;
grant insert(name,phone,email,message,property_id) on public.enquiries to anon;
create policy request on public.enquiries for insert to anon with check(status='new' and (property_id is null or exists(select 1 from public.properties p where p.id=property_id and published)));
do $$
declare t text;
begin
foreach t in array array['properties','images','amenities','settings','testimonials','visits','enquiries'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from authenticated',t);
 execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 execute format('create policy manage on public.%I for all to authenticated using (exists(select 1 from public.profiles where role=''admin'' and id=(select auth.uid()))) with check (exists(select 1 from public.profiles where role=''admin'' and id=(select auth.uid())))',t);
 if t not in ('visits','enquiries') then
 execute format('revoke all on public.%I from anon',t);
 execute format('grant select on public.%I to anon',t);
 end if;
end loop;
end $$;
create policy visible on public.properties for select to anon,authenticated using(published);
create policy visible on public.images for select to anon,authenticated using(exists(select 1 from public.properties where id=property_id and published));
create policy visible on public.amenities for select to anon,authenticated using(exists(select 1 from public.properties where id=property_id and published));
create policy visible on public.testimonials for select to anon,authenticated using(published);
create policy visible on public.settings for select to anon,authenticated using(true);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('estate','estate',false,5242880,array['image/webp']);
create policy estate_read on storage.objects for select to anon,authenticated using(bucket_id='estate' and exists(select 1 from public.images where path=storage.objects.name));
create policy estate_manage on storage.objects for all to authenticated using(bucket_id='estate' and exists(select 1 from public.profiles where role='admin' and id=(select auth.uid()))) with check(bucket_id='estate' and exists(select 1 from public.profiles where role='admin' and id=(select auth.uid())));
create function public.save_listing(payload jsonb,features text[],photos jsonb) returns void language plpgsql security invoker set search_path='' as $$
declare r public.properties;
begin
r:=jsonb_populate_record(null::public.properties,payload);
r.created_at:=now();r.updated_at:=now();
insert into public.properties select r.* on conflict(id) do update set
slug=excluded.slug,
title=excluded.title,
kind=excluded.kind,
description=excluded.description,
location=excluded.location,
address=excluded.address,
price=excluded.price,
rate=excluded.rate,
land_area=excluded.land_area,
built_area=excluded.built_area,
bedrooms=excluded.bedrooms,
bathrooms=excluded.bathrooms,
approval=excluded.approval,
documents=excluded.documents,
landmarks=excluded.landmarks,
latitude=excluded.latitude,
longitude=excluded.longitude,
featured=excluded.featured,
published=excluded.published,
status=excluded.status,
updated_at=excluded.updated_at;
delete from public.amenities where property_id=r.id;
insert into public.amenities select distinct r.id,unnest(features);
delete from public.images where property_id=r.id;
insert into public.images select path,r.id,position,plan from jsonb_to_recordset(photos) as i(path text,position int,plan boolean);
end $$;
revoke execute on function public.save_listing(jsonb,text[],jsonb) from public,anon;
grant execute on function public.save_listing(jsonb,text[],jsonb) to authenticated;
commit;
