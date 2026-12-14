create table if not exists public.store_products (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) between 1 and 100),
    description text not null check (char_length(description) <= 500),
    category text not null check (category in ('panes-dulces', 'panes-salados', 'dulces-pasteles')),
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

alter table public.store_products enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.store_products to anon, authenticated;
grant insert, update, delete on public.store_products to authenticated;
grant execute on function public.is_admin() to authenticated;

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

notify pgrst, 'reload schema';
