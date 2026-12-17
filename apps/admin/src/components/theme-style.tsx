import { colors, fontSize, radius, spacing } from '@haycerca/shared';

/** Publica los design tokens compartidos como variables CSS: una sola fuente de verdad. */
export function ThemeStyle() {
  const css = `:root{
--color-background:${colors.background};
--color-surface:${colors.surface};
--color-border:${colors.border};
--color-text:${colors.text};
--color-text-muted:${colors.textMuted};
--color-primary:${colors.primary};
--color-on-primary:${colors.onPrimary};
--color-ok:${colors.available};
--color-danger:${colors.soldOut};
--color-muted:${colors.unconfirmed};
--color-warn:#8a5a00;
--space-xs:${spacing.xs}px;
--space-sm:${spacing.sm}px;
--space-md:${spacing.md}px;
--space-lg:${spacing.lg}px;
--space-xl:${spacing.xl}px;
--radius-sm:${radius.sm}px;
--radius-md:${radius.md}px;
--font-caption:${fontSize.caption}px;
--font-body:${fontSize.body}px;
--font-subtitle:${fontSize.subtitle}px;
--font-title:${fontSize.title}px;
}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
