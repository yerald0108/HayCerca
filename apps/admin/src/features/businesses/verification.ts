export type VerificationReadiness = {
  hasCategory: boolean;
  hasCoordinates: boolean;
  productCount: number;
  activeOwnerCount: number;
};

/** Qué falta para poder verificar un negocio. Lista vacía = listo. */
export function verificationBlockers(readiness: VerificationReadiness): string[] {
  const blockers: string[] = [];
  if (!readiness.hasCategory) blockers.push('Elegir la categoría del negocio');
  if (!readiness.hasCoordinates) blockers.push('Poner las coordenadas');
  if (readiness.productCount < 1) blockers.push('Asignar al menos un producto');
  if (readiness.activeOwnerCount < 1) blockers.push('Crear una cuenta de dueño activa');
  return blockers;
}
