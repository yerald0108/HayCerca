// Sin 0 O 1 l I para que se pueda leer y dictar sin confusiones.
const LOWER = 'abcdefghijkmnpqrstuvwxyz';
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const ALL = LOWER + UPPER + DIGITS;

export const GENERATED_PASSWORD_LENGTH = 12;

function randomIndex(max: number, random: (buffer: Uint32Array) => Uint32Array): number {
  // Rechazo para evitar sesgo de módulo.
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    random(buffer);
  } while ((buffer[0] as number) >= limit);
  return (buffer[0] as number) % max;
}

type RandomFill = (buffer: Uint32Array) => Uint32Array;

const defaultRandom: RandomFill = (buffer) => globalThis.crypto.getRandomValues(buffer);

/** Contraseña legible con al menos una minúscula, una mayúscula y un número. */
export function generatePassword(random: RandomFill = defaultRandom): string {
  const pick = (set: string) => set[randomIndex(set.length, random)] as string;
  const chars = [pick(LOWER), pick(UPPER), pick(DIGITS)];
  while (chars.length < GENERATED_PASSWORD_LENGTH) chars.push(pick(ALL));
  // Mezcla Fisher-Yates.
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1, random);
    [chars[i], chars[j]] = [chars[j] as string, chars[i] as string];
  }
  return chars.join('');
}
