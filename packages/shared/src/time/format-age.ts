function plural(value: number, singular: string, pluralForm: string): string {
  return `${value} ${value === 1 ? singular : pluralForm}`;
}

/** "hace 3 horas", "hace 2 días"; sin fecha, "Nunca". */
export function formatAge(iso: string | null, now: Date): string {
  if (!iso) return 'Nunca';
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return 'Nunca';
  const minutes = Math.floor(Math.max(0, now.getTime() - time) / 60000);
  if (minutes < 1) return 'hace un momento';
  if (minutes < 60) return `hace ${plural(minutes, 'minuto', 'minutos')}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${plural(hours, 'hora', 'horas')}`;
  return `hace ${plural(Math.floor(hours / 24), 'día', 'días')}`;
}
