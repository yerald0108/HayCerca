import { parseSupabaseConfig } from './env';

describe('parseSupabaseConfig', () => {
  it('acepta una URL y una clave', () => {
    expect(
      parseSupabaseConfig({ url: 'https://abc.supabase.co', publishableKey: 'sb_publishable_x' }),
    ).toEqual({ url: 'https://abc.supabase.co', publishableKey: 'sb_publishable_x' });
  });

  it('falla con un mensaje claro si falta algo', () => {
    expect(() => parseSupabaseConfig({ url: undefined, publishableKey: 'x' })).toThrow(
      /EXPO_PUBLIC_SUPABASE_URL/,
    );
    expect(() =>
      parseSupabaseConfig({ url: 'https://abc.supabase.co', publishableKey: '' }),
    ).toThrow(/EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  });
});
