/**
 * ADAMGEREK - Navigasyon Parametre Tipleri (TypeScript Strict)
 */

import { NavigatorScreenParams } from '@react-navigation/native';
import { MatchListing } from '../types';

// Alt Sekme (Bottom Tab) Navigasyon Parametreleri
export type MainTabParamList = {
  HomeTab: undefined;
  MyListingsTab: undefined;
  ProfileTab: undefined;
};

// Ana Yığın (Stack) Navigasyon Parametreleri
export type RootStackParamList = {
  // Yetkilendirme Ekranları
  Login: undefined;
  Register: undefined;

  // Ana Uygulama Ekranları
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  MatchDetail: { match: MatchListing };
  CreateMatch: { matchToEdit?: MatchListing };
};
