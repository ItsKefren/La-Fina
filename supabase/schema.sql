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
    display_order integer not null default 0 check (display_order >= 0),
    is_available boolean not null default true,
    is_featured boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.store_promotions (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(name) between 1 and 100),
    description text not null check (char_length(description) <= 500),
    image_url text,
    prices integer[] not null check (
        cardinality(prices) > 0
        and array_position(prices, null) is null
        and 0 < all(prices)
    ),
    price_labels text[] not null default '{}'
        check (cardinality(price_labels) = 0 or cardinality(price_labels) = cardinality(prices)),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.store_reviews (
    id uuid primary key default gen_random_uuid(),
    display_name text,
    is_anonymous boolean not null default false,
    rating smallint not null check (rating between 1 and 5),
    review_text text not null check (char_length(trim(review_text)) between 5 and 600),
    is_approved boolean not null default false,
    created_at timestamptz not null default now(),
    check (
        (is_anonymous and display_name is null)
        or (not is_anonymous and display_name is not null and char_length(trim(display_name)) between 1 and 60)
    )
);

alter table public.store_reviews
    drop constraint if exists store_reviews_no_profanity_check;

alter table public.store_reviews
    add constraint store_reviews_no_profanity_check
    check (
        review_text !~* '(^|[^[:alnum:]])(hijue[[:space:][:punct:]]*put[ao]s?|hijo[[:space:]]+de[[:space:]]+put[ao]s?|mal[[:space:][:punct:]]*parid[oa]s?|mal[[:space:][:punct:]]*pario|h[[:space:][:punct:]]*p|h[[:space:][:punct:]]*d[[:space:][:punct:]]*p|put[ao]s?|gonorrea|maric[ao]s?|idiot[ao]s?|imb[eé]cil(es)?|est[uú]pid[oa]s?|pendej[oa]s?|babos[oa]s?|bobot[ao]s?|malnacid[oa]s?|mierd[ae]|care[[:space:][:punct:]]*chimba|care[[:space:][:punct:]]*verga|verga|fuck(er)?|shit)([^[:alnum:]]|$)'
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

create or replace function public.set_store_product_position()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    if new.display_order < 1 then
        select coalesce(max(display_order), 0) + 1
        into new.display_order
        from public.store_products;
    end if;
    return new;
end;
$$;

revoke all on function public.set_store_product_position() from public, anon, authenticated;

drop trigger if exists set_store_product_position on public.store_products;
create trigger set_store_product_position
    before insert on public.store_products
    for each row execute function public.set_store_product_position();

create or replace function public.move_store_product(p_product_id uuid, p_position integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    product_count integer;
begin
    if not public.is_admin() then
        raise exception 'Only administrators can change product positions' using errcode = '42501';
    end if;

    lock table public.store_products in share row exclusive mode;

    select count(*) into product_count from public.store_products;
    if not exists (select 1 from public.store_products where id = p_product_id) then
        raise exception 'Product not found';
    end if;
    if p_position is null or p_position < 1 or p_position > product_count then
        raise exception 'Position must be between 1 and %', product_count;
    end if;

    with remaining_products as (
        select id,
            row_number() over (order by display_order, created_at, id) as old_position
        from public.store_products
        where id <> p_product_id
    ),
    ordered_products as (
        select id,
            (old_position + case when old_position >= p_position then 1 else 0 end)::integer as new_position
        from remaining_products
        union all
        select p_product_id, p_position
    )
    update public.store_products as product
    set display_order = ordered_products.new_position,
        updated_at = now()
    from ordered_products
    where product.id = ordered_products.id;
end;
$$;

create or replace function public.delete_store_product(p_product_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
    if not public.is_admin() then
        raise exception 'Only administrators can delete products' using errcode = '42501';
    end if;

    lock table public.store_products in share row exclusive mode;

    delete from public.store_products where id = p_product_id;
    if not found then
        raise exception 'Product not found';
    end if;

    with ranked_products as (
        select id, row_number() over (order by display_order, created_at, id) as position
        from public.store_products
    )
    update public.store_products as product
    set display_order = ranked_products.position::integer
    from ranked_products
    where product.id = ranked_products.id;
end;
$$;

revoke all on function public.move_store_product(uuid, integer) from public, anon;
revoke all on function public.delete_store_product(uuid) from public, anon;
grant execute on function public.move_store_product(uuid, integer) to authenticated;
grant execute on function public.delete_store_product(uuid) to authenticated;

alter table public.admin_users enable row level security;
alter table public.store_categories enable row level security;
alter table public.store_products enable row level security;
alter table public.store_promotions enable row level security;
alter table public.store_reviews enable row level security;
alter table public.site_content enable row level security;

grant select on public.admin_users to authenticated;
grant select on public.store_categories to anon, authenticated;
grant insert, update, delete on public.store_categories to authenticated;
grant select on public.store_products, public.store_promotions, public.store_reviews, public.site_content to anon, authenticated;
grant insert, update, delete on public.store_products, public.site_content to authenticated;
grant insert, update, delete on public.store_promotions to authenticated;
grant insert on public.store_reviews to anon, authenticated;
grant insert, update, delete on public.store_reviews to authenticated;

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

drop policy if exists "Admins can read all store promotions" on public.store_promotions;
create policy "Admins can read all store promotions"
    on public.store_promotions for select to authenticated
    using ((select public.is_admin()));

drop policy if exists "Active store promotions are public" on public.store_promotions;
create policy "Active store promotions are public"
    on public.store_promotions for select to anon, authenticated
    using (is_active);

drop policy if exists "Admins can insert store promotions" on public.store_promotions;
create policy "Admins can insert store promotions"
    on public.store_promotions for insert to authenticated
    with check ((select public.is_admin()));

drop policy if exists "Admins can update store promotions" on public.store_promotions;
create policy "Admins can update store promotions"
    on public.store_promotions for update to authenticated
    using ((select public.is_admin()))
    with check ((select public.is_admin()));

drop policy if exists "Admins can delete store promotions" on public.store_promotions;
create policy "Admins can delete store promotions"
    on public.store_promotions for delete to authenticated
    using ((select public.is_admin()));

drop policy if exists "Approved store reviews are public" on public.store_reviews;
create policy "Approved store reviews are public"
    on public.store_reviews for select to anon, authenticated
    using (is_approved);

drop policy if exists "Admins can read all store reviews" on public.store_reviews;
create policy "Admins can read all store reviews"
    on public.store_reviews for select to authenticated
    using ((select public.is_admin()));

drop policy if exists "Visitors can submit pending reviews" on public.store_reviews;
create policy "Visitors can submit pending reviews"
    on public.store_reviews for insert to anon, authenticated
    with check (not is_approved);

drop policy if exists "Admins can insert store reviews" on public.store_reviews;
create policy "Admins can insert store reviews"
    on public.store_reviews for insert to authenticated
    with check ((select public.is_admin()));

drop policy if exists "Admins can update store reviews" on public.store_reviews;
create policy "Admins can update store reviews"
    on public.store_reviews for update to authenticated
    using ((select public.is_admin()))
    with check ((select public.is_admin()));

drop policy if exists "Admins can delete store reviews" on public.store_reviews;
create policy "Admins can delete store reviews"
    on public.store_reviews for delete to authenticated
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
