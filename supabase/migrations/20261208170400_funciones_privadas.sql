-- Las funciones auxiliares de las políticas pasan a un esquema que la API pública no expone,
-- para que nadie pueda llamarlas directamente. apply_stock_changes sigue siendo pública a
-- propósito: es la única vía por la que un dueño cambia el stock, y ella misma comprueba la cuenta.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.is_admin() set schema private;
alter function public.current_owner_business() set schema private;

create or replace function public.apply_stock_changes(p_changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_business uuid;
  v_item jsonb;
  v_op uuid;
  v_product uuid;
  v_status public.stock_status;
  v_device_at timestamptz;
  v_effective timestamptz;
  v_current public.business_products%rowtype;
  v_outcome text;
  v_results jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'no_autenticado' using errcode = '42501';
  end if;

  v_business := private.current_owner_business();
  if v_business is null then
    raise exception 'cuenta_inactiva' using errcode = '42501';
  end if;

  if jsonb_typeof(p_changes) is distinct from 'array' then
    raise exception 'formato_invalido' using errcode = '22023';
  end if;
  if jsonb_array_length(p_changes) > 200 then
    raise exception 'demasiadas_operaciones' using errcode = '22023';
  end if;

  -- Un solo lote a la vez por negocio: evita carreras entre teléfonos.
  perform pg_advisory_xact_lock(hashtextextended(v_business::text, 0));

  for v_item in select * from jsonb_array_elements(p_changes) loop
    v_op := (v_item ->> 'op_id')::uuid;
    v_product := (v_item ->> 'product_id')::uuid;
    v_status := (v_item ->> 'status')::public.stock_status;
    v_device_at := (v_item ->> 'changed_at')::timestamptz;

    if exists (select 1 from public.stock_changes sc where sc.op_id = v_op) then
      v_results := v_results || jsonb_build_object('op_id', v_op, 'result', 'duplicado');
      continue;
    end if;

    select * into v_current
    from public.business_products bp
    where bp.business_id = v_business and bp.product_id = v_product
    for update;

    if not found then
      v_results := v_results || jsonb_build_object('op_id', v_op, 'result', 'producto_no_asignado');
      continue;
    end if;

    v_effective := least(v_device_at, now());

    if v_current.confirmed_at is null or v_effective > v_current.confirmed_at then
      update public.business_products
      set status = v_status,
          confirmed_at = v_effective,
          updated_by = v_uid,
          updated_at = now()
      where business_id = v_business and product_id = v_product;

      update public.businesses
      set last_stock_update_at = greatest(coalesce(last_stock_update_at, v_effective), v_effective)
      where id = v_business;

      v_outcome := 'aplicado';
    else
      v_outcome := 'conflicto_descartado';
    end if;

    insert into public.stock_changes (
      op_id, business_id, product_id, user_id, old_status, new_status,
      device_changed_at, effective_changed_at, outcome
    ) values (
      v_op, v_business, v_product, v_uid, v_current.status, v_status,
      v_device_at, v_effective, v_outcome
    );

    v_results := v_results || jsonb_build_object('op_id', v_op, 'result', v_outcome);
  end loop;

  return v_results;
end;
$$;

revoke all on function public.apply_stock_changes(jsonb) from public, anon;
grant execute on function public.apply_stock_changes(jsonb) to authenticated;