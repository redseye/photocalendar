// Notes export: the 玩好奇 answers and PTP隨手記 notes of a chosen range of
// days as a CSV file, handed to the system share sheet (Google Drive, LINE,
// mail, ...). One row per day with an answer or a note, next to the day's
// question.
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { clampToCalendar, FIRST_DAY, fromKey, LAST_DAY, toKey, WEEKDAYS } from './dates';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { questionFor } from './questions';
import { answersInRange, notesInRange } from './storage';
import { TextButton } from './TextButton';
import { fontSize, palette, radius, serif, shadow, space } from './theme';
import { showToast } from './toast';

// e.g. 2026/11/01 with '/', 2026-11-01 with '-'
function formatKey(key: string, separator: string): string {
  return [key.slice(0, 4), key.slice(4, 6), key.slice(6, 8)].join(separator);
}

// RFC 4180: every field quoted, embedded quotes doubled. Line breaks inside an
// answer or a note stay inside its field. Excel reads a field that starts with
// = + - @ as a formula even when quoted (a note "- walk" shows #NAME?), so such a
// field gets a leading space, which Excel shows as plain text (a leading ' would
// stay visible).
function csvField(value: string): string {
  const text = /^[=+\-@\t\r]/.test(value) ? ' ' + value : value;
  return `"${text.replace(/"/g, '""')}"`;
}

interface DayEntry {
  dateKey: string;
  answer: string;
  note: string;
}

// One entry per day that has an answer, a note or both, oldest first.
function mergeByDay(
  answers: { dateKey: string; text: string }[],
  notes: { dateKey: string; text: string }[]
): DayEntry[] {
  const days = new Map<string, DayEntry>();
  const day = (dateKey: string) => {
    let entry = days.get(dateKey);
    if (entry == null) {
      entry = { dateKey, answer: '', note: '' };
      days.set(dateKey, entry);
    }
    return entry;
  };
  for (const { dateKey, text } of answers) day(dateKey).answer = text;
  for (const { dateKey, text } of notes) day(dateKey).note = text;
  return [...days.values()].sort((a, b) => (a.dateKey < b.dateKey ? -1 : 1));
}

// One row per day, after a header row, with the day's question (blank on a
// day without one). Starts with a UTF-8 byte order mark so Excel reads the
// Chinese text correctly; lines end with CRLF.
export function daysToCsv(days: DayEntry[]): string {
  const rows = [
    ['日期', '星期', '玩好奇提問', '玩好奇回答', 'PTP隨手記'],
    ...days.map(({ dateKey, answer, note }) => [
      formatKey(dateKey, '-'),
      WEEKDAYS[fromKey(dateKey).getDay()],
      questionFor(dateKey) ?? '',
      answer,
      note,
    ]),
  ];
  return '\uFEFF' + rows.map((row) => row.map(csvField).join(',') + '\r\n').join('');
}

interface DateFieldProps {
  label: string;
  dateKey: string;
  minimumDate?: Date;
  maximumDate?: Date;
  onChange: (dateKey: string) => void;
}

// Android opens the system date dialog from the date text. iOS shows its
// compact date button, which opens the system calendar when tapped.
function DateField({ label, dateKey, minimumDate, maximumDate, onChange }: DateFieldProps) {
  const value = fromKey(dateKey);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker
          value={value}
          mode="date"
          display="compact"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onValueChange={(_, date) => onChange(toKey(date))}
        />
      ) : (
        <Pressable
          onPress={() =>
            DateTimePickerAndroid.open({
              value,
              mode: 'date',
              minimumDate,
              maximumDate,
              onValueChange: (_, date) => onChange(toKey(date)),
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`${label} ${formatKey(dateKey, '/')}`}
          style={({ pressed }) => [styles.date, pressed && styles.pressed]}
        >
          <Text style={styles.dateText}>{formatKey(dateKey, '/')}</Text>
        </Pressable>
      )}
    </View>
  );
}

interface Props {
  today: string;
  onOpenMenu: () => void;
}

export function ExportView({ today, onOpenMenu }: Props) {
  // From the 1st of this month (in December 2026, the countdown's first day) to today.
  const [start, setStart] = useState(() => clampToCalendar(today.slice(0, 6) + '01'));
  const [end, setEnd] = useState(today);
  // Android refuses a second share while the first is still open.
  const [busy, setBusy] = useState(false);

  // The app returns to 今日 after 5 minutes away (App.tsx), which unmounts this
  // page; an Android date dialog left open would outlive it and do nothing.
  useEffect(
    () => () => {
      if (Platform.OS === 'android') DateTimePickerAndroid.dismiss('date').catch(() => {});
    },
    []
  );

  const exportNotes = async () => {
    setBusy(true);
    try {
      const [answers, notes] = await Promise.all([
        answersInRange(start, end),
        notesInRange(start, end),
      ]);
      const days = mergeByDay(answers, notes);
      if (days.length === 0) {
        showToast('這段期間沒有回答或隨手記', 'short');
        return;
      }
      const file = new File(Paths.cache, `notes_${start}-${end}.csv`);
      file.create({ overwrite: true });
      await file.write(daysToCsv(days));
      await Sharing.shareAsync(file.uri, {
        mimeType: 'text/csv',
        UTI: 'public.comma-separated-values-text',
        dialogTitle: '匯出筆記',
      });
    } catch {
      showToast('匯出失敗', 'long');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <MenuButton onPress={onOpenMenu} />
        <Text style={styles.title}>匯出筆記</Text>
        {/* Balances the menu button, so the title stays centred. */}
        <View style={styles.menuSpace} />
      </View>

      <View style={styles.card}>
        {/* Each picker stops at the other date, so the start never passes the end;
            the start also stops at the calendar's first day, the end at its last. */}
        <DateField
          label="開始日期"
          dateKey={start}
          minimumDate={fromKey(FIRST_DAY)}
          maximumDate={fromKey(end)}
          onChange={setStart}
        />
        <DateField
          label="結束日期"
          dateKey={end}
          minimumDate={fromKey(start)}
          maximumDate={fromKey(LAST_DAY)}
          onChange={setEnd}
        />
        <Text style={styles.hint}>
          把這段期間每天的玩好奇提問、回答與 PTP隨手記存成 CSV 檔分享出去，可用 Excel 或 Google 試算表開啟。
        </Text>
        <TextButton
          label="匯出 CSV"
          onPress={() => void exportNotes()}
          disabled={busy || start > end}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    paddingBottom: space.md,
  },
  menuSpace: {
    width: MENU_BUTTON_SIZE,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: serif,
    fontSize: fontSize.title,
    color: palette.heading,
  },
  card: {
    ...shadow,
    gap: space.lg,
    marginHorizontal: space.lg,
    marginTop: space.xs,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  fieldLabel: {
    fontFamily: serif,
    fontSize: fontSize.body,
    color: palette.heading,
  },
  date: {
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.background,
  },
  pressed: {
    backgroundColor: palette.sunken,
  },
  dateText: {
    fontSize: fontSize.body,
    color: palette.text,
  },
  hint: {
    fontSize: fontSize.caption,
    color: palette.muted,
  },
});
