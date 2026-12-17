import { isOnlineState } from './use-online';

describe('isOnlineState', () => {
  it('conectado y con internet (o sin saberlo todavía) cuenta como en línea', () => {
    expect(isOnlineState({ isConnected: true, isInternetReachable: true })).toBe(true);
    expect(isOnlineState({ isConnected: true, isInternetReachable: null })).toBe(true);
  });

  it('sin conexión o conectado a una red sin internet cuenta como fuera de línea', () => {
    expect(isOnlineState({ isConnected: false, isInternetReachable: false })).toBe(false);
    expect(isOnlineState({ isConnected: null, isInternetReachable: null })).toBe(false);
    expect(isOnlineState({ isConnected: true, isInternetReachable: false })).toBe(false);
  });
});
