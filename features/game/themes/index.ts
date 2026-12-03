import { PARTY_GAMES } from '../../party/catalog';
import type { GameMode } from '../../../types/game';

export interface GameModeTheme {
  id: GameMode;
  accent: string;
  accentSecondary: string;
  background: string;
  surface: string;
  glow: string;
  heroEmoji: string;
  atmosphere: 'campfire' | 'survival' | 'mystery' | 'storm' | 'versus' | 'spy' | 'chaos' | 'gold' | 'noir';
  lobbyTitle: string;
  roundTitle: string;
  victoryTitle: string;
}

export const GAME_MODE_THEMES: Record<GameMode, GameModeTheme> = {
  ...Object.fromEntries(PARTY_GAMES.map(g=>[g.id,{id:g.id,accent:g.accent,accentSecondary:g.accent,background:g.background,surface:g.surface,glow:g.accent+'33',heroEmoji:g.emoji,atmosphere:'mystery',lobbyTitle:g.name+' · Ekip',roundTitle:g.tagline,victoryTitle:'Final'}])) as Record<typeof PARTY_GAMES[number]['id'],GameModeTheme>,
  classic: {
    id: 'classic', accent: '#FF713D', accentSecondary: '#A16BFF', background: '#160F22', surface: '#241634', glow: 'rgba(255,113,61,0.25)', heroEmoji: '🦊', atmosphere: 'campfire', lobbyTitle: 'Kamp Ateşi Lobisi', roundTitle: 'Blöf Zamanı', victoryTitle: 'Kurnazlığın Kazandı',
  },
  survival: {
    id: 'survival', accent: '#EF4444', accentSecondary: '#F97316', background: '#180B0B', surface: '#2A1111', glow: 'rgba(239,68,68,0.28)', heroEmoji: '❤️‍🔥', atmosphere: 'survival', lobbyTitle: 'Hayatta Kalma Kampı', roundTitle: 'Canını Koru', victoryTitle: 'Son Tilki Ayakta',
  },
  suspicious: {
    id: 'suspicious', accent: '#A16BFF', accentSecondary: '#22D3EE', background: '#100B1A', surface: '#211333', glow: 'rgba(161,107,255,0.26)', heroEmoji: '🕵️', atmosphere: 'mystery', lobbyTitle: 'Şüpheliler Odası', roundTitle: 'Kimi İzliyorsun?', victoryTitle: 'Dedektif Raporu',
  },
  blitz: {
    id: 'blitz', accent: '#FFD166', accentSecondary: '#FF713D', background: '#17120A', surface: '#2B2110', glow: 'rgba(255,209,102,0.30)', heroEmoji: '⚡', atmosphere: 'storm', lobbyTitle: 'Fırtına İstasyonu', roundTitle: '7 Saniye!', victoryTitle: 'Hız Şampiyonu',
  },
  team_battle: {
    id: 'team_battle', accent: '#FF654D', accentSecondary: '#35B8FF', background: '#0E1220', surface: '#171D31', glow: 'rgba(53,184,255,0.24)', heroEmoji: '⚔️', atmosphere: 'versus', lobbyTitle: 'A/B Savaş Arenası', roundTitle: 'Takımını Taşı', victoryTitle: 'Zafer Bayrağı',
  },
  secret_missions: {
    id: 'secret_missions', accent: '#10B981', accentSecondary: '#84CC16', background: '#071713', surface: '#0E2A20', glow: 'rgba(16,185,129,0.26)', heroEmoji: '🗝️', atmosphere: 'spy', lobbyTitle: 'Gizli Operasyon', roundTitle: 'Görevini Sakla', victoryTitle: 'Görev Dosyası Açıldı',
  },
  double_trap: {
    id: 'double_trap', accent: '#EC4899', accentSecondary: '#A855F7', background: '#190C17', surface: '#2C1329', glow: 'rgba(236,72,153,0.28)', heroEmoji: '🎭', atmosphere: 'chaos', lobbyTitle: 'Çifte Tuzak Sahnesi', roundTitle: 'İki Blöf Kur', victoryTitle: 'Kaos Ustası',
  },
  golden_question: {
    id: 'golden_question', accent: '#F59E0B', accentSecondary: '#FDE047', background: '#171105', surface: '#2D230B', glow: 'rgba(245,158,11,0.30)', heroEmoji: '👑', atmosphere: 'gold', lobbyTitle: 'Altın Salon', roundTitle: 'Altın Tur', victoryTitle: 'Altın Taç',
  },
  detective_fox: {
    id: 'detective_fox', accent: '#8B5CF6', accentSecondary: '#38BDF8', background: '#080C16', surface: '#11192A', glow: 'rgba(139,92,246,0.25)', heroEmoji: '🔎', atmosphere: 'noir', lobbyTitle: 'Dedektif Bürosu', roundTitle: 'İpuçlarını Birleştir', victoryTitle: 'Dosya Çözüldü',
  },
  gizli_tilki: {
    id: 'gizli_tilki', accent: '#FF654D', accentSecondary: '#35B8FF', background: '#080E18', surface: '#121D2C', glow: 'rgba(53,184,255,0.25)', heroEmoji: '🦊', atmosphere: 'versus', lobbyTitle: 'Gizli Operasyon Merkezi', roundTitle: 'Operasyon Kararı', victoryTitle: 'Operasyon Tamamlandı',
  },
  orman_hazinesi: {
    id: 'orman_hazinesi', accent: '#7BC96F', accentSecondary: '#D9AD62', background: '#091812', surface: '#142A20', glow: 'rgba(123,201,111,0.27)', heroEmoji: '🗺️', atmosphere: 'survival', lobbyTitle: 'Kayıp Orman Seferi', roundTitle: 'Bir Sonraki Adım', victoryTitle: 'Hazineyi Bulan Ekip',
  },
  critical_signal: { id:'critical_signal', accent:'#38D9FF', accentSecondary:'#7BFFEA', background:'#061726', surface:'#0B3B55', glow:'rgba(56,217,255,0.24)', heroEmoji:'📡', atmosphere:'versus', lobbyTitle:'Gemi Kontrol Odası', roundTitle:'Sinyali Çöz', victoryTitle:'Mürettebat Kurtuldu' },
  drawing_chain: { id:'drawing_chain', accent:'#FF9D4D', accentSecondary:'#FFD166', background:'#21130E', surface:'#3B2017', glow:'rgba(255,157,77,0.24)', heroEmoji:'🎨', atmosphere:'chaos', lobbyTitle:'Çizim Atölyesi', roundTitle:'Takımın İçin Çiz', victoryTitle:'Kazanan Tilki Takımı' },
  kitchen_chaos: { id:'kitchen_chaos', accent:'#FFB84D', accentSecondary:'#FF6B54', background:'#21140F', surface:'#3A1D10', glow:'rgba(255,184,77,0.24)', heroEmoji:'🍳', atmosphere:'gold', lobbyTitle:'Servis Başlıyor', roundTitle:'Siparişi Yetiştir', victoryTitle:'Servis Rekoru' },
  pirate_cannon: { id:'pirate_cannon', accent:'#FFD166', accentSecondary:'#38D9FF', background:'#101C29', surface:'#1C3544', glow:'rgba(255,209,102,0.24)', heroEmoji:'🏴‍☠️', atmosphere:'storm', lobbyTitle:'Top Güvertesi', roundTitle:'Hedefe Kilitlen', victoryTitle:'Denizlerin Hakimi' },
  candy_match_arena: { id:'candy_match_arena', accent:'#FF79C9', accentSecondary:'#72DDFC', background:'#24132F', surface:'#4A1B50', glow:'rgba(255,121,201,0.24)', heroEmoji:'🍬', atmosphere:'chaos', lobbyTitle:'Şeker Arenası', roundTitle:'Eşleş ve Kazan', victoryTitle:'Arena Şampiyonu' },
  tilki_parkuru: { id:'tilki_parkuru', accent:'#57E7FF', accentSecondary:'#A78BFA', background:'#07151F', surface:'#102B3A', glow:'rgba(87,231,255,0.24)', heroEmoji:'🏁', atmosphere:'storm', lobbyTitle:'Neon Yarış Parkuru', roundTitle:'Atışını Ayarla', victoryTitle:'Parkurun Şampiyonu' },
  kivilcim_kapisma: { id:'kivilcim_kapisma', accent:'#FFE066', accentSecondary:'#FF8A4C', background:'#11120C', surface:'#292613', glow:'rgba(255,224,102,0.24)', heroEmoji:'⚡', atmosphere:'storm', lobbyTitle:'Refleks Arenası', roundTitle:'Sinyali Bekle', victoryTitle:'En Hızlı Tilki' },
  kizilkure_parkuru: { id:'kizilkure_parkuru', accent:'#FF665C', accentSecondary:'#FFD166', background:'#10141C', surface:'#242532', glow:'rgba(255,102,92,0.24)', heroEmoji:'🔴', atmosphere:'survival', lobbyTitle:'Kızılküre Parkuru', roundTitle:'Finişe Ulaş', victoryTitle:'Parkur Şampiyonu' },
};

export function getGameModeTheme(mode?: GameMode | null): GameModeTheme {
  return GAME_MODE_THEMES[mode ?? 'classic'];
}
