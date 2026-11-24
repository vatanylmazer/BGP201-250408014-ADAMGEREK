/**
 * ADAMGEREK - Giriş Ekranı (LoginScreen)
 * E-posta ve şifre ile giriş, form doğrulama, şifre sıfırlama, ADAMGEREK marka tasarımı
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/types';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../constants/theme';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { validateEmail, validatePassword } from '../utils/validation';
import { resetUserPassword, getAuthErrorMessage } from '../services/authService';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login, isFirebaseReady, setUserDirectly } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    // Form doğrulaması
    const emailVal = validateEmail(email);
    const passVal = validatePassword(password);

    setEmailError(emailVal.message || '');
    setPasswordError(passVal.message || '');

    if (!emailVal.isValid || !passVal.isValid) {
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      // Başarılı girişte AuthContext AppNavigator'ı otomatik olarak ana sekmelere yönlendirir
    } catch (err: unknown) {
      const message = getAuthErrorMessage(err);
      Alert.alert('Giriş Başarısız', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    const emailVal = validateEmail(email);
    if (!emailVal.isValid) {
      Alert.alert(
        'Şifre Sıfırlama',
        'Lütfen şifre sıfırlama bağlantısı göndermek istediğiniz e-posta adresinizi yukarıdaki kutucuğa yazın.'
      );
      return;
    }

    Alert.alert(
      'Şifre Sıfırlama',
      `${email} adresine şifre sıfırlama bağlantısı gönderilsin mi?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Gönder',
          onPress: async () => {
            try {
              await resetUserPassword(email);
              Alert.alert('Başarılı', 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
            } catch (err: unknown) {
              Alert.alert('Hata', getAuthErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  // Firebase .env henüz tanımlanmamışsa öğrenci sunumu için demo giriş
  const handleQuickDemoEntrance = () => {
    setUserDirectly({
      uid: 'demo_kullanici_123',
      displayName: 'Ahmet Yılmaz',
      username: 'ahmetyilmaz',
      email: 'ahmet@adamgerek.com',
      teamName: 'Boğaziçi Yıldızları',
      profilePhotoUri: '',
      teamPhotoUri: '',
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardContainer}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Üst Marka Başlığı */}
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Ionicons name="football" size={44} color={COLORS.primary} />
          </View>
          <Text style={styles.brandTitle}>ADAMGEREK</Text>
          <Text style={styles.brandSlogan}>Eksik oyuncu mu var? ADAMGEREK!</Text>
        </View>

        {/* Giriş Kartı */}
        <View style={styles.card}>
          <Text style={styles.cardHeaderTitle}>Hesabınıza Giriş Yapın</Text>
          <Text style={styles.cardHeaderSubtitle}>
            Halı saha maç ilanlarına katılmak veya ilan açmak için giriş yapın.
          </Text>

          <CustomInput
            label="E-Posta Adresi"
            placeholder="ornek@mail.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (emailError) setEmailError('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail-outline"
            error={emailError}
            required
          />

          <CustomInput
            label="Şifre"
            placeholder="••••••••"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (passwordError) setPasswordError('');
            }}
            secureTextEntry
            leftIcon="lock-closed-outline"
            error={passwordError}
            required
          />

          <TouchableOpacity
            style={styles.forgotPasswordContainer}
            onPress={handleForgotPassword}
          >
            <Text style={styles.forgotPasswordText}>Şifremi Unuttum?</Text>
          </TouchableOpacity>

          <CustomButton
            title="Giriş Yap"
            onPress={handleLogin}
            variant="primary"
            isLoading={isLoading}
            style={styles.loginButton}
          />

          {/* Firebase Konfigürasyonu Eksikse Bilgilendirme ve Demo Giriş */}
          {!isFirebaseReady ? (
            <View style={styles.firebaseNoticeBox}>
              <View style={styles.firebaseNoticeHeader}>
                <Ionicons name="information-circle-outline" size={18} color={COLORS.warning} />
                <Text style={styles.firebaseNoticeTitle}>Firebase Kurulum Bilgisi</Text>
              </View>
              <Text style={styles.firebaseNoticeText}>
                .env dosyasındaki Firebase bilgileri henüz girilmedi. Gerçek veritabanını bağlamak için README.md adımlarını uygulayabilirsiniz. Sunumda arayüzü ve navigasyonu incelemek için hızlı demo girişi kullanabilirsiniz.
              </Text>
              <CustomButton
                title="Hızlı Demo Girişi ile İncele"
                onPress={handleQuickDemoEntrance}
                variant="outline"
                style={styles.demoButton}
              />
            </View>
          ) : null}

          {/* Kayıt Ol Bağlantısı */}
          <View style={styles.registerRow}>
            <Text style={styles.registerPrompt}>Hesabınız yok mu? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>Hemen Kayıt Olun</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
    paddingVertical: SPACING.xxl,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  logoBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginBottom: SPACING.md,
    ...SHADOWS.glowGreen,
  },
  brandTitle: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.huge,
    fontWeight: '900',
    letterSpacing: 2,
  },
  brandSlogan: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  cardHeaderTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardHeaderSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    marginBottom: SPACING.lg,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: SPACING.lg,
  },
  forgotPasswordText: {
    color: COLORS.secondary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  loginButton: {
    marginBottom: SPACING.md,
  },
  firebaseNoticeBox: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginVertical: SPACING.md,
  },
  firebaseNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  firebaseNoticeTitle: {
    color: COLORS.warning,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginLeft: 6,
  },
  firebaseNoticeText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.xs,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  demoButton: {
    height: 40,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  registerPrompt: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  registerLink: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default LoginScreen;
