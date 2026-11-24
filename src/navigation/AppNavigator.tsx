/**
 * ADAMGEREK - Ana Uygulama Navigatörü (AppNavigator)
 * Oturum durumuna göre Yetkilendirme (Auth) veya Ana Uygulama ekranlarına yönlendirir
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useAuth } from '../context/AuthContext';
import TabNavigator from './TabNavigator';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import MatchDetailScreen from '../screens/MatchDetailScreen';
import CreateMatchScreen from '../screens/CreateMatchScreen';
import LoadingComponent from '../components/LoadingComponent';
import { COLORS } from '../constants/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingComponent message="ADAMGEREK yükleniyor..." fullScreen />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.background },
        animation: 'slide_from_right',
      }}
    >
      {isAuthenticated ? (
        // Giriş yapmış kullanıcı ekranları
        <>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen
            name="MatchDetail"
            component={MatchDetailScreen}
            options={{ presentation: 'card' }}
          />
          <Stack.Screen
            name="CreateMatch"
            component={CreateMatchScreen}
            options={{ presentation: 'card' }}
          />
        </>
      ) : (
        // Giriş yapmamış kullanıcı ekranları
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
