/*
 * File:        supabase/schema.sql
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * This script builds the entire BookByte database (Tier 3 of our architecture) in Supabase.
 * Input: it is run once, top to bottom, in the Supabase SQL Editor on a fresh project.
 * Processing: it creates the tables (profiles, books, orders, order_items, recently_viewed),
 * the user_library view, the search indexes, the Row Level Security (RLS) rules that give
 * regular users and administrators different access, the trigger that creates a profile on
 * sign-up, and the place_order / get_library_stats functions.
 * Output: a database the app can talk to through the functions in lib/data/, plus a public
 * "book-covers" storage bucket that only admins can upload to.
 *
 * Run order:   1) schema.sql   2) seed.sql   3) make yourself an admin (bottom of this file)
 */


/* ===========================================================================
 * 1. EXTENSIONS
 * pg_trgm lets the title/author indexes speed up "contains" searches (ILIKE '%tolkien%').
 * =========================================================================== */
create extension if not exists pg_trgm with schema extensions;


/* ===========================================================================
 * 2. TABLES
 * =========================================================================== */

-- One row per user. Created automatically by a trigger when someone signs up (section 5).
-- "role" decides the access level: 'user' (default) or 'admin'.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'user' check (role in ('user', 'admin')),
  created_at  timestamptz not null default now()
);

-- The store's catalogue.
create table public.books (
  id              bigint generated always as identity primary key,
  title           text not null check (length(trim(title)) > 0),
  author          text not null check (length(trim(author)) > 0),
  genre           text not null check (length(trim(genre)) > 0),
  description     text,
  price           numeric(8, 2) not null check (price >= 0),
  stock           integer not null default 0 check (stock >= 0),
  cover_url       text,
  isbn            text unique,
  page_count      integer check (page_count > 0),
  published_date  date,
  created_at      timestamptz not null default now()
);

-- One row per checkout. Rows are only ever created by place_order() (section 6).
create table public.orders (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  total       numeric(10, 2) not null default 0 check (total >= 0),
  status      text not null default 'completed' check (status in ('completed', 'cancelled')),
  created_at  timestamptz not null default now()
);

-- The books inside each order. unit_price is the price at the time of purchase,
-- so later price changes don't rewrite order history.
-- "on delete restrict": a book that has been ordered can't be deleted (set its stock to 0 instead).
create table public.order_items (
  id          bigint generated always as identity primary key,
  order_id    bigint not null references public.orders (id) on delete cascade,
  book_id     bigint not null references public.books (id) on delete restrict,
  quantity    integer not null check (quantity > 0),
  unit_price  numeric(8, 2) not null check (unit_price >= 0)
);

-- One row per user/book pair; viewed_at is updated each time the user opens the book again.
create table public.recently_viewed (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  book_id    bigint not null references public.books (id) on delete cascade,
  viewed_at  timestamptz not null default now(),
  primary key (user_id, book_id)
);


/* ===========================================================================
 * 3. INDEXES (the "Slow book searches" solution from our Phase 1 outline)
 * =========================================================================== */
create index books_title_trgm_idx   on public.books using gin (title  extensions.gin_trgm_ops);
create index books_author_trgm_idx  on public.books using gin (author extensions.gin_trgm_ops);
create index books_genre_idx        on public.books (genre);

create index orders_user_created_idx        on public.orders (user_id, created_at desc);
create index order_items_order_idx          on public.order_items (order_id);
create index order_items_book_idx           on public.order_items (book_id);
create index recently_viewed_user_time_idx  on public.recently_viewed (user_id, viewed_at desc);


/* ===========================================================================
 * 4. PERSONAL LIBRARY VIEW
 * Every book a user has bought, once per book, built from their orders.
 * security_invoker = true makes the view obey the RLS rules of the tables underneath,
 * so a user only ever sees their own library.
 * =========================================================================== */
create view public.user_library
with (security_invoker = true) as
select
  o.user_id,
  b.id              as book_id,
  b.title,
  b.author,
  b.genre,
  b.cover_url,
  sum(oi.quantity)::integer  as copies,
  min(o.created_at)          as first_purchased_at
from public.orders o
join public.order_items oi on oi.order_id = o.id
join public.books b        on b.id = oi.book_id
where o.status = 'completed'
group by o.user_id, b.id;


/* ===========================================================================
 * 5. HELPER FUNCTIONS AND SIGN-UP TRIGGER
 * =========================================================================== */

-- Returns true if the signed-in user is an admin. Used by the RLS rules below.
-- "security definer" lets it read profiles without being blocked by profiles' own RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Creates a profile (role 'user') for every new sign-up.
-- full_name is read from the sign-up form's metadata: supabase.auth.signUp({ ..., options: { data: { full_name } } })
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


/* ===========================================================================
 * 6. CHECKOUT AND DASHBOARD FUNCTIONS
 * =========================================================================== */

