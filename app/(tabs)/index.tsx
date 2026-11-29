import { useTheme, useThemeStyles } from '@/theme/ThemeProvider';
import type { ThemeColors } from '@/theme/ThemeProvider';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Modal,
} from 'react-native';
import {
  Plus,
  LogIn,
  Zap,
  Gamepad2,
  ChevronRight,
  Flame,
  CheckCircle2,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { Screen, Button, Card, Badge, Avatar } from '@/components/ui';
import { colors, spacing, typography, radii, shadows } from '@/theme';
import { useGameStore } from '@/store/gameStore';
import { getRoomRecoveryRoute } from '@/services/roomRecovery';
import { useHaptics } from '@/hooks/useHaptics';
import { CATEGORY_OPTIONS } from '@/features/game/categories';

const QUICK_SCORING_RULES = [
  {
    key: 'correct',
    score: '+2',
    label: 'Doğru Bil',
    icon: CheckCircle2,
    color: colors.lime,
    iconBg: colors.successSurface,
  },
  {
    key: 'trap',
    score: '+1',
    label: 'Tuzağa Düşürme',
    icon: Zap,
    color: colors.orange,
    iconBg: colors.orangeSurface,
  },
  {
    key: 'victim',
    score: '0',
    label: 'Tuzağa Düşme',
    icon: ShieldCheck,
    color: colors.purpleSoft,
    iconBg: colors.purpleSurface,
  },
];

export default function HomeScreen() {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const {
    init,
    isLive,
    service,
    currentPlayer,
    authStatus,
    recoveryStatus,
    recoveryCode,
    recoveryRoom,
    continueSavedRoom,
    dismissRecoveryOffer,
    error,
    setError,
  } = useGameStore();
  const { trigger } = useHaptics();
  const [recovering, setRecovering] = useState(false);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [leaderPreview, setLeaderPreview] = useState<
    { id: string; name: string; avatarKey: string; score: number }[]
  >([]);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if (isLive && authStatus !== 'signed_in') return;
    service.getLeaderboard().then((lb) => {
      setLeaderPreview(
        lb
          .slice(0, 4)
          .map((p) => ({
            id: p.id,
            name: p.name,
            avatarKey: p.avatarKey,
            score: p.score,
          }))
      );
    }).catch((error) => console.error('Liderlik listesi yüklenemedi:', error));
  }, [authStatus, isLive, service]);

  useEffect(() => {
    if (isLive && authStatus === 'signed_out') router.replace('/auth');
  }, [isLive, authStatus]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(timer);
  }, [error, setError]);

  const handleContinueGame = async () => {
    if (recovering) return;
    setRecovering(true);
    setRecoveryError(null);
    try {
      const state = await continueSavedRoom();
      router.replace(getRoomRecoveryRoute(state, currentPlayer?.id ?? ''));
    } catch (cause) {
      setRecoveryError(cause instanceof Error ? cause.message : 'Oyuna devam edilemedi.');
    } finally {
      setRecovering(false);
    }
  };

  const goCreate = () => {
    trigger('light');
    router.push('/create-room');
  };
  const goJoin = () => {
    trigger('light');
    router.push('/join-room');
  };

  return (
    <Screen gradient diagonalSlice padded={false} edges={['top']}>
      <Modal
        visible={recoveryStatus === 'available' && !!recoveryCode}
        transparent
        animationType="fade"
        onRequestClose={dismissRecoveryOffer}
      >
        <View style={styles.recoveryOverlay}>
          <View style={styles.recoveryCard}>
            <Text style={styles.recoveryTitle}>Devam eden bir oyunun var</Text>
            <Text style={styles.recoveryText}>
              Oda {recoveryCode}
              {recoveryRoom
                ? ` · Tur ${recoveryRoom.currentRound}/${recoveryRoom.config.totalRounds}`
                : ' · Sunucu durumu alınamadı; yeniden deneyebilirsin'}
            </Text>
            {recoveryError ? <Text style={styles.recoveryError}>{recoveryError}</Text> : null}
            <Button
              label="Kaldığın Yerden Devam Et"
              onPress={() => void handleContinueGame()}
              variant="orange"
              loading={recovering}
              fullWidth
            />
            <Pressable
              onPress={dismissRecoveryOffer}
              disabled={recovering}
              style={styles.recoverySkip}
            >
              <Text style={styles.recoverySkipText}>Şimdilik Geç</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      {error ? (
        <View style={styles.storeError} accessibilityRole="alert">
          <Text style={styles.storeErrorText}>{error}</Text>
          <Pressable
            onPress={() => setError(null)}
            hitSlop={8}
            style={styles.storeErrorClose}
            accessibilityLabel="Kapat"
          >
            <X size={16} color={colors.dangerSoft} />
          </Pressable>
        </View>
      ) : null}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36, gap: 18 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 2 }}>
            <Text style={{ color: colors.orange, fontFamily: 'Poppins-Bold', fontSize: 12, letterSpacing: 1.2 }}>
              KIZILKUYRUK
            </Text>
            <Text style={{ color: colors.textPrimary, fontFamily: 'Poppins-SemiBold', fontSize: 18 }}>
              Merhaba, {currentPlayer?.name ?? 'Oyuncu'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profilini aç"
            accessibilityHint="Profil ve hesap ayarlarını görüntüler"
            onPress={() => router.push('/(tabs)/profil')}
            hitSlop={8}
            style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
          >
            <Avatar
              avatarKey={currentPlayer?.avatarUrl ?? currentPlayer?.avatarKey ?? 'fox'}
              userId={currentPlayer?.id}
              size={42}
              ring
            />
          </Pressable>
        </View>

        <View style={{
          backgroundColor: colors.bgCard,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 22,
          padding: 20,
          gap: 12,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <Flame color={colors.orange} size={17} />
            <Text style={{ color: colors.orange, fontFamily: 'Poppins-Bold', fontSize: 11, letterSpacing: 0.8 }}>
              ARKADAŞLARINLA OYNA
            </Text>
          </View>
          <Text style={{ color: colors.textPrimary, fontFamily: 'Poppins-Bold', fontSize: 26, lineHeight: 34 }}>
            Blöf yap. Tuzak kur. Kazan.
          </Text>
          <Text style={{ color: colors.textSecondary, fontFamily: 'Poppins-Regular', fontSize: 14, lineHeight: 21 }}>
            Sorulara cevap ver, inandırıcı tuzaklar hazırla ve arkadaşlarının aklını karıştır.
          </Text>
          <View style={{ gap: 10, marginTop: 4 }}>
            <Button
              label="Oda Oluştur"
              onPress={goCreate}
              variant="orange"
              size="lg"
              fullWidth
              icon={<Plus color="#FFFFFF" size={19} />}
            />
            <Button
              label="Odaya Katıl"
              onPress={goJoin}
              variant="secondary"
              size="lg"
              fullWidth
              icon={<LogIn color={colors.textPrimary} size={18} />}
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tüm oyun modlarını keşfet"
          accessibilityHint="Klasik Blöf dışındaki oyunları ve kurallarını açar"
          onPress={() => router.push('/game-modes')}
          style={({ pressed }) => ({
            minHeight: 82,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 13,
            padding: 16,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.bgSurfaceAlt,
            opacity: pressed ? 0.88 : 1,
          })}
        >
          <View style={{
            width: 46, height: 46, borderRadius: 14,
            backgroundColor: colors.orangeSurface,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Gamepad2 color={colors.orange} size={23} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={{ color: colors.textPrimary, fontFamily: 'Poppins-Bold', fontSize: 15 }}>
              Farklı oyun modları
            </Text>
            <Text style={{ color: colors.textSecondary, fontFamily: 'Poppins-Regular', fontSize: 12, lineHeight: 18 }}>
              Soygun, gizli roller, takım oyunları ve daha fazlası.
            </Text>
          </View>
          <ChevronRight color={colors.textSecondary} size={20} />
        </Pressable>

        <View style={{ gap: 10 }}>
          <Text style={{ color: colors.textPrimary, fontFamily: 'Poppins-Bold', fontSize: 17 }}>
            Puanlama
          </Text>
          <View style={{ flexDirection: 'row', gap: 9 }}>
            {QUICK_SCORING_RULES.map((rule) => {
              const Icon = rule.icon;
              return (
                <View
                  key={rule.key}
                  style={{
                    flex: 1,
                    minHeight: 94,
                    padding: 11,
                    borderRadius: 15,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.bgCard,
                    justifyContent: 'space-between',
                    gap: 7,
                  }}
                >
                  <Icon color={rule.color} size={18} />
                  <Text style={{ color: rule.color, fontFamily: 'Poppins-Bold', fontSize: 20 }}>
                    {rule.score}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontFamily: 'Poppins-Medium', fontSize: 10, lineHeight: 14 }}>
                    {rule.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 11 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.textPrimary, fontFamily: 'Poppins-Bold', fontSize: 17 }}>
              Kategoriler
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tüm kategorileri gör"
              onPress={() => router.push('/category-select')}
              hitSlop={8}
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 5 }}
            >
              <Text style={{ color: colors.orange, fontFamily: 'Poppins-SemiBold', fontSize: 13 }}>
                Tümünü Gör
              </Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
            {CATEGORY_OPTIONS.map((category) => (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                accessibilityLabel={category.name + ' kategorisini seç'}
                onPress={() => router.push('/category-select')}
                style={({ pressed }) => ({
                  minHeight: 48,
                  width: '48%',
                  flexGrow: 1,
                  flexBasis: '46%',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 9,
                  paddingHorizontal: 12,
                  borderRadius: 13,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.bgCard,
                  opacity: pressed ? 0.82 : 1,
                })}
              >
                <Text style={{ fontSize: 19 }}>{category.emoji}</Text>
                <Text numberOfLines={1} style={{ flex: 1, color: colors.textPrimary, fontFamily: 'Poppins-Medium', fontSize: 12 }}>
                  {category.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {leaderPreview.length > 0 ? (
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.textPrimary, fontFamily: 'Poppins-Bold', fontSize: 17 }}>
                Liderlik
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Liderlik tablosunun tamamını aç"
                onPress={() => router.push('/(tabs)/liderlik')}
                hitSlop={8}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 5 }}
              >
                <Text style={{ color: colors.orange, fontFamily: 'Poppins-SemiBold', fontSize: 13 }}>
                  Tümünü Gör
                </Text>
              </Pressable>
            </View>
            <Card variant="surface" style={{ padding: 12, gap: 10 }}>
              {leaderPreview.map((player, index) => (
                <View key={player.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ width: 22, color: colors.orange, fontFamily: 'Poppins-Bold', fontSize: 14 }}>
                    {index + 1}.
                  </Text>
                  <Avatar avatarKey={player.avatarKey} userId={player.id} size={34} />
                  <Text numberOfLines={1} style={{ flex: 1, color: colors.textPrimary, fontFamily: 'Poppins-Medium', fontSize: 13 }}>
                    {player.name}
                  </Text>
                  <Badge tone={index === 0 ? 'yellow' : 'neutral'}>{player.score} P</Badge>
                </View>
              ))}
            </Card>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  recoveryOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.72)',
  },
  storeError: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.dangerSurface,
    borderWidth: 1,
    borderColor: colors.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storeErrorText: {
    ...typography.caption,
    color: colors.dangerSoft,
    flex: 1,
    marginRight: spacing.sm,
  },
  storeErrorClose: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recoveryCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.xl,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  recoveryTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
  },
  recoveryText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  recoveryError: {
    ...typography.caption,
    color: colors.dangerSoft,
    textAlign: 'center',
  },
  recoverySkip: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  recoverySkipText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 100,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoPill: {
    transform: [{ rotate: '-2deg' }],
  },
  logoImage: {
    width: 144,
    height: 54,
  },
  profileBtn: {
    padding: 2,
  },
  heroContainer: {
    marginTop: spacing.md,
  },
  heroCard: {
    borderRadius: radii['2xl'],
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    overflow: 'hidden',
    ...shadows.card,
  },
  heroDiagonalStripe: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 140,
    height: 220,
    backgroundColor: colors.orangeSurface,
    opacity: 0.55,
    transform: [{ rotate: '-24deg' }],
  },
  heroContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLeftCol: {
    flex: 1.25,
    paddingRight: 6,
    minWidth: 0,
  },
  kickerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.orangeSurface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  kickerText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 10,
    color: colors.orange,
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 26,
    lineHeight: 32,
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.textSecondary,
    marginTop: 6,
  },
  mascotWrap: {
    flex: 0.75,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotImage: {
    width: 130,
    height: 130,
    borderRadius: radii.lg,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: spacing.lg,
  },
  primaryCta: {
    flex: 1.15,
    paddingHorizontal: spacing.sm,
  },
  secondaryCta: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  modeSpotlight: {
    marginTop: spacing.md,
    minHeight: 150,
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  modeSpotlightPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  modeSpotlightIcon: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: colors.orangeSurface,
    borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  modeSpotlightCopy: { flex: 1, minWidth: 0, paddingRight: 8 },
  modeSpotlightKicker: { color: colors.orange, fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  modeSpotlightTitle: { color: colors.textPrimary, fontFamily: 'Poppins-Bold', fontSize: 22, marginTop: 3 },
  modeSpotlightText: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 4 },
  modeSpotlightLink: { alignSelf: 'flex-start', marginTop: 12, minHeight: 34, borderRadius: 11, backgroundColor: colors.orangeDeep, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 4 },
  modeSpotlightLinkText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  modeSpotlightFox: { position: 'absolute', right: 11, top: 10, fontSize: 28, opacity: 0.82 },
  miniRulesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.md,
  },
  miniRuleCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
    borderColor: colors.border,
  },
  miniRuleCardContent: {
    minHeight: 62,
    paddingVertical: 8,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniRuleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  miniRuleIconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniRuleScore: {
    fontFamily: 'Poppins-Bold',
    fontSize: 13,
    letterSpacing: 0.2,
  },
  miniRuleLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    lineHeight: 14,
    color: colors.textPrimary,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  section: {
    marginTop: spacing['2xl'],
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    fontFamily: 'Poppins-Bold',
  },
  sectionLink: {
    ...typography.bodyMedium,
    color: colors.orange,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  categoriesScrollView: {
    marginHorizontal: -18,
  },
  categoriesScroll: {
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  catCardPressable: {
    marginRight: 12,
  },
  catCard: {
    width: 136,
    height: 104,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.bgCard,
    ...shadows.card,
  },
  catCardImage: {
    resizeMode: 'cover',
  },
  catCardContent: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  catEmojiCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.imageIconSurface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catEmoji: {
    fontSize: 18,
  },
  catName: {
    fontFamily: 'Poppins-Bold',
    fontSize: 13,
    lineHeight: 16,
    color: '#FFF',
    textShadowColor: colors.overlay,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  howToRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  howToCard: {
    padding: spacing.lg,
  },
  howToText: {
    flex: 1,
    minWidth: 0,
    paddingTop: 1,
  },
  howToBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  howToTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  howToDesc: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  leaderCard: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  leaderRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rankCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.bgSurfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankCircleFirst: {
    backgroundColor: colors.goldSurface,
    borderWidth: 1,
    borderColor: colors.yellow,
  },
  rankCircleSecond: {
    backgroundColor: colors.silverSurface,
  },
  rankCircleThird: {
    backgroundColor: colors.bgSurfaceAlt,
  },
  rankText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 12,
    color: colors.textMuted,
  },
  leaderName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
    minWidth: 0,
  },
  emptyText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: 12,
  },
});
