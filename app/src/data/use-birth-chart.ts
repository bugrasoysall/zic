import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import type { Chart } from '../engine';
import { chartFromBirth, loadBirth, type BirthInfo } from './birth';

/** Kayıtlı doğum bilgisini okur ve haritayı hesaplar. Kayıt yoksa Karşılama'ya döner. */
export function useBirthChart() {
  const [state, setState] = useState<{ birth: BirthInfo; chart: Chart } | null>(null);
  useEffect(() => {
    let alive = true;
    loadBirth().then((birth) => {
      if (!alive) return;
      if (!birth) return router.replace('/karsilama');
      try {
        setState({ birth, chart: chartFromBirth(birth) });
      } catch {
        router.replace('/dogum-bilgileri');
      }
    });
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
