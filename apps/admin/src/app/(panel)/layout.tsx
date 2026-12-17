import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';

import { Nav } from '../../components/nav';
import { signOut } from '../../features/auth/actions';
import { requireAdmin } from '../../lib/auth';

// Todo el panel depende de la sesión: nunca se genera de antemano durante el build.
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { email } = await requireAdmin();

  return (
    <div className="shell">
      <aside className="sidebar">
        <p className="brand">HayCerca</p>
        <Nav />
        <div className="sidebar-footer">
          <span>{email}</span>
          <form action={signOut}>
            <button type="submit" className="btn btn-secondary btn-small">
              <LogOut size={16} aria-hidden />
              Salir
            </button>
          </form>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
