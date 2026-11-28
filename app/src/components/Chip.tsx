import { Pressable, StyleSheet } from 'react-native';
import { color, font, radius } from '../theme';
import { AppText } from './AppText';

/** Figma: Chip — State=Default | Selected */
type Props = { label: string; selected?: boolean; onPress?: () => void };

export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected }}
      onPress={onPress}
      disabled={!onPress}
      hitSlop={6}
      style={[styles.chip, selected && styles.selected]}
    >
      <AppText variant="Label/M" style={[styles.text, selected && { color: color.bg, fontFamily: font.extraboldItalic }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 32,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: radius.chip,
    backgroundColor: color.surface,
    alignSelf: 'flex-start',
  },
  selected: { backgroundColor: color.text },
  text: { fontFamily: font.boldItalic },
});
