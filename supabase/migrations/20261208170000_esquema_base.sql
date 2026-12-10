-- Esquema base de HayCerca: tipos, tablas y restricciones.

create type public.verification_status as enum ('pendiente', 'verificado', 'suspendido');
create type public.stock_status as enum ('disponible', 'agotado', 'sin_confirmar');
create type public.category_kind as enum ('negocio', 'producto');
create type public.owner_role as enum ('dueno', 'empleado');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  kind public.category_kind not null,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (kind, name)
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  category_id uuid not null references public.categories (id) on delete restrict,
  address text check (address is null or char_length(address) <= 300),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  phone text check (phone is null or char_length(phone) <= 30),
  whatsapp text check (whatsapp is null or char_length(whatsapp) <= 30),
  verification public.verification_status not null default 'pendiente',
  last_stock_update_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  presentation text check (presentation is null or char_length(presentation) <= 80),
  category_id uuid not null references public.categories (id) on delete restrict,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index products_name_presentation_key
  on public.products (lower(name), lower(coalesce(presentation, '')));

-- confirmed_at: momento (hora del dispositivo, ya limitada a la del servidor) en que el dueño
-- confirmó el estado. Es la base de la regla de último cambio y de la caducidad de 48 horas.
create table public.business_products (
  business_id uuid not null references public.businesses (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  status public.stock_status not null default 'sin_confirmar',
  confirmed_at timestamptz,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (business_id, product_id)
);

create index business_products_product_idx on public.business_products (product_id);

create table public.owner_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  role public.owner_role not null default 'dueno',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index owner_profiles_business_idx on public.owner_profiles (business_id);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Auditoría de cada cambio de stock enviado por un dueño. op_id lo genera el teléfono y
-- hace que reenviar la misma operación no la duplique.
create table public.stock_changes (
  id bigint generated always as identity primary key,
  op_id uuid not null unique,
  business_id uuid not null references public.businesses (id) on delete restrict,
  product_id uuid not null references public.products (id) on delete restrict,
  user_id uuid references auth.users (id) on delete set null,
  old_status public.stock_status,
  new_status public.stock_status not null,
  device_changed_at timestamptz not null,
  effective_changed_at timestamptz not null,
  received_at timestamptz not null default now(),
  outcome text not null check (outcome in ('aplicado', 'conflicto_descartado'))
);

create index stock_changes_business_received_idx
  on public.stock_changes (business_id, received_at desc);

-- Las categorías de negocios y de productos no se pueden mezclar.
create function public.assert_category_kind()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  expected public.category_kind := tg_argv[0]::public.category_kind;
begin
  if not exists (
    select 1 from public.categories c where c.id = new.category_id and c.kind = expected
  ) then
    raise exception 'La categoría debe ser de tipo %', expected using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger businesses_category_kind
  before insert or update of category_id on public.businesses
  for each row execute function public.assert_category_kind('negocio');

create trigger products_category_kind
  before insert or update of category_id on public.products
  for each row execute function public.assert_category_kind('producto');

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger businesses_set_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();