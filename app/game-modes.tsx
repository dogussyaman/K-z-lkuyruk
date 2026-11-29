import { View, Text, Pressable, ScrollView, StyleSheet, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronLeft, ArrowUpRight } from 'lucide-react-native';
import { FEATURED_GAMES, getGameFamilyLabel } from '@/features/game/modes';
import { getGameModeTheme } from '@/features/game/themes';
import { gameModeImages } from '@/assets/game-modes';
import { soundService } from '@/services/soundService';
import { goBackOrReplace } from '@/lib/backNavigation';
import { colors } from '@/theme';
export default function GameModesScreen() {
  const games = FEATURED_GAMES;
  return (
    <View style={s.root}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.bgDark, colors.bgDarkest, colors.bgDark]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.top}>
          <Pressable
            accessibilityLabel="Geri dön"
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => goBackOrReplace(router, '/(tabs)')}
          >
            <ChevronLeft color="#fff" />
          </Pressable>
          <Text style={s.eyebrow}>KIZILKUYRUK · OYUN EVRENİ</Text>
        </View>
        <Text style={s.title}>{'Klasik Blöf.\nHer tur başka bir tuzak.'}</Text>
        <Text style={s.lead}>
          Blöf, takım bulmacaları, refleks ve yarış modları. Ekibini topla, sana uygun oyunu seç.
        </Text>
        {games.map((g, i) => {
          const t = getGameModeTheme(g.id);
          return (
            <Pressable
              key={g.id}
              accessibilityRole="button"
              accessibilityLabel={`${g.name}. ${g.tagline}. ${g.playerCountLabel}.`}
              accessibilityHint="Bu oyun için oda ayarlarını açar"
              onPress={() => {
                soundService.play('click', 0.45);
                if (g.id === 'classic') router.push('/create-room');
                else router.push({ pathname: '/mode-create-room', params: { mode: g.id } });
              }}
              style={({ pressed }) => [
                s.card,
                { backgroundColor: colors.bgCard, borderColor: colors.borderStrong },
                pressed && { opacity: 0.8 },
              ]}
            >
              <ImageBackground
                source={gameModeImages[g.illustrationKey]}
                style={s.cardImage}
                imageStyle={s.cardArtwork}
                resizeMode="cover"
              >
                <LinearGradient
                  pointerEvents="none"
                  colors={['rgba(15, 16, 23, 0.25)', 'rgba(15, 16, 23, 0.80)', 'rgba(15, 16, 23, 0.96)']}
                  locations={[0, 0.48, 1]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={s.cardContent}>
                  <View style={s.row}>
                    <View style={[s.typePill, { backgroundColor: colors.orangeSurface, borderColor: colors.borderStrong }]}>
                      <Text style={[s.badge, { color: colors.coralSoft }]}>{getGameFamilyLabel(g.id)}</Text>
                    </View>
                    <ArrowUpRight size={21} color={colors.coralSoft} />
                  </View>
                  <View style={s.cardHeading}>
                    <Text style={s.symbol}>{t.heroEmoji}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={s.name}>{g.name}</Text>
                      <Text style={[s.tag, { color: t.accent }]}>{g.tagline}</Text>
                    </View>
                  </View>
                  <Text style={s.description}>
                    {g.id === 'classic'
                      ? 'Klasik, hızlı, takım, can ve özel tur kurallarını tek yerden seç. Diğer oyunlardan bağımsız soru–blöf deneyimi.'
                      : g.description}
                  </Text>
                  <View style={s.row}>
                    <View style={s.metaWrap}>
                      <Text style={s.meta}>{g.playerCountLabel}</Text>
                      <Text style={[s.metaDot, { color: t.accent }]}>·</Text>
                      <Text style={s.meta}>{g.estimatedDurationLabel}</Text>
                    </View>
                    <Text style={[s.cta, { color: t.accent }]}>EKİBİ TOPLA →</Text>
                  </View>
                </View>
              </ImageBackground>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
            onPress={() => { soundService.play('click', 0.4); router.push('/tilki-aramizda'); }}
          style={s.local}
        >
          <Text style={s.text}>
            Aynı yerde misiniz? Tek telefonla Tilki Aramızda ↗
          </Text>
          <Text style={s.small}>
            Yerel parti oyunu · çevrim içi oda gerektirmez
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bgDarkest },
  content: {
    padding: 20,
    paddingTop: 54,
    paddingBottom: 50,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
    gap: 18,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  eyebrow: {
    color: colors.coralSoft,
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '800',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 34,
    lineHeight: 43,
    fontWeight: '900',
    marginTop: 20,
  },
  lead: { color: colors.textSecondary, fontSize: 15, lineHeight: 23, maxWidth: 570 },
  filters: { gap: 8, paddingVertical: 8 },
  filter: {
    padding: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ffffff25',
  },
  active: { backgroundColor: colors.orangeDeep, borderColor: colors.orange },
  text: { color: colors.textPrimary, fontSize: 12, fontWeight: '700' },
  card: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  cardImage: { minHeight: 270, justifyContent: 'center' },
  cardArtwork: { opacity: 0.70 },
  cardContent: { padding: 22, gap: 17 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  badge: { fontSize: 10, letterSpacing: 1, fontWeight: '900' },
  typePill: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  cardHeading: { flexDirection: 'row', gap: 18, alignItems: 'center' },
  symbol: { fontSize: 46 },
  name: { color: colors.textPrimary, fontSize: 25, fontWeight: '900' },
  tag: { fontSize: 13, lineHeight: 19, marginTop: 5, fontWeight: '700' },
  description: { color: colors.textSecondary, fontSize: 14, lineHeight: 22 },
  meta: { color: colors.textMuted, fontSize: 11 },
  metaWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  metaDot: { fontSize: 15, fontWeight: '900' },
  cta: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  local: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 7,
  },
  small: { color: colors.textMuted, fontSize: 11 },
});
