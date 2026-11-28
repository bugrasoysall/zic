import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, space } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

/**
 * Alttan açılan seçim paneli (tarih, saat, şehir). Figma'da yok; Mor Sis kurallarıyla:
 * surface zemin, üst köşeler 28, gölge/gradyan yok, altta birincil buton.
 */
type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  onDone?: () => void;
  doneLabel?: string;
  children: ReactNode;
};

export function Sheet({ visible, title, onClose, onDone, doneLabel = 'Tamam', children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Kapat" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.xxxl) }]}>
          <View style={styles.handle} />
          <AppText variant="Heading/S" accessibilityRole="header">
            {title}
          </AppText>
          {children}
          {onDone ? <Button label={doneLabel} onPress={onDone} /> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(21,10,43,0.72)' },
  sheet: {
    backgroundColor: color.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingHorizontal: space.screenX,
    paddingTop: space.m,
    gap: space.l,
    maxHeight: '85%',
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.line },
});
