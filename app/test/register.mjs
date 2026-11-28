// Testlerde uzantısız TypeScript importlarını (Metro gibi) çözebilmek için küçük yardımcı.
import { register } from 'node:module';
register('./resolve-ts.mjs', import.meta.url);
