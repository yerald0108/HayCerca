import type { Metadata } from 'next';

import { LoginForm } from '../../../features/auth/login-form';

export const metadata: Metadata = { title: 'Entrar - HayCerca' };

export default function LoginPage() {
  return (
    <main className="login">
      <div className="card stack">
        <div>
          <h1>HayCerca</h1>
          <p className="muted">Panel de administración</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
