/**
 * ADAMGEREK - İlan Detay Ekranı (MatchDetailScreen)
 * Saha adı, konum, adres, tarih, saat, mevki, eksik oyuncu, ücret, açıklama ve ilan sahibi bilgileri.
 * İlan sahibine özel düzenleme ve iptal etme onay mekanizmaları.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import { formatTurkishDateTime } from '../utils/validation';
import { getPositionBadgeColors, getPositionIcon } from '../components/PositionFilter';
import CustomButton from '../components/CustomButton';
import {
  cancelMatchListing,
  deleteMatchListing,
  subscribeToMatchById,
} from '../services/matchService';

type Props = NativeStackScreenProps<RootStackParamList, 'MatchDetail'>;

export const MatchDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { match } = route.params;
  const { user } = useAuth();

  const [currentMatch, setCurrentMatch] = useState(match);
  const [isProcessing, setIsProcessing] = useState(false);

  // İlan düzenlendiğinde veya durumu değiştiğinde Firestore'dan canlı güncelle
  useEffect(() => {
    const unsubscribe = subscribeToMatchById(
      match.id,
      (updatedMatch) => {
        if (updatedMatch) {
          setCurrentMatch(updatedMatch);
        }
      },
      (err) => {
        console.warn('İlan detay dinleme uyarısı:', err.message);
      }
    );
    return () => unsubscribe();
  }, [match.id]);

  const isOwner = user?.uid === currentMatch.ownerId;
  const isCancelled = currentMatch.status === 'cancelled';

  const { date, time } = formatTurkishDateTime(currentMatch.matchDateTime);
  const positionColors = getPositionBadgeColors(currentMatch.position);
  const positionIcon = getPositionIcon(currentMatch.position);

  // İlanı İptal Etme İşlemi (Onay pencereli)
  const handleCancelMatch = () => {
    Alert.alert(
      'İlanı İptal Et',
      'Bu halı saha maç ilanını iptal etmek istediğinize emin misiniz? Diğer kullanıcılar ilanın iptal edildiğini görecektir.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Evet, İptal Et',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            setIsProcessing(true);
            try {
              await cancelMatchListing(currentMatch.id, user.uid);
              setCurrentMatch((prev) => ({ ...prev, status: 'cancelled' }));
              Alert.alert('İlan İptal Edildi', 'Maç ilanı başarıyla iptal edildi.');
            } catch (err: unknown) {
              const error = err as Error;
              Alert.alert('Hata', error.message || 'İlan iptal edilemedi.');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ]
    );
  };

  // İlanı Tamamen Silme İşlemi (Onay pencereli)
  const handleDeleteMatch = () => {
    Alert.alert(
      'İlanı Sil',
      'Bu maçı kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Kalıcı Olarak Sil',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            setIsProcessing(true);
            try {
              await deleteMatchListing(currentMatch.id, user.uid);
              Alert.alert('Silindi', 'Maç ilanı başarıyla silindi.', [
                {
                  text: 'Tamam',
                  onPress: () => navigation.goBack(),
                },
              ]);
            } catch (err: unknown) {
              const error = err as Error;
              Alert.alert('Hata', error.message || 'İlan silinemedi.');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ]
    );
  };

  // İlan Sahibine Katılım İsteği Bildirimi
  const handleContactOwner = () => {
    Alert.alert(
      'Maça Katıl',
      `${currentMatch.ownerName} tarafından açılan bu maça katılmak istiyor musunuz? İlan sahibiyle iletişime geçebilirsiniz.`,
      [
        { text: 'Kapat', style: 'cancel' },
        {
          text: 'Katılmak İstiyorum',
          onPress: () => {
            Alert.alert(
              'Tebrikler!',
              'İlan sahibine katılım talebiniz iletildi. Halı saha maçı için hazırlıklara başlayabilirsiniz!'
            );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Üst Çubuk */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>İlan Detayı</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* İptal Durum Uyarısı */}
        {isCancelled ? (
          <View style={styles.cancelledBanner}>
            <Ionicons name="alert-circle" size={20} color={COLORS.danger} />
            <Text style={styles.cancelledBannerText}>
              Bu halı saha maç ilanı sahibi tarafından iptal edilmiştir.
            </Text>
          </View>
        ) : null}

        {/* Saha ve Konum Başlık Kartı */}
        <View style={styles.headerCard}>
          <View style={styles.headerPitchRow}>
            <Ionicons name="football" size={24} color={COLORS.primary} style={{ marginRight: 8 }} />
            <Text style={styles.pitchNameText}>{currentMatch.pitchName}</Text>
          </View>

          <View style={styles.locationRow}>
            <Ionicons name="location" size={16} color={COLORS.secondary} />
            <Text style={styles.locationText}>
              {currentMatch.city} / {currentMatch.district}
            </Text>
          </View>

          {currentMatch.address ? (
            <View style={styles.addressRow}>
              <Ionicons name="navigate-outline" size={14} color={COLORS.textMuted} />
              <Text style={styles.addressText}>{currentMatch.address}</Text>
            </View>
          ) : null}
        </View>

        {/* Maç Bilgileri Grid Kartı */}
        <View style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>Maç Bilgileri</Text>

          {/* Tarih ve Saat */}
          <View style={styles.infoItemRow}>
            <View style={styles.infoIconWrapper}>
              <Ionicons name="calendar" size={18} color={COLORS.secondary} />
            </View>
            <View style={styles.infoItemContent}>
              <Text style={styles.infoLabel}>Tarih</Text>
              <Text style={styles.infoValue}>{date}</Text>
            </View>
          </View>

          <View style={styles.infoItemRow}>
            <View style={styles.infoIconWrapper}>
              <Ionicons name="time" size={18} color={COLORS.secondary} />
            </View>
            <View style={styles.infoItemContent}>
              <Text style={styles.infoLabel}>Başlama Saati</Text>
              <Text style={styles.infoValue}>{time}</Text>
            </View>
          </View>

          {/* Aranan Mevki */}
          <View style={styles.infoItemRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: positionColors.bg }]}>
              <Ionicons name={positionIcon} size={18} color={positionColors.text} />
            </View>
            <View style={styles.infoItemContent}>
              <Text style={styles.infoLabel}>Aranan Mevki</Text>
              <Text style={[styles.infoValue, { color: positionColors.text, fontWeight: '700' }]}>
                {currentMatch.position}
              </Text>
            </View>
          </View>

          {/* Eksik Oyuncu Sayısı */}
          <View style={styles.infoItemRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: COLORS.primaryAlpha }]}>
              <Ionicons name="person-add" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.infoItemContent}>
              <Text style={styles.infoLabel}>Eksik Oyuncu Sayısı</Text>
              <Text style={[styles.infoValue, { color: COLORS.primary, fontWeight: '700' }]}>
                {currentMatch.neededPlayers} Kişi
              </Text>
            </View>
          </View>

          {/* Kişi Başı Ücret */}
          <View style={styles.infoItemRow}>
            <View style={[styles.infoIconWrapper, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
              <Ionicons name="cash" size={18} color={COLORS.warning} />
            </View>
            <View style={styles.infoItemContent}>
              <Text style={styles.infoLabel}>Kişi Başı Saha Ücreti</Text>
              <Text style={[styles.infoValue, { color: COLORS.warning, fontWeight: '700' }]}>
                {currentMatch.pricePerPerson > 0 ? `${currentMatch.pricePerPerson} TL` : 'Ücretsiz'}
              </Text>
            </View>
          </View>
        </View>

        {/* Açıklama Kartı */}
        <View style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>İlan Açıklaması</Text>
          <Text style={styles.descriptionText}>
            {currentMatch.description && currentMatch.description.trim() !== ''
              ? currentMatch.description
              : 'İlan sahibi özel bir açıklama belirtmedi.'}
          </Text>
        </View>

        {/* İlan Sahibi Bilgisi */}
        <View style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>İlan Sahibi</Text>
          <View style={styles.ownerRow}>
            <View style={styles.ownerAvatar}>
              <Ionicons name="person" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.ownerTextCol}>
              <Text style={styles.ownerNameText}>{currentMatch.ownerName}</Text>
              <Text style={styles.ownerUsernameText}>
                @{currentMatch.ownerUsername || 'kullanici'}
              </Text>
            </View>
          </View>
        </View>

        {/* Alt Eylemler */}
        <View style={styles.actionContainer}>
          {isOwner ? (
            <View style={styles.ownerActionsCol}>
              {!isCancelled ? (
                <>
                  <CustomButton
                    title="İlanı Düzenle"
                    onPress={() => navigation.navigate('CreateMatch', { matchToEdit: currentMatch })}
                    variant="outline"
                    icon={<Ionicons name="create-outline" size={18} color={COLORS.primary} />}
                    style={styles.actionBtn}
                  />
                  <CustomButton
                    title="İlanı İptal Et"
                    onPress={handleCancelMatch}
                    variant="secondary"
                    isLoading={isProcessing}
                    icon={<Ionicons name="close-circle-outline" size={18} color={COLORS.warning} />}
                    style={styles.actionBtn}
                  />
                </>
              ) : null}
              <CustomButton
                title="İlanı Kalıcı Olarak Sil"
                onPress={handleDeleteMatch}
                variant="danger"
                isLoading={isProcessing}
                icon={<Ionicons name="trash-outline" size={18} color="#FFFFFF" />}
                style={styles.actionBtn}
              />
            </View>
          ) : (
            <CustomButton
              title={isCancelled ? 'İlan İptal Edilmiştir' : 'Kadroya Katıl / İletişime Geç'}
              onPress={handleContactOwner}
              variant={isCancelled ? 'secondary' : 'primary'}
              disabled={isCancelled}
              icon={
                <Ionicons
                  name={isCancelled ? 'close-circle' : 'football'}
                  size={20}
                  color={isCancelled ? COLORS.textMuted : COLORS.background}
                />
              }
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  cancelledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerAlpha,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    marginBottom: SPACING.md,
  },
  cancelledBannerText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  headerCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  headerPitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  pitchNameText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  locationText: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginLeft: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  addressText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginLeft: 4,
  },
  infoCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  cardSectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.xs,
  },
  infoItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  infoIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  infoItemContent: {
    flex: 1,
  },
  infoLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginBottom: 2,
  },
  infoValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  descriptionText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    lineHeight: 22,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  ownerTextCol: {
    flex: 1,
  },
  ownerNameText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
  },
  ownerUsernameText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginTop: 2,
  },
  actionContainer: {
    marginTop: SPACING.sm,
  },
  ownerActionsCol: {
    gap: SPACING.sm,
  },
  actionBtn: {
    marginBottom: SPACING.xs,
  },
});

export default MatchDetailScreen;
