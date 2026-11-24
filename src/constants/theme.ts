/**
 * ADAMGEREK - Merkezi Tasarım Sistemi ve Tema Sabitleri
 * Futbol sahası yeşili, derin lacivert ve antrasit tonlarıyla modern spor kimliği
 */

export const COLORS = {
  // Arka Plan Renkleri
  background: '#0B132B',       // Derin Gece Laciverti
  surface: '#111D3D',          // Yüzey / Kart Arka Planı
  surfaceLight: '#1C2A52',     // Açık Kart / Vurgulu Yüzey
  surfaceCard: '#152246',      // Liste Kartı Arka Planı
  surfaceInput: '#0E1733',     // Form Input Arka Planı
  border: '#243360',           // Kart ve Ayrım Çizgisi
  borderLight: '#314478',      // Odaklanmış Çizgi

  // Ana Vurgu (Futbol Sahası Canlı Yeşili)
  primary: '#00E676',          // Canlı Saha Yeşili
  primaryDark: '#00B248',      // Koyu Yeşil (basılı durumlar)
  primaryLight: '#69F0AE',     // Açık Yeşil (parlama & ikonlar)
  primaryAlpha: 'rgba(0, 230, 118, 0.12)', // Yeşil saydam arkaplan
  primaryAlphaBorder: 'rgba(0, 230, 118, 0.3)',

  // İkincil Vurgular
  secondary: '#38BDF8',        // Elektrik Mavisi
  secondaryAlpha: 'rgba(56, 189, 248, 0.12)',

  // Metin Renkleri
  textPrimary: '#FFFFFF',      // Ana Başlık ve Önemli Metinler
  textSecondary: '#94A3B8',    // Açıklamalar ve Etiketler
  textMuted: '#64748B',        // Pasif / Yardımcı Metinler
  textInverse: '#0B132B',      // Açık arkaplan üzerindeki koyu metin

  // Durum Renkleri
  success: '#00E676',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerAlpha: 'rgba(239, 68, 68, 0.12)',
  info: '#38BDF8',

  // Mevki Renkleri (Futbol Pozisyon Etiketleri)
  positionGK: '#F59E0B',       // Kaleci (Altın Sarısı)
  positionGKAlpha: 'rgba(245, 158, 11, 0.15)',
  positionDF: '#3B82F6',       // Defans (Güven Veren Mavi)
  positionDFAlpha: 'rgba(59, 130, 246, 0.15)',
  positionMF: '#10B981',       // Orta Saha (Yeşil)
  positionMFAlpha: 'rgba(16, 185, 129, 0.15)',
  positionFW: '#F43F5E',       // Forvet (Ateşli Kırmızı-Pembe)
  positionFWAlpha: 'rgba(244, 63, 94, 0.15)',
  positionANY: '#A855F7',      // Fark Etmez (Mor)
  positionANYAlpha: 'rgba(168, 85, 247, 0.15)',

  // İlan Durum Renkleri
  statusActive: '#00E676',
  statusCancelled: '#EF4444',
  statusCompleted: '#64748B',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  huge: 32,
};

export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
};

export const FONT_SIZES = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  huge: 30,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6.27,
    elevation: 4,
  },
  glowGreen: {
    shadowColor: '#00E676',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6,
  },
};

export const THEME = {
  colors: COLORS,
  spacing: SPACING,
  borderRadius: BORDER_RADIUS,
  fontSizes: FONT_SIZES,
  shadows: SHADOWS,
};

export default THEME;
