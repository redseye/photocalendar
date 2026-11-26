// About us: the client's text from assets/info.txt, word for word, plus the
// alliance's name above the site address as in 電子日曆相關文字內容.docx. The
// address opens in the system browser like the A 次元傳送門 links.
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MENU_BUTTON_SIZE, MenuButton } from './Menu';
import { useInsets } from './safeArea';
import { fontSize, palette, radius, serif, shadow, space } from './theme';
import { showToast } from './toast';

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
          <Text style={styles.heading}>關於我們</Text>
          <Text style={styles.body}>
            {'沒有問題要解決，只有能力要建構。\n荷光性諮商性健康聯盟致力於推動全人性健康，以能力建構取向（S.E.X.A.I. System™）為核心。我們從身體、性與親密關係出發，陪伴人們理解自己的感受與需要，發展不同生命階段所需的能力。'}
          </Text>
          <View>
            <Text style={styles.body}>荷光性諮商性健康聯盟</Text>
            <Pressable
              onPress={openSite}
              hitSlop={8}
              accessibilityRole="link"
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}
            >
              <Text style={styles.linkText}>www.beonesexhealth.com</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>開發理念</Text>
          <Text style={styles.body}>{'讓能力建構走進日常生活--\n每天一個好奇，玩出一百種可能。'}</Text>
          <Text style={styles.body}>
            {'在 AI 讓答案更容易取得的時代，我們想用《Ａ次元日曆》為好奇留一點時間。每天一句金句、一個提問，邀你依自己的步調，寫下想法、試試新的做法，讓能力建構走進日常。'}
          </Text>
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
  heading: {
    fontFamily: serif,
    fontSize: fontSize.heading,
    color: palette.heading,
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
