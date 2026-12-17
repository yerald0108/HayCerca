import { createNavStore } from './nav-store';

describe('createNavStore', () => {
  it('empieza en el inicio y atrás ahí no hace nada', () => {
    const nav = createNavStore();
    expect(nav.getState().route).toBe('inicio');
    expect(nav.getState().back()).toBe(false);
  });

  it('atrás desde otra pantalla vuelve al inicio', () => {
    const nav = createNavStore();
    nav.getState().go('login');
    expect(nav.getState().back()).toBe(true);
    expect(nav.getState().route).toBe('inicio');
    nav.getState().go('duenio');
    expect(nav.getState().back()).toBe(true);
    expect(nav.getState().route).toBe('inicio');
  });
});