import { useEffect, useMemo, useState } from 'react';
import type { Chart } from '../engine';
import type { Kisi } from './arkadas';
import { arkadasBul, arkadasMi } from './arkadaslar';
import { chartFromBirth } from './birth';
import { usePeople } from './use-people';

/**
 * Uyum raporu ve Gezegen bağlantıları için karşı taraf: elle eklenen kişi (adla) ya da arkadaş ("@kullanici_adi").
 * undefined = yükleniyor, null = bulunamadı.
 */
export type UyumKisisi = { ad: string; harita: Chart; arkadas?: Kisi };

export function useUyumKisisi(anahtar: string): UyumKisisi | null | undefined {
  const [people] = usePeople();
  const arkadasAnahtari = arkadasMi(anahtar);
  const [arkadas, setArkadas] = useState<UyumKisisi | null | undefined>(undefined);

  useEffect(() => {
    if (!arkadasAnahtari) return;
    let on = true;
    arkadasBul(anahtar)
      .then((a) => on && setArkadas(a ? { ad: a.kisi.gorunen_ad, harita: a.harita, arkadas: a.kisi } : null))
      .catch(() => on && setArkadas(null));
    return () => {
      on = false;
    };
  }, [anahtar, arkadasAnahtari]);

  const elle = useMemo(() => {
    if (arkadasAnahtari || !people) return undefined;
    const p = people.find((x) => x.name === anahtar);
    return p ? { ad: p.name, harita: chartFromBirth(p) } : null;
  }, [people, anahtar, arkadasAnahtari]);

  return arkadasAnahtari ? arkadas : elle;
}
