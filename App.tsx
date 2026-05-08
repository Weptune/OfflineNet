import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './navigation/AppNavigator';
import * as Network from 'expo-network';
import { useAppStore } from './store/useAppStore';
import { Platform } from 'react-native';

export default function App() {
  const { setCurrentUser, currentUser } = useAppStore();

  useEffect(() => {
    async function fetchIp() {
      if (Platform.OS !== 'web') {
        try {
          const ip = await Network.getIpAddressAsync();
          setCurrentUser({ ...currentUser, ip });
        } catch (e) {
          console.warn('Could not get IP');
        }
      }
    }
    fetchIp();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <AppNavigator />
    </>
  );
}
