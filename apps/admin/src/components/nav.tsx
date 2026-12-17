'use client';

import { Activity, ClipboardList, KeyRound, Package, Store } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Frescura', icon: Activity },
  { href: '/negocios', label: 'Negocios', icon: Store },
  { href: '/duenos', label: 'Dueños', icon: KeyRound },
  { href: '/catalogo', label: 'Catálogo', icon: Package },
  { href: '/auditoria', label: 'Auditoría', icon: ClipboardList },
] as const;

export function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="stack" style={{ gap: 4 }}>
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className="nav-link"
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
