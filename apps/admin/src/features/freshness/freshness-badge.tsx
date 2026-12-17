import { CircleCheck, CircleX, Clock } from 'lucide-react';

import { Badge } from '../../components/ui';
import { type FreshnessLevel, freshnessVisuals } from './freshness';

const icons = { check: CircleCheck, clock: Clock, cross: CircleX };

/** Color, icono y texto a la vez: el estado nunca depende solo del color. */
export function FreshnessBadge({ level }: { level: FreshnessLevel }) {
  const { label, tone, icon } = freshnessVisuals[level];
  return (
    <Badge tone={tone} icon={icons[icon]}>
      {label}
    </Badge>
  );
}
