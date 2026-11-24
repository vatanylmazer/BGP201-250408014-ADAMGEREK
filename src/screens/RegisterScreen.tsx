/**
 * ADAMGEREK - Kayıt Ekranı (RegisterScreen)
 * Ad soyad, kullanıcı adı, e-posta, şifre ve şifre tekrarı ile gerçek hesap oluşturma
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
import { validateRegisterForm } from '../utils/validation';
import { getAuthErrorMessage } from '../services/authService';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    // Form doğrulaması
    const valResult = validateRegisterForm(
      displayName,
      username,
      email,
      password,
      confirmPassword
    );

    if (!valResult.isValid) {
      setErrorMessage(valResult.message || 'Lütfen alanları eksiksiz doldurun.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      await register(displayName, username, email, password);
      Alert.alert(
        'Kayıt Başarılı!',
        'ADAMGEREK dünyasına hoş geldiniz. Profiliniz oluşturuldu.',
        [{ text: 'Devam Et' }]
      );
    } catch (err: unknown) {
      const msg = getAuthErrorMessage(err);
      setErrorMessage(msg);
      Alert.alert('Kayıt Hatası', msg);
    } finally {
      setIsLoading(false);
    }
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
        {/* Üst Geri Butonu ve Başlık */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Yeni Hesap Oluştur</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardSubtitle}>
            Halı sahada eksik kalmayın! Maç ilanları açmak ve takımlara katılmak için kayıt olun.
          </Text>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorBoxText}>{errorMessage}</Text>
            </View>
          ) : null}

          <CustomInput
            label="Ad Soyad"
            placeholder="Ahmet Yılmaz"
            value={displayName}
            onChangeText={setDisplayName}
            autoCapitalize="words"
            leftIcon="person-outline"
            required
          />

          <CustomInput
            label="Kullanıcı Adı"
            placeholder="ahmetyilmaz"
            value={username}
            onChangeText={(t) => setUsername(t.replace(/\s+/g, ''))}
            autoCapitalize="none"
            leftIcon="at-outline"
            required
          />

          <CustomInput
            label="E-Posta Adresi"
            placeholder="ahmet@mail.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail-outline"
            required
          />

          <CustomInput
            label="Şifre"
            placeholder="En az 6 karakter"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            leftIcon="lock-closed-outline"
            required
          />

          <CustomInput
            label="Şifre Tekrarı"
            placeholder="Şifrenizi tekrar girin"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            leftIcon="shield-checkmark-outline"
            required
          />

          <CustomButton
            title="Kayıt Ol ve Başla"
            onPress={handleRegister}
            variant="primary"
            isLoading={isLoading}
            style={styles.registerButton}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>Zaten bir hesabınız var mı? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Giriş Yapın</Text>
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
    padding: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    marginTop: Platform.OS === 'ios' ? 20 : 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.md,
  },
  cardSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerAlpha,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    marginBottom: SPACING.md,
  },
  errorBoxText: {
    color: COLORS.danger,
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  registerButton: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginPrompt: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default RegisterScreen;
