import { describe, expect, it } from 'vitest';

import { GENERATED_PASSWORD_LENGTH, generatePassword } from './password';

describe('generatePassword', () => {
  it('tiene el largo esperado y mezcla minúsculas, mayúsculas y números', () => {
    for (let i = 0; i < 200; i += 1) {
      const password = generatePassword();
      expect(password).toHaveLength(GENERATED_PASSWORD_LENGTH);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[0-9]/);
    }
  });
  it('no usa caracteres que se confunden', () => {
    for (let i = 0; i < 200; i += 1) {
      expect(generatePassword()).not.toMatch(/[0O1lI]/);
    }
  });
  it('genera contraseñas distintas', () => {
    expect(new Set(Array.from({ length: 50 }, () => generatePassword())).size).toBe(50);
  });
});
