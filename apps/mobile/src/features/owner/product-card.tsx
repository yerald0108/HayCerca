import {
  ICON_SIZE,
  MIN_TOUCH_TARGET,
  type StockStatus,
  colors,
  fontSize,
  radius,
  spacing,
  stockStatusVisuals,
} from '@haycerca/shared';
import { CircleCheck, CircleQuestionMark, CircleX, Clock } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { productTitle, updatedText } from './product-text';
import type { ProductView } from './types';

const statusIcons = { check: CircleCheck, cross: CircleX, question: CircleQuestionMark };

type Props = {
  product: ProductView;
  now: Date;
  onSetStatus: (productId: string, status: StockStatus) => void;
};

type Choice = { status: 'disponible' | 'agotado'; label: string };

const CHOICES: Choice[] = [
  { status: 'disponible', label: 'Hay' },
  { status: 'agotado', label: 'Agotado' },
];

export function ProductCard({ product, now, onSetStatus }: Props) {
  const visual = stockStatusVisuals[product.status];
  const StatusIcon = statusIcons[visual.icon];
  const title = productTitle(product);

  return (
    <View style={styles.card} accessible={false}>
      <Text style={styles.name}>{title}</Text>

      <View style={styles.statusRow}>
        <StatusIcon color={visual.color} size={ICON_SIZE} />
        <Text style={[styles.statusLabel, { color: visual.color }]}>{visual.label}</Text>
      </View>

      <Text style={styles.updated}>{updatedText(product, now)}</Text>

      {product.pending ? (
        <View style={styles.pendingRow}>
          <Clock color={colors.textMuted} size={16} />
          <Text style={styles.pendingText}>Sin enviar</Text>
        </View>
      ) : null}

      <View style={styles.buttons}>
        {CHOICES.map((choice) => {
          const selected = product.status === choice.status;
          const color = stockStatusVisuals[choice.status].color;
          return (
            <Pressable
              key={choice.status}
              onPress={() => onSetStatus(product.productId, choice.status)}
              accessibilityRole="button"
              accessibilityLabel={`${choice.label}: ${title}`}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.button,
                { borderColor: color },
                selected && { backgroundColor: color },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.buttonText, { color: selected ? colors.onPrimary : color }]}>
                {choice.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  name: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusLabel: { fontSize: fontSize.body, fontWeight: '700' },
  updated: { fontSize: fontSize.caption, color: colors.textMuted },
  pendingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pendingText: { fontSize: fontSize.caption, color: colors.textMuted, fontWeight: '600' },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  button: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET + 8,
    borderWidth: 2,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  buttonText: { fontSize: fontSize.body, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
