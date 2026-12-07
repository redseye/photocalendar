// The top-left menu (WBS 6): a button on every page and the panel it opens.
import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useInsets } from './safeArea';
import { fontSize, palette, radius, serif, shadow, space } from './theme';

export type Page = 'day' | 'month' | 'year' | 'resources' | 'about' | 'concept' | 'export';

// Each item starts with a thin line icon, all from the one Feather set.
const ITEMS: { page: Page; label: string; icon: ComponentProps<typeof Feather>['name'] }[] = [
  { page: 'day', label: '今日', icon: 'sun' },
  { page: 'month', label: '月曆', icon: 'calendar' },
  { page: 'year', label: '年度總覽', icon: 'grid' },
  { page: 'resources', label: 'A 次元傳送門', icon: 'log-in' },
  { page: 'about', label: '關於我們', icon: 'info' },
  { page: 'concept', label: '創作理念', icon: 'feather' },
  { page: 'export', label: '匯出筆記', icon: 'share' },
];

// The icon font isn't embedded in the native app like the serif font; loading
// it at startup keeps the icons from appearing late the first time the menu
// opens. If this fails, the icons load themselves when the menu opens.
export function preloadMenuIcons(): void {
  Feather.loadFont().catch(() => {});
}

// Same size as the button, for pages that balance their title with it.
export const MENU_BUTTON_SIZE = 40;

export function MenuButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="選單"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={styles.bar} />
      <View style={styles.bar} />
      <View style={styles.bar} />
    </Pressable>
  );
}

interface PanelProps {
  current: Page;
  onSelect: (page: Page) => void;
  onClose: () => void;
}

// Drawn over the page, under the menu button; a tap outside the panel closes it.
export function MenuPanel({ current, onSelect, onClose }: PanelProps) {
  const insets = useInsets();
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable
        style={[StyleSheet.absoluteFill, styles.backdrop]}
        onPress={onClose}
        accessibilityLabel="關閉選單"
      />
      <View style={[styles.panel, { top: insets.top + 8 + MENU_BUTTON_SIZE + 6 }]}>
        {ITEMS.map(({ page, label, icon }) => (
          <Pressable
            key={page}
            onPress={() => onSelect(page)}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: page === current }}
            style={({ pressed }) => [
              styles.item,
              page === current && styles.currentItem,
              pressed && styles.pressed,
            ]}
          >
            <Feather
              name={icon}
              size={18}
              color={page === current ? palette.accent : palette.muted}
              accessibilityElementsHidden
              importantForAccessibility="no"
            />
            <Text style={[styles.label, page === current && styles.currentLabel]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MENU_BUTTON_SIZE,
    height: MENU_BUTTON_SIZE,
    borderRadius: MENU_BUTTON_SIZE / 2,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  pressed: {
    backgroundColor: palette.sunken,
  },
  bar: {
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: palette.heading,
  },
  backdrop: {
    backgroundColor: 'rgba(44, 52, 66, 0.18)',
  },
  panel: {
    ...shadow,
    position: 'absolute',
    left: space.md,
    minWidth: 200,
    padding: space.sm,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: 14,
    paddingVertical: space.md,
    borderRadius: radius.md,
  },
  currentItem: {
    backgroundColor: palette.accentSoft,
  },
  label: {
    fontFamily: serif,
    fontSize: fontSize.body,
    color: palette.heading,
  },
  currentLabel: {
    color: palette.accent,
  },
});
