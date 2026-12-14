// 創作理念, the calendar's creative concept: the app's key art (assets/concept.jpg,
// the client's 創作理念.png scaled to 1080) and the client's text from their
// 2026-12-07 change requests, word for word.
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { useInsets } from './safeArea';
import { fontSize, palette, radius, serif, shadow, space } from './theme';

const PARAGRAPHS = [
  '當 AI 開啟人類前所未有的創造可能，我們需要鍛鍊的，不只是使用科技的能力，更是開展認知、對齊自己、與不同存在共創的能力。',
  '《Ａ次元日曆》以能力建構取向 S.E.X.A.I. System™ 為理論底盤，將十二個新文明核心命題融入一年的生活節律，透過每日金句、好奇提問、AI 共創及新文明節，為人類的大腦預備一個持續開展可能性的暖身環境。',
  '這是一份為期365天的新文明邀請。讓好奇取代慣性，讓探索開展認知，讓創造成為日常，讓每個人在保有自身主體性的同時，玩出與人、與 AI、與世界共生的無限可能。',
  '新文明，不只是我們即將抵達的未來，更是我們每天都能參與生成的現在。',
  '每天一個好奇，玩出一百種可能。',
];

export function ConceptView({ onOpenMenu }: { onOpenMenu: () => void }) {
  const insets = useInsets();
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <MenuButton onPress={onOpenMenu} />
        <Text style={styles.title}>創作理念</Text>
        {/* Balances the menu button, so the title stays centred. */}
        <View style={styles.menuSpace} />
      </View>

      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.card}>
          <Image
            source={require('../assets/concept.jpg')}
            style={styles.art}
            resizeMode="cover"
            accessibilityLabel="Ａ次元日曆 365天玩出新文明"
          />
          {PARAGRAPHS.map((text) => (
            <Text key={text} style={styles.body}>
              {text}
            </Text>
          ))}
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
  // Square, as wide as the card.
  art: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    marginBottom: space.sm,
  },
  body: {
    fontSize: fontSize.body,
    lineHeight: 26,
    color: palette.text,
  },
});
