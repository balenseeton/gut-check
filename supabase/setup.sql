create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) > 0),
  category text not null default 'Fruits' check (category = 'Fruits'),
  fodmap smallint not null check (fodmap between 1 and 5),
  digestive_load smallint not null check (digestive_load between 1 and 5),
  health_impact smallint not null check (health_impact between 1 and 5),
  safe_limit text not null,
  notes text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index if not exists foods_name_case_insensitive_uidx
  on public.foods (lower(name));

alter table public.foods enable row level security;

drop policy if exists "Foods are readable by everyone" on public.foods;
create policy "Foods are readable by everyone"
  on public.foods for select
  to anon, authenticated
  using (true);

drop policy if exists "Signed-in users can add their own foods" on public.foods;
create policy "Signed-in users can add their own foods"
  on public.foods for insert
  to authenticated
  with check ((select auth.uid()) = created_by);

drop policy if exists "Users can delete their own foods" on public.foods;
create policy "Users can delete their own foods"
  on public.foods for delete
  to authenticated
  using ((select auth.uid()) = created_by);

grant select on public.foods to anon, authenticated;
grant insert, delete on public.foods to authenticated;

insert into public.foods
  (name, category, fodmap, digestive_load, health_impact, safe_limit, notes)
values
  ('Apple', 'Fruits', 5, 3, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'High in excess fructose and sorbitol.'),
  ('Banana', 'Fruits', 1, 1, 1, '1 medium, firm banana', 'Ripeness can affect FODMAP content; very ripe bananas may be less well tolerated.'),
  ('Orange', 'Fruits', 1, 1, 1, '1 medium orange', ''),
  ('Strawberry', 'Fruits', 1, 2, 1, 'About 1 cup (150 g)', ''),
  ('Grape', 'Fruits', 1, 1, 1, 'About 1 cup (150 g)', ''),
  ('Watermelon', 'Fruits', 5, 2, 2, 'Avoid during low-FODMAP elimination; test only a small portion', 'Higher portions contain excess fructose and mannitol.'),
  ('Mango', 'Fruits', 5, 2, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'High in excess fructose.'),
  ('Pineapple', 'Fruits', 1, 2, 1, 'About 1 cup (140 g)', 'Acidity may bother some people.'),
  ('Peach', 'Fruits', 5, 2, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'Fresh peach is high in sorbitol.'),
  ('Cherry', 'Fruits', 5, 2, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'High in sorbitol.'),
  ('Blueberry', 'Fruits', 2, 2, 1, 'About 1/2 cup (75 g)', 'Keep to the listed portion; larger servings may stack FODMAPs.'),
  ('Raspberry', 'Fruits', 1, 3, 1, 'About 1/2 cup (60 g)', 'Seeds may bother some people during a flare.'),
  ('Blackberry', 'Fruits', 5, 3, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'High in sorbitol; seeds may also bother some people.'),
  ('Pear', 'Fruits', 5, 3, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'High in excess fructose and sorbitol.'),
  ('Lemon', 'Fruits', 1, 1, 1, 'Juice or zest from 1 lemon', 'Acidity may bother some people.'),
  ('Lime', 'Fruits', 1, 1, 1, 'Juice or zest from 1 lime', 'Acidity may bother some people.'),
  ('Kiwi', 'Fruits', 1, 2, 1, '1-2 kiwis', ''),
  ('Avocado', 'Fruits', 3, 3, 1, 'About 1/8 avocado (30 g)', 'Larger portions contain more polyols and fat.'),
  ('Plum', 'Fruits', 5, 2, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'High in sorbitol.'),
  ('Apricot', 'Fruits', 5, 2, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'Fresh and dried apricots can be high in sorbitol.'),
  ('Cantaloupe', 'Fruits', 1, 1, 1, 'About 1 cup (150 g)', ''),
  ('Honeydew melon', 'Fruits', 2, 1, 1, 'About 1/2 cup (90 g)', 'Keep to the listed portion; tolerance varies.'),
  ('Papaya', 'Fruits', 1, 1, 1, 'About 1 cup (140 g)', ''),
  ('Pomegranate', 'Fruits', 2, 3, 1, 'About 1/4 cup arils (45 g)', 'Seeds may bother some people during a flare.'),
  ('Fig', 'Fruits', 5, 3, 1, 'Avoid during low-FODMAP elimination; test only a small portion', 'Dried figs are especially concentrated in FODMAPs.'),
  ('Coconut', 'Fruits', 2, 3, 2, 'About 1/4 cup fresh or shredded coconut', 'Large portions may be harder to tolerate.'),
  ('Grapefruit', 'Fruits', 1, 1, 1, 'About 1/2 medium grapefruit', 'Can interact with some medications; check with a pharmacist if relevant.'),
  ('Tangerine', 'Fruits', 1, 1, 1, '1-2 small tangerines', ''),
  ('Dragon fruit', 'Fruits', 1, 2, 1, 'About 1 medium fruit (150 g)', ''),
  ('Guava', 'Fruits', 2, 3, 1, 'About 1 small guava (80 g)', 'Seeds may bother some people during a flare.')
on conflict do nothing;
