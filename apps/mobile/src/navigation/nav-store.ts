import { createStore } from 'zustand/vanilla';

export type Route = 'inicio' | 'login' | 'duenio';

export type NavState = {
  route: Route;
  go(route: Route): void;
  /** Maneja el botón "atrás". Devuelve false en el inicio, donde Android cierra la app. */
  back(): boolean;
};

/** Navegación mínima: hay tres pantallas y atrás siempre lleva al inicio. */
export function createNavStore() {
  return createStore<NavState>((set, get) => ({
    route: 'inicio',
    go: (route) => set({ route }),
    back: () => {
      if (get().route === 'inicio') return false;
      set({ route: 'inicio' });
      return true;
    },
  }));
}

export type NavStore = ReturnType<typeof createNavStore>;
