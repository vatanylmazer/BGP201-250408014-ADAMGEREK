/**
 * ADAMGEREK - Firebase Authentication Servisi
 * Kayıt, Giriş, Şifre Sıfırlama, Çıkış ve Kullanıcı Profili Yönetimi
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User,
  AuthError,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { UserProfile } from '../types';

// Firebase hata kodlarını anlaşılır Türkçe mesajlara çevirir
export const getAuthErrorMessage = (error: unknown): string => {
  if (!error) return 'Bilinmeyen bir hata oluştu.';
  const authErr = error as AuthError;
  const code = authErr.code || '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Geçersiz bir e-posta adresi girdiniz.';
    case 'auth/user-disabled':
      return 'Bu kullanıcı hesabı devre dışı bırakılmıştır.';
    case 'auth/user-not-found':
      return 'Bu e-posta adresine ait kayıtlı bir kullanıcı bulunamadı.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-posta adresiniz veya şifreniz hatalı.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresiyle zaten kayıtlı bir hesap var.';
    case 'auth/weak-password':
      return 'Şifreniz çok zayıf. Lütfen en az 6 karakterli daha güçlü bir şifre belirleyin.';
    case 'auth/network-request-failed':
      return 'İnternet bağlantınız kontrol edilemedi. Lütfen bağlantınızı kontrol edin.';
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
    default:
      return authErr.message || 'İşlem sırasında bir hata oluştu.';
  }
};

/**
 * Yeni Kullanıcı Kaydı Oluşturur
 * Hem Firebase Auth hesabı açar hem de Firestore 'users' koleksiyonuna profil kaydeder
 */
export const registerUser = async (
  displayName: string,
  username: string,
  email: string,
  password: string
): Promise<UserProfile> => {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      'Firebase bağlantı bilgileri henüz .env dosyasında yapılandırılmamış. Lütfen README.md dosyasındaki Firebase kurulum adımlarını takip edin.'
    );
  }

  const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = userCredential.user;

  const newProfile: UserProfile = {
    uid: user.uid,
    displayName: displayName.trim(),
    username: username.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    teamName: '',
    profilePhotoUri: '',
    teamPhotoUri: '',
    createdAt: new Date().toISOString(),
  };

  // Firestore 'users/{uid}' belgesine kaydet
  const userDocRef = doc(db, 'users', user.uid);
  await setDoc(userDocRef, newProfile);

  return newProfile;
};

/**
 * E-posta ve Şifre ile Kullanıcı Girişi
 */
export const loginUser = async (email: string, password: string): Promise<UserProfile> => {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      'Firebase bağlantı bilgileri henüz .env dosyasında yapılandırılmamış. Lütfen README.md dosyasındaki Firebase kurulum adımlarını takip edin.'
    );
  }

  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const user = userCredential.user;

  // Profil belgesini Firestore'dan çek
  const profile = await getUserProfile(user.uid);
  if (profile) {
    return profile;
  }

  // Profil belgesi yoksa temel bir profil nesnesi dön
  const fallbackProfile: UserProfile = {
    uid: user.uid,
    displayName: user.displayName || 'Kullanıcı',
    username: user.email?.split('@')[0] || 'kullanici',
    email: user.email || '',
    createdAt: new Date().toISOString(),
  };
  return fallbackProfile;
};

/**
 * Şifre Sıfırlama Bağlantısı Gönderir
 */
export const resetUserPassword = async (email: string): Promise<void> => {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase yapılandırılmamış. Lütfen .env dosyasını kontrol edin.');
  }
  await sendPasswordResetEmail(auth, email.trim());
};

/**
 * Oturumu Kapatır
 */
export const logoutUser = async (): Promise<void> => {
  if (!auth) return;
  await signOut(auth);
};

/**
 * Firestore'dan Kullanıcı Profilini Alır
 */
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  if (!isFirebaseConfigured || !db) return null;

  try {
    const userDocRef = doc(db, 'users', uid);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Kullanıcı profili alınamadı:', error);
    return null;
  }
};

/**
 * Kullanıcı Profil Bilgilerini Günceller (Kullanıcı Adı, Takım Adı, Fotoğraflar)
 */
export const updateUserProfileData = async (
  uid: string,
  data: Partial<UserProfile>
): Promise<void> => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase yapılandırılmamış.');
  }

  const userDocRef = doc(db, 'users', uid);
  await updateDoc(userDocRef, data);
};
