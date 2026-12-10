-- Catálogo inicial del piloto. El administrador ajusta nombres y presentaciones desde el panel.

insert into public.categories (kind, name, sort_order) values
  ('negocio', 'Restaurante o cafetería', 1),
  ('negocio', 'Tienda de abarrotes', 2),
  ('negocio', 'Bar', 3),
  ('producto', 'Alimentos', 1),
  ('producto', 'Bebidas', 2),
  ('producto', 'Tabaco', 3);

insert into public.products (name, category_id, sort_order)
select p.name, c.id, p.sort_order
from (values
  ('Arroz', 'Alimentos', 1),
  ('Aceite', 'Alimentos', 2),
  ('Cerveza', 'Bebidas', 3),
  ('Nutella', 'Alimentos', 4),
  ('Galletas María', 'Alimentos', 5),
  ('Galletas de soda', 'Alimentos', 6),
  ('Cigarros', 'Tabaco', 7)
) as p (name, category_name, sort_order)
join public.categories c on c.kind = 'producto' and c.name = p.category_name;