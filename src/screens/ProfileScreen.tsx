/**
 * ADAMGEREK - Profil Ekranı (ProfileScreen)
 * Profil ve takım fotoğrafı seçimi (Expo Image Picker), kullanıcı adı ve takım adı düzenleme,
 * e-posta gösterme, yerel URI bilgilendirmesi ve oturum kapatma.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

export const ProfileScreen: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();

  const [username, setUsername] = useState(user?.username || '');
  const [teamName, setTeamName] = useState(user?.teamName || '');
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhotoUri || '');
  const [teamPhoto, setTeamPhoto] = useState(user?.teamPhotoUri || '');
  const [isSaving, setIsSaving] = useState(false);

  // Kullanıcı oturumu veya profili güncellendiğinde yerel form state'lerini senkronize et
  useEffect(() => {
    setUsername(user?.username || '');
    setTeamName(user?.teamName || '');
    setProfilePhoto(user?.profilePhotoUri || '');
    setTeamPhoto(user?.teamPhotoUri || '');
  }, [user]);

  // Ortak galeri izni ve fotoğraf seçme yardımcısı (kalıcı izin reddi yönetimi dahil)
  const pickImageFromLibrary = async (
    aspect: [number, number],
    targetLabel: string
  ): Promise<string | null> => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permission.status !== 'granted') {
      if (!permission.canAskAgain) {
        Alert.alert(
          'Galeri İzni Kapalı',
          `${targetLabel} seçebilmek için cihaz ayarlarından ADAMGEREK uygulamasına medya/galeri izni vermeniz gerekiyor.`,
          [
            { text: 'Vazgeç', style: 'cancel' },
            { text: 'Ayarları Aç', onPress: () => Linking.openSettings() },
          ]
        );
      } else {
        Alert.alert(
          'Galeri İzni Gerekli',
          `${targetLabel} seçebilmeniz için cihazınızın medya galerisine erişim iznine ihtiyaç duyar.`
        );
      }
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      return result.assets[0].uri;
    }
    return null;
  };

  // Profil Fotoğrafı Seçimi (Expo Image Picker)
  const handlePickProfilePhoto = async () => {
    try {
      const selectedUri = await pickImageFromLibrary([1, 1], 'Profil fotoğrafı');
      if (selectedUri) {
        setProfilePhoto(selectedUri);
        await updateProfile({ profilePhotoUri: selectedUri });
        Alert.alert('Başarılı', 'Profil fotoğrafınız güncellendi.');
      }
    } catch (err) {
      console.warn('Fotoğraf seçme hatası:', err);
      Alert.alert('Hata', 'Fotoğraf seçilirken bir hata oluştu.');
    }
  };

  // Takım Fotoğrafı Seçimi (Expo Image Picker)
  const handlePickTeamPhoto = async () => {
    try {
      const selectedUri = await pickImageFromLibrary([16, 9], 'Takım fotoğrafı');
      if (selectedUri) {
        setTeamPhoto(selectedUri);
        await updateProfile({ teamPhotoUri: selectedUri });
        Alert.alert('Başarılı', 'Takım fotoğrafınız güncellendi.');
      }
    } catch (err) {
      console.warn('Takım fotoğrafı seçme hatası:', err);
      Alert.alert('Hata', 'Takım fotoğrafı seçilirken bir hata oluştu.');
    }
  };

  // Profil Bilgilerini Kaydet
  const handleSaveProfile = async () => {
    if (!username || username.trim().length < 3) {
      Alert.alert('Uyarı', 'Kullanıcı adı en az 3 karakter olmalıdır.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        username: username.trim().toLowerCase(),
        teamName: teamName.trim(),
      });
      Alert.alert('Başarılı', 'Profil bilgileriniz güncellendi.');
    } catch (err: unknown) {
      const error = err as Error;
      Alert.alert('Hata', error.message || 'Profil güncellenemedi.');
    } finally {
      setIsSaving(false);
    }
  };

  // Oturumu Kapat
  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkış yapmak istediğinize emin misiniz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Üst Başlık */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Futbolcu Profili</Text>
      </View>

      {/* Profil Fotoğrafı ve Kullanıcı Bilgisi */}
      <View style={styles.profileCard}>
        <View style={styles.avatarWrapper}>
          {profilePhoto ? (
            <Image source={{ uri: profilePhoto }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={54} color={COLORS.primary} />
            </View>
          )}

          <TouchableOpacity
            style={styles.editPhotoButton}
            onPress={handlePickProfilePhoto}
            activeOpacity={0.8}
          >
            <Ionicons name="camera" size={18} color={COLORS.background} />
          </TouchableOpacity>
        </View>

        <Text style={styles.displayNameText}>{user?.displayName || 'Futbolsever'}</Text>
        <Text style={styles.usernameText}>@{user?.username || 'kullanici'}</Text>
        <Text style={styles.emailText}>{user?.email || 'email@adamgerek.com'}</Text>

        {/* Yerel Depolama Bilgilendirmesi */}
        <View style={styles.localNoticeBox}>
          <Ionicons name="information-circle-outline" size={16} color={COLORS.secondary} />
          <Text style={styles.localNoticeText}>
            Fotoğraflar cihazınız üzerinden yerel URI olarak saklanmaktadır ve cihazınızda önizlenir.
          </Text>
        </View>
      </View>

      {/* Takım Kartı ve Takım Fotoğrafı */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Takım Bilgileri</Text>

        <View style={styles.teamBannerContainer}>
          {teamPhoto ? (
            <Image source={{ uri: teamPhoto }} style={styles.teamBannerImage} />
          ) : (
            <View style={styles.teamBannerPlaceholder}>
              <Ionicons name="people-circle-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.teamBannerPlaceholderText}>Takım Fotoğrafı Eklenmedi</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.teamPhotoButton}
            onPress={handlePickTeamPhoto}
            activeOpacity={0.8}
          >
            <Ionicons name="image-outline" size={16} color={COLORS.background} />
            <Text style={styles.teamPhotoButtonText}>Fotoğraf Seç</Text>
          </TouchableOpacity>
        </View>

        <CustomInput
          label="Takım Adı (Varsa)"
          placeholder="ör. Kadıköy FK, Boğaziçi Gençlik"
          value={teamName}
          onChangeText={setTeamName}
          leftIcon="shield-outline"
        />
      </View>

      {/* Profil Düzenleme Formu */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Hesap Bilgilerini Düzenle</Text>

        <CustomInput
          label="Kullanıcı Adı"
          placeholder="kullaniciadi"
          value={username}
          onChangeText={(t) => setUsername(t.replace(/\s+/g, ''))}
          autoCapitalize="none"
          leftIcon="at-outline"
          required
        />

        <CustomButton
          title="Değişiklikleri Kaydet"
          onPress={handleSaveProfile}
          variant="primary"
          isLoading={isSaving}
          icon={<Ionicons name="save-outline" size={18} color={COLORS.background} />}
          style={{ marginTop: SPACING.xs }}
        />
      </View>

      {/* Uygulama ve Çıkış Butonları */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Uygulama Bilgisi</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoRowLabel}>Uygulama:</Text>
          <Text style={styles.infoRowValue}>ADAMGEREK Mobil v1.0.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoRowLabel}>Ders:</Text>
          <Text style={styles.infoRowValue}>Mobil Programlama Dönem Projesi</Text>
        </View>

        <CustomButton
          title="Hesaptan Çıkış Yap"
          onPress={handleLogout}
          variant="danger"
          icon={<Ionicons name="log-out-outline" size={18} color="#FFFFFF" />}
          style={{ marginTop: SPACING.md }}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xxl,
    fontWeight: '800',
  },
  profileCard: {
    backgroundColor: COLORS.surfaceCard,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatarImage: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  avatarPlaceholder: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: COLORS.surface,
    borderWidth: 3,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.surfaceCard,
  },
  displayNameText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '800',
    marginBottom: 2,
  },
  usernameText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginBottom: 4,
  },
  emailText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    marginBottom: SPACING.md,
  },
  localNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondaryAlpha,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  localNoticeText: {
    color: COLORS.secondary,
    fontSize: 10,
    marginLeft: 6,
    flex: 1,
    lineHeight: 14,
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
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    marginBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SPACING.xs,
  },
  teamBannerContainer: {
    width: '100%',
    height: 140,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceInput,
    marginBottom: SPACING.md,
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  teamBannerImage: {
    width: '100%',
    height: '100%',
  },
  teamBannerPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  teamBannerPlaceholderText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginTop: 6,
  },
  teamPhotoButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  teamPhotoButtonText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginLeft: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  infoRowLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
  },
  infoRowValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
});

export default ProfileScreen;
