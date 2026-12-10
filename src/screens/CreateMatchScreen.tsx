/**
 * ADAMGEREK - İlan Oluşturma ve Düzenleme Ekranı (CreateMatchScreen)
 * Halı saha adı, il, ilçe, adres, maç tarihi/saati, mevki, eksik oyuncu ve ücret alanları.
 * Nager.Date API tatil uyarısı, form doğrulama, yükleniyor durumu ve Firestore kaydı.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { useHolidays } from '../hooks/useHolidays';
import {
  checkDateIsHoliday,
  formatHolidayDateTR,
  translateHolidayNameTR,
} from '../services/holidaysApi';
import { createMatchListing, updateMatchListing } from '../services/matchService';
import { PositionType, POSITIONS_LIST, TURKISH_DISTRICTS_POPULAR, Holiday } from '../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import CustomInput, { CustomInputRef } from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import {
  validateMatchFields,
  MatchFieldErrors,
  formatTurkishDateTime,
} from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateMatch'>;

export const CreateMatchScreen: React.FC<Props> = ({ route, navigation }) => {
  const { user } = useAuth();
  const matchToEdit = route.params?.matchToEdit;
  const isEditMode = Boolean(matchToEdit);

  // Nager.Date tatil verileri
  const { holidays } = useHolidays();

  // Form State
  const [pitchName, setPitchName] = useState(matchToEdit?.pitchName || '');
  const [city, setCity] = useState(matchToEdit?.city || 'İstanbul');
  const [district, setDistrict] = useState(matchToEdit?.district || 'Kadıköy');
  const [address, setAddress] = useState(matchToEdit?.address || '');
  const [matchDate, setMatchDate] = useState<Date>(
    matchToEdit ? new Date(matchToEdit.matchDateTime) : new Date(Date.now() + 24 * 60 * 60 * 1000)
  );
  const [position, setPosition] = useState<PositionType>(matchToEdit?.position || 'Kaleci');
  const [neededPlayers, setNeededPlayers] = useState(
    matchToEdit ? String(matchToEdit.neededPlayers) : '1'
  );
  const [pricePerPerson, setPricePerPerson] = useState(
    matchToEdit ? String(matchToEdit.pricePerPerson) : '150'
  );
  const [description, setDescription] = useState(matchToEdit?.description || '');

  const [isLoading, setIsLoading] = useState(false);
  const [matchedHoliday, setMatchedHoliday] = useState<Holiday | null>(null);
  const [fieldErrors, setFieldErrors] = useState<MatchFieldErrors>({});
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);

  // Klavye ve odak yönetimi (inputlar arası Next tuşuyla geçiş)
  const cityInputRef = useRef<CustomInputRef>(null);
  const districtInputRef = useRef<CustomInputRef>(null);
  const addressInputRef = useRef<CustomInputRef>(null);
  const playersInputRef = useRef<CustomInputRef>(null);
  const priceInputRef = useRef<CustomInputRef>(null);
  const descriptionInputRef = useRef<CustomInputRef>(null);

  const clearFieldError = (field: keyof MatchFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  // Seçilen maç tarihinin resmi tatil olup olmadığını kontrol et
  useEffect(() => {
    const hol = checkDateIsHoliday(matchDate, holidays);
    setMatchedHoliday(hol);
  }, [matchDate, holidays]);

  // Hızlı Gün Seçimi Yardımcısı
  const setQuickDay = (daysFromNow: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    // Mevcut saati koru
    d.setHours(matchDate.getHours(), matchDate.getMinutes(), 0, 0);
    setMatchDate(d);
  };

  // Hızlı Saat Seçimi Yardımcısı
  const setQuickHour = (hour: number) => {
    const d = new Date(matchDate);
    d.setHours(hour, 0, 0, 0);
    setMatchDate(d);
  };

  // Mobil Tarih/Saat Seçici Değişim İşleyicisi
  const handleDateTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setPickerMode(null);
    }
    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    const updated = new Date(matchDate);
    if (pickerMode === 'date') {
      updated.setFullYear(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
      );
    } else if (pickerMode === 'time') {
      updated.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
    }
    setMatchDate(updated);
    clearFieldError('matchDateTime');
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Yetkilendirme Hatası', 'İlan oluşturmak için oturum açmalısınız.');
      return;
    }

    // Alan bazlı form doğrulama
    const validation = validateMatchFields({
      pitchName,
      city,
      district,
      matchDateTime: matchDate,
      neededPlayers,
      pricePerPerson,
    });

    setFieldErrors(validation.errors);

    if (!validation.isValid) {
      Alert.alert('Eksik / Hatalı Bilgi', validation.firstMessage || 'Lütfen formu kontrol edin.');
      return;
    }

    setIsLoading(true);

    try {
      if (isEditMode && matchToEdit) {
        await updateMatchListing(matchToEdit.id, user.uid, {
          pitchName,
          city,
          district,
          address,
          matchDateTime: matchDate,
          position,
          neededPlayers,
          pricePerPerson,
          description,
        });

        Alert.alert('Başarılı', 'İlan bilgileriniz başarıyla güncellendi.', [
          { text: 'Tamam', onPress: () => navigation.goBack() },
        ]);
      } else {
        await createMatchListing(
          {
            pitchName,
            city,
            district,
            address,
            matchDateTime: matchDate,
            position,
            neededPlayers,
            pricePerPerson,
            description,
          },
          user
        );

        Alert.alert('Tebrikler!', 'Halı saha maç ilanınız başarıyla oluşturuldu ve yayınlandı.', [
          { text: 'İlanları Gör', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err: unknown) {
      const error = err as Error;
      Alert.alert('İşlem Başarısız', error.message || 'İlan kaydedilirken bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  };

  const { date: formattedDate, time: formattedTime } = formatTurkishDateTime(matchDate.toISOString());

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardContainer}
    >
      {/* Üst Başlık Çubuğu */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>
          {isEditMode ? 'İlanı Düzenle' : 'Yeni Halı Saha İlanı'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Nager.Date API: Resmi Tatil Uyarısı Banner'ı */}
        {matchedHoliday ? (
          <View style={styles.holidayAlertBanner}>
            <View style={styles.holidayAlertHeader}>
              <Ionicons name="information-circle" size={20} color={COLORS.secondary} />
              <Text style={styles.holidayAlertTitle}>Resmi Tatil Bilgilendirmesi</Text>
            </View>
            <Text style={styles.holidayAlertText}>
              Seçtiğiniz maç tarihi ({formatHolidayDateTR(matchedHoliday.date)}) Türkiye'de{' '}
              <Text style={{ fontWeight: '700', color: COLORS.secondary }}>
                "{translateHolidayNameTR(matchedHoliday.name)}"
              </Text>{' '}
              resmi tatil gününe denk gelmektedir. Halı sahaların yoğun olabileceğini unutmayın. Maçınızı oluşturabilirsiniz.
            </Text>
          </View>
        ) : null}

        {/* 1. Halı Saha ve Konum Bilgileri */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeaderTitle}>Saha ve Konum Bilgileri</Text>

          <CustomInput
            label="Halı Saha Adı"
            placeholder="ör. Kadıköy Moda Halı Saha"
            value={pitchName}
            onChangeText={(text) => {
              setPitchName(text);
              clearFieldError('pitchName');
            }}
            leftIcon="football-outline"
            error={fieldErrors.pitchName}
            returnKeyType="next"
            onSubmitEditing={() => cityInputRef.current?.focus()}
            required
          />

          <View style={styles.rowTwoCols}>
            <View style={{ flex: 1, marginRight: SPACING.sm }}>
              <CustomInput
                ref={cityInputRef}
                label="İl"
                placeholder="İstanbul"
                value={city}
                onChangeText={(text) => {
                  setCity(text);
                  clearFieldError('city');
                }}
                leftIcon="business-outline"
                error={fieldErrors.city}
                returnKeyType="next"
                onSubmitEditing={() => districtInputRef.current?.focus()}
                required
              />
            </View>
            <View style={{ flex: 1 }}>
              <CustomInput
                ref={districtInputRef}
                label="İlçe"
                placeholder="Kadıköy"
                value={district}
                onChangeText={(text) => {
                  setDistrict(text);
                  clearFieldError('district');
                }}
                leftIcon="location-outline"
                error={fieldErrors.district}
                returnKeyType="next"
                onSubmitEditing={() => addressInputRef.current?.focus()}
                required
              />
            </View>
          </View>

          {/* Hızlı İlçe Seçim Butonları */}
          <Text style={styles.quickLabel}>Popüler İlçelerden Seç:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickScroll}>
            {TURKISH_DISTRICTS_POPULAR.filter((d) => d !== 'Tümü').slice(0, 8).map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.quickChip, district === d && styles.quickChipActive]}
                onPress={() => setDistrict(d)}
              >
                <Text style={[styles.quickChipText, district === d && styles.quickChipTextActive]}>
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <CustomInput
            ref={addressInputRef}
            label="Saha Adresi (İsteğe Bağlı)"
            placeholder="Açık adres veya tarif..."
            value={address}
            onChangeText={setAddress}
            leftIcon="navigate-outline"
            returnKeyType="next"
            onSubmitEditing={() => playersInputRef.current?.focus()}
          />
        </View>

        {/* 2. Tarih ve Saat Seçimi */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeaderTitle}>Maç Tarihi ve Saati</Text>

          <View style={styles.selectedDateTimeBox}>
            <View style={styles.dateTimeCol}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
              <Text style={styles.selectedDateText}>{formattedDate}</Text>
            </View>
            <View style={styles.dateTimeCol}>
              <Ionicons name="time-outline" size={20} color={COLORS.secondary} />
              <Text style={styles.selectedTimeText}>{formattedTime}</Text>
            </View>
          </View>

          {fieldErrors.matchDateTime ? (
            <Text style={styles.dateErrorText}>{fieldErrors.matchDateTime}</Text>
          ) : null}

          {/* Mobil Tarih & Saat Seçici Butonları */}
          <View style={styles.pickerTriggerRow}>
            <TouchableOpacity
              style={styles.pickerTriggerBtn}
              onPress={() => setPickerMode('date')}
              activeOpacity={0.8}
            >
              <Ionicons name="calendar" size={16} color={COLORS.primary} />
              <Text style={styles.pickerTriggerText}>Takvimden Tarih Seç</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pickerTriggerBtn}
              onPress={() => setPickerMode('time')}
              activeOpacity={0.8}
            >
              <Ionicons name="time" size={16} color={COLORS.secondary} />
              <Text style={styles.pickerTriggerText}>Saatten Saat Seç</Text>
            </TouchableOpacity>
          </View>

          {pickerMode ? (
            <View style={styles.nativePickerWrapper}>
              <DateTimePicker
                value={matchDate}
                mode={pickerMode}
                is24Hour
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={new Date()}
                onChange={handleDateTimeChange}
              />
              {Platform.OS === 'ios' ? (
                <TouchableOpacity
                  style={styles.iosPickerDoneBtn}
                  onPress={() => setPickerMode(null)}
                >
                  <Text style={styles.iosPickerDoneText}>Tamam</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* Hızlı Gün Seçimi */}
          <Text style={styles.quickLabel}>Tarih Seç:</Text>
          <View style={styles.quickDayRow}>
            <TouchableOpacity style={styles.quickDayBtn} onPress={() => setQuickDay(0)}>
              <Text style={styles.quickDayText}>Bugün</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickDayBtn} onPress={() => setQuickDay(1)}>
              <Text style={styles.quickDayText}>Yarın</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickDayBtn} onPress={() => setQuickDay(2)}>
              <Text style={styles.quickDayText}>+2 Gün</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickDayBtn} onPress={() => setQuickDay(3)}>
              <Text style={styles.quickDayText}>+3 Gün</Text>
            </TouchableOpacity>
          </View>

          {/* Hızlı Saat Seçimi */}
          <Text style={styles.quickLabel}>Başlama Saati Seç:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickScroll}>
            {[18, 19, 20, 21, 22, 23, 24].map((hr) => (
              <TouchableOpacity
                key={hr}
                style={[
                  styles.quickHourChip,
                  matchDate.getHours() === (hr === 24 ? 0 : hr) && styles.quickChipActive,
                ]}
                onPress={() => setQuickHour(hr === 24 ? 0 : hr)}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    matchDate.getHours() === (hr === 24 ? 0 : hr) && styles.quickChipTextActive,
                  ]}
                >
                  {hr === 24 ? '00:00' : `${hr}:00`}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 3. Kadro ve Ücret Bilgileri */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeaderTitle}>Kadro ve Ücret Bilgileri</Text>

          {/* Aranan Mevki */}
          <Text style={styles.fieldLabel}>Aranan Mevki *</Text>
          <View style={styles.positionSelectorGrid}>
            {POSITIONS_LIST.map((pos) => {
              const isSelected = position === pos;
              return (
                <TouchableOpacity
                  key={pos}
                  style={[styles.posSelectCard, isSelected && styles.posSelectCardActive]}
                  onPress={() => setPosition(pos)}
                >
                  <Text style={[styles.posSelectText, isSelected && styles.posSelectTextActive]}>
                    {pos}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.rowTwoCols}>
            <View style={{ flex: 1, marginRight: SPACING.sm }}>
              <CustomInput
                ref={playersInputRef}
                label="Eksik Oyuncu Sayısı"
                placeholder="1"
                value={neededPlayers}
                onChangeText={(text) => {
                  setNeededPlayers(text);
                  clearFieldError('neededPlayers');
                }}
                keyboardType="numeric"
                leftIcon="person-add-outline"
                error={fieldErrors.neededPlayers}
                returnKeyType="next"
                onSubmitEditing={() => priceInputRef.current?.focus()}
                required
              />
            </View>
            <View style={{ flex: 1 }}>
              <CustomInput
                ref={priceInputRef}
                label="Kişi Başı Ücret (TL)"
                placeholder="150"
                value={pricePerPerson}
                onChangeText={(text) => {
                  setPricePerPerson(text);
                  clearFieldError('pricePerPerson');
                }}
                keyboardType="numeric"
                leftIcon="cash-outline"
                error={fieldErrors.pricePerPerson}
                returnKeyType="next"
                onSubmitEditing={() => descriptionInputRef.current?.focus()}
                required
              />
            </View>
          </View>

          <CustomInput
            ref={descriptionInputRef}
            label="Açıklama (İsteğe Bağlı)"
            placeholder="Takımın seviyesi, saha tipi veya maçla ilgili detaylar..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            returnKeyType="done"
          />
        </View>

        {/* Gönder Butonu */}
        <CustomButton
          title={isEditMode ? 'İlanı Güncelle' : 'İlanı Yayınla'}
          onPress={handleSubmit}
          variant="primary"
          isLoading={isLoading}
          icon={
            <Ionicons
              name={isEditMode ? 'checkmark-circle' : 'megaphone-outline'}
              size={20}
              color={COLORS.background}
            />
          }
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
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
  holidayAlertBanner: {
    backgroundColor: COLORS.secondaryAlpha,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    marginBottom: SPACING.md,
  },
  holidayAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  holidayAlertTitle: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  holidayAlertText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xs,
    lineHeight: 18,
  },
  sectionCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  sectionHeaderTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.xs,
  },
  rowTwoCols: {
    flexDirection: 'row',
  },
  quickLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginBottom: 6,
  },
  quickScroll: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceLight,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickHourChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceLight,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickChipActive: {
    backgroundColor: COLORS.primaryAlpha,
    borderColor: COLORS.primary,
  },
  quickChipText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  quickChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  selectedDateTimeBox: {
    backgroundColor: COLORS.surfaceInput,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  dateTimeCol: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  selectedDateText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginLeft: 8,
  },
  selectedTimeText: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    marginLeft: 8,
  },
  dateErrorText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  pickerTriggerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  pickerTriggerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: 10,
    paddingHorizontal: SPACING.sm,
  },
  pickerTriggerText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginLeft: 6,
  },
  nativePickerWrapper: {
    marginBottom: SPACING.md,
    backgroundColor: COLORS.surfaceInput,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
  },
  iosPickerDoneBtn: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.xs,
  },
  iosPickerDoneText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
  quickDayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  quickDayBtn: {
    flex: 1,
    backgroundColor: COLORS.surfaceLight,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickDayText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginBottom: 8,
  },
  positionSelectorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.md,
  },
  posSelectCard: {
    width: '48%',
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: 10,
    alignItems: 'center',
    marginRight: '2%',
    marginBottom: 8,
  },
  posSelectCardActive: {
    backgroundColor: COLORS.primaryAlpha,
    borderColor: COLORS.primary,
  },
  posSelectText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  posSelectTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  submitButton: {
    marginTop: SPACING.sm,
  },
});

export default CreateMatchScreen;
