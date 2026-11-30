-- Receipt storage for a new Supabase project or the local grader demo.

create table public."Profiles" (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  phone_number text
);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references auth.users(id) on delete cascade,
  merchant_name text not null,
  purchase_date date not null,
  category text not null,
  subtotal numeric(12,2) not null,
  sales_tax numeric(12,2) not null,
  total numeric(12,2) not null,
  payment_method text,
  notes text,
  image_url text,
  ai_processed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public."Profiles" enable row level security;
alter table public.receipts enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update on public."Profiles" to authenticated;
grant select, insert, update, delete on public.receipts to authenticated;

create policy "Manage own profile" on public."Profiles"
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Manage own receipts" on public.receipts
  for all to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

-- The app saves the public URL of each attachment. Use sample photos for demos.
insert into storage.buckets (id, name, public)
values ('receipt-images', 'receipt-images', true);

create policy "Upload receipt images in own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'receipt-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
