export const sharedRules = {
  files: ['**/*.{ts,tsx}'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
  },
};

export const ignores = {
  ignores: ['dist/**', '.expo/**', '.next/**', 'next-env.d.ts', 'expo-env.d.ts'],
};
