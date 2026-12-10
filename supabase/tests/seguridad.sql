-- Prueba de seguridad de la Fase 1.
-- Se ejecuta contra el proyecto real, pero termina siempre con un error a propósito
-- ("PRUEBAS_OK: n comprobaciones") para que Postgres deshaga todos los datos de prueba.
-- Si alguna comprobación falla, el error empieza por "FALLO:".

do $$
declare
  c_admin  constant uuid := '00000000-0000-4000-8000-0000000000a0';
  c_owner_a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  c_owner_b constant uuid := '00000000-0000-4000-8000-0000000000b1';
  c_owner_off constant uuid := '00000000-0000-4000-8000-0000000000c1';
  c_owner_p constant uuid := '00000000-0000-4000-8000-0000000000d1';
  c_biz_a constant uuid := '00000000-0000-4000-8000-00000000aaaa';
  c_biz_b constant uuid := '00000000-0000-4000-8000-00000000bbbb';
  c_biz_p constant uuid := '00000000-0000-4000-8000-00000000cccc';
  c_op1 constant uuid := '00000000-0000-4000-8000-000000000001';
  c_op2 constant uuid := '00000000-0000-4000-8000-000000000002';
  c_op3 constant uuid := '00000000-0000-4000-8000-000000000003';
  c_op4 constant uuid := '00000000-0000-4000-8000-000000000004';
  c_op5 constant uuid := '00000000-0000-4000-8000-000000000005';
  v_cat_negocio uuid;
  v_cat_producto uuid;
  v_arroz uuid;
  v_aceite uuid;
  v_cerveza uuid;
  v_n integer;
  v_text text;
  v_res jsonb;
  v_checks integer := 0;
