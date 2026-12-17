import type { Metadata } from 'next';

import { Badge, EmptyState, PageHeader } from '../../../components/ui';
import { CreateOwnerForm } from '../../../features/owners/create-owner-form';
import { OwnerRowActions } from '../../../features/owners/owner-row-actions';
import { listOwners } from '../../../features/owners/queries';
import { ownerRoleLabels } from '../../../features/owners/schemas';
import { requireAdmin } from '../../../lib/auth';

export const metadata: Metadata = { title: 'Dueños - HayCerca' };

export default async function OwnersPage() {
  const { supabase } = await requireAdmin();
  const [owners, businessesResult] = await Promise.all([
    listOwners(supabase),
    supabase.from('businesses').select('id, name').order('name'),
  ]);
  const businesses = businessesResult.data ?? [];

  return (
    <>
      <PageHeader
        title="Dueños"
        description="Las cuentas de los negocios solo se crean aquí. Cada dueño entra a la app con su usuario y contraseña."
      />

      <section className="card stack" aria-labelledby="nueva">
        <h2 id="nueva">Crear cuenta</h2>
        {businesses.length === 0 ? (
          <EmptyState>Crea primero un negocio.</EmptyState>
        ) : (
          <CreateOwnerForm businesses={businesses} />
        )}
      </section>

      <section className="card stack" aria-labelledby="cuentas">
        <h2 id="cuentas">Cuentas existentes</h2>
        {owners.length === 0 ? <EmptyState>Todavía no hay cuentas.</EmptyState> : null}
        {owners.map((owner) => (
          <div key={owner.userId} className="card card-muted stack">
            <div className="row">
              <strong>{owner.username}</strong>
              <span className="muted">
                {owner.businessName} - {ownerRoleLabels[owner.role]}
              </span>
              <Badge tone={owner.active ? 'ok' : 'muted'}>
                {owner.active ? 'Activa' : 'Desactivada'}
              </Badge>
            </div>
            <OwnerRowActions
              userId={owner.userId}
              username={owner.username}
              active={owner.active}
            />
          </div>
        ))}
      </section>
    </>
  );
}
