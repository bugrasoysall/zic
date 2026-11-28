// Yardımcı: verilen saat diliminde (TZ ortam değişkeni) seçici dönüşümlerini çalıştırıp JSON yazar.
// time.test.ts bunu farklı TZ değerleriyle ayrı süreçlerde çağırır.
import { pickerDateToDateValue, pickerDateToTimeValue, dateValueToPickerDate, timeValueToPickerDate } from '../src/data/time.ts';

const times: string[] = [];
for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m += 5) times.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
const dates = ['1975-01-15', '1983-07-20', '1994-03-14', '1994-07-14', '2000-01-01', '2015-11-08', '2016-09-07', '2026-11-28'];

// Eski yöntem (hatalı): yerel saatle Date kurup yerel saatle geri okuyordu.
const oldTs = (v: string) => {
  const [h, m] = v.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).getTime();
};

console.log(
  JSON.stringify({
    newTs: times.map((t) => timeValueToPickerDate(t).getTime()),
    newRound: times.map((t) => pickerDateToTimeValue(timeValueToPickerDate(t))),
    dateTs: dates.map((d) => dateValueToPickerDate(d).getTime()),
    dateRound: dates.map((d) => pickerDateToDateValue(dateValueToPickerDate(d))),
    oldTs: times.map(oldTs),
    times,
    dates,
  }),
);
