import { type NextRequest, NextResponse } from 'next/server';

import { updateSession } from './lib/supabase/proxy-session';

const LOGIN_PATH = '/entrar';

/** Sin sesión solo se ve la pantalla de entrada. Quién es administrador se comprueba en el layout. */
export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const isLogin = request.nextUrl.pathname === LOGIN_PATH;

  const target = !user && !isLogin ? LOGIN_PATH : user && isLogin ? '/' : null;
  if (!target) return response;

  const redirect = NextResponse.redirect(new URL(target, request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
