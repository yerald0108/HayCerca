import { Camera, Map } from '@maplibre/maplibre-react-native';
import { MIN_TOUCH_TARGET, colors, fontSize, radius, spacing } from '@haycerca/shared';
import { Download, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { buildBasemapStyle } from './basemap-style';
import { useOfflineMap } from './use-offline-map';

const SANTIAGO_DE_LAS_VEGAS: [number, number] = [-82.388, 22.972];

/** Prueba de riesgo de la Fase 0. Se sustituye por el mapa real en la Fase 4. */
export function MapProbe() {
  const { state, download, remove } = useOfflineMap();
  const [url, setUrl] = useState('');

  if (state.status === 'ready') {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>
          Mapa guardado en el teléfono: {(state.sizeBytes / 1024 / 1024).toFixed(1)} MB
        </Text>
        <Map style={styles.map} mapStyle={buildBasemapStyle(state.uri, state.glyphsUri)}>
          <Camera initialViewState={{ center: SANTIAGO_DE_LAS_VEGAS, zoom: 14 }} />
        </Map>
        <Pressable style={styles.button} onPress={remove} accessibilityRole="button">
          <Trash2 color={colors.onPrimary} />
          <Text style={styles.buttonText}>Borrar mapa</Text>
        </Pressable>
      </View>
    );
  }

  const busy = state.status === 'downloading';

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={url}
        onChangeText={setUrl}
        placeholder="URL del archivo .pmtiles"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        accessibilityLabel="URL del archivo de mapa"
      />
      <Pressable
        style={[styles.button, (busy || !url.trim()) && styles.disabled]}
        disabled={busy || !url.trim()}
        onPress={() => download(url.trim())}
        accessibilityRole="button"
      >
        <Download color={colors.onPrimary} />
        <Text style={styles.buttonText}>{busy ? 'Descargando...' : 'Descargar mapa'}</Text>
      </Pressable>
      {state.status === 'missing' && state.error ? (
        <Text style={styles.error}>No se pudo descargar: {state.error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.sm },
  map: { flex: 1 },
  text: { fontSize: fontSize.body, color: colors.text },
  error: { fontSize: fontSize.body, color: colors.soldOut },
  input: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    fontSize: fontSize.body,
    color: colors.text,
  },
  button: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  disabled: { opacity: 0.5 },
  buttonText: { fontSize: fontSize.body, fontWeight: '600', color: colors.onPrimary },
});