begin
  select id into v_cat_negocio from public.categories where kind = 'negocio' limit 1;
  select id into v_cat_producto from public.categories where kind = 'producto' limit 1;
  select id into v_arroz from public.products where name = 'Arroz';
  select id into v_aceite from public.products where name = 'Aceite';
  select id into v_cerveza from public.products where name = 'Cerveza';

  insert into auth.users (id, aud, role, email) values
    (c_admin, 'authenticated', 'authenticated', 'admin@test.local'),
    (c_owner_a, 'authenticated', 'authenticated', 'a@test.local'),
    (c_owner_b, 'authenticated', 'authenticated', 'b@test.local'),
    (c_owner_off, 'authenticated', 'authenticated', 'off@test.local'),
    (c_owner_p, 'authenticated', 'authenticated', 'p@test.local');

  insert into public.admins (user_id) values (c_admin);

  insert into public.businesses (id, name, category_id, latitude, longitude, verification) values
    (c_biz_a, 'Negocio A', v_cat_negocio, 22.97, -82.38, 'verificado'),
    (c_biz_b, 'Negocio B', v_cat_negocio, 22.96, -82.39, 'verificado'),
    (c_biz_p, 'Negocio Pendiente', v_cat_negocio, 22.95, -82.40, 'pendiente');

  insert into public.owner_profiles (user_id, business_id, active) values
    (c_owner_a, c_biz_a, true),
    (c_owner_b, c_biz_b, true),
    (c_owner_off, c_biz_a, false),
    (c_owner_p, c_biz_p, true);

  insert into public.business_products (business_id, product_id) values
    (c_biz_a, v_arroz), (c_biz_a, v_aceite),
    (c_biz_b, v_arroz),
    (c_biz_p, v_arroz);

  -- 1. Visitante (sin sesión)
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;

  select count(*) into v_n from public.businesses where id in (c_biz_a, c_biz_b, c_biz_p);
  if v_n <> 2 then raise exception 'FALLO: el visitante debía ver 2 negocios y vio %', v_n; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.business_stock where business_id = c_biz_p;
  if v_n <> 0 then raise exception 'FALLO: el visitante ve stock de un negocio pendiente'; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.business_stock where business_id in (c_biz_a, c_biz_b);
  if v_n <> 3 then raise exception 'FALLO: el visitante debía ver 3 filas de stock y vio %', v_n; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.owner_profiles;
  if v_n <> 0 then raise exception 'FALLO: el visitante lee perfiles de dueños'; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.stock_changes;
  if v_n <> 0 then raise exception 'FALLO: el visitante lee la auditoría'; end if;
  v_checks := v_checks + 1;

  begin
    insert into public.business_products (business_id, product_id) values (c_biz_b, v_aceite);
    raise exception 'FALLO: el visitante pudo escribir stock';
  exception when insufficient_privilege then null;
  end;
  v_checks := v_checks + 1;

  begin
    perform public.apply_stock_changes('[]'::jsonb);
    raise exception 'FALLO: el visitante pudo llamar a apply_stock_changes';
  exception when insufficient_privilege then null;
  end;
  v_checks := v_checks + 1;

  reset role;

  -- 2. Dueño A
  perform set_config('request.jwt.claims', json_build_object('sub', c_owner_a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  -- El stock de un negocio verificado es público; el de uno pendiente no.
  select count(*) into v_n from public.business_products where business_id = c_biz_b;
  if v_n <> 1 then raise exception 'FALLO: el dueño A debía ver el stock público de B y vio % filas', v_n; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.business_products where business_id = c_biz_p;
  if v_n <> 0 then raise exception 'FALLO: el dueño A ve el stock de un negocio pendiente'; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.business_products where business_id = c_biz_a;
  if v_n <> 2 then raise exception 'FALLO: el dueño A debía ver 2 productos y vio %', v_n; end if;
  v_checks := v_checks + 1;

  update public.business_products set status = 'disponible', confirmed_at = now()
  where business_id = c_biz_a;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALLO: el dueño A escribió directo en business_products'; end if;
  v_checks := v_checks + 1;

  update public.business_products set status = 'disponible', confirmed_at = now()
  where business_id = c_biz_b;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALLO: el dueño A escribió en el stock de B'; end if;
  v_checks := v_checks + 1;

  update public.businesses set verification = 'suspendido' where id = c_biz_a;
  get diagnostics v_n = row_count;
  if v_n <> 0 then raise exception 'FALLO: el dueño A modificó su negocio'; end if;
  v_checks := v_checks + 1;

  begin
    insert into public.products (name, category_id) values ('Producto propio', v_cat_producto);
    raise exception 'FALLO: el dueño A creó un producto';
  exception when insufficient_privilege then null;
  end;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.admins;
  if v_n <> 0 then raise exception 'FALLO: el dueño A ve la lista de administradores'; end if;
  v_checks := v_checks + 1;

  -- Cambio normal: aplicado
  v_res := public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
    'op_id', c_op1, 'product_id', v_arroz, 'status', 'disponible',
    'changed_at', (now() - interval '1 hour'))));
  if v_res -> 0 ->> 'result' <> 'aplicado' then
    raise exception 'FALLO: el cambio normal no se aplicó: %', v_res;
  end if;
  v_checks := v_checks + 1;

  select status::text into v_text from public.business_stock
  where business_id = c_biz_a and product_id = v_arroz;
  if v_text <> 'disponible' then raise exception 'FALLO: el arroz de A no quedó disponible (%)', v_text; end if;
  v_checks := v_checks + 1;

  -- Reenvío de la misma operación: sin duplicar
  v_res := public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
    'op_id', c_op1, 'product_id', v_arroz, 'status', 'disponible',
    'changed_at', (now() - interval '1 hour'))));
  if v_res -> 0 ->> 'result' <> 'duplicado' then
    raise exception 'FALLO: reenviar la operación no se detectó como duplicado: %', v_res;
  end if;
  v_checks := v_checks + 1;

  -- Cambio más viejo que el guardado: conflicto, no gana
  v_res := public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
    'op_id', c_op2, 'product_id', v_arroz, 'status', 'agotado',
    'changed_at', (now() - interval '3 hours'))));
  if v_res -> 0 ->> 'result' <> 'conflicto_descartado' then
    raise exception 'FALLO: un cambio viejo no fue descartado: %', v_res;
  end if;
  v_checks := v_checks + 1;

  select status::text into v_text from public.business_stock
  where business_id = c_biz_a and product_id = v_arroz;
  if v_text <> 'disponible' then raise exception 'FALLO: un cambio viejo pisó al nuevo (%)', v_text; end if;
  v_checks := v_checks + 1;

  -- Hora del dispositivo en el futuro: se limita a la del servidor y gana por ser más nueva
  v_res := public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
    'op_id', c_op3, 'product_id', v_arroz, 'status', 'agotado',
    'changed_at', (now() + interval '10 days'))));
  if v_res -> 0 ->> 'result' <> 'aplicado' then
    raise exception 'FALLO: el cambio con fecha futura no se aplicó: %', v_res;
  end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.stock_changes
  where op_id = c_op3 and effective_changed_at <= now();
  if v_n <> 1 then raise exception 'FALLO: la fecha futura no se limitó a la del servidor'; end if;
  v_checks := v_checks + 1;

  -- Producto que no vende el negocio
  v_res := public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
    'op_id', c_op4, 'product_id', v_cerveza, 'status', 'disponible',
    'changed_at', now())));
  if v_res -> 0 ->> 'result' <> 'producto_no_asignado' then
    raise exception 'FALLO: un producto no asignado fue aceptado: %', v_res;
  end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.stock_changes;
  if v_n <> 3 then raise exception 'FALLO: la auditoría de A debía tener 3 filas y tiene %', v_n; end if;
  v_checks := v_checks + 1;

  reset role;

  -- El negocio B no fue tocado por el dueño A
  select status::text into v_text from public.business_products
  where business_id = c_biz_b and product_id = v_arroz;
  if v_text <> 'sin_confirmar' then raise exception 'FALLO: el dueño A cambió el stock de B (%)', v_text; end if;
  v_checks := v_checks + 1;

  -- 3. Caducidad de 48 horas
  update public.business_products
  set status = 'disponible', confirmed_at = now() - interval '49 hours'
  where business_id = c_biz_a and product_id = v_aceite;

  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  set local role anon;
  select status::text into v_text from public.business_stock
  where business_id = c_biz_a and product_id = v_aceite;
  if v_text <> 'sin_confirmar' then raise exception 'FALLO: a las 49 h el estado debía ser sin_confirmar (%)', v_text; end if;
  v_checks := v_checks + 1;
  reset role;

  update public.business_products set confirmed_at = now() - interval '47 hours'
  where business_id = c_biz_a and product_id = v_aceite;

  set local role anon;
  select status::text into v_text from public.business_stock
  where business_id = c_biz_a and product_id = v_aceite;
  if v_text <> 'disponible' then raise exception 'FALLO: a las 47 h el estado debía seguir disponible (%)', v_text; end if;
  v_checks := v_checks + 1;
  reset role;

  -- 4. Dueño B no ve la auditoría de A
  perform set_config('request.jwt.claims', json_build_object('sub', c_owner_b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into v_n from public.stock_changes;
  if v_n <> 0 then raise exception 'FALLO: el dueño B ve la auditoría de A'; end if;
  v_checks := v_checks + 1;
  reset role;

  -- 5. Cuenta desactivada
  perform set_config('request.jwt.claims', json_build_object('sub', c_owner_off, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
      'op_id', c_op5, 'product_id', v_arroz, 'status', 'disponible', 'changed_at', now())));
    raise exception 'FALLO: una cuenta desactivada pudo sincronizar';
  exception when insufficient_privilege then
    if sqlerrm <> 'cuenta_inactiva' then raise exception 'FALLO: error inesperado %', sqlerrm; end if;
  end;
  v_checks := v_checks + 1;

  reset role;

  -- 6. Dueño de un negocio pendiente
  perform set_config('request.jwt.claims', json_build_object('sub', c_owner_p, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    perform public.apply_stock_changes(jsonb_build_array(jsonb_build_object(
      'op_id', c_op5, 'product_id', v_arroz, 'status', 'disponible', 'changed_at', now())));
    raise exception 'FALLO: un negocio pendiente pudo sincronizar';
  exception when insufficient_privilege then
    if sqlerrm <> 'cuenta_inactiva' then raise exception 'FALLO: error inesperado %', sqlerrm; end if;
  end;
  v_checks := v_checks + 1;
  reset role;

  -- 7. Administrador
  perform set_config('request.jwt.claims', json_build_object('sub', c_admin, 'role', 'authenticated')::text, true);
  set local role authenticated;

  if not private.is_admin() then raise exception 'FALLO: el administrador no se reconoce'; end if;
  v_checks := v_checks + 1;

  update public.businesses set verification = 'verificado' where id = c_biz_p;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'FALLO: el administrador no pudo verificar un negocio'; end if;
  v_checks := v_checks + 1;

  insert into public.business_products (business_id, product_id) values (c_biz_b, v_aceite);
  v_checks := v_checks + 1;

  select count(*) into v_n from public.stock_changes;
  if v_n <> 3 then raise exception 'FALLO: el administrador debía ver 3 filas de auditoría y vio %', v_n; end if;
  v_checks := v_checks + 1;

  select count(*) into v_n from public.owner_profiles;
  if v_n <> 4 then raise exception 'FALLO: el administrador debía ver 4 perfiles y vio %', v_n; end if;
  v_checks := v_checks + 1;

  begin
    update public.stock_changes set outcome = 'aplicado';
    get diagnostics v_n = row_count;
    if v_n <> 0 then raise exception 'FALLO: el administrador pudo reescribir la auditoría'; end if;
  exception when insufficient_privilege then null;
  end;
  v_checks := v_checks + 1;

  reset role;

  -- 8. Las categorías de negocio y de producto no se mezclan
  begin
    insert into public.businesses (name, category_id, latitude, longitude)
    values ('Mal categorizado', v_cat_producto, 22.9, -82.3);
    raise exception 'FALLO: se aceptó un negocio con categoría de producto';
  exception when check_violation then null;
  end;
  v_checks := v_checks + 1;

  raise exception 'PRUEBAS_OK: % comprobaciones', v_checks;
end;
$$;