import { loginSchema } from './login-schema';

describe('loginSchema', () => {
  it('normaliza el usuario', () => {
    expect(loginSchema.parse({ username: ' Bodega1 ', password: 'x' }).username).toBe('bodega1');
  });

  it('rechaza usuario con espacios o acentos y contraseña vacía', () => {
    expect(loginSchema.safeParse({ username: 'mi negocio', password: 'x' }).success).toBe(false);
    expect(loginSchema.safeParse({ username: 'café', password: 'x' }).success).toBe(false);
    expect(loginSchema.safeParse({ username: 'bodega1', password: '' }).success).toBe(false);
  });
});
