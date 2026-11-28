import DateTimePicker from '@react-native-community/datetimepicker';
import { createElement, useState } from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { formatDateTR, MAX_YEAR, MIN_YEAR } from '../data/birth';
import {
  dateValueToPickerDate,
  PICKER_TIME_ZONE,
  pickerDateToDateValue,
  pickerDateToTimeValue,
  timeValueToPickerDate,
  todayPickerDate,
} from '../data/time';
import { color, font, radius } from '../theme';
import { InputField } from './InputField';
import { Sheet } from './Sheet';

/**
 * Tarih ya da saat alanı. Dokununca:
 *  - iPhone: alttan panel + çark (spinner) seçici
 *  - Android: telefonun kendi tarih/saat penceresi
 *  - Web (yalnız geliştirme önizlemesi): tarayıcının tarih/saat kutusu
 */
type Props = {
  mode: 'date' | 'time';
  label: string;
  value: string; // 'YYYY-AA-GG' ya da 'SS:DD'; boşsa seçilmemiş
  onChange: (v: string) => void;
  error?: string;
  defaultValue: string; // panel ilk açıldığında gösterilecek değer
  style?: StyleProp<ViewStyle>;
};

export function DateTimeField({ mode, label, value, onChange, error, defaultValue, style }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>(() => parse(value || defaultValue));
  const display = value ? (mode === 'date' ? formatDateTR(value) : value) : 'Seç';
  // Saat/tarih metin olarak saklanır; seçiciyle konuşurken saat diliminden bağımsız UTC çerçevesi kullanılır (data/time.ts).
  const serialize = (d: Date) => (mode === 'date' ? pickerDateToDateValue(d) : pickerDateToTimeValue(d));
  function parse(v: string) {
    return mode === 'date' ? dateValueToPickerDate(v) : timeValueToPickerDate(v);
  }

  const openPicker = () => {
    setDraft(parse(value || defaultValue));
    setOpen(true);
  };

  const limits = mode === 'date' ? { minimumDate: dateValueToPickerDate(`${MIN_YEAR}-01-01`), maximumDate: todayPickerDate() } : {};

  return (
    <View style={style}>
      <InputField
        label={label}
        onPress={openPicker}
        focused={open}
        error={error}
        displayValue={display}
        showPlaceholder={!value}
      />

      {Platform.OS === 'android' && open ? (
        <DateTimePicker
          mode={mode}
          value={draft}
          is24Hour
          timeZoneName={PICKER_TIME_ZONE}
          {...limits}
          onValueChange={(_, d) => {
            setOpen(false);
            onChange(serialize(d));
          }}
          onDismiss={() => setOpen(false)}
        />
      ) : null}

      {Platform.OS !== 'android' ? (
        <Sheet
          visible={open}
          title={mode === 'date' ? 'Doğum tarihin' : 'Doğum saatin'}
          onClose={() => setOpen(false)}
          onDone={() => {
            onChange(serialize(draft));
            setOpen(false);
          }}
        >
          {Platform.OS === 'web' ? (
            createElement('input', {
              type: mode,
              value: serialize(draft),
              min: mode === 'date' ? `${MIN_YEAR}-01-01` : undefined,
              max: mode === 'date' ? `${MAX_YEAR}-12-31` : undefined,
              'aria-label': label,
              onChange: (e: { target: { value: string } }) => e.target.value && setDraft(parse(e.target.value)),
              style: webInput,
            })
          ) : (
            <DateTimePicker
              mode={mode}
              display="spinner"
              value={draft}
              locale="tr-TR"
              is24Hour
          timeZoneName={PICKER_TIME_ZONE}
              themeVariant="dark"
              textColor={color.text}
              {...limits}
              onValueChange={(_, d) => setDraft(d)}
            />
          )}
        </Sheet>
      ) : null}
    </View>
  );
}



const webInput = {
  height: 54,
  borderRadius: radius.input,
  border: `1.5px solid ${color.line}`,
  background: color.bg,
  color: color.text,
  padding: '0 16px',
  fontSize: 16,
  fontFamily: font.semibold,
  colorScheme: 'dark',
} as const;
