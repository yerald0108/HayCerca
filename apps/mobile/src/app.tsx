import { colors, fontSize, spacing } from '@haycerca/shared';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { MapProbe } from './features/map-probe/map-probe';
import { StockStatusLegend } from './features/stock/stock-status-legend';

export function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title} accessibilityRole="header">
          HayCerca
        </Text>
        <StockStatusLegend />
        <MapProbe />
        <StatusBar style="dark" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.md, gap: spacing.md },
  title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
});
