import { ICON_SIZE, spacing, stockStatusSchema, stockStatusVisuals } from '@haycerca/shared';
import { CircleCheck, CircleQuestionMark, CircleX } from 'lucide-react';

const icons = { check: CircleCheck, cross: CircleX, question: CircleQuestionMark };

export function StockStatusLegend() {
  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {stockStatusSchema.options.map((status) => {
        const { label, color, icon } = stockStatusVisuals[status];
        const Icon = icons[icon];
        return (
          <li
            key={status}
            style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, color }}
          >
            <Icon size={ICON_SIZE} aria-hidden />
            <strong>{label}</strong>
          </li>
        );
      })}
    </ul>
  );
}
