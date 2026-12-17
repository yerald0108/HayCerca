import { describe, expect, it } from 'vitest';

import { emailToUsername, ownerUsernameSchema, usernameToEmail } from './owner-username';

describe('ownerUsernameSchema', () => {
  it('normaliza mayúsculas y espacios', () => {
    expect(ownerUsernameSchema.parse('  LaCuevita ')).toBe('lacuevita');
  });

  it('rechaza usuarios cortos, largos o con símbolos', () => {
    expect(ownerUsernameSchema.safeParse('ab').success).toBe(false);
    expect(ownerUsernameSchema.safeParse('a'.repeat(31)).success).toBe(false);
    expect(ownerUsernameSchema.safeParse('la cuevita').success).toBe(false);
    expect(ownerUsernameSchema.safeParse('cafetería').success).toBe(false);
    expect(ownerUsernameSchema.safeParse('a.b@c').success).toBe(false);
  });
});

describe('usernameToEmail y emailToUsername', () => {
  it('son inversos para un dueño', () => {
    const email = usernameToEmail('LaCuevita');
    expect(email).toBe('lacuevita@duenos.haycerca.app');
    expect(emailToUsername(email)).toBe('lacuevita');
  });

  it('devuelve null para correos que no son de dueños', () => {
    expect(emailToUsername('yeraldfuste@gmail.com')).toBeNull();
  });

  it('no construye un correo con un usuario inválido', () => {
    expect(() => usernameToEmail('no valido')).toThrow();
  });
});
