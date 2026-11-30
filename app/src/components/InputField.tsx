import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { color, font, radius, space } from '../theme';
import { AppText } from './AppText';

/**
 * Figma: InputField — State=Default | Focus (odakta sarı çerçeve).
 * Yazı alanı olarak ya da (onPress verilirse) tarih/saat/şehir seçici açan bir alan olarak kullanılır.
 */
type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  onPress?: () => void; // seçici alan: yazmak yerine dokununca bir şey açar
  displayValue?: string;
  showPlaceholder?: boolean; // seçici alan boşken değeri lavanta (soluk) göster
  focused?: boolean; // seçici açıkken dışarıdan odak göstermek için
  containerStyle?: StyleProp<ViewStyle>;
};

export function InputField({ label, error, onPress, displayValue, showPlaceholder, focused: focusedProp, containerStyle, ...input }: Props) {
  const [focusedSelf, setFocused] = useState(false);
  const focused = focusedProp ?? focusedSelf;
  const borderColor = error ? color.accent2 : focused ? color.accent : color.line;

  return (
    <View style={[styles.wrap, containerStyle]}>
      <AppText variant="Label/M" style={styles.label}>
        {label}
      </AppText>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          // Önce klavyeyi kapat: panel kapanınca iOS odağı son yazı alanına geri vermesin
          onPress={() => {
            Keyboard.dismiss();
            onPress();
          }}
          style={[styles.box, { borderColor }]}
        >
          <AppText numberOfLines={1} style={[styles.value, showPlaceholder && { color: color.muted }]}>{displayValue}</AppText>
        </Pressable>
      ) : (
        <TextInput
          {...input}
          accessibilityLabel={label}
          placeholderTextColor={color.muted}
          selectionColor={color.accent}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[styles.box, styles.value, { borderColor }]}
        />
      )}
      {error ? (
        <AppText variant="Label/S" tone="accent2" style={styles.label}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.s },
  label: { paddingLeft: space.xxs },
  box: {
    height: 54,
    borderRadius: radius.input,
    borderWidth: 1.5,
    backgroundColor: color.surface,
    paddingHorizontal: space.l,
    justifyContent: 'center',
  },
  value: { fontFamily: font.semibold, fontSize: 16, color: color.text },
});
