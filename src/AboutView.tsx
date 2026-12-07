// About us: the alliance's logo (assets/Brandlogo.png) and the client's text
// from their 2026-12-07 change requests, word for word, then the site address,
// which opens in the system browser like the A 次元傳送門 links. The creative
// concept that used to follow it has its own page (ConceptView.tsx).
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { useInsets } from './safeArea';
import { fontSize, palette, radius, serif, shadow, space } from './theme';
import { showToast } from './toast';

const PARAGRAPHS = [
  '荷光性諮商性健康聯盟，以呂嘉惠創立的能力建構取向 S.E.X.A.I. System™ 為核心，從全人性健康出發，建構一套涵蓋生命哲學、能力教育、諮商專業與文明發展的原創系統。',
  '我們相信，生命具有持續生成與次元轉化的可能。透過五大能力的鍛鍊、人格脊椎的建構與多脊椎的生成，開展獨特的生命樣態，創造屬於自己的存在方式。',
  '我們以理論研發、專業實踐與跨域創作，將生命哲學轉化為可感知、可體驗、可鍛鍊的日常實踐，讓教育、諮商、藝術與科技成為能力生成的多元媒材。',
  '在 AI 時代，我們以人類與 AI 共生的能力建構為新文明命題，開展智能交織、意識轉化與文明共創的可能。',
  '《Ａ次元日曆》正是這份生命哲學與文明願景的日常實踐。',
  '讓能力成為日常，讓語氣成為文明，讓創造成為生命的存在方式。',
];

function openSite() {
  // Rejects when no app on the device can open the address.
  Linking.openURL('https://www.beonesexhealth.com').catch(() => showToast('無法開啟連結', 'long'));
}

export function AboutView({ onOpenMenu }: { onOpenMenu: () => void }) {
  const insets = useInsets();
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <MenuButton onPress={onOpenMenu} />
        <Text style={styles.title}>關於我們</Text>
        {/* Balances the menu button, so the title stays centred. */}
        <View style={styles.menuSpace} />
      </View>

      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.card}>
          <Image
            source={require('../assets/Brandlogo.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="荷光性諮商性健康聯盟"
          />
          {PARAGRAPHS.map((text) => (
            <Text key={text} style={styles.body}>
              {text}
            </Text>
          ))}
          <Pressable
            onPress={openSite}
            hitSlop={8}
            accessibilityRole="link"
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <Text style={styles.linkText}>www.beonesexhealth.com</Text>
          </Pressable>
        </View>
      </ScrollView>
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
  list: {
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingTop: space.xs,
  },
  card: {
    ...shadow,
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
  },
  // The file's 650x586, scaled down.
  logo: {
    alignSelf: 'center',
    width: 180,
    height: 162,
    marginBottom: space.sm,
  },
  body: {
    fontSize: fontSize.body,
    lineHeight: 26,
    color: palette.text,
  },
  // Only as wide as the address, so a tap beside it does nothing.
  link: {
    alignSelf: 'flex-start',
    borderRadius: radius.md,
  },
  pressed: {
    backgroundColor: palette.sunken,
  },
  linkText: {
    fontSize: fontSize.body,
    color: palette.accent,
    textDecorationLine: 'underline',
  },
});
