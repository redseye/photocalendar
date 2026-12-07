// Year overview (WBS 7): the 12 month images joined edge to edge into one
// picture, with the client's lines above and below; tapping a month opens its
// calendar.
import {
  Image,
  type ImageRequireSource,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { FIRST_DAY, fromKey, LAST_DAY } from './dates';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { MONTH_IMAGES } from './monthImages';
import type { Month } from './MonthView';
import { useInsets } from './safeArea';
import { TextButton } from './TextButton';
import { fontSize, palette, radius, serif, space } from './theme';

const COLUMNS = 3;
const PADDING = space.lg;

interface Props {
  year: number;
  today: string;
  onChangeYear: (year: number) => void;
  onSelectMonth: (month: Month) => void;
  onOpenMenu: () => void;
}

export function YearView({ year, today, onChangeYear, onSelectMonth, onOpenMenu }: Props) {
  const insets = useInsets();
  const { width } = useWindowDimensions();
  // 3 columns x 4 rows of square tiles with no gaps.
  const tile = Math.floor((width - PADDING * 2) / COLUMNS);
  const now = fromKey(today);
  const currentMonth = now.getFullYear() === year ? now.getMonth() : -1;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <MenuButton onPress={onOpenMenu} />
        {/* Stops at the year of the calendar's first day. */}
        <TextButton
          label="‹"
          onPress={() => onChangeYear(year - 1)}
          disabled={year <= fromKey(FIRST_DAY).getFullYear()}
        />
        <View style={styles.titleBox}>
          <Text style={styles.title}>{year}</Text>
          <Text style={styles.subtitle}>年度總覽</Text>
        </View>
        {/* Stops at the year of the calendar's last day. */}
        <TextButton
          label="›"
          onPress={() => onChangeYear(year + 1)}
          disabled={year >= fromKey(LAST_DAY).getFullYear()}
        />
        {/* Balances the menu button, so the title stays centred. */}
        <View style={styles.menuSpace} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.lead}>
          <Text style={styles.leadTitle}>新文明年度地圖</Text>
          <Text style={styles.leadText}>十二個命題，365 天的探索</Text>
        </View>
        <View style={[styles.mosaic, { width: tile * COLUMNS }]}>
          {MONTH_IMAGES.map((image, m) => (
            <MonthTile
              key={m}
              month={m}
              image={image}
              size={tile}
              isCurrent={m === currentMonth}
              onPress={() => onSelectMonth({ year, month: m })}
            />
          ))}
        </View>
        <View style={[styles.lead, styles.closing]}>
          <Text style={styles.closingTitle}>這一年，你想生成怎樣的自己？</Text>
          <Text style={styles.leadText}>讓好奇取代慣性，讓創造成為日常。</Text>
        </View>
      </ScrollView>
    </View>
  );
}

interface TileProps {
  month: number; // 0-11
  image: ImageRequireSource;
  size: number;
  isCurrent: boolean;
  onPress: () => void;
}

function MonthTile({ month, image, size, isCurrent, onPress }: TileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${month + 1}月${isCurrent ? '（本月）' : ''}`}
      style={({ pressed }) => [{ width: size, height: size }, pressed && styles.pressed]}
    >
      <Image source={image} style={styles.image} resizeMode="cover" />
      {/* Drawn over the image, so the current month doesn't shift the mosaic. */}
      {isCurrent && <View style={styles.currentFrame} />}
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
  titleBox: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontFamily: serif,
    fontSize: fontSize.display,
    color: palette.heading,
  },
  subtitle: {
    fontSize: fontSize.caption,
    color: palette.muted,
  },
  content: {
    paddingHorizontal: PADDING,
    paddingTop: space.xs,
  },
  lead: {
    alignItems: 'center',
    gap: space.xs,
    marginBottom: space.md,
  },
  closing: {
    marginTop: space.lg,
    marginBottom: 0,
  },
  leadTitle: {
    fontFamily: serif,
    fontSize: fontSize.heading,
    color: palette.heading,
  },
  closingTitle: {
    fontFamily: serif,
    fontSize: fontSize.body,
    color: palette.heading,
    textAlign: 'center',
  },
  leadText: {
    fontSize: fontSize.caption,
    color: palette.muted,
    textAlign: 'center',
  },
  mosaic: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.7,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  currentFrame: {
    ...StyleSheet.absoluteFill,
    borderWidth: 3,
    borderColor: palette.accent,
  },
});
