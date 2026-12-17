import { colors, fontSize, spacing } from '@haycerca/shared';
import { Store } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/app-button';
import { MapProbe } from '../map-probe/map-probe';
import { StockStatusLegend } from '../stock/stock-status-legend';

/** Pantalla de inicio provisional: el mapa para usuarios llega en la Fase 4. */
export function HomeScreen({ onOwnerPress }: { onOwnerPress: () => void }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title} accessibilityRole="header">
        HayCerca
      </Text>
      <StockStatusLegend />
      <MapProbe />
      <AppButton
        label="Soy dueño de un negocio"
        variant="secondary"
        onPress={onOwnerPress}
        icon={<Store color={colors.primary} size={22} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.md, gap: spacing.md },
  title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
});
