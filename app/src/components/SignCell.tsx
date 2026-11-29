import { StyleSheet, View } from 'react-native';
import { color, font, radius } from '../theme';
import { AppText } from './AppText';
import { BurcIkon, burcOf } from './burc';

/** Figma: SignCell — State=Default | Current (Güneş'in şu an bulunduğu burç sarı). */
type Props = { name: string; dates: string; current?: boolean };

export function SignCell({ name, dates, current }: Props) {
  return (
    <View
      accessibilityLabel={current ? `${name}, ${dates}, Güneş şu an burada` : `${name}, ${dates}`}
      style={[styles.cell, current && styles.current]}
    >
      <BurcIkon burc={burcOf(name)} size={22} renk={current ? color.onAccent : color.muted} />
      <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} variant="Heading/XS" tone={current ? 'onAccent' : 'text'} style={[styles.name, current && styles.nameCurrent]}>
        {name}
      </AppText>
      <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} variant="Label/S" tone={current ? 'onAccent' : 'muted'} style={[styles.dates, current && styles.datesCurrent]}>
        {dates}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1, backgroundColor: color.surface, borderRadius: radius.signCell, paddingVertical: 10, paddingHorizontal: 6, gap: 2 },
  current: { backgroundColor: color.accent },
  name: { fontSize: 13, lineHeight: 16 },
  nameCurrent: { fontFamily: font.blackItalic },
  dates: { fontSize: 10, lineHeight: 13 },
  datesCurrent: { fontFamily: font.semibold },
});
