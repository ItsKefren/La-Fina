create table if not exists public.admin_users (
    user_id uuid primary key references auth.users (id) on delete cascade,
    created_at timestamptz not null default now()
);

create table if not exists public.store_categories (
    slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text not null unique check (char_length(name) between 1 and 60),
    created_at timestamptz not null default now()
);

insert into public.store_categories (slug, name)
values
    ('panes-dulces', 'Panes Dulces'),
    ('panes-salados', 'Panes Salados'),
    ('dulces-pasteles', 'Dulces y pasteles')
on conflict (slug) do nothing;

create table if not exists public.store_products (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) between 1 and 100),
    description text not null check (char_length(description) <= 500),
    category text not null references public.store_categories (slug) on update cascade on delete restrict,
    image_url text,
    prices integer[] not null check (
        cardinality(prices) > 0
        and array_position(prices, null) is null
        and 0 < all(prices)
    ),
    price_labels text[] not null default '{}'
        check (cardinality(price_labels) = 0 or cardinality(price_labels) = cardinality(prices)),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.site_content (
    key text primary key,
    label text not null,
    value text not null check (char_length(value) <= 1000),
    updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.admin_users
        where user_id = auth.uid()
    );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.store_categories enable row level security;
alter table public.store_products enable row level security;
alter table public.site_content enable row level security;

grant select on public.admin_users to authenticated;
grant select on public.store_categories to anon, authenticated;
grant insert, update, delete on public.store_categories to authenticated;
grant select on public.store_products, public.site_content to anon, authenticated;
grant insert, update, delete on public.store_products, public.site_content to authenticated;

drop policy if exists "Admins can read their own role" on public.admin_users;
create policy "Admins can read their own role"
    on public.admin_users for select to authenticated
    using ((select auth.uid()) = user_id);

drop policy if exists "Store categories are public" on public.store_categories;
create policy "Store categories are public"
    on public.store_categories for select to anon, authenticated
    using (true);

drop policy if exists "Admins can insert store categories" on public.store_categories;
create policy "Admins can insert store categories"
    on public.store_categories for insert to authenticated
    with check ((select public.is_admin()));

drop policy if exists "Admins can update store categories" on public.store_categories;
create policy "Admins can update store categories"
    on public.store_categories for update to authenticated
    using ((select public.is_admin()))
    with check ((select public.is_admin()));

drop policy if exists "Admins can delete store categories" on public.store_categories;
create policy "Admins can delete store categories"
    on public.store_categories for delete to authenticated
    using ((select public.is_admin()));

drop policy if exists "Store products are public" on public.store_products;
create policy "Store products are public"
    on public.store_products for select to anon, authenticated
    using (true);

drop policy if exists "Admins can insert store products" on public.store_products;
create policy "Admins can insert store products"
    on public.store_products for insert to authenticated
    with check ((select public.is_admin()));

drop policy if exists "Admins can update store products" on public.store_products;
create policy "Admins can update store products"
    on public.store_products for update to authenticated
    using ((select public.is_admin()))
    with check ((select public.is_admin()));

drop policy if exists "Admins can delete store products" on public.store_products;
create policy "Admins can delete store products"
    on public.store_products for delete to authenticated
    using ((select public.is_admin()));

drop policy if exists "Site content is public" on public.site_content;
create policy "Site content is public"
    on public.site_content for select to anon, authenticated
    using (true);

drop policy if exists "Admins can insert site content" on public.site_content;
create policy "Admins can insert site content"
    on public.site_content for insert to authenticated
    with check ((select public.is_admin()));

drop policy if exists "Admins can update site content" on public.site_content;
create policy "Admins can update site content"
    on public.site_content for update to authenticated
    using ((select public.is_admin()))
    with check ((select public.is_admin()));

drop policy if exists "Admins can delete site content" on public.site_content;
create policy "Admins can delete site content"
    on public.site_content for delete to authenticated
    using ((select public.is_admin()));

notify pgrst, 'reload schema';
