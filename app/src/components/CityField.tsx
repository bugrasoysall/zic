import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { CITIES, type CityKey } from '../data/birth';
import { color, minTouch } from '../theme';
import { AppText } from './AppText';
import { InputField } from './InputField';
import { Sheet } from './Sheet';

/** Şehir alanı: dokununca alttan şehir listesi açılır (satırlar ince çizgiyle ayrılmış, seçili olan sarı). */
type Props = {
  value: CityKey | null;
  onChange: (c: CityKey) => void;
  error?: string;
  style?: StyleProp<ViewStyle>;
};

const KEYS = Object.keys(CITIES) as CityKey[];

export function CityField({ value, onChange, error, style }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <View style={style}>
      <InputField
        label="Şehir"
        onPress={() => setOpen(true)}
        focused={open}
        error={error}
        displayValue={value ? CITIES[value].label : 'Seç'}
        showPlaceholder={!value}
      />
      <Sheet visible={open} title="Doğduğun şehir" onClose={() => setOpen(false)}>
        <ScrollView style={styles.list}>
          {KEYS.map((k, i) => {
            const selected = k === value;
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  onChange(k);
                  setOpen(false);
                }}
                style={[styles.row, i > 0 && styles.divider]}
              >
                <AppText variant={selected ? 'Heading/XS' : 'Body/L'} tone={selected ? 'accent' : 'text'}>
                  {CITIES[k].label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  row: { minHeight: minTouch + 8, justifyContent: 'center' },
  divider: { borderTopWidth: 1, borderTopColor: color.line },
});
