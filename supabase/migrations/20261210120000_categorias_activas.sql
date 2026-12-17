-- Las categorías no se borran: se desactivan, igual que los productos y los negocios.

alter table public.categories
  add column active boolean not null default true;