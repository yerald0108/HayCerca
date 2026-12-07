import {
  ICON_SIZE,
  MIN_TOUCH_TARGET,
  colors,
  fontSize,
  spacing,
  stockStatusSchema,
  stockStatusVisuals,
} from '@haycerca/shared';
import { CircleCheck, CircleQuestionMark, CircleX } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

const icons = { check: CircleCheck, cross: CircleX, question: CircleQuestionMark };

export function StockStatusLegend() {
  return (
    <View>
      {stockStatusSchema.options.map((status) => {
        const { label, color, icon } = stockStatusVisuals[status];
        const Icon = icons[icon];
        return (
          <View key={status} style={styles.row} accessible accessibilityLabel={label}>
            <Icon color={color} size={ICON_SIZE} />
            <Text style={[styles.label, { color }]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: { fontSize: fontSize.body, fontWeight: '600' },
});
