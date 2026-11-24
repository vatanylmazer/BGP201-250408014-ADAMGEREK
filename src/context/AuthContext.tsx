/**
 * ADAMGEREK - AuthContext ve Kimlik Doğrulama Durum Yönetimi
 * React Context API ile kullanıcı oturumu, profil bilgileri ve yetkilendirme
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, isFirebaseConfigured } from '../services/firebase';
import {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfileData,
} from '../services/authService';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isFirebaseReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    displayName: string,
    username: string,
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  setUserDirectly: (user: UserProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_USER_STORAGE_KEY = '@adamgerek_user_profile';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Uygulama açılışında oturum durumunu denetle
  useEffect(() => {
    let unsubscribeAuth: (() => void) | undefined;

    const initializeAuth = async () => {
      try {
        // Önce yerel önbellekte saklanmış profil var mı kontrol et
        const storedUser = await AsyncStorage.getItem(LOCAL_USER_STORAGE_KEY);
        if (storedUser) {
          const parsedUser: UserProfile = JSON.parse(storedUser);
          setUser(parsedUser);
        }

        // Firebase aktifse gerçek zamanlı Auth dinleyicisini başlat
        if (isFirebaseConfigured && auth) {
          unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
            if (firebaseUser) {
              const profile = await getUserProfile(firebaseUser.uid);
              if (profile) {
                setUser(profile);
                await AsyncStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(profile));
              } else {
                const basicProfile: UserProfile = {
                  uid: firebaseUser.uid,
                  displayName: firebaseUser.displayName || 'Kullanıcı',
                  username: firebaseUser.email?.split('@')[0] || 'kullanici',
                  email: firebaseUser.email || '',
                  createdAt: new Date().toISOString(),
                };
                setUser(basicProfile);
                await AsyncStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(basicProfile));
              }
            } else {
              setUser(null);
              await AsyncStorage.removeItem(LOCAL_USER_STORAGE_KEY);
            }
            setIsLoading(false);
          });
        } else {
          setIsLoading(false);
        }
      } catch (err) {
        console.warn('Oturum başlatılırken hata:', err);
        setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      if (unsubscribeAuth) {
        unsubscribeAuth();
      }
    };
  }, []);

  // Giriş Yap
  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    try {
      const profile = await loginUser(email, password);
      setUser(profile);
      await AsyncStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(profile));
    } finally {
      setIsLoading(false);
    }
  };

  // Yeni Kayıt Ol
  const register = async (
    displayName: string,
    username: string,
    email: string,
    password: string
  ): Promise<void> => {
    setIsLoading(true);
    try {
      const newProfile = await registerUser(displayName, username, email, password);
      setUser(newProfile);
      await AsyncStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(newProfile));
    } finally {
      setIsLoading(false);
    }
  };

  // Çıkış Yap
  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await logoutUser();
      setUser(null);
      await AsyncStorage.removeItem(LOCAL_USER_STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  };

  // Profil Güncelle
  const updateProfile = async (data: Partial<UserProfile>): Promise<void> => {
    if (!user) return;
    const updated: UserProfile = { ...user, ...data };
    setUser(updated);
    await AsyncStorage.setItem(LOCAL_USER_STORAGE_KEY, JSON.stringify(updated));

    if (isFirebaseConfigured) {
      try {
        await updateUserProfileData(user.uid, data);
      } catch (err) {
        console.warn('Firestore profil güncelleme uyarısı:', err);
      }
    }
  };

  const setUserDirectly = (newUser: UserProfile | null) => {
    setUser(newUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isFirebaseReady: isFirebaseConfigured,
        login,
        register,
        logout,
        updateProfile,
        setUserDirectly,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth bir AuthProvider içerisinde kullanılmalıdır.');
  }
  return context;
};
