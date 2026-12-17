import { colors, fontSize } from '@haycerca/shared';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { BackHandler, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from 'zustand';

import { HomeScreen } from './features/home/home-screen';
import { OwnerScreen } from './features/owner/owner-screen';
import { LoginScreen } from './features/session/login-screen';
import { navStore, sessionStore } from './runtime';

export function App() {
  const route = useStore(navStore, (state) => state.route);
  const status = useStore(sessionStore, (state) => state.status);
  const notice = useStore(sessionStore, (state) => state.notice);

  useEffect(() => {
    void sessionStore.getState().restore();
  }, []);

  // El botón "atrás" de Android vuelve al inicio; desde el inicio cierra la app.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () =>
      navStore.getState().back(),
    );
    return () => subscription.remove();
  }, []);

  // Si ya hay una sesión guardada, la app abre directo en la pantalla del dueño.
  useEffect(() => {
    if (status === 'con_sesion' && navStore.getState().route !== 'duenio') {
      navStore.getState().go('duenio');
    }
    if (status === 'sin_sesion' && navStore.getState().route === 'duenio') {
      navStore.getState().go(sessionStore.getState().notice ? 'login' : 'inicio');
    }
  }, [status]);

  const openOwnerArea = () => {
    navStore.getState().go(sessionStore.getState().status === 'con_sesion' ? 'duenio' : 'login');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        {status === 'cargando' ? (
          <Text style={styles.loading}>Cargando...</Text>
        ) : route === 'login' ? (
          <LoginScreen
            notice={notice}
            onSubmit={(values) => sessionStore.getState().signIn(values.username, values.password)}
            onBack={() => {
              sessionStore.getState().clearNotice();
              navStore.getState().go('inicio');
            }}
          />
        ) : route === 'duenio' ? (
          <OwnerScreen onBack={() => navStore.getState().go('inicio')} />
        ) : (
          <HomeScreen onOwnerPress={openOwnerArea} />
        )}
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  loading: { padding: 16, fontSize: fontSize.body, color: colors.textMuted },
});
