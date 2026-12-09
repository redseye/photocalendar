import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FIRST_DAY, LAST_DAY, toKey, WEEKDAYS } from './dates';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { MONTH_INTROS } from './monthIntros';
import { useInsets } from './safeArea';
import { datesWithNotes } from './storage';
import { TextButton } from './TextButton';
import { fontSize, palette, radius, serif, shadow, space } from './theme';

export interface Month {
  year: number;
  month: number; // 0-11
}

interface Props {
  month: Month;
  today: string;
  onChangeMonth: (month: Month) => void;
  onSelectDate: (dateKey: string) => void;
  onOpenMenu: () => void;
}

function shiftMonth({ year, month }: Month, delta: number): Month {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

export function MonthView({ month, today, onChangeMonth, onSelectDate, onOpenMenu }: Props) {
  const { year, month: m } = month;
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const leadingBlanks = new Date(year, m, 1).getDay(); // weeks start on Sunday
  const dateKeys = Array.from({ length: daysInMonth }, (_, i) => toKey(new Date(year, m, i + 1)));

  const [noted, setNoted] = useState<Set<string>>(new Set());
  useEffect(() => {
    let cancelled = false;
    void datesWithNotes(dateKeys).then((set) => {
      if (!cancelled) setNoted(set);
    });
    return () => {
      cancelled = true;
    };
    // dateKeys is derived from year/month only.
  }, [year, m]);

  const cells: (string | null)[] = [...Array(leadingBlanks).fill(null), ...dateKeys];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const intro = MONTH_INTROS[dateKeys[0].slice(0, 6)];
  const insets = useInsets();

  return (
    // Keeps the last row clear of the gesture bar (or home indicator).
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <MenuButton onPress={onOpenMenu} />
        {/* Stops at the month of the calendar's first day ('YYYYMM' keys compare in date order). */}
        <TextButton
          label="‹"
          onPress={() => onChangeMonth(shiftMonth(month, -1))}
          disabled={dateKeys[0].slice(0, 6) <= FIRST_DAY.slice(0, 6)}
        />
        <Text style={styles.title}>{`${year}年${m + 1}月`}</Text>
        {/* Stops at the month of the calendar's last day. */}
        <TextButton
          label="›"
          onPress={() => onChangeMonth(shiftMonth(month, 1))}
          disabled={dateKeys[0].slice(0, 6) >= LAST_DAY.slice(0, 6)}
        />
        {/* Balances the menu button, so the title stays centred. */}
        <View style={styles.menuSpace} />
      </View>

      {/* The month's intro if it has one, then square day cells with thin lines
          between them; scrolls if they don't fit. Keyed by month so a new month
          opens at the top instead of keeping the last month's scroll position. */}
      <ScrollView key={`${year}-${m}`}>
        {intro && (
          <View style={styles.intro}>
            <Text style={styles.introTheme}>{intro.theme}</Text>
            <Text style={styles.introTitle}>{intro.title}</Text>
            <Text style={styles.introBody}>{intro.body}</Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.cardClip}>
            <View style={styles.row}>
              {WEEKDAYS.map((w) => (
                <Text key={w} style={styles.weekday}>
                  {w}
                </Text>
              ))}
            </View>

            {weeks.map((week, w) => (
              <View key={w} style={styles.week}>
                {week.map((key, d) =>
                  key == null ? (
                    <View key={`blank-${d}`} style={[styles.cell, d > 0 && styles.cellDivider]} />
                  ) : (
                    <DayCell
                      key={key}
                      dateKey={key}
                      isToday={key === today}
                      hasNote={noted.has(key)}
                      // December 2026 starts the calendar on the 17th; the days before are dimmed and can't be opened.
                      outside={key < FIRST_DAY || key > LAST_DAY}
                      divider={d > 0}
                      onPress={() => onSelectDate(key)}
                    />
                  )
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

interface DayCellProps {
  dateKey: string;
  isToday: boolean;
  hasNote: boolean;
  outside: boolean;
  divider: boolean;
  onPress: () => void;
}

function DayCell({ dateKey, isToday, hasNote, outside, divider, onPress }: DayCellProps) {
  return (
    <Pressable
      style={[styles.cell, styles.dayCell, divider && styles.cellDivider]}
      onPress={onPress}
      disabled={outside}
    >
      <View style={[styles.dayBadge, isToday && styles.todayBadge]}>
        <Text style={[styles.dayNumber, isToday && styles.todayNumber, outside && styles.outsideNumber]}>
          {Number(dateKey.slice(6, 8))}
        </Text>
      </View>
      {/* A note left on a day before the calendar by an older build can't be opened, so it isn't marked. */}
      {hasNote && !outside && <View style={styles.noteMarker} />}
    </Pressable>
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
  // The shadow sits on the outer view; the inner one clips the cells to the rounded corners.
  card: {
    ...shadow,
    marginHorizontal: space.md,
    marginBottom: space.md,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
  },
  cardClip: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    // Shows through the blank cells before the 1st and after the last day.
    backgroundColor: palette.background,
  },
  row: {
    flexDirection: 'row',
    backgroundColor: palette.surface,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: space.sm,
    fontSize: fontSize.caption,
    color: palette.muted,
  },
  week: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  // Each of the 7 columns gets an equal width; aspectRatio makes the height match.
  cell: {
    flex: 1,
    aspectRatio: 1,
    overflow: 'hidden',
  },
  cellDivider: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  dayCell: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.surface,
  },
  dayBadge: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: space.xs,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBadge: {
    backgroundColor: palette.accent,
  },
  dayNumber: {
    fontSize: fontSize.small,
    color: palette.text,
  },
  todayNumber: {
    fontWeight: 'bold',
    color: palette.surface,
  },
  outsideNumber: {
    color: palette.muted,
    opacity: 0.5,
  },
  noteMarker: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: palette.warm,
    borderWidth: 1.5,
    borderColor: palette.surface,
  },
  intro: {
    ...shadow,
    gap: space.sm,
    marginHorizontal: space.md,
    marginBottom: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
  },
  introTheme: {
    fontSize: fontSize.caption,
    color: palette.accent,
  },
  introTitle: {
    fontFamily: serif,
    fontSize: fontSize.heading,
    lineHeight: 28,
    color: palette.heading,
  },
  introBody: {
    fontSize: fontSize.label,
    lineHeight: 22,
    color: palette.text,
  },
});
