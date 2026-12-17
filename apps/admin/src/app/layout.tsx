import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { ThemeStyle } from '../components/theme-style';
import './globals.css';

export const metadata: Metadata = {
  title: 'HayCerca - Administración',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <ThemeStyle />
      </head>
      <body>{children}</body>
    </html>
  );
}
