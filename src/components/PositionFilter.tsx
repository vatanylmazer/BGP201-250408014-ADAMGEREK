/**
 * ADAMGEREK - Futbol Mevki Filtresi ve Rozetleri (PositionFilter)
 * Kaleci, Defans, Orta Saha, Forvet ve Fark Etmez için dinamik renkler
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants/theme';
import { PositionType, POSITIONS_LIST } from '../types';

interface PositionFilterProps {
  selectedPosition: PositionType | 'Tümü';
  onSelectPosition: (position: PositionType | 'Tümü') => void;
  showAllOption?: boolean;
}

export const getPositionBadgeColors = (position: PositionType | 'Tümü') => {
  switch (position) {
    case 'Kaleci':
      return { bg: COLORS.positionGKAlpha, text: COLORS.positionGK, border: COLORS.positionGK };
    case 'Defans':
      return { bg: COLORS.positionDFAlpha, text: COLORS.positionDF, border: COLORS.positionDF };
    case 'Orta Saha':
      return { bg: COLORS.positionMFAlpha, text: COLORS.positionMF, border: COLORS.positionMF };
    case 'Forvet':
      return { bg: COLORS.positionFWAlpha, text: COLORS.positionFW, border: COLORS.positionFW };
    case 'Fark Etmez':
      return { bg: COLORS.positionANYAlpha, text: COLORS.positionANY, border: COLORS.positionANY };
    default:
      return { bg: COLORS.primaryAlpha, text: COLORS.primary, border: COLORS.primary };
  }
};

export const getPositionIcon = (position: PositionType | 'Tümü'): keyof typeof Ionicons.glyphMap => {
  switch (position) {
    case 'Kaleci':
      return 'hand-right-outline';
    case 'Defans':
      return 'shield-checkmark-outline';
    case 'Orta Saha':
      return 'compass-outline';
    case 'Forvet':
      return 'flash-outline';
    case 'Fark Etmez':
      return 'people-outline';
    default:
      return 'football-outline';
  }
};

export const PositionFilter: React.FC<PositionFilterProps> = ({
  selectedPosition,
  onSelectPosition,
  showAllOption = true,
}) => {
  const options: (PositionType | 'Tümü')[] = showAllOption
    ? ['Tümü', ...POSITIONS_LIST]
    : POSITIONS_LIST;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
    >
      {options.map((pos) => {
        const isSelected = selectedPosition === pos;
        const colors = getPositionBadgeColors(pos);
        const iconName = getPositionIcon(pos);

        return (
          <TouchableOpacity
            key={pos}
            activeOpacity={0.7}
            onPress={() => onSelectPosition(pos)}
            style={[
              styles.chip,
              isSelected ? styles.chipSelected : styles.chipUnselected,
              isSelected && { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name={iconName}
              size={16}
              color={isSelected ? colors.text : COLORS.textMuted}
              style={styles.chipIcon}
            />
            <Text
              style={[
                styles.chipText,
                isSelected ? { color: colors.text, fontWeight: '700' } : styles.chipTextUnselected,
              ]}
            >
              {pos}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    flexDirection: 'row',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.pill,
    marginRight: SPACING.sm,
    borderWidth: 1.5,
  },
  chipUnselected: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  chipSelected: {
    borderWidth: 1.5,
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    fontSize: FONT_SIZES.sm,
  },
  chipTextUnselected: {
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});

export default PositionFilter;
