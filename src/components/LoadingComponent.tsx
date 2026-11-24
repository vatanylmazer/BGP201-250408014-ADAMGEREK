/**
 * ADAMGEREK - Yükleniyor Bileşeni
 */

import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';

interface LoadingComponentProps {
  message?: string;
  fullScreen?: boolean;
}

export const LoadingComponent: React.FC<LoadingComponentProps> = ({
  message = 'Yükleniyor...',
  fullScreen = true,
}) => {
  return (
    <View style={[styles.container, fullScreen && styles.fullScreen]}>
      <View style={styles.iconContainer}>
        <Ionicons name="football-outline" size={40} color={COLORS.primary} />
      </View>
      <ActivityIndicator size="large" color={COLORS.primary} style={styles.spinner} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  iconContainer: {
    marginBottom: SPACING.md,
  },
  spinner: {
    marginVertical: SPACING.sm,
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
});

export default LoadingComponent;
