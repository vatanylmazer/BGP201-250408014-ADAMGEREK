/**
 * ADAMGEREK - İlanlarım Ekranı (MyListingsScreen)
 * Kullanıcının açtığı maç ilanlarını listeleme, düzenleme, iptal etme ve silme.
 * Aktif ve iptal edilen ilanların ayrımı, onay pencereleri ve boş liste tasarımı.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { subscribeToMyMatches, cancelMatchListing, deleteMatchListing } from '../services/matchService';
import { MatchListing } from '../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants/theme';
import MatchCard from '../components/MatchCard';
import EmptyState from '../components/EmptyState';
import { isFirebaseConfigured } from '../services/firebase';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'MyListingsTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const MyListingsScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'cancelled'>('active');

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    if (isFirebaseConfigured) {
      setErrorMessage(null);
      const unsubscribe = subscribeToMyMatches(
        user.uid,
        (userMatches) => {
          setMatches(userMatches);
          setErrorMessage(null);
          setIsLoading(false);
        },
        (error) => {
          console.warn('İlanlarım yükleme uyarısı:', error.message);
          setErrorMessage(error.message);
          setIsLoading(false);
        }
      );

      return () => {
        unsubscribe();
      };
    } else {
      setIsLoading(false);
    }
  }, [user]);

  // İlan Düzenleme
  const handleEdit = (match: MatchListing) => {
    navigation.navigate('CreateMatch', { matchToEdit: match });
  };

  // İlan İptal Etme
  const handleCancel = (match: MatchListing) => {
    Alert.alert(
      'İlanı İptal Et',
      `"${match.pitchName}" maç ilanınızı iptal etmek istiyor musunuz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'İptal Et',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            try {
              await cancelMatchListing(match.id, user.uid);
              // Yerel state güncelle
              setMatches((prev) =>
                prev.map((m) => (m.id === match.id ? { ...m, status: 'cancelled' } : m))
              );
              Alert.alert('Bilgi', 'İlanınız iptal edildi.');
            } catch (err: unknown) {
              const error = err as Error;
              Alert.alert('Hata', error.message || 'İşlem gerçekleştirilemedi.');
            }
          },
        },
      ]
    );
  };

  // İlanı Tamamen Silme
  const handleDelete = (match: MatchListing) => {
    Alert.alert(
      'İlanı Sil',
      `"${match.pitchName}" maç ilanını kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Kalıcı Olarak Sil',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            try {
              await deleteMatchListing(match.id, user.uid);
              // Yerel state'den kaldır
              setMatches((prev) => prev.filter((m) => m.id !== match.id));
              Alert.alert('Silindi', 'İlan başarıyla silindi.');
            } catch (err: unknown) {
              const error = err as Error;
              Alert.alert('Hata', error.message || 'İlan silinemedi.');
            }
          },
        },
      ]
    );
  };

  const activeMatches = matches.filter((m) => m.status === 'active');
  const cancelledMatches = matches.filter((m) => m.status === 'cancelled' || m.status === 'completed');

  const displayedMatches = activeTab === 'active' ? activeMatches : cancelledMatches;

  return (
    <View style={styles.container}>
      {/* Üst Başlık Çubuğu */}
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>İlanlarım</Text>
        <TouchableOpacity
          style={styles.newMatchButton}
          onPress={() => navigation.navigate('CreateMatch', {})}
        >
          <Ionicons name="add" size={20} color={COLORS.background} />
          <Text style={styles.newMatchButtonText}>Yeni İlan</Text>
        </TouchableOpacity>
      </View>

      {/* Segment Sekmesi (Aktif vs İptal Edilenler) */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'active' && styles.tabButtonActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text
            style={[styles.tabButtonText, activeTab === 'active' && styles.tabButtonTextActive]}
          >
            Aktif İlanlar ({activeMatches.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'cancelled' && styles.tabButtonActive]}
          onPress={() => setActiveTab('cancelled')}
        >
          <Text
            style={[styles.tabButtonText, activeTab === 'cancelled' && styles.tabButtonTextActive]}
          >
            İptal / Geçmiş ({cancelledMatches.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Liste */}
      {isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : errorMessage ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="İlanlar Alınamadı"
          message={errorMessage}
        />
      ) : (
        <FlatList
          data={displayedMatches}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MatchCard
              match={item}
              onPress={() => navigation.navigate('MatchDetail', { match: item })}
              showOwnerControls
              onEdit={() => handleEdit(item)}
              onCancel={() => handleCancel(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              icon={activeTab === 'active' ? 'football-outline' : 'close-circle-outline'}
              title={activeTab === 'active' ? 'Aktif İlanınız Yok' : 'İptal Edilen İlan Yok'}
              message={
                activeTab === 'active'
                  ? 'Şu anda yayında olan bir maç ilanınız bulunmuyor. Takımındaki eksik oyuncuları bulmak için hemen bir ilan oluşturabilirsin.'
                  : 'İptal edilmiş veya geçmiş bir maç ilanınız bulunmuyor.'
              }
              actionTitle={activeTab === 'active' ? 'Yeni İlan Oluştur' : undefined}
              onAction={activeTab === 'active' ? () => navigation.navigate('CreateMatch', {}) : undefined}
            />
          }
        />
      )}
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
  topBarTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
  },
  newMatchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  newMatchButtonText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginLeft: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceLight,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabButtonActive: {
    backgroundColor: COLORS.primaryAlpha,
    borderColor: COLORS.primary,
  },
  tabButtonText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  tabButtonTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
});

export default MyListingsScreen;
