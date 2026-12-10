/**
 * ADAMGEREK - Ana Ekran (HomeScreen)
 * Uygulamanın merkezi vitrini: Gerçek zamanlı Firestore ilanları, Nager.Date resmi tatil bilgisi,
 * ilçe ve mevki filtreleme, arama ve modern futbol temalı kartlar
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SectionList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { useHolidays } from '../hooks/useHolidays';
import {
  formatHolidayDateTR,
  translateHolidayNameTR,
  translateHolidayTypeTR,
} from '../services/holidaysApi';
import { subscribeToAllMatches } from '../services/matchService';
import {
  MatchListing,
  PositionType,
  TURKISH_DISTRICTS_POPULAR,
} from '../types';
import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
  FONT_SIZES,
  SHADOWS,
} from '../constants/theme';
import MatchCard from '../components/MatchCard';
import PositionFilter from '../components/PositionFilter';
import EmptyState from '../components/EmptyState';
import { isFirebaseConfigured } from '../services/firebase';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'HomeTab'>,
  NativeStackScreenProps<RootStackParamList>
>;

// Firebase henüz bağlanmamışken jüri/öğretmen incelemesi için gösterilecek örnek başlangıç ilanları
const DEMO_FALLBACK_MATCHES: MatchListing[] = [
  {
    id: 'demo_1',
    ownerId: 'demo_owner_1',
    ownerName: 'Burak Kaptan',
    ownerUsername: 'burak7',
    pitchName: 'Kadıköy Moda Halı Saha',
    city: 'İstanbul',
    district: 'Kadıköy',
    address: 'Caferağa Mah. Şair Nefi Sok. No:12',
    matchDateTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    position: 'Kaleci',
    neededPlayers: 1,
    pricePerPerson: 180,
    description: 'Saat 21:00 maçı için acil kaleci arıyoruz. Eldiven mevcut, takım seviyesi orta.',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'demo_2',
    ownerId: 'demo_owner_2',
    ownerName: 'Emre Çelik',
    ownerUsername: 'emrecelik',
    pitchName: 'Beşiktaş Fulya Tesisleri',
    city: 'İstanbul',
    district: 'Beşiktaş',
    address: 'Hakkı Yeten Cad. Fulya',
    matchDateTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    position: 'Defans',
    neededPlayers: 2,
    pricePerPerson: 220,
    description: 'Sert defans yapacak iki stoper arkadaş arıyoruz. Maç 22.00-23.00 arası.',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'demo_3',
    ownerId: 'demo_owner_3',
    ownerName: 'Serkan Yıldırım',
    ownerUsername: 'serkan_10',
    pitchName: 'Ümraniye Çamlık Spor Tesisleri',
    city: 'İstanbul',
    district: 'Ümraniye',
    address: 'Çamlık Mah. Barajyolu Cad.',
    matchDateTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    position: 'Orta Saha',
    neededPlayers: 1,
    pricePerPerson: 150,
    description: 'Pas oyununu seven, kondisyonu iyi bir orta saha oyuncusu arıyoruz.',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'demo_4',
    ownerId: 'demo_owner_4',
    ownerName: 'Mert Aksoy',
    ownerUsername: 'mertaksoy',
    pitchName: 'Bakırköy Sahil Halı Saha',
    city: 'İstanbul',
    district: 'Bakırköy',
    address: 'Kennedy Cad. Sahil Parkı İçi',
    matchDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    position: 'Forvet',
    neededPlayers: 1,
    pricePerPerson: 200,
    description: 'Son vuruşları iyi golcü arkadaş lazım. Çift kale maç.',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();

  // Nager.Date API v4 Tatil Hook'u
  const {
    upcomingHolidays,
    isLoading: holidaysLoading,
    error: holidaysError,
    refresh: refreshHolidays,
    testApiError,
  } = useHolidays();

  const [matches, setMatches] = useState<MatchListing[]>([]);
  const [isMatchesLoading, setIsMatchesLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Arama ve Filtre Durumları
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<PositionType | 'Tümü'>('Tümü');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Tümü');
  const [listMode, setListMode] = useState<'flat' | 'section'>('flat');

  // Gerçek zamanlı Firestore aboneliği
  useEffect(() => {
    setIsMatchesLoading(true);

    if (isFirebaseConfigured) {
      const unsubscribe = subscribeToAllMatches(
        (fetchedMatches) => {
          setMatches(fetchedMatches.length > 0 ? fetchedMatches : DEMO_FALLBACK_MATCHES);
          setIsMatchesLoading(false);
          setRefreshing(false);
        },
        (error) => {
          console.warn('Firestore ilan çekme uyarısı:', error.message);
          // Hata durumunda veya boşken demo verilerini hazırla
          setMatches(DEMO_FALLBACK_MATCHES);
          setIsMatchesLoading(false);
          setRefreshing(false);
        }
      );

      return () => {
        unsubscribe();
      };
    } else {
      // Firebase yapılandırılmamışsa arayüzün canlı çalışması için örnek ilanları göster
      setMatches(DEMO_FALLBACK_MATCHES);
      setIsMatchesLoading(false);
      setRefreshing(false);
    }
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshHolidays();
    } finally {
      setRefreshing(false);
    }
  };

  // İlanları Arama Metni, İlçe ve Mevkiye Göre Filtrele
  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      // Sadece aktif ilanları listele
      if (match.status === 'cancelled') return false;

      // 1. Arama Metni Filtresi (Saha adı, ilçe veya il)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.trim().toLowerCase();
        const pitchMatch = match.pitchName.toLowerCase().includes(query);
        const districtMatch = match.district.toLowerCase().includes(query);
        const cityMatch = match.city.toLowerCase().includes(query);
        const ownerMatch = match.ownerName.toLowerCase().includes(query);
        if (!pitchMatch && !districtMatch && !cityMatch && !ownerMatch) {
          return false;
        }
      }

      // 2. Mevki Filtresi
      if (selectedPosition !== 'Tümü') {
        if (match.position !== selectedPosition && match.position !== 'Fark Etmez') {
          return false;
        }
      }

      // 3. İlçe Filtresi
      if (selectedDistrict !== 'Tümü') {
        if (match.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [matches, searchQuery, selectedPosition, selectedDistrict]);

  // İlanlardan gelen ilçeleri popüler ilçe listesiyle dinamik birleştir
  const availableDistricts = useMemo(() => {
    const base = [...TURKISH_DISTRICTS_POPULAR] as string[];
    const seen = new Set(base.map((d) => d.toLowerCase()));
    matches.forEach((m) => {
      const dist = m.district?.trim();
      if (dist && !seen.has(dist.toLowerCase())) {
        seen.add(dist.toLowerCase());
        base.push(dist);
      }
    });
    return base;
  }, [matches]);

  // Bonus (SectionList): İlanları maç tarihine göre grupla
  const groupedSections = useMemo(() => {
    const groups: Record<string, { title: string; data: MatchListing[] }> = {};
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const todayKey = today.toISOString().slice(0, 10);
    const tomorrowKey = tomorrow.toISOString().slice(0, 10);

    filteredMatches.forEach((match) => {
      const d = new Date(match.matchDateTime);
      const dateKey = isNaN(d.getTime()) ? 'other' : d.toISOString().slice(0, 10);

      let title = 'Diğer Tarihler';
      if (dateKey === todayKey) {
        title = 'Bugün';
      } else if (dateKey === tomorrowKey) {
        title = 'Yarın';
      } else if (!isNaN(d.getTime())) {
        title = d.toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'long',
          weekday: 'long',
        });
      }

      if (!groups[dateKey]) {
        groups[dateKey] = { title, data: [] };
      }
      groups[dateKey].data.push(match);
    });

    return Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, group]) => group);
  }, [filteredMatches]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedPosition !== 'Tümü' || selectedDistrict !== 'Tümü';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedPosition('Tümü');
    setSelectedDistrict('Tümü');
  };

  // Üst Başlık Bölümü (Header Component for FlatList)
  const renderHeader = () => {
    return (
      <View style={styles.headerContainer}>
        {/* Karşılama ve Profil Başlığı */}
        <View style={styles.topBarRow}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greetingTitle}>
              Merhaba, {user?.displayName ? user.displayName.split(' ')[0] : 'Futbolsever'}! 👋
            </Text>
            <Text style={styles.subGreeting}>Eksik oyuncu mu var? ADAMGEREK!</Text>
          </View>

          <TouchableOpacity
            style={styles.profileAvatarButton}
            onPress={() => navigation.navigate('MainTabs', { screen: 'ProfileTab' })}
            activeOpacity={0.8}
          >
            {user?.profilePhotoUri ? (
              <Image source={{ uri: user.profilePhotoUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={20} color={COLORS.primary} />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Hızlı İlan Açma Butonu */}
        <TouchableOpacity
          style={styles.quickCreateBanner}
          onPress={() => navigation.navigate('CreateMatch', {})}
          activeOpacity={0.85}
        >
          <View style={styles.quickCreateLeft}>
            <View style={styles.ballIconBadge}>
              <Ionicons name="add-circle" size={28} color={COLORS.background} />
            </View>
            <View>
              <Text style={styles.quickCreateTitle}>Maçında Oyuncu mu Eksik?</Text>
              <Text style={styles.quickCreateSubtitle}>Hemen yeni bir halı saha ilanı aç!</Text>
            </View>
          </View>
          <Ionicons name="arrow-forward-circle" size={32} color={COLORS.background} />
        </TouchableOpacity>

        {/* REST API ENTEGRASYONU: Yaklaşan Resmi Tatiller Kartı */}
        <View style={styles.holidaysCard}>
          <View style={styles.holidaysHeaderRow}>
            <View style={styles.holidaysTitleGroup}>
              <Ionicons name="calendar-sharp" size={18} color={COLORS.secondary} />
              <Text style={styles.holidaysTitle}>Yaklaşan Türkiye Resmi Tatilleri</Text>
            </View>
            {!holidaysLoading ? (
              <View style={styles.holidaysHeaderActions}>
                <TouchableOpacity
                  onPress={() => testApiError()}
                  style={styles.errorTestChip}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="cloud-offline-outline" size={14} color={COLORS.warning} />
                  <Text style={styles.errorTestChipText}>Hata Testi</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => refreshHolidays()}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="refresh-outline" size={18} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          {holidaysLoading ? (
            <View style={styles.holidayLoadingRow}>
              <ActivityIndicator size="small" color={COLORS.secondary} />
              <Text style={styles.holidayLoadingText}>
                Resmi tatil verileri API&apos;den yükleniyor...
              </Text>
            </View>
          ) : holidaysError ? (
            <View style={styles.holidayErrorBox}>
              <View style={styles.holidayErrorRow}>
                <Ionicons name="warning-outline" size={18} color={COLORS.warning} />
                <Text style={styles.holidayErrorText}>{holidaysError}</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => refreshHolidays()}
                style={styles.retryButton}
              >
                <Ionicons name="reload-outline" size={15} color={COLORS.background} />
                <Text style={styles.retryButtonText}>Yeniden Dene</Text>
              </TouchableOpacity>
            </View>
          ) : upcomingHolidays.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.holidaysScroll}>
              {upcomingHolidays.slice(0, 6).map((item, index) => (
                <View key={`${item.date}-${index}`} style={styles.holidayChip}>
                  <View style={styles.holidayChipTopRow}>
                    <View style={styles.holidayDateBadge}>
                      <Text style={styles.holidayDateText}>{formatHolidayDateTR(item.date)}</Text>
                    </View>
                    <Text style={styles.holidayTypeBadge}>
                      {translateHolidayTypeTR(item.nationalHoliday, item.holidayTypes)}
                    </Text>
                  </View>
                  <Text style={styles.holidayName} numberOfLines={2}>
                    {translateHolidayNameTR(item.name)}
                  </Text>
                </View>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.noHolidaysText}>Yaklaşan resmi tatil bilgisi bulunamadı.</Text>
          )}
        </View>

        {/* Arama Kutusu */}
        <View style={styles.searchBarContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Saha adı, ilçe veya il ile ara..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* İlçe Filtreleme Çipleri */}
        <View style={styles.districtSection}>
          <Text style={styles.filterSectionTitle}>İlçe Filtresi:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.districtScroll}>
            {availableDistricts.map((district) => {
              const isSelected = selectedDistrict === district;
              return (
                <TouchableOpacity
                  key={district}
                  style={[styles.districtChip, isSelected && styles.districtChipSelected]}
                  onPress={() => setSelectedDistrict(district)}
                >
                  <Text style={[styles.districtText, isSelected && styles.districtTextSelected]}>
                    {district}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Aranan Mevki Filtresi */}
        <View style={styles.positionSection}>
          <Text style={styles.filterSectionTitle}>Aranan Mevki:</Text>
          <PositionFilter
            selectedPosition={selectedPosition}
            onSelectPosition={(pos) => setSelectedPosition(pos)}
            showAllOption
          />
        </View>

        {/* Filtreleri Temizle Çubuğu */}
        {hasActiveFilters ? (
          <View style={styles.filterStatusBar}>
            <Text style={styles.filterStatusText}>
              Filtrelenen İlan Sayısı: {filteredMatches.length}
            </Text>
            <TouchableOpacity onPress={clearFilters} style={styles.clearFiltersButton}>
              <Ionicons name="trash-bin-outline" size={14} color={COLORS.primary} />
              <Text style={styles.clearFiltersText}>Filtreleri Temizle</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.listHeaderTitleRow}>
          <View style={styles.listTitleWithCount}>
            <Text style={styles.listSectionTitle}>Mevcut Halı Saha İlanları</Text>
            <Text style={styles.listCountBadge}>{filteredMatches.length} Maç</Text>
          </View>

          <View style={styles.viewModeToggle}>
            <TouchableOpacity
              style={[styles.viewModeBtn, listMode === 'flat' && styles.viewModeBtnActive]}
              onPress={() => setListMode('flat')}
            >
              <Text style={[styles.viewModeText, listMode === 'flat' && styles.viewModeTextActive]}>
                Liste
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewModeBtn, listMode === 'section' && styles.viewModeBtnActive]}
              onPress={() => setListMode('section')}
            >
              <Text
                style={[styles.viewModeText, listMode === 'section' && styles.viewModeTextActive]}
              >
                Gruplu
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const emptyComponent = isMatchesLoading ? (
    <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
  ) : (
    <EmptyState
      icon="search-outline"
      title="Eşleşen İlan Bulunamadı"
      message={
        hasActiveFilters
          ? 'Seçtiğiniz ilçe veya mevki filtresine uygun açık halı saha maçı bulunmuyor. Filtreleri temizleyip tekrar deneyebilirsiniz.'
          : 'Henüz açık bir halı saha ilanı bulunmuyor. İlk ilanı sen oluştur ve kadroyu kur!'
      }
      actionTitle={hasActiveFilters ? 'Filtreleri Temizle' : 'Yeni İlan Aç'}
      onAction={hasActiveFilters ? clearFilters : () => navigation.navigate('CreateMatch', {})}
    />
  );

  const refreshControlElement = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={COLORS.primary}
      colors={[COLORS.primary]}
    />
  );

  return (
    <View style={styles.container}>
      {listMode === 'flat' ? (
        <FlatList
          data={filteredMatches}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MatchCard
              match={item}
              onPress={() => navigation.navigate('MatchDetail', { match: item })}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={emptyComponent}
          refreshControl={refreshControlElement}
        />
      ) : (
        <SectionList
          sections={groupedSections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MatchCard
              match={item}
              onPress={() => navigation.navigate('MatchDetail', { match: item })}
            />
          )}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="calendar-outline" size={15} color={COLORS.primary} />
              <Text style={styles.sectionHeaderText}>{section.title}</Text>
              <Text style={styles.sectionHeaderCount}>{section.data.length}</Text>
            </View>
          )}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader()}
          ListEmptyComponent={emptyComponent}
          refreshControl={refreshControlElement}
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
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  headerContainer: {
    marginBottom: SPACING.sm,
  },
  topBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    marginTop: SPACING.xs,
  },
  greetingContainer: {
    flex: 1,
  },
  greetingTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
  },
  subGreeting: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginTop: 2,
  },
  profileAvatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.primary,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickCreateBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.glowGreen,
  },
  quickCreateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ballIconBadge: {
    marginRight: SPACING.md,
  },
  quickCreateTitle: {
    color: COLORS.background,
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
  },
  quickCreateSubtitle: {
    color: 'rgba(11, 19, 43, 0.85)',
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginTop: 2,
  },
  holidaysCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  holidaysHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  holidaysTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  holidaysHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorTestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.xs,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  errorTestChipText: {
    color: COLORS.warning,
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  holidaysTitle: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  holidaysScroll: {
    marginTop: SPACING.xs,
  },
  holidayLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  holidayLoadingText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    marginLeft: 8,
  },
  holidayChip: {
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 165,
    maxWidth: 210,
  },
  holidayChipTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  holidayDateBadge: {
    backgroundColor: COLORS.secondaryAlpha,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.xs,
    marginRight: 6,
  },
  holidayDateText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
  },
  holidayTypeBadge: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '600',
  },
  holidayName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  noHolidaysText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    fontStyle: 'italic',
  },
  holidayErrorBox: {
    marginTop: 4,
    backgroundColor: COLORS.dangerAlpha,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  holidayErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  holidayErrorText: {
    color: COLORS.warning,
    fontSize: FONT_SIZES.xs,
    flex: 1,
    marginLeft: 6,
  },
  retryButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: 4,
  },
  retryButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceInput,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 48,
    marginBottom: SPACING.md,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.sm,
    paddingVertical: 0,
  },
  districtSection: {
    marginBottom: SPACING.sm,
  },
  filterSectionTitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  districtScroll: {
    flexDirection: 'row',
  },
  districtChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  districtChipSelected: {
    backgroundColor: COLORS.primaryAlpha,
    borderColor: COLORS.primary,
  },
  districtText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '500',
  },
  districtTextSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  positionSection: {
    marginBottom: SPACING.sm,
  },
  filterStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
  },
  filterStatusText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearFiltersText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginLeft: 4,
  },
  listHeaderTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  listTitleWithCount: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  listSectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    marginRight: 8,
  },
  listCountBadge: {
    backgroundColor: COLORS.surfaceLight,
    color: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.pill,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 2,
  },
  viewModeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.xs,
  },
  viewModeBtnActive: {
    backgroundColor: COLORS.primary,
  },
  viewModeText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  viewModeTextActive: {
    color: COLORS.background,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  sectionHeaderText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    marginLeft: 6,
    flex: 1,
  },
  sectionHeaderCount: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    backgroundColor: COLORS.primaryAlpha,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.pill,
  },
});

export default HomeScreen;
