import { colors, fontSize, spacing } from '@haycerca/shared';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'HayCerca - Administración',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          padding: spacing.lg,
          fontFamily: 'system-ui, sans-serif',
          fontSize: fontSize.body,
          color: colors.text,
          background: colors.background,
        }}
      >
        {children}
      </body>
    </html>
  );
}