-- Places an order for the signed-in user in ONE transaction:
--   checks stock, locks each book row, lowers stock, creates the order + items, sets the total.
-- If anything fails (empty cart, unknown book, not enough stock) nothing is saved.
-- "for update" row locks mean two people buying the last copy at the same moment can't
-- both succeed (Multiple Request Handling criterion).
-- Input:  p_items = '[{"book_id": 1, "quantity": 2}, ...]'
-- Output: the new order's id.
-- Error codes (read by lib/data/orders.ts): BB401 not signed in, BB400 bad cart,
--                                           BB404 book not found, BB409 not enough stock.
create or replace function public.place_order(p_items jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id   uuid := auth.uid();
  v_order_id  bigint;
  v_total     numeric(10, 2) := 0;
  v_item      record;
  v_book      record;
begin
  if v_user_id is null then
    raise exception 'You must be signed in to place an order.' using errcode = 'BB401';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.' using errcode = 'BB400';
  end if;

  insert into public.orders (user_id) values (v_user_id) returning id into v_order_id;

  -- Same book twice in the cart is combined; ordering by book_id keeps lock order
  -- consistent between simultaneous checkouts, which avoids deadlocks.
  for v_item in
    select (e ->> 'book_id')::bigint as book_id,
           sum((e ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as e
    group by 1
    order by 1
  loop
    if v_item.book_id is null or v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'Each cart item needs a book_id and a quantity above 0.' using errcode = 'BB400';
    end if;

    select id, title, price, stock into v_book
    from public.books
    where id = v_item.book_id
    for update;

    if not found then
      raise exception 'Book % no longer exists.', v_item.book_id using errcode = 'BB404';
    end if;

    if v_book.stock < v_item.quantity then
      raise exception 'Only % left in stock for "%".', v_book.stock, v_book.title using errcode = 'BB409';
    end if;

    update public.books set stock = stock - v_item.quantity where id = v_book.id;

    insert into public.order_items (order_id, book_id, quantity, unit_price)
    values (v_order_id, v_book.id, v_item.quantity, v_book.price);

    v_total := v_total + v_book.price * v_item.quantity;
  end loop;

  update public.orders set total = v_total where id = v_order_id;

  return v_order_id;
exception
  when invalid_text_representation then
    raise exception 'Cart items must use numbers for book_id and quantity.' using errcode = 'BB400';
end;
$$;

-- Dashboard numbers for the signed-in user's personal library.
-- Output: { "total_books": 12, "by_genre": [ { "genre": "Fantasy", "count": 5 }, ... ] }
create or replace function public.get_library_stats()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'total_books', (select count(*) from public.user_library where user_id = auth.uid()),
    'by_genre', coalesce(
      (select jsonb_agg(jsonb_build_object('genre', genre, 'count', n) order by n desc, genre)
       from (select genre, count(*) as n
             from public.user_library
             where user_id = auth.uid()
             group by genre) g),
      '[]'::jsonb)
  );
$$;


/* ===========================================================================
 * 7. PERMISSIONS (what each kind of visitor may touch at all)
 * anon = not signed in, authenticated = signed in. RLS (section 8) then narrows
 * this down row by row.
 * =========================================================================== */
revoke all on public.profiles, public.books, public.orders, public.order_items,
              public.recently_viewed, public.user_library
  from anon, authenticated;

grant select                         on public.books           to anon, authenticated;
grant insert, update, delete         on public.books           to authenticated;  -- RLS: admins only
grant select                         on public.profiles        to authenticated;
grant update (full_name)             on public.profiles        to authenticated;  -- users can never change their own role
grant select                         on public.orders          to authenticated;  -- orders are only created by place_order()
grant select                         on public.order_items     to authenticated;
grant select, insert, update, delete on public.recently_viewed to authenticated;
grant select                         on public.user_library    to authenticated;

revoke execute on function public.place_order(jsonb)    from public, anon;
revoke execute on function public.get_library_stats()   from public, anon;
revoke execute on function public.handle_new_user()     from public, anon, authenticated;
grant  execute on function public.place_order(jsonb)    to authenticated;
grant  execute on function public.get_library_stats()   to authenticated;
grant  execute on function public.is_admin()            to anon, authenticated;


/* ===========================================================================
 * 8. ROW LEVEL SECURITY (regular user vs administrator access)
 * =========================================================================== */
alter table public.profiles        enable row level security;
alter table public.books           enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;
alter table public.recently_viewed enable row level security;

-- Profiles: see/edit your own; admins can see everyone's.
create policy "Profiles: read own, admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Books: anyone (even signed out) can browse; only admins can add, edit or delete.
create policy "Books: anyone can read"
  on public.books for select to anon, authenticated
  using (true);

create policy "Books: admins insert"
  on public.books for insert to authenticated
  with check ((select public.is_admin()));

create policy "Books: admins update"
  on public.books for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Books: admins delete"
  on public.books for delete to authenticated
  using ((select public.is_admin()));

-- Orders: see your own; admins see all. No insert/update/delete policies on purpose:
-- orders are only created through place_order().
create policy "Orders: read own, admins read all"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Order items: read own, admins read all"
  on public.order_items for select to authenticated
  using (
    (select public.is_admin())
    or exists (select 1 from public.orders o
               where o.id = order_id and o.user_id = (select auth.uid()))
  );

-- Recently viewed: each user manages only their own rows.
create policy "Recently viewed: read own"
  on public.recently_viewed for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Recently viewed: insert own"
  on public.recently_viewed for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Recently viewed: update own"
  on public.recently_viewed for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Recently viewed: delete own"
  on public.recently_viewed for delete to authenticated
  using (user_id = (select auth.uid()));


/* ===========================================================================
 * 9. STORAGE: book cover images
 * Public bucket = anyone can view covers by URL. Only admins can upload/replace/delete.
 * =========================================================================== */
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-covers', 'book-covers', true, 2097152,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Covers: anyone can read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'book-covers');

create policy "Covers: admins upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'book-covers' and (select public.is_admin()));

create policy "Covers: admins update"
  on storage.objects for update to authenticated
  using (bucket_id = 'book-covers' and (select public.is_admin()));

create policy "Covers: admins delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'book-covers' and (select public.is_admin()));


/* ===========================================================================
 * 10. MAKE YOURSELF AN ADMIN (run separately, AFTER signing up through the app)
 * Replace the email, then run just this statement in the SQL Editor.
 * =========================================================================== */
-- update public.profiles set role = 'admin' where email = 'webdevproject@email.com';
