/**
 * ADAMGEREK - Halı Saha Maç İlan Kartı (MatchCard)
 * Halı saha adı, il/ilçe, tarih, saat, mevki rozeti, eksik oyuncu sayısı ve ücret
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import { MatchListing } from '../types';
import { getPositionBadgeColors, getPositionIcon } from './PositionFilter';
import { formatTurkishDateTime } from '../utils/validation';

interface MatchCardProps {
  match: MatchListing;
  onPress: () => void;
  showOwnerControls?: boolean;
  onEdit?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onPress,
  showOwnerControls,
  onEdit,
  onCancel,
  onDelete,
}) => {
  const positionColors = getPositionBadgeColors(match.position);
  const positionIcon = getPositionIcon(match.position);
  const { date, time } = formatTurkishDateTime(match.matchDateTime);

  const isCancelled = match.status === 'cancelled';

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[styles.card, isCancelled && styles.cardCancelled]}
    >
      {/* Üst Kısım: Saha Adı ve Durum / İptal Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.pitchNameContainer}>
          <Ionicons name="football" size={18} color={COLORS.primary} style={styles.pitchIcon} />
          <Text style={styles.pitchName} numberOfLines={1}>
            {match.pitchName}
          </Text>
        </View>

        {isCancelled ? (
          <View style={styles.cancelledBadge}>
            <Text style={styles.cancelledBadgeText}>İPTAL EDİLDİ</Text>
          </View>
        ) : (
          <View style={[styles.positionBadge, { backgroundColor: positionColors.bg, borderColor: positionColors.border }]}>
            <Ionicons name={positionIcon} size={14} color={positionColors.text} style={styles.badgeIcon} />
            <Text style={[styles.positionBadgeText, { color: positionColors.text }]}>
              {match.position}
            </Text>
          </View>
        )}
      </View>

      {/* Konum Bilgisi (İl / İlçe) */}
      <View style={styles.locationRow}>
        <Ionicons name="location-sharp" size={14} color={COLORS.secondary} />
        <Text style={styles.locationText}>
          {match.city} / {match.district}
        </Text>
      </View>

      <View style={styles.divider} />

      {/* Tarih, Saat, Aranan Oyuncu ve Ücret */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.detailText}>{date}</Text>
        </View>

        <View style={styles.detailItem}>
          <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.detailText}>{time}</Text>
        </View>

        <View style={styles.detailItem}>
          <Ionicons name="person-add-outline" size={14} color={COLORS.primary} />
          <Text style={[styles.detailText, styles.highlightGreen]}>
            {match.neededPlayers} Eksik Oyuncu
          </Text>
        </View>

        <View style={styles.detailItem}>
          <Ionicons name="cash-outline" size={14} color={COLORS.warning} />
          <Text style={[styles.detailText, styles.highlightWarning]}>
            {match.pricePerPerson > 0 ? `${match.pricePerPerson} TL / kişi` : 'Ücretsiz'}
          </Text>
        </View>
      </View>

      {/* Alt Bölüm: İlan Sahibi Bilgisi */}
      <View style={styles.footerRow}>
        <View style={styles.ownerInfo}>
          <Ionicons name="person-circle-outline" size={16} color={COLORS.textMuted} />
          <Text style={styles.ownerName} numberOfLines={1}>
            İlan Sahibi: {match.ownerName}
          </Text>
        </View>

        {showOwnerControls ? (
          <View style={styles.controlsRow}>
            {onEdit && !isCancelled ? (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={onEdit}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="create-outline" size={18} color={COLORS.secondary} />
              </TouchableOpacity>
            ) : null}

            {onCancel && !isCancelled ? (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={onCancel}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle-outline" size={18} color={COLORS.warning} />
              </TouchableOpacity>
            ) : null}

            {onDelete ? (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={onDelete}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <View style={styles.viewDetailHint}>
            <Text style={styles.viewDetailText}>Detay</Text>
            <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  cardCancelled: {
    opacity: 0.65,
    borderColor: COLORS.dangerAlpha,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pitchNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.sm,
  },
  pitchIcon: {
    marginRight: 8,
  },
  pitchName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    flex: 1,
  },
  positionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 1,
  },
  badgeIcon: {
    marginRight: 4,
  },
  positionBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  cancelledBadge: {
    backgroundColor: COLORS.dangerAlpha,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  cancelledBadgeText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  locationText: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.sm,
    marginLeft: 4,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.xs,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: SPACING.xs,
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginVertical: 4,
  },
  detailText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    marginLeft: 6,
  },
  highlightGreen: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  highlightWarning: {
    color: COLORS.warning,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ownerName: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginLeft: 4,
  },
  viewDetailHint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewDetailText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginRight: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    padding: 6,
    marginLeft: 8,
    borderRadius: BORDER_RADIUS.xs,
    backgroundColor: COLORS.surfaceLight,
  },
});

export default React.memo(MatchCard);
