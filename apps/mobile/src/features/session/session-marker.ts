import { z } from 'zod';

import type { AuthStorage } from '../../lib/chunked-storage';
import type { SessionMarker } from './session-store';

const MARKER_KEY = 'haycerca-owner-session';

const markerSchema = z.object({ userId: z.string().min(1), username: z.string().min(1) });

export function createSessionMarker(storage: AuthStorage): SessionMarker {
  return {
    async read() {
      const raw = await storage.getItem(MARKER_KEY);
      if (!raw) return null;
      try {
        const parsed = markerSchema.safeParse(JSON.parse(raw));
        return parsed.success ? parsed.data : null;
      } catch {
        return null;
      }
    },
    write: (user) => storage.setItem(MARKER_KEY, JSON.stringify(user)),
    clear: () => storage.removeItem(MARKER_KEY),
  };
}
