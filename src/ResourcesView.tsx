// A 次元傳送門, the related resources (WBS 8): one card per link in resources.ts,
// opened in the system browser.
import * as Clipboard from 'expo-clipboard';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { RESOURCES, type Resource } from './resources';
import { useInsets } from './safeArea';
import { TextButton } from './TextButton';
import { fontSize, palette, radius, serif, shadow, space } from './theme';
import { showToast } from './toast';

function openResource({ url }: Resource) {
  if (url === '') {
    showToast('連結尚未提供', 'short');
    return;
  }
  // Rejects when no app on the device can open the address.
  Linking.openURL(url).catch(() => showToast('無法開啟連結', 'long'));
}

function copyPassword({ password = '' }: Resource) {
  Clipboard.setStringAsync(password).then(
    () => showToast('已複製密碼', 'short'),
    () => showToast('複製失敗', 'long')
  );
}

export function ResourcesView({ onOpenMenu }: { onOpenMenu: () => void }) {
  const insets = useInsets();
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <MenuButton onPress={onOpenMenu} />
        <Text style={styles.title}>A 次元傳送門</Text>
        {/* Balances the menu button, so the title stays centred. */}
        <View style={styles.menuSpace} />
      </View>

      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.tagline}>今天的好奇，還可以繼續玩！</Text>
        {RESOURCES.map((resource) => (
          <Pressable
            key={resource.title}
            onPress={() => openResource(resource)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <Image source={resource.image} style={styles.icon} />
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>{resource.title}</Text>
              <Text style={styles.description}>{resource.description}</Text>
              {resource.note != null && (
                <View style={styles.noteRow}>
                  {/* Selectable, so the password can also be copied with a long press. */}
                  <Text selectable style={styles.note}>
                    {resource.note}
                  </Text>
                  {resource.password != null && (
                    // Its own touch target: tapping it copies, it doesn't open the link.
                    <TextButton small label="複製" onPress={() => copyPassword(resource)} />
                  )}
                </View>
              )}
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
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
  list: {
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingTop: space.xs,
  },
  card: {
    ...shadow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
  },
  pressed: {
    backgroundColor: palette.sunken,
  },
  tagline: {
    textAlign: 'center',
    fontSize: fontSize.body,
    color: palette.muted,
  },
  icon: {
    width: 56,
    height: 56,
  },
  cardTitle: {
    fontFamily: serif,
    fontSize: fontSize.heading,
    color: palette.heading,
  },
  description: {
    marginTop: space.xs,
    fontSize: fontSize.caption,
    color: palette.muted,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.xs,
  },
  note: {
    flexShrink: 1,
    fontSize: fontSize.caption,
    color: palette.text,
  },
  chevron: {
    fontSize: fontSize.title,
    color: palette.muted,
  },
});
