import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { loadPeople, removePerson, type Person } from './compat';

/** Uyum kişileri; ekran her öne geldiğinde yeniden okunur (rapordan silince liste güncel kalsın). null = yükleniyor. */
export function usePeople() {
  const [people, setPeople] = useState<Person[] | null>(null);
  useFocusEffect(
    useCallback(() => {
      let on = true;
      loadPeople().then((list) => on && setPeople(list));
      return () => {
        on = false;
      };
    }, []),
  );
  return [people, setPeople] as const;
}

/** Onaylı silme: onaylanırsa kişiyi siler ve yeni listeyi verir. */
export function confirmRemove(name: string, onRemoved: (list: Person[]) => void) {
  const run = () => removePerson(name).then(onRemoved);
  if (Platform.OS === 'web') {
    if (window.confirm(`${name} kişisini silmek istiyor musun?`)) run();
  } else {
    Alert.alert('Kişiyi sil', `${name} kişisini silmek istiyor musun?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: run },
    ]);
  }
}
