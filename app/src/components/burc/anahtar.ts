import { BURC_ADI, type Burc } from './burcSvg';

const BY_NAME = Object.fromEntries(Object.entries(BURC_ADI).map(([k, v]) => [v, k as Burc])) as Record<string, Burc>;

/** Motorun burç adı ("Koç", "İkizler"…) → ikon anahtarı ("koc", "ikizler"…). */
export const burcOf = (signName: string): Burc => BY_NAME[signName] ?? 'koc';
