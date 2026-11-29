import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { color, minTouch, radius } from '../theme';
import { AppText } from './AppText';
import { Basilir } from './Basilir';

/** Figma: Button — Style=Primary | Secondary | OnAccent. Basınca hafifçe içe göçer. */
type Props = {
  label: string;
  onPress?: () => void;
  styleType?: 'Primary' | 'Secondary' | 'OnAccent';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, styleType = 'Primary', disabled, style }: Props) {
  const v = variants[styleType];
  return (
    <Basilir
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, v.box, style, disabled && { opacity: 0.4 }]}
    >
      <AppText variant={v.text} style={{ color: v.color }}>
        {label}
      </AppText>
    </Basilir>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});

const variants = {
  Primary: { box: { minHeight: 56, backgroundColor: color.accent }, text: 'Button/L', color: color.onAccent },
  Secondary: { box: { minHeight: 48, borderWidth: 1.5, borderColor: color.line }, text: 'Button/M', color: color.text },
  OnAccent: {
    box: { minHeight: minTouch, paddingHorizontal: 20, backgroundColor: color.bg, alignSelf: 'flex-start' },
    text: 'Heading/XS',
    color: color.accent,
  },
} as const;
