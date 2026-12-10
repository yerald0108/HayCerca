-- Seguridad a nivel de fila (RLS) y permisos.

alter table public.categories enable row level security;
alter table public.businesses enable row level security;
alter table public.products enable row level security;
alter table public.business_products enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.admins enable row level security;
alter table public.stock_changes enable row level security;

-- Sin sesión no se escribe nada en ninguna tabla.
revoke insert, update, delete, truncate on all tables in schema public from anon;
revoke truncate on all tables in schema public from authenticated;

-- Catálogo y categorías: lectura pública, escritura solo del administrador.
create policy categories_read on public.categories
  for select to anon, authenticated using (true);
create policy categories_admin_all on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy products_read on public.products
  for select to anon, authenticated using (active);
create policy products_admin_all on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Negocios: el público solo ve los verificados; el dueño ve el suyo, sea cual sea su estado.
create policy businesses_read_public on public.businesses
  for select to anon, authenticated using (verification = 'verificado');
create policy businesses_read_owner on public.businesses
  for select to authenticated
  using (id in (
    select op.business_id from public.owner_profiles op
    where op.user_id = (select auth.uid()) and op.active
  ));
create policy businesses_admin_all on public.businesses
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Stock: lectura de negocios verificados y del propio negocio. Los dueños no escriben aquí:
-- lo hacen con apply_stock_changes. El administrador asigna productos a negocios.
create policy business_products_read_public on public.business_products
  for select to anon, authenticated
  using (exists (
    select 1 from public.businesses b
    where b.id = business_products.business_id and b.verification = 'verificado'
  ));
create policy business_products_read_owner on public.business_products
  for select to authenticated
  using (business_id in (
    select op.business_id from public.owner_profiles op
    where op.user_id = (select auth.uid()) and op.active
  ));
create policy business_products_admin_all on public.business_products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Perfiles de dueño: cada uno ve el suyo; el administrador gestiona todos.
create policy owner_profiles_read_own on public.owner_profiles
  for select to authenticated using (user_id = (select auth.uid()));
create policy owner_profiles_admin_all on public.owner_profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Administradores: cada cuenta solo puede saber si ella misma lo es. Se altera por SQL.
create policy admins_read_own on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Auditoría: el dueño ve la de su negocio; el administrador ve todo. Nadie la escribe a mano.
create policy stock_changes_read_owner on public.stock_changes
  for select to authenticated
  using (business_id in (
    select op.business_id from public.owner_profiles op
    where op.user_id = (select auth.uid()) and op.active
  ));
create policy stock_changes_admin_read on public.stock_changes
  for select to authenticated using (public.is_admin());

revoke insert, update, delete on public.stock_changes from authenticated;
revoke insert, update, delete on public.admins from authenticated;

grant select on public.business_stock to anon, authenticated;