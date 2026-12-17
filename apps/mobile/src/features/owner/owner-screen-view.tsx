import {
  MIN_TOUCH_TARGET,
  type StockStatus,
  colors,
  fontSize,
  radius,
  spacing,
} from '@haycerca/shared';
import { ArrowLeft, CheckCheck, LogOut, RefreshCw } from 'lucide-react-native';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/app-button';
import { ProductCard } from './product-card';
import type { SyncStatusView, SyncTone } from './sync-status';
import type { ProductView } from './types';

type Props = {
  businessName: string | null;
  /** null mientras no se ha descargado el negocio ni una vez. */
  products: ProductView[] | null;
  now: Date;
  status: SyncStatusView;
  loading: boolean;
  canConfirmAll: boolean;
  onBack: () => void;
  onSetStatus: (productId: string, status: StockStatus) => void;
  onConfirmAll: () => void;
  onSyncNow: () => void;
  onSignOut: () => void;
};

const toneColors: Record<SyncTone, string> = {
  ok: colors.available,
  info: colors.primary,
  warn: colors.unconfirmed,
  error: colors.soldOut,
};

export function OwnerScreenView(props: Props) {
  const { businessName, products, now, status, loading, canConfirmAll } = props;

  return (
    <View style={styles.screen}>
      <Pressable
        onPress={props.onBack}
        accessibilityRole="button"
        accessibilityLabel="Volver al mapa"
        style={styles.back}
      >
        <ArrowLeft color={colors.primary} size={24} />
        <Text style={styles.backText}>Volver al mapa</Text>
      </Pressable>

      <Text style={styles.title} accessibilityRole="header">
        {businessName ?? 'Mi negocio'}
      </Text>

      <View
        style={[styles.banner, { borderLeftColor: toneColors[status.tone] }]}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.bannerText}>{status.text}</Text>
        {status.canSyncNow ? (
          <AppButton
            label="Sincronizar ahora"
            variant="secondary"
            onPress={props.onSyncNow}
            icon={<RefreshCw color={colors.primary} size={20} />}
          />
        ) : null}
      </View>

      {loading ? (
        <Text style={styles.empty}>Cargando...</Text>
      ) : products === null ? (
        <Text style={styles.empty}>
          Aún no se han descargado los productos de tu negocio. La primera vez necesitas internet.
        </Text>
      ) : products.length === 0 ? (
        <Text style={styles.empty}>
          Tu negocio todavía no tiene productos asignados. Contacta al administrador.
        </Text>
      ) : (
        <>
          <AppButton
            label="Todo sigue igual"
            variant="secondary"
            disabled={!canConfirmAll}
            onPress={props.onConfirmAll}
            icon={<CheckCheck color={colors.primary} size={22} />}
            accessibilityLabel="Todo sigue igual: confirmar todos los productos sin cambios"
          />
          <FlatList
            data={products}
            keyExtractor={(item) => item.productId}
            renderItem={({ item }) => (
              <ProductCard product={item} now={now} onSetStatus={props.onSetStatus} />
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={styles.list}
            ListFooterComponent={
              <Pressable
                onPress={props.onSignOut}
                accessibilityRole="button"
                accessibilityLabel="Cerrar sesión"
                style={styles.signOut}
              >
                <LogOut color={colors.textMuted} size={22} />
                <Text style={styles.signOutText}>Cerrar sesión</Text>
              </Pressable>
            }
          />
        </>
      )}

      {products === null || products.length === 0 ? (
        <Pressable
          onPress={props.onSignOut}
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          style={styles.signOut}
        >
          <LogOut color={colors.textMuted} size={22} />
          <Text style={styles.signOutText}>Cerrar sesión</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: spacing.md, gap: spacing.md },
  back: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backText: { fontSize: fontSize.body, color: colors.primary, fontWeight: '600' },
  title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
  banner: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: spacing.md,
    gap: spacing.sm,
  },
  bannerText: { fontSize: fontSize.body, color: colors.text },
  empty: { fontSize: fontSize.body, color: colors.textMuted },
  list: { paddingBottom: spacing.lg },
  separator: { height: spacing.md },
  signOut: {
    minHeight: MIN_TOUCH_TARGET,
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  signOutText: { fontSize: fontSize.body, color: colors.textMuted, fontWeight: '600' },
});
